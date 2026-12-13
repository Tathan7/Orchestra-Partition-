import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { uid } from '../data/templates';
import { HeadingLevel, PartitionBlock, PartitionDocument } from '../types/partition';
import { detectCodeLanguage, isCodeFilename } from './codeHighlighter';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Normalizes any table block (whether using { headers, rows } or legacy { rows })
 * into unified { headers, rows } for rendering, editing, and exporting.
 */
export function getTableParts(block: PartitionBlock): {
  headers: string[];
  rows: string[][];
} {
  if (Array.isArray(block.headers) && block.headers.length > 0) {
    const colCount = block.headers.length;
    const bodyRows = (block.rows ?? []).map((r) => {
      const padded = [...r];
      while (padded.length < colCount) padded.push('');
      return padded.slice(0, colCount);
    });
    return { headers: block.headers, rows: bodyRows };
  }

  const rawRows = block.rows ?? [];
  if (rawRows.length === 0) {
    return { headers: ['Col 1', 'Col 2'], rows: [['', '']] };
  }
  const [first, ...rest] = rawRows;
  const colCount = Math.max(first.length, 1);
  return {
    headers: first,
    rows: rest.map((r) => {
      const padded = [...r];
      while (padded.length < colCount) padded.push('');
      return padded.slice(0, colCount);
    }),
  };
}

export function buildDocumentShell(
  title: string,
  blocks: PartitionBlock[],
  subtitle = ''
): PartitionDocument {
  const now = new Date().toISOString();
  return {
    id: uid('doc'),
    folderId: null,
    title: title || 'Document importé',
    subtitle,
    author: '',
    createdAt: now,
    updatedAt: now,
    settings: {
      stylePreset: 'minimal',
      fontFamily: 'sans',
      fontSize: 16,
      lineHeight: 1.65,
      pageWidth: 'standard',
      pageMargins: 'normal',
      accentColor: 'indigo',
      showToc: blocks.some((b) => b.type === 'heading'),
    },
    blocks: blocks.length > 0 ? blocks : [{ id: uid('blk'), type: 'paragraph', content: '' }],
  };
}

function sanitizeInlineHtml(el: HTMLElement): string {
  const allowed = new Set(['STRONG', 'B', 'EM', 'I', 'CODE', 'MARK', 'BR']);
  const clone = el.cloneNode(true) as HTMLElement;
  const walk = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const tag = (child as HTMLElement).tagName;
        if (!allowed.has(tag)) {
          const text = document.createTextNode(child.textContent ?? '');
          node.replaceChild(text, child);
        } else {
          const elem = child as HTMLElement;
          Array.from(elem.attributes).forEach((attr) => elem.removeAttribute(attr.name));
          walk(child);
        }
      }
    }
  };
  walk(clone);
  return clone.innerHTML.trim();
}

function extractHtmlTable(tableEl: Element): PartitionBlock | null {
  const trList = Array.from(tableEl.querySelectorAll('tr'));
  if (trList.length === 0) return null;

  const matrix: string[][] = [];
  let hasExplicitHeader = false;

  trList.forEach((tr, rowIdx) => {
    const cellNodes = Array.from(tr.querySelectorAll(':scope > th, :scope > td'));
    if (cellNodes.length === 0) return;
    if (
      rowIdx === 0 &&
      (tr.parentElement?.tagName === 'THEAD' || cellNodes.every((c) => c.tagName === 'TH'))
    ) {
      hasExplicitHeader = true;
    }
    const rowCells: string[] = [];
    cellNodes.forEach((cell) => {
      const text = (cell.textContent ?? '').replace(/\s+/g, ' ').trim();
      rowCells.push(text);
      const span = Number((cell as HTMLTableCellElement).colSpan || 1);
      for (let s = 1; s < span; s++) {
        rowCells.push('');
      }
    });
    matrix.push(rowCells);
  });

  if (matrix.length === 0) return null;

  const maxCols = Math.max(...matrix.map((r) => r.length), 1);
  const normalized = matrix.map((r) => [...r, ...Array(maxCols - r.length).fill('')]);

  const headers = normalized[0];
  const rows = normalized.slice(1);
  if (!hasExplicitHeader && rows.length === 0) {
    return {
      id: uid('blk'),
      type: 'table',
      headers,
      rows: [Array(maxCols).fill('')],
    };
  }

  return {
    id: uid('blk'),
    type: 'table',
    headers,
    rows,
  };
}

