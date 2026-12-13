import { uid } from '../data/templates';
import {
  AppThemeMode,
  Language,
  PartitionBlock,
  PartitionDocument,
  PartitionExportEnvelope,
} from '../types/partition';
import { isCodeFilename } from './codeHighlighter';
import { buildDocumentShell, getTableParts, importAnyFileToDocument } from './documentImporter';
import {
  buildDocxBlob,
  buildStandaloneHtmlString,
  documentToMarkdown,
  downloadBlob,
  downloadFile,
  slugifyFilename,
} from './exporters';

export type ConverterSourceFormat =
  | 'pdf'
  | 'docx'
  | 'md'
  | 'html'
  | 'txt'
  | 'json'
  | 'csv'
  | 'xml'
  | 'yaml'
  | 'rtf'
  | 'partition'
  | 'code';

export type ConverterTargetFormat =
  | 'pdf'
  | 'docx'
  | 'md'
  | 'html'
  | 'txt'
  | 'json'
  | 'csv'
  | 'xml'
  | 'partition';

export const TARGET_FORMATS: {
  id: ConverterTargetFormat;
  label: string;
  ext: string;
  mime: string;
}[] = [
  { id: 'pdf', label: 'PDF', ext: 'pdf', mime: 'application/pdf' },
  { id: 'docx', label: 'DOCX', ext: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  { id: 'md', label: 'Markdown', ext: 'md', mime: 'text/markdown;charset=utf-8' },
  { id: 'html', label: 'HTML', ext: 'html', mime: 'text/html;charset=utf-8' },
  { id: 'txt', label: 'TXT', ext: 'txt', mime: 'text/plain;charset=utf-8' },
  { id: 'json', label: 'JSON', ext: 'json', mime: 'application/json;charset=utf-8' },
  { id: 'csv', label: 'CSV', ext: 'csv', mime: 'text/csv;charset=utf-8' },
  { id: 'xml', label: 'XML', ext: 'xml', mime: 'application/xml;charset=utf-8' },
  { id: 'partition', label: '.partition', ext: 'partition', mime: 'application/json;charset=utf-8' },
];

const UNSUPPORTED_BINARY_EXTENSIONS = new Set([
  'mp4', 'mov', 'avi', 'mkv', 'webm', 'wmv', 'flv',
  'mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a',
  'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz',
  'exe', 'dll', 'so', 'dylib', 'dmg', 'iso', 'apk', 'bin',
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'ico', 'tiff', 'psd', 'ai',
  'woff', 'woff2', 'ttf', 'otf', 'eot',
  'xlsx', 'xls', 'pptx', 'ppt', 'doc',
]);

export class BinaryNotConvertibleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BinaryNotConvertibleError';
  }
}

function stripTagsPlain(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .trim();
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function detectSourceFormat(filename: string): ConverterSourceFormat {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return 'pdf';
  if (lower.endsWith('.docx')) return 'docx';
  if (lower.endsWith('.partition')) return 'partition';
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) return 'md';
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.csv') || lower.endsWith('.tsv')) return 'csv';
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.xml')) return 'xml';
  if (lower.endsWith('.yaml') || lower.endsWith('.yml')) return 'yaml';
  if (lower.endsWith('.rtf')) return 'rtf';
  if (isCodeFilename(filename)) return 'code';
  return 'txt';
}

function parseCsvMatrix(raw: string): string[][] {
  const cleaned = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  const firstLine = cleaned.split('\n')[0] ?? '';
  const commaCount = (firstLine.match(/,/g) ?? []).length;
  const semiCount = (firstLine.match(/;/g) ?? []).length;
  const tabCount = (firstLine.match(/\t/g) ?? []).length;
  const delimiter =
    tabCount >= commaCount && tabCount >= semiCount && tabCount > 0
      ? '\t'
      : semiCount > commaCount
      ? ';'
      : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);

  const maxCols = Math.max(...rows.map((r) => r.length), 1);
  return rows.map((r) => [...r, ...Array(maxCols - r.length).fill('')]);
}

