import {
  AppThemeMode,
  Language,
  PartitionDocument,
  PartitionExportEnvelope,
} from '../types/partition';
import { getTableParts } from './documentImporter';
import {
  buildDocxBlob,
  buildStandaloneHtmlString,
  documentToMarkdown,
  downloadBlob,
  downloadFile,
  slugifyFilename,
} from './exporters';
import {
  convertImageFileToBlob,
  isImageFile,
  renderPdfPagesToImages,
} from './imageProcessor';
import { inspectPdfFile, mergePdfItems } from './pdfMerger';
import {
  BinaryNotConvertibleError,
  ConverterSourceFormat,
  detectSourceFormat,
  ParsedConverterInput,
  parseInputFileUniversal,
} from './structuredParsers';

export {
  BinaryNotConvertibleError,
  detectSourceFormat,
  type ConverterSourceFormat,
  type ParsedConverterInput,
};

export const parseInputFileForConverter = parseInputFileUniversal;

export type ConverterTargetFormat =
  | 'pdf'
  | 'docx'
  | 'md'
  | 'html'
  | 'txt'
  | 'json'
  | 'csv'
  | 'xml'
  | 'png'
  | 'jpg'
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
  { id: 'png', label: 'PNG', ext: 'png', mime: 'image/png' },
  { id: 'jpg', label: 'JPG', ext: 'jpg', mime: 'image/jpeg' },
  { id: 'txt', label: 'TXT', ext: 'txt', mime: 'text/plain;charset=utf-8' },
  { id: 'json', label: 'JSON', ext: 'json', mime: 'application/json;charset=utf-8' },
  { id: 'csv', label: 'CSV', ext: 'csv', mime: 'text/csv;charset=utf-8' },
  { id: 'xml', label: 'XML', ext: 'xml', mime: 'application/xml;charset=utf-8' },
  { id: 'partition', label: '.partition', ext: 'partition', mime: 'application/json;charset=utf-8' },
];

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
    case 'png':
    case 'jpg':
      return documentToMarkdown(doc);
  }
}

export async function downloadConvertedOutput(
  doc: PartitionDocument,
  target: ConverterTargetFormat,
  themeMode: AppThemeMode,
  sourceFile?: File,
  lang: Language = 'fr'
): Promise<void> {
  const baseName = slugifyFilename(doc.title || 'converted');

  if (target === 'png' || target === 'jpg') {
    const imgTarget = target === 'jpg' ? 'jpeg' : 'png';
    if (sourceFile && isImageFile(sourceFile)) {
      const converted = await convertImageFileToBlob(sourceFile, imgTarget);
      downloadBlob(`${baseName}.${converted.ext}`, converted.blob);
      return;
    }
    if (sourceFile && (sourceFile.type === 'application/pdf' || sourceFile.name.toLowerCase().endsWith('.pdf'))) {
      const pages = await renderPdfPagesToImages(sourceFile, imgTarget, 2, 15);
      if (pages.length === 1) {
        downloadBlob(`${baseName}.${target}`, pages[0].blob);
      } else {
        pages.forEach((p) => {
          downloadBlob(`${baseName}_page_${p.pageNumber}.${target}`, p.blob);
        });
      }
      return;
    }

    // Fallback: render HTML document into canvas via html2canvas
    const { default: html2canvas } = await import('html2canvas');
    const host = document.createElement('div');
    host.style.position = 'fixed';
    host.style.left = '-99999px';
    host.style.top = '0';
    host.style.width = '794px';
    host.style.background = '#FFFFFF';
    host.style.color = '#181A20';
    host.style.padding = '36px';
    host.innerHTML = buildStandaloneHtmlString(
      {
        ...doc,
        settings: { ...doc.settings, customSheetBgHex: '#FFFFFF', customSheetTextHex: '#181A20' },
      },
      'paper'
    );
    document.body.appendChild(host);
    try {
      const canvas = await html2canvas(host, { scale: 2, backgroundColor: '#FFFFFF' });
      const mime = target === 'jpg' ? 'image/jpeg' : 'image/png';
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, mime, target === 'jpg' ? 0.92 : undefined)
      );
      if (blob) {
        downloadBlob(`${baseName}.${target}`, blob);
      }
    } finally {
      if (host.parentNode) document.body.removeChild(host);
    }
    return;
  }

  if (target === 'docx') {
    const blob = await buildDocxBlob(doc, themeMode);
    downloadBlob(`${baseName}.docx`, blob);
    return;
  }

  if (target === 'pdf') {
    if (sourceFile && isImageFile(sourceFile)) {
      const item = await inspectPdfFile(sourceFile, lang);
      const merged = await mergePdfItems([item], lang);
      downloadBlob(`${baseName}.pdf`, merged.blob);
      return;
    }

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