export function parseHtmlStringToDocument(
  fallbackTitle: string,
  htmlString: string
): PartitionDocument {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(htmlString, 'text/html');
  const blocks: PartitionBlock[] = [];
  let docTitle = fallbackTitle;
  let consumedMainTitle = false;

  const docHtmlTitle = parsed.querySelector('title')?.textContent?.trim();
  if (docHtmlTitle && !docHtmlTitle.includes('Orchestra / Partition')) {
    docTitle = docHtmlTitle;
  }

  const processNode = (node: Element) => {
    const tag = node.tagName.toUpperCase();

    if (tag === 'TABLE') {
      const tableBlock = extractHtmlTable(node);
      if (tableBlock) blocks.push(tableBlock);
      return;
    }

    if (tag === 'H1' || tag === 'H2' || tag === 'H3' || tag === 'H4') {
      const text = (node.textContent ?? '').trim();
      if (!text) return;
      if (tag === 'H1' && !consumedMainTitle) {
        docTitle = text;
        consumedMainTitle = true;
        return;
      }
      const level: HeadingLevel = tag === 'H1' ? 1 : tag === 'H2' ? 2 : 3;
      blocks.push({ id: uid('blk'), type: 'heading', level, content: text });
      return;
    }

    if (tag === 'P') {
      // Check if paragraph wraps a table accidentally or plain text
      if (node.querySelector('table')) {
        Array.from(node.children).forEach(processNode);
        return;
      }
      const html = sanitizeInlineHtml(node as HTMLElement);
      if (html) {
        blocks.push({ id: uid('blk'), type: 'paragraph', content: html });
      }
      return;
    }

    if (tag === 'UL' || tag === 'OL') {
      const items = Array.from(node.querySelectorAll(':scope > li'))
        .map((li) => (li.textContent ?? '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      if (items.length > 0) {
        blocks.push({
          id: uid('blk'),
          type: 'list',
          listStyle: tag === 'OL' ? 'numbered' : 'bullet',
          items,
        });
      }
      return;
    }

    if (tag === 'BLOCKQUOTE') {
      const text = (node.textContent ?? '').trim();
      if (text) {
        blocks.push({ id: uid('blk'), type: 'quote', content: text });
      }
      return;
    }

    if (tag === 'HR') {
      blocks.push({ id: uid('blk'), type: 'divider' });
      return;
    }

    if (tag === 'PRE') {
      const code = (node.textContent ?? '').trim();
      if (code) {
        blocks.push({
          id: uid('blk'),
          type: 'callout',
          calloutVariant: 'formula',
          calloutTitle: 'Code / Bloc',
          content: code,
        });
      }
      return;
    }

    if (node.children.length > 0) {
      Array.from(node.children).forEach(processNode);
    } else {
      const text = (node.textContent ?? '').trim();
      if (text) {
        blocks.push({ id: uid('blk'), type: 'paragraph', content: text });
      }
    }
  };

  const rootContainer = parsed.querySelector('main') || parsed.body;
  Array.from(rootContainer.children).forEach(processNode);

  return buildDocumentShell(docTitle, blocks);
}

function isMarkdownTableSeparator(line: string): boolean {
  const cleaned = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  if (!cleaned.includes('-')) return false;
  const cells = cleaned.split('|').map((c) => c.trim());
  return cells.length >= 2 && cells.every((c) => /^:?-{1,}:?$/.test(c));
}

function parseMarkdownPipeRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

export function parseMarkdownToDocument(filename: string, rawText: string): PartitionDocument {
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  let title = filename.replace(/\.(md|markdown)$/i, '') || 'Document Markdown';
  const blocks: PartitionBlock[] = [];
  let i = 0;

  if (lines[0]?.startsWith('# ')) {
    title = lines[0].slice(2).trim();
    i = 1;
  }

  let paragraphBuffer: string[] = [];
  const flushParagraph = () => {
    const text = paragraphBuffer.join(' ').trim();
    if (text) {
      blocks.push({ id: uid('blk'), type: 'paragraph', content: text });
    }
    paragraphBuffer = [];
  };

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      flushParagraph();
      i++;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      flushParagraph();
      blocks.push({ id: uid('blk'), type: 'divider' });
      i++;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      blocks.push({
        id: uid('blk'),
        type: 'heading',
        level: headingMatch[1].length as HeadingLevel,
        content: headingMatch[2],
      });
      i++;
      continue;
    }

    // Markdown Table (with |---| separator OR 2+ consecutive pipe-bounded rows)
    if (trimmed.includes('|') && i + 1 < lines.length && isMarkdownTableSeparator(lines[i + 1])) {
      flushParagraph();
      const headers = parseMarkdownPipeRow(trimmed);
      const colCount = headers.length;
      const bodyRows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes('|')) {
        const parsedRow = parseMarkdownPipeRow(lines[i]);
        while (parsedRow.length < colCount) parsedRow.push('');
        bodyRows.push(parsedRow.slice(0, colCount));
        i++;
      }
      blocks.push({
        id: uid('blk'),
        type: 'table',
        headers,
        rows: bodyRows.length > 0 ? bodyRows : [Array(colCount).fill('')],
      });
      continue;
    }

    if (
      /^\|.+\|$/.test(trimmed) &&
      i + 1 < lines.length &&
      /^\|.+\|$/.test(lines[i + 1].trim())
    ) {
      flushParagraph();
      const headers = parseMarkdownPipeRow(trimmed);
      const colCount = Math.max(headers.length, 2);
      while (headers.length < colCount) headers.push('');
      const bodyRows: string[][] = [];
      i += 1;
      while (i < lines.length && /^\|.+\|$/.test(lines[i].trim())) {
        const parsedRow = parseMarkdownPipeRow(lines[i]);
        while (parsedRow.length < colCount) parsedRow.push('');
        bodyRows.push(parsedRow.slice(0, colCount));
        i++;
      }
      blocks.push({
        id: uid('blk'),
        type: 'table',
        headers,
        rows: bodyRows.length > 0 ? bodyRows : [Array(colCount).fill('')],
      });
      continue;
    }

    if (trimmed.startsWith('> ')) {
      flushParagraph();
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push({
        id: uid('blk'),
        type: 'quote',
        content: quoteLines.join('\n'),
      });
      continue;
    }

    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      flushParagraph();
      const isNumbered = /^\d+\.\s+/.test(trimmed);
      const items: string[] = [];
      while (
        i < lines.length &&
        (isNumbered ? /^\d+\.\s+/.test(lines[i].trim()) : /^[-*]\s+/.test(lines[i].trim()))
      ) {
        items.push(lines[i].trim().replace(/^([-*]|\d+\.)\s+/, ''));
        i++;
      }
      blocks.push({
        id: uid('blk'),
        type: 'list',
        listStyle: isNumbered ? 'numbered' : 'bullet',
        items,
      });
      continue;
    }

    paragraphBuffer.push(trimmed);
    i++;
  }
  flushParagraph();

  return buildDocumentShell(title, blocks);
}