function parseCsvToDocument(filename: string, raw: string): PartitionDocument {
  const title = filename.replace(/\.(csv|tsv)$/i, '') || 'Tableau CSV';
  const matrix = parseCsvMatrix(raw);
  if (matrix.length === 0) {
    return buildDocumentShell(title, [{ id: uid('blk'), type: 'paragraph', content: '' }]);
  }
  const headers = matrix[0];
  const rows = matrix.length > 1 ? matrix.slice(1) : [Array(headers.length).fill('')];
  return buildDocumentShell(
    title,
    [
      {
        id: uid('blk'),
        type: 'table',
        headers,
        rows,
      },
    ],
    `CSV · ${rows.length} × ${headers.length}`
  );
}

function parseJsonToDocument(filename: string, raw: string): PartitionDocument {
  const parsed = JSON.parse(raw);
  const candidate = parsed?.format === 'orchestra.partition' ? parsed.document : parsed;
  if (candidate && typeof candidate.title === 'string' && Array.isArray(candidate.blocks)) {
    const now = new Date().toISOString();
    return {
      ...candidate,
      id: uid('doc'),
      folderId: null,
      createdAt: candidate.createdAt || now,
      updatedAt: now,
    };
  }

  const title = filename.replace(/\.json$/i, '') || 'Données JSON';
  const blocks: PartitionBlock[] = [];

  if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object' && parsed[0] !== null) {
    const keys = Array.from(
      parsed.reduce<Set<string>>((acc, item) => {
        if (item && typeof item === 'object') {
          Object.keys(item).forEach((k) => acc.add(k));
        }
        return acc;
      }, new Set<string>())
    );
    if (keys.length > 0) {
      const rows = parsed.map((item) =>
        keys.map((k) => {
          const val = item?.[k];
          if (val === null || val === undefined) return '';
          return typeof val === 'object' ? JSON.stringify(val) : String(val);
        })
      );
      blocks.push({ id: uid('blk'), type: 'table', headers: keys, rows });
      return buildDocumentShell(title, blocks, `JSON · ${rows.length} entrées`);
    }
  }

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const entries = Object.entries(parsed);
    if (entries.length > 0) {
      blocks.push({
        id: uid('blk'),
        type: 'table',
        headers: ['Clé', 'Valeur'],
        rows: entries.map(([k, v]) => [
          k,
          v === null || v === undefined
            ? ''
            : typeof v === 'object'
            ? JSON.stringify(v)
            : String(v),
        ]),
      });
    }
  }

  blocks.push({
    id: uid('blk'),
    type: 'code',
    codeLanguage: 'json',
    codeFilename: filename,
    content: JSON.stringify(parsed, null, 2),
  });

  return buildDocumentShell(title, blocks, 'JSON');
}

