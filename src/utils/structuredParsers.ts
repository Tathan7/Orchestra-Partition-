import { uid } from '../data/templates';
import { Language, PartitionBlock, PartitionDocument } from '../types/partition';
import { isCodeFilename } from './codeHighlighter';
import { buildDocumentShell, importAnyFileToDocument } from './documentImporter';
import { documentToMarkdown } from './exporters';
import { buildIllustratedDocumentFromImage, isImageFile } from './imageProcessor';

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
  | 'code'
  | 'image';

export const UNSUPPORTED_BINARY_EXTENSIONS = new Set([
  'mp4', 'mov', 'avi', 'mkv', 'webm', 'wmv', 'flv',
  'mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a',
  'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz',
  'exe', 'dll', 'so', 'dylib', 'dmg', 'iso', 'apk', 'bin',
  'ico', 'tiff', 'psd', 'ai',
  'woff', 'woff2', 'ttf', 'otf', 'eot',
  'xlsx', 'xls', 'pptx', 'ppt', 'doc',
]);

export class BinaryNotConvertibleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BinaryNotConvertibleError';
  }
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
  if (/\.(jpe?g|png|webp|gif|bmp|svg)$/i.test(lower)) return 'image';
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

  const decoded = raw
    .replace(/\\par[d]?/g, '\n')
    .replace(/\\line/g, '\n')
    .replace(/\\tab/g, '\t')
    .replace(/\\u(-?\d+)\??/g, (_, num) => {
      const code = parseInt(num, 10);
      return String.fromCharCode(code < 0 ? 65536 + code : code);
    })
    .replace(/\\'([0-9a-fA-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|pict|object)[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '')
    .replace(/\\cell\b/g, '\t')
    .replace(/\\row\b/g, '\n')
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
  sourceFile?: File;
  previewImageUrl?: string;
}

export async function parseInputFileUniversal(
  file: File,
  lang: Language
): Promise<ParsedConverterInput> {
  if (isImageFile(file)) {
    const doc = await buildIllustratedDocumentFromImage(file, lang);
    const imgBlock = doc.blocks.find((b) => b.type === 'image');
    return {
      fileName: file.name,
      sourceFormat: 'image',
      document: doc,
      rawPreview: `${file.name} (${doc.subtitle})`,
      tableCount: 0,
      blockCount: doc.blocks.length,
      sourceFile: file,
      previewImageUrl: imgBlock?.imageDataUrl,
    };
  }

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

  if (
    sourceFormat === 'pdf' ||
    sourceFormat === 'docx' ||
    sourceFormat === 'md' ||
    sourceFormat === 'html' ||
    sourceFormat === 'partition' ||
    sourceFormat === 'code'
  ) {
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
      sourceFile: file,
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
    sourceFile: file,
  };
}