/**
 * Attempts to convert raw multi-line text (tabs, pipes, semicolons, or multi-space columns)
 * into a native Partition table block. Returns null if text is not tabular.
 */
export function tryParseTextAsTable(rawText: string): PartitionBlock | null {
  const cleanText = rawText
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  const lines = cleanText
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) return null;

  // 1. Pipe-delimited lines
  const pipeLines = lines.filter((l) => l.includes('|'));
  if (pipeLines.length >= 2 && pipeLines.length >= lines.length * 0.7) {
    const filtered = pipeLines.filter((l) => !isMarkdownTableSeparator(l));
    if (filtered.length >= 2) {
      const matrix = filtered.map((l) => parseMarkdownPipeRow(l));
      const maxCols = Math.max(...matrix.map((r) => r.length));
      if (maxCols >= 2) {
        const norm = matrix.map((r) => [...r, ...Array(maxCols - r.length).fill('')]);
        return { id: uid('blk'), type: 'table', headers: norm[0], rows: norm.slice(1) };
      }
    }
  }

  // 2. Tab-delimited lines
  const tabLines = lines.filter((l) => l.includes('\t'));
  if (tabLines.length >= 2 && tabLines.length >= lines.length * 0.7) {
    const matrix = tabLines.map((l) => l.split('\t').map((c) => c.trim()));
    const maxCols = Math.max(...matrix.map((r) => r.length));
    if (maxCols >= 2) {
      const norm = matrix.map((r) => [...r, ...Array(maxCols - r.length).fill('')]);
      return { id: uid('blk'), type: 'table', headers: norm[0], rows: norm.slice(1) };
    }
  }

  // 3. Multi-space (2+ spaces) aligned columns
  const spaceSplitMatrix = lines.map((l) => l.trim().split(/\s{2,}/).map((c) => c.trim()));
  const multiColCount = spaceSplitMatrix.filter((r) => r.length >= 2).length;
  if (multiColCount >= 2 && multiColCount >= lines.length * 0.7) {
    const maxCols = Math.max(...spaceSplitMatrix.map((r) => r.length));
    if (maxCols >= 2) {
      const norm = spaceSplitMatrix.map((r) => [...r, ...Array(maxCols - r.length).fill('')]);
      return { id: uid('blk'), type: 'table', headers: norm[0], rows: norm.slice(1) };
    }
  }

  // 4. Semicolon-delimited (CSV FR)
  const semiLines = lines.filter((l) => l.includes(';'));
  if (semiLines.length >= 2 && semiLines.length === lines.length) {
    const matrix = semiLines.map((l) => l.split(';').map((c) => c.trim()));
    const maxCols = Math.max(...matrix.map((r) => r.length));
    if (maxCols >= 2) {
      const norm = matrix.map((r) => [...r, ...Array(maxCols - r.length).fill('')]);
      return { id: uid('blk'), type: 'table', headers: norm[0], rows: norm.slice(1) };
    }
  }

  return null;
}