function parseXmlToDocument(filename: string, raw: string): PartitionDocument {
  const title = filename.replace(/\.xml$/i, '') || 'Document XML';
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(raw, 'application/xml');
  const parseError = xmlDoc.querySelector('parsererror');
  if (parseError || !xmlDoc.documentElement) {
    return buildDocumentShell(
      title,
      [{ id: uid('blk'), type: 'code', codeLanguage: 'xml', codeFilename: filename, content: raw }],
      'XML'
    );
  }

  const root = xmlDoc.documentElement;
  const blocks: PartitionBlock[] = [];
  const docTitle = root.getAttribute('title') || root.querySelector(':scope > title')?.textContent?.trim() || title;

  // Look for repeated child nodes with nested columns (e.g. <rows><row><col>...)
  const children = Array.from(root.children);
  const tagCounts = new Map<string, Element[]>();
  children.forEach((el) => {
    const list = tagCounts.get(el.tagName) ?? [];
    list.push(el);
    tagCounts.set(el.tagName, list);
  });

  let handledAsUniformTable = false;
  if (children.length >= 2 && tagCounts.size === 1) {
    const firstGroup = Array.from(tagCounts.values())[0];
    const colKeys = Array.from(
      firstGroup.reduce<Set<string>>((acc, el) => {
        Array.from(el.children).forEach((c) => acc.add(c.tagName));
        return acc;
      }, new Set<string>())
    );
    if (colKeys.length >= 2) {
      blocks.push({
        id: uid('blk'),
        type: 'table',
        headers: colKeys,
        rows: firstGroup.map((el) =>
          colKeys.map((k) => el.querySelector(`:scope > ${k}`)?.textContent?.trim() ?? '')
        ),
      });
      handledAsUniformTable = true;
    }
  }

  if (!handledAsUniformTable) {
    children.forEach((el) => {
      if (el.tagName === 'table' || el.tagName === 'table-block') {
        const rowEls = Array.from(el.querySelectorAll('row, tr'));
        if (rowEls.length > 0) {
          const matrix = rowEls.map((r) =>
            Array.from(r.children).map((c) => (c.textContent ?? '').trim())
          );
          if (matrix.length > 0 && matrix[0].length > 0) {
            blocks.push({
              id: uid('blk'),
              type: 'table',
              headers: matrix[0],
              rows: matrix.slice(1),
            });
            return;
          }
        }
      }
      if (el.children.length === 0) {
        const txt = (el.textContent ?? '').trim();
        if (txt) {
          blocks.push({
            id: uid('blk'),
            type: el.tagName.toLowerCase().includes('heading') ? 'heading' : 'paragraph',
            level: 2,
            content: el.tagName.toLowerCase().includes('heading') ? txt : `${el.tagName}: ${txt}`,
          });
        }
      } else {
        blocks.push({
          id: uid('blk'),
          type: 'heading',
          level: 2,
          content: el.tagName,
        });
        const kvRows = Array.from(el.children).map((c) => [c.tagName, (c.textContent ?? '').trim()]);
        if (kvRows.length > 0) {
          blocks.push({ id: uid('blk'), type: 'table', headers: ['Champ', 'Valeur'], rows: kvRows });
        }
      }
    });
  }

  if (blocks.length === 0) {
    blocks.push({ id: uid('blk'), type: 'code', codeLanguage: 'xml', codeFilename: filename, content: raw });
  }

  return buildDocumentShell(docTitle, blocks, 'XML');
}

function parseYamlToDocument(filename: string, raw: string): PartitionDocument {
  const title = filename.replace(/\.(yaml|yml)$/i, '') || 'Configuration YAML';
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const kvRows: string[][] = [];
  const bullets: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed === '---') continue;
    if (/^-\s+/.test(trimmed)) {
      bullets.push(trimmed.replace(/^-\s+/, ''));
      continue;
    }
    const kvMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/);
    if (kvMatch) {
      kvRows.push([kvMatch[1], kvMatch[2].replace(/^['"]|['"]$/g, '') || '—']);
    }
  }

  const blocks: PartitionBlock[] = [];
  if (kvRows.length >= 2) {
    blocks.push({ id: uid('blk'), type: 'table', headers: ['Clé', 'Valeur'], rows: kvRows });
  }
  if (bullets.length > 0) {
    blocks.push({ id: uid('blk'), type: 'list', listStyle: 'bullet', items: bullets });
  }
  blocks.push({
    id: uid('blk'),
    type: 'code',
    codeLanguage: 'yaml',
    codeFilename: filename,
    content: raw,
  });

  return buildDocumentShell(title, blocks, 'YAML');
}

function parseRtfToDocument(filename: string, raw: string): PartitionDocument {
  const title = filename.replace(/\.rtf$/i, '') || 'Document RTF';

  // Decode RTF hex escapes \'hh and Unicode \uN?
  let decoded = raw
    .replace(/\\par[d]?/g, '\n')
    .replace(/\\line/g, '\n')
    .replace(/\\tab/g, '\t')
    .replace(/\\u(-?\d+)\??/g, (_, num) => {
      const code = parseInt(num, 10);
      return String.fromCharCode(code < 0 ? 65536 + code : code);
    })
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    // Remove invisible destination groups
    .replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|pict|object)[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '')
    // Convert RTF table cells/rows into tab/newline markers
    .replace(/\\cell\b/g, '\t')
    .replace(/\\row\b/g, '\n')
    // Strip remaining control words & braces
    .replace(/\\[a-zA-Z]+-?\d*\s?/g, '')
    .replace(/[{}]/g, '');

  const paragraphs = decoded
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const blocks: PartitionBlock[] = paragraphs.map((p) => {
    if (p.includes('\t') && p.includes('\n')) {
      const rows = p
        .split('\n')
        .map((r) => r.split('\t').map((c) => c.trim()))
        .filter((r) => r.some(Boolean));
      if (rows.length >= 2 && rows[0].length >= 2) {
        return { id: uid('blk'), type: 'table', headers: rows[0], rows: rows.slice(1) };
      }
    }
    return { id: uid('blk'), type: 'paragraph', content: p.replace(/\n+/g, ' ').trim() };
  });

  return buildDocumentShell(title, blocks, 'RTF');
}

export interface ParsedConverterInput {
  fileName: string;
  sourceFormat: ConverterSourceFormat;
  document: PartitionDocument;
  rawPreview: string;
  tableCount: number;
  blockCount: number;
}

export async function parseInputFileForConverter(
  file: File,
  lang: Language
): Promise<ParsedConverterInput> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (UNSUPPORTED_BINARY_EXTENSIONS.has(ext)) {
    throw new BinaryNotConvertibleError(
      lang === 'fr'
        ? `Le fichier « ${file.name} » (.${ext}) est un format binaire ou média non convertible en texte structuré.`
        : lang === 'zh'
        ? `文件“${file.name}”(.${ext}) 为二进制或媒体格式，不支持直接转换为结构化文档。`
        : `File "${file.name}" (.${ext}) is a binary or media format that cannot be converted into structured text.`
    );
  }

  const sourceFormat = detectSourceFormat(file.name);

  if (sourceFormat === 'pdf' || sourceFormat === 'docx' || sourceFormat === 'md' || sourceFormat === 'html' || sourceFormat === 'partition' || sourceFormat === 'code') {
    const doc = await importAnyFileToDocument(file);
    const rawPreview =
      sourceFormat === 'code'
        ? doc.blocks.find((b) => b.type === 'code')?.content ?? ''
        : documentToMarkdown(doc);
    return {
      fileName: file.name,
      sourceFormat,
      document: doc,
      rawPreview,
      tableCount: doc.blocks.filter((b) => b.type === 'table').length,
      blockCount: doc.blocks.length,
    };
  }

  // Sniff first 2KB for raw binary null bytes
  const headSlice = await file.slice(0, 2048).arrayBuffer();
  const bytes = new Uint8Array(headSlice);
  let zeroCount = 0;
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] === 0) zeroCount++;
  }
  if (zeroCount > 4) {
    throw new BinaryNotConvertibleError(
      lang === 'fr'
        ? `Le fichier « ${file.name} » contient des données binaires non lisibles.`
        : lang === 'zh'
        ? `文件“${file.name}”包含不可读取的二进制内容。`
        : `File "${file.name}" contains non-text binary data.`
    );
  }

  const rawText = await file.text();
  let doc: PartitionDocument;

  switch (sourceFormat) {
    case 'csv':
      doc = parseCsvToDocument(file.name, rawText);
      break;
    case 'json':
      doc = parseJsonToDocument(file.name, rawText);
      break;
    case 'xml':
      doc = parseXmlToDocument(file.name, rawText);
      break;
    case 'yaml':
      doc = parseYamlToDocument(file.name, rawText);
      break;
    case 'rtf':
      doc = parseRtfToDocument(file.name, rawText);
      break;
    default:
      doc = await importAnyFileToDocument(file);
      break;
  }

  return {
    fileName: file.name,
    sourceFormat,
    document: doc,
    rawPreview: rawText.slice(0, 12000),
    tableCount: doc.blocks.filter((b) => b.type === 'table').length,
    blockCount: doc.blocks.length,
  };
}