/**
 * Scans an entire document for malformed/unconverted text tables and converts them
 * into native structured table blocks. Returns updated blocks and count of repairs.
 */
export function repairDocumentTables(blocks: PartitionBlock[]): {
  blocks: PartitionBlock[];
  repairedCount: number;
} {
  let repairedCount = 0;
  const nextBlocks: PartitionBlock[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];

    // Single paragraph containing multi-line tabular text
    if (b.type === 'paragraph' && b.content) {
      const table = tryParseTextAsTable(b.content);
      if (table) {
        nextBlocks.push(table);
        repairedCount++;
        continue;
      }
    }

    // List whose items look like pipe or tab rows
    if (b.type === 'list' && b.items && b.items.length >= 2) {
      const table = tryParseTextAsTable(b.items.join('\n'));
      if (table) {
        nextBlocks.push(table);
        repairedCount++;
        continue;
      }
    }

    // Consecutive paragraphs each representing a single row (e.g. `Col1 | Col2` across paragraphs)
    if (
      b.type === 'paragraph' &&
      b.content &&
      (b.content.includes('|') || b.content.includes('\t') || /\s{3,}/.test(b.content))
    ) {
      const run: string[] = [b.content];
      let j = i + 1;
      while (
        j < blocks.length &&
        blocks[j].type === 'paragraph' &&
        blocks[j].content &&
        (blocks[j].content!.includes('|') ||
          blocks[j].content!.includes('\t') ||
          /\s{3,}/.test(blocks[j].content!))
      ) {
        run.push(blocks[j].content!);
        j++;
      }
      if (run.length >= 2) {
        const table = tryParseTextAsTable(run.join('\n'));
        if (table) {
          nextBlocks.push(table);
          repairedCount++;
          i = j - 1;
          continue;
        }
      }
    }

    nextBlocks.push(b);
  }

  return { blocks: nextBlocks, repairedCount };
}

function parsePlainTextToDocument(filename: string, rawText: string): PartitionDocument {
  const title = filename.replace(/\.txt$/i, '') || 'Document texte';
  const chunks = rawText.replace(/\r\n/g, '\n').split(/\n{2,}/);
  const blocks: PartitionBlock[] = [];

  chunks.forEach((chunk) => {
    const rawLines = chunk.split('\n').filter((l) => l.trim().length > 0);
    if (rawLines.length === 0) return;

    const tableCandidate = tryParseTextAsTable(rawLines.join('\n'));
    if (tableCandidate) {
      blocks.push(tableCandidate);
      return;
    }

    const lines = rawLines.map((l) => l.trim());
    const allBullets = lines.every((l) => /^[-*•]\s+/.test(l));
    const allNumbered = lines.every((l) => /^\d+[.)]\s+/.test(l));

    if (allBullets || allNumbered) {
      blocks.push({
        id: uid('blk'),
        type: 'list',
        listStyle: allNumbered ? 'numbered' : 'bullet',
        items: lines.map((l) => l.replace(/^([-*•]|\d+[.)])\s+/, '')),
      });
    } else if (lines.length === 1 && lines[0].length <= 80 && !/[.!?]$/.test(lines[0])) {
      blocks.push({
        id: uid('blk'),
        type: 'heading',
        level: 2,
        content: lines[0],
      });
    } else {
      blocks.push({
        id: uid('blk'),
        type: 'paragraph',
        content: lines.join(' '),
      });
    }
  });

  return buildDocumentShell(title, blocks);
}

interface PdfCellSegment {
  x: number;
  endX: number;
  text: string;
}

interface PdfRow {
  page: number;
  y: number;
  text: string;
  maxFontSize: number;
  cells: PdfCellSegment[];
}

function buildTableFromPdfRows(rows: PdfRow[]): PartitionBlock | null {
  if (rows.length < 2) return null;

  // Cluster column bands using horizontal interval overlap + start/center proximity
  // so left-, center-, and right-aligned columns stay cleanly grouped.
  const colBands: { minX: number; maxX: number; center: number }[] = [];
  const allCells = rows
    .flatMap((r) => r.cells)
    .sort((a, b) => a.x - b.x);

  for (const cell of allCells) {
    const cellCenter = (cell.x + cell.endX) / 2;
    let matchedBand = colBands.find(
      (b) =>
        (cell.x <= b.maxX + 10 && cell.endX >= b.minX - 10) ||
        Math.abs(cell.x - b.minX) < 26 ||
        Math.abs(cellCenter - b.center) < 24
    );
    if (!matchedBand) {
      matchedBand = { minX: cell.x, maxX: cell.endX, center: cellCenter };
      colBands.push(matchedBand);
      colBands.sort((a, b) => a.minX - b.minX);
    } else {
      matchedBand.minX = Math.min(matchedBand.minX, cell.x);
      matchedBand.maxX = Math.max(matchedBand.maxX, cell.endX);
      matchedBand.center = (matchedBand.minX + matchedBand.maxX) / 2;
    }
  }

  if (colBands.length < 2) return null;

  const matrix = rows.map((row) => {
    const out = Array(colBands.length).fill('');
    row.cells.forEach((cell) => {
      const cellCenter = (cell.x + cell.endX) / 2;
      let bestIdx = 0;
      let bestScore = Infinity;
      colBands.forEach((band, idx) => {
        const overlaps = cell.x <= band.maxX + 10 && cell.endX >= band.minX - 10;
        const dist = overlaps
          ? Math.abs(cellCenter - band.center) * 0.25
          : Math.min(Math.abs(cell.x - band.minX), Math.abs(cellCenter - band.center)) + 100;
        if (dist < bestScore) {
          bestScore = dist;
          bestIdx = idx;
        }
      });
      out[bestIdx] = out[bestIdx] ? `${out[bestIdx]} ${cell.text}` : cell.text;
    });
    return out;
  });

  const headers = matrix[0];
  const body = matrix.slice(1);
  return {
    id: uid('blk'),
    type: 'table',
    headers,
    rows: body.length > 0 ? body : [Array(headers.length).fill('')],
  };
}