function documentToPlainTextString(doc: PartitionDocument): string {
  const lines: string[] = [doc.title];
  if (doc.subtitle) lines.push(doc.subtitle);
  lines.push('');

  for (const b of doc.blocks) {
    switch (b.type) {
      case 'heading':
        lines.push(stripTagsPlain(b.content ?? '').toUpperCase());
        lines.push('');
        break;
      case 'paragraph':
        lines.push(stripTagsPlain(b.content ?? ''));
        lines.push('');
        break;
      case 'callout':
        lines.push(`[${b.calloutTitle || b.calloutVariant || 'Note'}] ${stripTagsPlain(b.content ?? '')}`);
        lines.push('');
        break;
      case 'quote':
        lines.push(`"${stripTagsPlain(b.content ?? '')}"`);
        lines.push('');
        break;
      case 'list':
        (b.items ?? []).forEach((it, idx) =>
          lines.push(`${b.listStyle === 'numbered' ? `${idx + 1}.` : '•'} ${stripTagsPlain(it)}`)
        );
        lines.push('');
        break;
      case 'table': {
        const { headers, rows } = getTableParts(b);
        lines.push(headers.map(stripTagsPlain).join('\t'));
        rows.forEach((r) => lines.push(r.map(stripTagsPlain).join('\t')));
        lines.push('');
        break;
      }
      case 'code':
        lines.push(b.content ?? '');
        lines.push('');
        break;
      case 'quiz':
        lines.push(b.quizTitle || 'QCM');
        (b.quizQuestions ?? []).forEach((q, idx) => {
          lines.push(`${idx + 1}. ${q.question}`);
          q.options.forEach((o, oIdx) => lines.push(`  ${String.fromCharCode(65 + oIdx)}) ${o}`));
        });
        lines.push('');
        break;
      case 'columns':
        lines.push(`${b.leftTitle || 'Col 1'}: ${stripTagsPlain(b.leftContent ?? '')}`);
        lines.push(`${b.rightTitle || 'Col 2'}: ${stripTagsPlain(b.rightContent ?? '')}`);
        lines.push('');
        break;
      case 'divider':
        lines.push('---');
        lines.push('');
        break;
    }
  }
  return lines.join('\n').trim() + '\n';
}