async function parsePdfFileToDocument(file: File): Promise<PartitionDocument> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const allRows: PdfRow[] = [];
  const fontSizes: number[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const rowsMap = new Map<
      number,
      { x: number; width: number; str: string; size: number }[]
    >();

    for (const rawItem of content.items) {
      if (!('str' in rawItem) || !rawItem.str.trim()) continue;
      const transform = rawItem.transform;
      const yBucket = Math.round(transform[5] / 3.5) * 3.5;
      const x = transform[4];
      const size = Math.max(Math.abs(transform[0]), Math.abs(transform[3]), rawItem.height || 11);
      const width = rawItem.width || rawItem.str.length * size * 0.5;
      fontSizes.push(size);

      const existing = rowsMap.get(yBucket) ?? [];
      existing.push({ x, width, str: rawItem.str, size });
      rowsMap.set(yBucket, existing);
    }

    const sortedYs = Array.from(rowsMap.keys()).sort((a, b) => b - a);
    for (const y of sortedYs) {
      const spans = (rowsMap.get(y) ?? []).sort((a, b) => a.x - b.x);
      if (spans.length === 0) continue;

      let cells: PdfCellSegment[] = [];
      let currentCell: PdfCellSegment = {
        x: spans[0].x,
        endX: spans[0].x + spans[0].width,
        text: spans[0].str.trim(),
      };

      for (let sIdx = 1; sIdx < spans.length; sIdx++) {
        const sp = spans[sIdx];
        const gap = sp.x - currentCell.endX;
        const threshold = Math.max(10, sp.size * 1.25);

        if (gap >= threshold) {
          if (currentCell.text) cells.push(currentCell);
          currentCell = {
            x: sp.x,
            endX: sp.x + sp.width,
            text: sp.str.trim(),
          };
        } else {
          currentCell.text = `${currentCell.text} ${sp.str.trim()}`.replace(/\s+/g, ' ').trim();
          currentCell.endX = Math.max(currentCell.endX, sp.x + sp.width);
        }
      }
      if (currentCell.text) cells.push(currentCell);

      // If PDF row used explicit vertical pipe characters inside a single merged line, split cleanly
      const mergedLine = cells.map((c) => c.text).join(' ').trim();
      if (cells.length === 1 && mergedLine.includes('|') && mergedLine.split('|').length >= 2) {
        const pipeParts = parseMarkdownPipeRow(mergedLine);
        if (pipeParts.length >= 2) {
          cells = pipeParts.map((part, pIdx) => ({
            x: spans[0].x + pIdx * 100,
            endX: spans[0].x + pIdx * 100 + 80,
            text: part,
          }));
        }
      }

      const fullText = cells.map((c) => c.text).join(' ').trim();
      if (!fullText) continue;
      const maxFontSize = Math.max(...spans.map((s) => s.size));

      allRows.push({ page: pageNum, y, text: fullText, maxFontSize, cells });
    }
  }

  const sortedSizes = [...fontSizes].sort((a, b) => a - b);
  const medianSize = sortedSizes[Math.floor(sortedSizes.length / 2)] || 11;

  let docTitle = file.name.replace(/\.pdf$/i, '') || 'PDF Importé';
  const blocks: PartitionBlock[] = [];
  let paragraphBuf: string[] = [];
  let listBuf: { style: 'bullet' | 'numbered'; items: string[] } | null = null;
  let capturedTitle = false;

  const flushParagraph = () => {
    if (paragraphBuf.length > 0) {
      blocks.push({
        id: uid('blk'),
        type: 'paragraph',
        content: paragraphBuf.join(' ').trim(),
      });
      paragraphBuf = [];
    }
  };

  const flushList = () => {
    if (listBuf && listBuf.items.length > 0) {
      blocks.push({
        id: uid('blk'),
        type: 'list',
        listStyle: listBuf.style,
        items: listBuf.items,
      });
      listBuf = null;
    }
  };

  let idx = 0;
  while (idx < allRows.length) {
    const row = allRows[idx];
    const text = row.text;
    const isBullet = /^[•●▪◦\-*]\s+/.test(text);
    const isNumbered = /^\d+[.)]\s+/.test(text);
    const isLargeHeading = row.maxFontSize >= medianSize * 1.28 && text.length < 130;
    const isMediumHeading = row.maxFontSize >= medianSize * 1.13 && text.length < 110;

    if (!capturedTitle && isLargeHeading) {
      docTitle = text;
      capturedTitle = true;
      idx++;
      continue;
    }

    // Detect consecutive multi-column table rows (2+ aligned cells across 2+ consecutive lines)
    if (row.cells.length >= 2 && !isBullet && !isLargeHeading) {
      const tableRun: PdfRow[] = [row];
      let k = idx + 1;
      while (
        k < allRows.length &&
        allRows[k].page === row.page &&
        allRows[k].cells.length >= 2 &&
        !/^[•●▪◦\-*]\s+/.test(allRows[k].text)
      ) {
        tableRun.push(allRows[k]);
        k++;
      }

      if (tableRun.length >= 2) {
        const tableBlock = buildTableFromPdfRows(tableRun);
        if (tableBlock) {
          flushParagraph();
          flushList();
          blocks.push(tableBlock);
          idx = k;
          continue;
        }
      }
    }

    if (isLargeHeading || isMediumHeading) {
      flushParagraph();
      flushList();
      blocks.push({
        id: uid('blk'),
        type: 'heading',
        level: isLargeHeading ? 1 : 2,
        content: text,
      });
      idx++;
      continue;
    }

    if (isBullet || isNumbered) {
      flushParagraph();
      const style: 'bullet' | 'numbered' = isNumbered ? 'numbered' : 'bullet';
      const cleaned = text.replace(/^([•●▪◦\-*]|\d+[.)])\s+/, '').trim();
      if (!listBuf || listBuf.style !== style) {
        flushList();
        listBuf = { style, items: [cleaned] };
      } else {
        listBuf.items.push(cleaned);
      }
      idx++;
      continue;
    }

    flushList();
    paragraphBuf.push(text);
    if (/[.!?…:]$/.test(text) && text.length < 72) {
      flushParagraph();
    }
    idx++;
  }

  flushList();
  flushParagraph();

  const subtitle = `PDF · ${pdf.numPages} page${pdf.numPages > 1 ? 's' : ''}`;
  return buildDocumentShell(docTitle, blocks, subtitle);
}