function documentToCsvString(doc: PartitionDocument): string {
  const escapeCell = (val: string) => {
    const plain = stripTagsPlain(val).replace(/\r?\n/g, ' ');
    return /[",;\n]/.test(plain) ? `"${plain.replace(/"/g, '""')}"` : plain;
  };

  const tables = doc.blocks.filter((b) => b.type === 'table');
  if (tables.length > 0) {
    const out: string[] = [];
    tables.forEach((tbl, idx) => {
      const { headers, rows } = getTableParts(tbl);
      if (tables.length > 1) out.push(`# Table ${idx + 1}`);
      out.push(headers.map(escapeCell).join(','));
      rows.forEach((r) => out.push(r.map(escapeCell).join(',')));
      out.push('');
    });
    return out.join('\n').trim() + '\n';
  }

  // Convert structured non-table blocks into a clean 2-column CSV
  const rows: string[] = ['Type,Content'];
  doc.blocks.forEach((b) => {
    if (b.type === 'list') {
      (b.items ?? []).forEach((it) => rows.push(`${escapeCell('list')},${escapeCell(it)}`));
    } else if (b.type === 'code') {
      rows.push(`${escapeCell(`code:${b.codeLanguage || 'text'}`)},${escapeCell(b.content ?? '')}`);
    } else if (b.content) {
      rows.push(`${escapeCell(b.type)},${escapeCell(b.content)}`);
    }
  });
  return rows.join('\n') + '\n';
}

function documentToJsonString(doc: PartitionDocument): string {
  const tables = doc.blocks.filter((b) => b.type === 'table');
  if (tables.length === 1 && doc.blocks.length <= 2) {
    const { headers, rows } = getTableParts(tables[0]);
    const records = rows.map((r) => {
      const obj: Record<string, string> = {};
      headers.forEach((h, idx) => {
        obj[h || `col_${idx + 1}`] = r[idx] ?? '';
      });
      return obj;
    });
    return JSON.stringify(records, null, 2);
  }
  return JSON.stringify(
    {
      title: doc.title,
      subtitle: doc.subtitle,
      blocks: doc.blocks.map((b) => ({
        type: b.type,
        ...(b.level ? { level: b.level } : {}),
        ...(b.content ? { content: stripTagsPlain(b.content) } : {}),
        ...(b.items ? { items: b.items } : {}),
        ...(b.headers ? { headers: b.headers, rows: b.rows } : {}),
        ...(b.codeLanguage ? { codeLanguage: b.codeLanguage } : {}),
        ...(b.quizQuestions ? { quizQuestions: b.quizQuestions } : {}),
      })),
    },
    null,
    2
  );
}

function documentToXmlString(doc: PartitionDocument): string {
  const lines: string[] = ['<?xml version="1.0" encoding="UTF-8"?>', `<document title="${escapeXml(doc.title)}">`];
  if (doc.subtitle) lines.push(`  <subtitle>${escapeXml(doc.subtitle)}</subtitle>`);

  doc.blocks.forEach((b) => {
    if (b.type === 'table') {
      const { headers, rows } = getTableParts(b);
      lines.push('  <table-block>');
      rows.forEach((r) => {
        lines.push('    <row>');
        headers.forEach((h, idx) => {
          const tag = (h || `col_${idx + 1}`).replace(/[^A-Za-z0-9_-]/g, '_') || 'col';
          lines.push(`      <${tag}>${escapeXml(stripTagsPlain(r[idx] ?? ''))}</${tag}>`);
        });
        lines.push('    </row>');
      });
      lines.push('  </table-block>');
    } else if (b.type === 'list') {
      lines.push(`  <list style="${b.listStyle ?? 'bullet'}">`);
      (b.items ?? []).forEach((it) => lines.push(`    <item>${escapeXml(stripTagsPlain(it))}</item>`));
      lines.push('  </list>');
    } else if (b.type === 'code') {
      lines.push(`  <code language="${escapeXml(b.codeLanguage || 'text')}">${escapeXml(b.content ?? '')}</code>`);
    } else if (b.content) {
      lines.push(`  <${b.type}>${escapeXml(stripTagsPlain(b.content))}</${b.type}>`);
    }
  });

  lines.push('</document>');
  return lines.join('\n') + '\n';
}

export function buildConverterPreview(
  doc: PartitionDocument,
  target: ConverterTargetFormat,
  themeMode: AppThemeMode
): string {
  switch (target) {
    case 'md':
      return documentToMarkdown(doc);
    case 'html':
      return buildStandaloneHtmlString(doc, themeMode);
    case 'txt':
      return documentToPlainTextString(doc);
    case 'csv':
      return documentToCsvString(doc);
    case 'json':
      return documentToJsonString(doc);
    case 'xml':
      return documentToXmlString(doc);
    case 'partition': {
      const env: PartitionExportEnvelope = {
        format: 'orchestra.partition',
        version: '1.0',
        suite: 'Orchestra',
        exportedAt: new Date().toISOString(),
        document: doc,
      };
      return JSON.stringify(env, null, 2);
    }
    case 'docx':
    case 'pdf':
      return documentToMarkdown(doc);
  }
}

export async function downloadConvertedOutput(
  doc: PartitionDocument,
  target: ConverterTargetFormat,
  themeMode: AppThemeMode
): Promise<void> {
  const baseName = slugifyFilename(doc.title || 'converted');

  if (target === 'docx') {
    const blob = await buildDocxBlob(doc, themeMode);
    downloadBlob(`${baseName}.docx`, blob);
    return;
  }

  if (target === 'pdf') {
    // Render clean light-paper printable HTML inside a hidden iframe
    const printableHtml = buildStandaloneHtmlString(
      {
        ...doc,
        settings: { ...doc.settings, customSheetBgHex: '#FFFFFF', customSheetTextHex: '#181A20' },
      },
      'paper'
    );
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const ref = iframe.contentWindow?.document;
    if (ref) {
      ref.open();
      ref.write(printableHtml);
      ref.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          if (iframe.parentNode) document.body.removeChild(iframe);
        }, 1500);
      }, 180);
    }
    return;
  }

  const meta = TARGET_FORMATS.find((f) => f.id === target)!;
  const content = buildConverterPreview(doc, target, themeMode);
  const payload = target === 'csv' ? `\uFEFF${content}` : content;
  downloadFile(`${baseName}.${meta.ext}`, payload, meta.mime);
}