async function parseDocxFileToDocument(file: File): Promise<PartitionDocument> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  const fallbackTitle = file.name.replace(/\.docx?$/i, '') || 'Document Word';
  return parseHtmlStringToDocument(fallbackTitle, result.value);
}

export async function importAnyFileToDocument(file: File): Promise<PartitionDocument> {
  const lower = file.name.toLowerCase();
  const now = new Date().toISOString();

  if (lower.endsWith('.pdf')) {
    return parsePdfFileToDocument(file);
  }

  if (lower.endsWith('.docx')) {
    return parseDocxFileToDocument(file);
  }

  const rawText = await file.text();

  if (lower.endsWith('.partition') || lower.endsWith('.json')) {
    const parsed = JSON.parse(rawText);
    const candidate = parsed?.format === 'orchestra.partition' ? parsed.document : parsed;
    if (!candidate || typeof candidate.title !== 'string' || !Array.isArray(candidate.blocks)) {
      throw new Error('Invalid .partition structure');
    }
    return {
      ...candidate,
      id: uid('doc'),
      folderId: null,
      createdAt: candidate.createdAt || now,
      updatedAt: now,
    };
  }

  if (lower.endsWith('.html') || lower.endsWith('.htm')) {
    const fallbackTitle = file.name.replace(/\.html?$/i, '') || 'Document HTML';
    return parseHtmlStringToDocument(fallbackTitle, rawText);
  }

  if (lower.endsWith('.md') || lower.endsWith('.markdown')) {
    return parseMarkdownToDocument(file.name, rawText);
  }

  if (isCodeFilename(file.name)) {
    const detectedLang = detectCodeLanguage(file.name, rawText);
    const title = file.name;
    return buildDocumentShell(
      title,
      [
        {
          id: uid('blk'),
          type: 'code',
          codeFilename: file.name,
          codeLanguage: detectedLang,
          content: rawText,
        },
      ],
      `${detectedLang.toUpperCase()} · ${rawText.split('\n').length} lines`
    );
  }

  return parsePlainTextToDocument(file.name, rawText);
}
