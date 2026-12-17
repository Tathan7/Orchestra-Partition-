import html2canvas from 'html2canvas';
import {
  AlignmentType,
  BorderStyle,
  Document as DocxDocument,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table as DocxTable,
  TableCell as DocxTableCell,
  TableRow as DocxTableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  AppThemeMode,
  PartitionBlock,
  PartitionDocument,
  PartitionExportEnvelope,
} from '../types/partition';
import { getTableParts, importAnyFileToDocument } from './documentImporter';
import {
  FONT_FAMILY_CSS,
  getDocumentAccentHex,
  getDocumentAccentTint,
  getDocumentCalloutBorderColor,
  getDocumentHeadingColor,
  getDocumentSheetBackgroundCss,
  getDocumentSheetBg,
  getDocumentSheetText,
  hexToRgba,
  isValidHex,
  resolveSheetDimensions,
  resolveSheetMargins,
} from './theme';

export { importAnyFileToDocument };

function stripHtmlToMarkdown(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<strong>(.*?)<\/strong>/gi, '**$1**')
    .replace(/<b>(.*?)<\/b>/gi, '**$1**')
    .replace(/<em>(.*?)<\/em>/gi, '*$1*')
    .replace(/<i>(.*?)<\/i>/gi, '*$1*')
    .replace(/<code>(.*?)<\/code>/gi, '`$1`')
    .replace(/<mark[^>]*>(.*?)<\/mark>/gi, '==$1==')
    .replace(/<[^>]+>/g, '');
}

function stripHtmlPlain(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeLatex(text: string): string {
  return text
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}');
}

export function slugifyFilename(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'partition-document'
  );
}

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  downloadBlob(filename, blob);
}

export function exportAsPartitionJson(doc: PartitionDocument): void {
  const envelope: PartitionExportEnvelope = {
    format: 'orchestra.partition',
    version: '1.0',
    suite: 'Orchestra',
    exportedAt: new Date().toISOString(),
    document: doc,
  };
  downloadFile(
    `${slugifyFilename(doc.title)}.partition`,
    JSON.stringify(envelope, null, 2),
    'application/json'
  );
}

export function documentToMarkdown(doc: PartitionDocument): string {
  const lines: string[] = [];
  lines.push(`# ${doc.title}`);
  if (doc.subtitle) {
    lines.push(`*${doc.subtitle}*`);
  }
  if (doc.author) {
    lines.push(`> ${doc.author} · ${new Date(doc.updatedAt).toLocaleDateString()}`);
  }
  lines.push('');

  for (const block of doc.blocks) {
    switch (block.type) {
      case 'heading': {
        const prefix = '#'.repeat(block.level ?? 2);
        lines.push(`${prefix} ${stripHtmlToMarkdown(block.content ?? '')}`);
        lines.push('');
        break;
      }
      case 'paragraph': {
        lines.push(stripHtmlToMarkdown(block.content ?? ''));
        lines.push('');
        break;
      }
      case 'callout': {
        const title = block.calloutTitle || block.calloutVariant || 'Note';
        lines.push(`> **[${title.toUpperCase()}]**`);
        const bodyLines = stripHtmlToMarkdown(block.content ?? '').split('\n');
        bodyLines.forEach((l) => lines.push(`> ${l}`));
        lines.push('');
        break;
      }
      case 'quote': {
        const qLines = stripHtmlToMarkdown(block.content ?? '').split('\n');
        qLines.forEach((l) => lines.push(`> "${l}"`));
        if (block.attribution) {
          lines.push(`> — ${block.attribution}`);
        }
        lines.push('');
        break;
      }
      case 'list': {
        const items = block.items ?? [];
        items.forEach((item, idx) => {
          const marker = block.listStyle === 'numbered' ? `${idx + 1}.` : '-';
          lines.push(`${marker} ${stripHtmlToMarkdown(item)}`);
        });
        lines.push('');
        break;
      }
      case 'table': {
        const { headers, rows } = getTableParts(block);
        lines.push(`| ${headers.map((c) => stripHtmlToMarkdown(c)).join(' | ')} |`);
        lines.push(`| ${headers.map(() => '---').join(' | ')} |`);
        rows.forEach((row) => {
          lines.push(`| ${row.map((c) => stripHtmlToMarkdown(c)).join(' | ')} |`);
        });
        lines.push('');
        break;
      }
      case 'divider': {
        lines.push('---');
        lines.push('');
        break;
      }
      case 'columns': {
        lines.push(`### ${block.leftTitle || 'Colonne 1'}`);
        lines.push(stripHtmlToMarkdown(block.leftContent ?? ''));
        lines.push('');
        lines.push(`### ${block.rightTitle || 'Colonne 2'}`);
        lines.push(stripHtmlToMarkdown(block.rightContent ?? ''));
        lines.push('');
        break;
      }
      case 'quiz': {
        lines.push(`### ${block.quizTitle || 'QCM'}`);
        lines.push('');
        (block.quizQuestions ?? []).forEach((q, qIdx) => {
          lines.push(`${qIdx + 1}. **${q.question}**`);
          q.options.forEach((opt, oIdx) => {
            const letter = String.fromCharCode(65 + oIdx);
            const mark = oIdx === q.correctIndex ? ' ✅' : '';
            lines.push(`   - ${letter}) ${opt}${mark}`);
          });
          if (q.explanation) {
            lines.push(`   > ${q.explanation}`);
          }
          lines.push('');
        });
        break;
      }
      case 'code': {
        const langTag = block.codeLanguage || '';
        if (block.codeFilename) {
          lines.push(`*${block.codeFilename}*`);
        }
        lines.push(`\`\`\`${langTag}`);
        lines.push(block.content ?? '');
        lines.push('```');
        lines.push('');
        break;
      }
      case 'image': {
        const alt = block.imageCaption || block.imageAlt || 'Image';
        if (block.imageDataUrl) {
          lines.push(`![${alt}](${block.imageDataUrl})`);
        } else {
          lines.push(`*[Image: ${alt}]*`);
        }
        if (block.imageCaption) {
          lines.push(`*${block.imageCaption}*`);
        }
        if (block.imageNotes) {
          lines.push(`> ${block.imageNotes}`);
        }
        lines.push('');
        break;
      }
    }
  }

  return lines.join('\n').trim() + '\n';
}

export function exportAsMarkdown(doc: PartitionDocument): void {
  const md = documentToMarkdown(doc);
  downloadFile(`${slugifyFilename(doc.title)}.md`, md, 'text/markdown;charset=utf-8');
}

export function exportAsPlainText(doc: PartitionDocument): void {
  const lines: string[] = [];
  lines.push(doc.title);
  if (doc.subtitle) lines.push(doc.subtitle);
  if (doc.author) lines.push(`${doc.author} · ${new Date(doc.updatedAt).toLocaleDateString()}`);
  lines.push('');

  for (const block of doc.blocks) {
    switch (block.type) {
      case 'heading':
        lines.push(stripHtmlPlain(block.content ?? '').toUpperCase());
        lines.push('');
        break;
      case 'paragraph':
        lines.push(stripHtmlPlain(block.content ?? ''));
        lines.push('');
        break;
      case 'callout':
        lines.push(`[${(block.calloutTitle || block.calloutVariant || 'Note').toUpperCase()}]`);
        lines.push(stripHtmlPlain(block.content ?? ''));
        lines.push('');
        break;
      case 'quote':
        lines.push(`"${stripHtmlPlain(block.content ?? '')}"`);
        if (block.attribution) lines.push(`  — ${stripHtmlPlain(block.attribution)}`);
        lines.push('');
        break;
      case 'list':
        (block.items ?? []).forEach((item, idx) => {
          const prefix = block.listStyle === 'numbered' ? `${idx + 1}.` : '•';
          lines.push(`${prefix} ${stripHtmlPlain(item)}`);
        });
        lines.push('');
        break;
      case 'table': {
        const { headers, rows } = getTableParts(block);
        lines.push(headers.map((h) => stripHtmlPlain(h)).join('\t'));
        rows.forEach((r) => lines.push(r.map((c) => stripHtmlPlain(c)).join('\t')));
        lines.push('');
        break;
      }
      case 'divider':
        lines.push('----------------------------------------');
        lines.push('');
        break;
      case 'columns':
        lines.push(`${block.leftTitle || 'Col 1'}: ${stripHtmlPlain(block.leftContent ?? '')}`);
        lines.push(`${block.rightTitle || 'Col 2'}: ${stripHtmlPlain(block.rightContent ?? '')}`);
        lines.push('');
        break;
      case 'quiz':
        lines.push(`[QCM: ${block.quizTitle || 'Quiz'}]`);
        (block.quizQuestions ?? []).forEach((q, qIdx) => {
          lines.push(`${qIdx + 1}. ${q.question}`);
          q.options.forEach((opt, oIdx) => {
            const letter = String.fromCharCode(65 + oIdx);
            lines.push(`   ${letter}) ${opt}${oIdx === q.correctIndex ? ' *' : ''}`);
          });
        });
        lines.push('');
        break;
      case 'code':
        lines.push(`[CODE ${block.codeLanguage || 'text'}${block.codeFilename ? ` — ${block.codeFilename}` : ''}]`);
        lines.push(block.content ?? '');
        lines.push('');
        break;
      case 'image':
        lines.push(`[IMAGE: ${block.imageCaption || block.imageAlt || 'Image'}]`);
        if (block.imageNotes) lines.push(block.imageNotes);
        lines.push('');
        break;
    }
  }

  downloadFile(`${slugifyFilename(doc.title)}.txt`, lines.join('\n').trim() + '\n', 'text/plain;charset=utf-8');
}

export function exportAsLatex(doc: PartitionDocument): void {
  const lines: string[] = [
    '\\documentclass[11pt,a4paper]{article}',
    '\\usepackage[utf8]{inputenc}',
    '\\usepackage[T1]{fontenc}',
    '\\usepackage{geometry}',
    '\\usepackage{booktabs}',
    '\\usepackage{parskip}',
    `\\title{${escapeLatex(doc.title || 'Partition Document')}}`,
    `\\author{${escapeLatex(doc.author || 'Orchestra / Partition')}}`,
    `\\date{${escapeLatex(new Date(doc.updatedAt).toLocaleDateString())}}`,
    '\\begin{document}',
    '\\maketitle',
    '',
  ];

  if (doc.subtitle) {
    lines.push(`\\begin{abstract}\n${escapeLatex(doc.subtitle)}\n\\end{abstract}\n`);
  }

  for (const block of doc.blocks) {
    switch (block.type) {
      case 'heading': {
        const cmd = block.level === 1 ? 'section' : block.level === 2 ? 'subsection' : 'subsubsection';
        lines.push(`\\${cmd}{${escapeLatex(stripHtmlPlain(block.content ?? ''))}}`);
        lines.push('');
        break;
      }
      case 'paragraph':
        lines.push(escapeLatex(stripHtmlPlain(block.content ?? '')));
        lines.push('');
        break;
      case 'callout':
        lines.push(`\\begin{quote}\n\\textbf{${escapeLatex(block.calloutTitle || 'Note')}:} ${escapeLatex(stripHtmlPlain(block.content ?? ''))}\n\\end{quote}`);
        lines.push('');
        break;
      case 'quote':
        lines.push(`\\begin{quote}\n\\emph{${escapeLatex(stripHtmlPlain(block.content ?? ''))}}${
          block.attribution ? ` \\par\\hfill --- ${escapeLatex(block.attribution)}` : ''
        }\n\\end{quote}`);
        lines.push('');
        break;
      case 'list': {
        const env = block.listStyle === 'numbered' ? 'enumerate' : 'itemize';
        lines.push(`\\begin{${env}}`);
        (block.items ?? []).forEach((item) => {
          lines.push(`  \\item ${escapeLatex(stripHtmlPlain(item))}`);
        });
        lines.push(`\\end{${env}}`);
        lines.push('');
        break;
      }
      case 'table': {
        const { headers, rows } = getTableParts(block);
        const colsSpec = headers.map(() => 'l').join(' ');
        lines.push('\\begin{table}[h]');
        lines.push('\\centering');
        lines.push(`\\begin{tabular}{${colsSpec}}`);
        lines.push('\\toprule');
        lines.push(`${headers.map((h) => `\\textbf{${escapeLatex(stripHtmlPlain(h))}}`).join(' & ')} \\\\`);
        lines.push('\\midrule');
        rows.forEach((r) => {
          lines.push(`${r.map((c) => escapeLatex(stripHtmlPlain(c))).join(' & ')} \\\\`);
        });
        lines.push('\\bottomrule');
        lines.push('\\end{tabular}');
        lines.push('\\end{table}');
        lines.push('');
        break;
      }
      case 'divider':
        lines.push('\\noindent\\rule{\\textwidth}{0.4pt}');
        lines.push('');
        break;
      case 'columns':
        lines.push(`\\paragraph{${escapeLatex(block.leftTitle || 'Col 1')}} ${escapeLatex(stripHtmlPlain(block.leftContent ?? ''))}`);
        lines.push(`\\paragraph{${escapeLatex(block.rightTitle || 'Col 2')}} ${escapeLatex(stripHtmlPlain(block.rightContent ?? ''))}`);
        lines.push('');
        break;
      case 'quiz':
        lines.push(`\\subsection*{${escapeLatex(block.quizTitle || 'QCM')}}`);
        lines.push('\\begin{enumerate}');
        (block.quizQuestions ?? []).forEach((q) => {
          lines.push(`  \\item ${escapeLatex(q.question)}`);
        });
        lines.push('\\end{enumerate}');
        lines.push('');
        break;
      case 'code':
        lines.push('\\begin{verbatim}');
        lines.push(block.content ?? '');
        lines.push('\\end{verbatim}');
        lines.push('');
        break;
      case 'image':
        lines.push(`\\begin{quote}\n\\textbf{[Image]} ${escapeLatex(block.imageCaption || block.imageAlt || '')}${
          block.imageNotes ? ` --- ${escapeLatex(block.imageNotes)}` : ''
        }\n\\end{quote}`);
        lines.push('');
        break;
    }
  }

  lines.push('\\end{document}');
  downloadFile(`${slugifyFilename(doc.title)}.tex`, lines.join('\n'), 'application/x-tex;charset=utf-8');
}

export function exportTablesAsCsv(doc: PartitionDocument): boolean {
  const tableBlocks = doc.blocks.filter((b) => b.type === 'table');
  if (tableBlocks.length === 0) {
    return false;
  }

  const escapeCsvCell = (val: string) => {
    const plain = stripHtmlPlain(val).replace(/\r?\n/g, ' ');
    if (/[",;\n]/.test(plain)) {
      return `"${plain.replace(/"/g, '""')}"`;
    }
    return plain;
  };

  const sections: string[] = [];
  tableBlocks.forEach((blk, idx) => {
    const { headers, rows } = getTableParts(blk);
    if (tableBlocks.length > 1) {
      sections.push(`# Table ${idx + 1}`);
    }
    sections.push(headers.map(escapeCsvCell).join(','));
    rows.forEach((r) => sections.push(r.map(escapeCsvCell).join(',')));
    sections.push('');
  });

  // Include UTF-8 BOM so Excel opens accented characters cleanly
  downloadFile(
    `${slugifyFilename(doc.title)}-tables.csv`,
    `\uFEFF${sections.join('\n').trim()}\n`,
    'text/csv;charset=utf-8'
  );
  return true;
}

export async function buildDocxBlob(doc: PartitionDocument, mode: AppThemeMode): Promise<Blob> {
  const accentHex = getDocumentAccentHex(doc.settings, mode).replace('#', '');
  const tableHeaderHex =
    doc.settings.customTableHeaderHex && isValidHex(doc.settings.customTableHeaderHex)
      ? doc.settings.customTableHeaderHex.replace('#', '')
      : accentHex;

  const textAlignMap = {
    left: AlignmentType.LEFT,
    center: AlignmentType.CENTER,
    justify: AlignmentType.JUSTIFIED,
  } as const;
  const docAlign = textAlignMap[doc.settings.textAlign ?? 'left'];
  const baseFontSizeHalfPt = Math.round((doc.settings.fontSize || 15) * 1.6);

  const children: (Paragraph | DocxTable)[] = [
    new Paragraph({
      text: doc.title || 'Untitled',
      heading: HeadingLevel.TITLE,
      spacing: { after: 140 },
    }),
  ];

  if (doc.subtitle) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: doc.subtitle,
            italics: true,
            color: '666666',
            size: baseFontSizeHalfPt,
          }),
        ],
        spacing: { after: 120 },
      })
    );
  }

  if (doc.author || doc.settings.showAutoDate) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `${doc.author || 'Orchestra / Partition'} · ${new Date(doc.updatedAt).toLocaleDateString()}`,
            color: '777777',
            size: 20,
          }),
        ],
        spacing: { after: 280 },
      })
    );
  }

  for (const block of doc.blocks) {
    switch (block.type) {
      case 'heading': {
        const lvl =
          block.level === 1
            ? HeadingLevel.HEADING_1
            : block.level === 2
            ? HeadingLevel.HEADING_2
            : HeadingLevel.HEADING_3;
        children.push(
          new Paragraph({
            text: stripHtmlPlain(block.content ?? ''),
            heading: lvl,
            spacing: { before: 240, after: 120 },
          })
        );
        break;
      }
      case 'paragraph': {
        children.push(
          new Paragraph({
            alignment: docAlign,
            children: [
              new TextRun({
                text: stripHtmlPlain(block.content ?? ''),
                size: baseFontSizeHalfPt,
              }),
            ],
            spacing: { after: 180 },
          })
        );
        break;
      }
      case 'callout': {
        children.push(
          new Paragraph({
            border: {
              left: { color: accentHex, size: 18, space: 8, style: BorderStyle.SINGLE },
            },
            shading: { type: ShadingType.CLEAR, fill: 'F3F6F4' },
            children: [
              new TextRun({
                text: `${block.calloutTitle || 'Note'}: `,
                bold: true,
                color: accentHex,
                size: baseFontSizeHalfPt,
              }),
              new TextRun({
                text: stripHtmlPlain(block.content ?? ''),
                size: baseFontSizeHalfPt,
              }),
            ],
            spacing: { before: 140, after: 180 },
          })
        );
        break;
      }
      case 'quote': {
        children.push(
          new Paragraph({
            border: {
              left: { color: '999999', size: 12, space: 10, style: BorderStyle.SINGLE },
            },
            children: [
              new TextRun({
                text: `“${stripHtmlPlain(block.content ?? '')}”`,
                italics: true,
                size: baseFontSizeHalfPt,
              }),
              ...(block.attribution
                ? [
                    new TextRun({
                      text: ` — ${stripHtmlPlain(block.attribution)}`,
                      color: '666666',
                      size: 20,
                    }),
                  ]
                : []),
            ],
            spacing: { before: 140, after: 180 },
          })
        );
        break;
      }
      case 'list': {
        (block.items ?? []).forEach((item, idx) => {
          const prefix = block.listStyle === 'numbered' ? `${idx + 1}. ` : '• ';
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `${prefix}${stripHtmlPlain(item)}`,
                  size: baseFontSizeHalfPt,
                }),
              ],
              spacing: { after: 90 },
            })
          );
        });
        break;
      }
      case 'table': {
        const { headers, rows } = getTableParts(block);
        const headerRow = new DocxTableRow({
          tableHeader: true,
          children: headers.map(
            (h) =>
              new DocxTableCell({
                shading: { type: ShadingType.CLEAR, fill: tableHeaderHex },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: stripHtmlPlain(h),
                        bold: true,
                        color: 'FFFFFF',
                        size: 20,
                      }),
                    ],
                  }),
                ],
              })
          ),
        });

        const bodyRows = rows.map(
          (r) =>
            new DocxTableRow({
              children: r.map(
                (c) =>
                  new DocxTableCell({
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({
                            text: stripHtmlPlain(c),
                            size: 20,
                          }),
                        ],
                      }),
                    ],
                  })
              ),
            })
        );

        children.push(
          new DocxTable({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [headerRow, ...bodyRows],
          })
        );
        children.push(new Paragraph({ text: '', spacing: { after: 160 } }));
        break;
      }
      case 'divider': {
        children.push(
          new Paragraph({
            border: {
              bottom: { color: 'CCCCCC', size: 6, space: 1, style: BorderStyle.SINGLE },
            },
            text: '',
            spacing: { before: 120, after: 180 },
          })
        );
        break;
      }
      case 'columns': {
        const colTable = new DocxTable({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new DocxTableRow({
              children: [
                new DocxTableCell({
                  width: { size: 35, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({ text: block.leftTitle || 'Indices', bold: true, color: accentHex }),
                      ],
                    }),
                    new Paragraph({ text: stripHtmlPlain(block.leftContent ?? '') }),
                  ],
                }),
                new DocxTableCell({
                  width: { size: 65, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({ text: block.rightTitle || 'Notes', bold: true, color: accentHex }),
                      ],
                    }),
                    new Paragraph({ text: stripHtmlPlain(block.rightContent ?? '') }),
                  ],
                }),
              ],
            }),
          ],
        });
        children.push(colTable);
        children.push(new Paragraph({ text: '', spacing: { after: 160 } }));
        break;
      }
      case 'quiz': {
        children.push(
          new Paragraph({
            text: block.quizTitle || 'QCM',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
          })
        );
        (block.quizQuestions ?? []).forEach((q, qIdx) => {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: `${qIdx + 1}. ${q.question}`, bold: true, size: baseFontSizeHalfPt })],
              spacing: { before: 120, after: 60 },
            })
          );
          q.options.forEach((opt, oIdx) => {
            const letter = String.fromCharCode(65 + oIdx);
            const isCorrect = oIdx === q.correctIndex;
            children.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: `   ${isCorrect ? '✓ ' : '☐ '}${letter}) ${opt}`,
                    bold: isCorrect,
                    size: 20,
                  }),
                ],
                spacing: { after: 40 },
              })
            );
          });
        });
        break;
      }
      case 'code': {
        if (block.codeFilename || block.codeLanguage) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `${block.codeFilename || 'Code'} (${(block.codeLanguage || 'text').toUpperCase()})`,
                  bold: true,
                  color: accentHex,
                  size: 18,
                }),
              ],
              spacing: { before: 120, after: 60 },
            })
          );
        }
        (block.content ?? '').split('\n').forEach((codeLine) => {
          children.push(
            new Paragraph({
              shading: { type: ShadingType.CLEAR, fill: 'F4F6F8' },
              children: [
                new TextRun({
                  text: codeLine || ' ',
                  font: 'Courier New',
                  size: 18,
                }),
              ],
              spacing: { after: 20 },
            })
          );
        });
        children.push(new Paragraph({ text: '', spacing: { after: 120 } }));
        break;
      }
      case 'image': {
        const dataUrl = block.imageDataUrl || '';
        const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|gif|bmp);base64,(.+)$/i);
        if (match) {
          try {
            const rawType = match[1].toLowerCase();
            const imgType: 'png' | 'jpg' | 'gif' | 'bmp' =
              rawType === 'jpeg' || rawType === 'jpg'
                ? 'jpg'
                : rawType === 'gif'
                ? 'gif'
                : rawType === 'bmp'
                ? 'bmp'
                : 'png';
            const binStr = atob(match[2]);
            const bytes = new Uint8Array(binStr.length);
            for (let i = 0; i < binStr.length; i++) {
              bytes[i] = binStr.charCodeAt(i);
            }
            const pct = Math.max(25, Math.min(100, block.imageWidthPct ?? 90)) / 100;
            children.push(
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new ImageRun({
                    type: imgType,
                    data: bytes,
                    transformation: {
                      width: Math.round(480 * pct),
                      height: Math.round(320 * pct),
                    },
                  }),
                ],
                spacing: { before: 140, after: 80 },
              })
            );
          } catch {
            // Fallback to caption if decoding fails
          }
        }
        if (block.imageCaption || block.imageAlt) {
          children.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: block.imageCaption || block.imageAlt || '',
                  italics: true,
                  color: '666666',
                  size: 18,
                }),
              ],
              spacing: { after: 80 },
            })
          );
        }
        if (block.imageNotes) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: block.imageNotes,
                  size: baseFontSizeHalfPt,
                }),
              ],
              spacing: { after: 140 },
            })
          );
        }
        break;
      }
    }
  }

  const docxFile = new DocxDocument({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1100,
              bottom: 1100,
              left: 1100,
              right: 1100,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(docxFile);
}

export async function exportAsDocx(doc: PartitionDocument, mode: AppThemeMode): Promise<void> {
  const blob = await buildDocxBlob(doc, mode);
  downloadBlob(`${slugifyFilename(doc.title)}.docx`, blob);
}

export async function exportSheetAsImage(
  doc: PartitionDocument,
  mode: AppThemeMode,
  format: 'png' | 'jpeg'
): Promise<void> {
  const sheetEl = document.getElementById('partition-document-sheet');
  if (!sheetEl) {
    throw new Error('Sheet element not found.');
  }

  const sheetBg = getDocumentSheetBg(doc.settings, mode);
  const canvas = await html2canvas(sheetEl, {
    scale: 2,
    useCORS: true,
    backgroundColor: format === 'jpeg' ? sheetBg : null,
    ignoreElements: (el) => el.classList.contains('no-print'),
  });

  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const ext = format === 'png' ? 'png' : 'jpg';
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mime, format === 'jpeg' ? 0.94 : undefined)
  );
  if (!blob) {
    throw new Error('Image rendering failed.');
  }
  downloadBlob(`${slugifyFilename(doc.title)}.${ext}`, blob);
}

export function buildStandaloneHtmlString(doc: PartitionDocument, mode: AppThemeMode): string {
  const isNight = mode === 'night';
  const bg = isNight ? '#04070D' : '#F5F2EB';
  const sheetBgCss = getDocumentSheetBackgroundCss(doc.settings, mode);
  const textColor = getDocumentSheetText(doc.settings, mode);
  const headingColor = getDocumentHeadingColor(doc.settings, mode);
  const mutedColor = hexToRgba(textColor, 0.72);
  const border = hexToRgba(textColor, 0.14);
  const accent = getDocumentAccentHex(doc.settings, mode);
  const accentTint = getDocumentAccentTint(doc.settings, mode);
  const calloutBorder = getDocumentCalloutBorderColor(doc.settings, mode, border);
  const bodyFont = FONT_FAMILY_CSS[doc.settings.fontFamily];
  const headingFont = FONT_FAMILY_CSS[doc.settings.headingFontFamily ?? doc.settings.fontFamily];
  const dims = resolveSheetDimensions(doc.settings);
  const margins = resolveSheetMargins(doc.settings);
  const radius = doc.settings.sheetRadiusPx ?? 12;
  const cols = doc.settings.layoutColumns ?? 1;
  const tableHeaderBg =
    doc.settings.customTableHeaderHex && isValidHex(doc.settings.customTableHeaderHex)
      ? doc.settings.customTableHeaderHex
      : accentTint;
  const tableHeaderColor =
    doc.settings.customTableHeaderHex && isValidHex(doc.settings.customTableHeaderHex)
      ? '#FFFFFF'
      : textColor;
  const cellPad =
    doc.settings.tableDensity === 'compact'
      ? '6px 9px'
      : doc.settings.tableDensity === 'spacious'
      ? '14px 16px'
      : '10px 12px';

  const renderBlockHtml = (b: PartitionBlock): string => {
    switch (b.type) {
      case 'heading': {
        const tag = `h${b.level ?? 2}`;
        return `<${tag}>${escapeHtml(stripHtmlPlain(b.content ?? ''))}</${tag}>`;
      }
      case 'paragraph':
        return `<p>${(b.content ?? '').replace(/\n/g, '<br/>')}</p>`;
      case 'callout':
        return `<div class="callout"><div class="callout-title">${escapeHtml(
          b.calloutTitle || b.calloutVariant || 'Note'
        )}</div><div>${escapeHtml(stripHtmlPlain(b.content ?? '')).replace(/\n/g, '<br/>')}</div></div>`;
      case 'quote':
        return `<blockquote><p>${escapeHtml(stripHtmlPlain(b.content ?? '')).replace(/\n/g, '<br/>')}</p>${
          b.attribution ? `<cite>— ${escapeHtml(b.attribution)}</cite>` : ''
        }</blockquote>`;
      case 'list': {
        const tag = b.listStyle === 'numbered' ? 'ol' : 'ul';
        const lis = (b.items ?? []).map((it) => `<li>${escapeHtml(stripHtmlPlain(it))}</li>`).join('');
        return `<${tag}>${lis}</${tag}>`;
      }
      case 'table': {
        const { headers, rows } = getTableParts(b);
        const head = `<thead><tr>${headers.map((c) => `<th>${escapeHtml(stripHtmlPlain(c))}</th>`).join('')}</tr></thead>`;
        const body = rows
          .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(stripHtmlPlain(c))}</td>`).join('')}</tr>`)
          .join('');
        return `<table>${head}<tbody>${body}</tbody></table>`;
      }
      case 'divider':
        return `<hr/>`;
      case 'columns': {
        const ratio =
          b.columnRatio === '30-70'
            ? '30fr 70fr'
            : b.columnRatio === '40-60'
            ? '40fr 60fr'
            : '50fr 50fr';
        return `<div class="cols" style="grid-template-columns:${ratio}">
          <div class="col-box"><div class="col-title">${escapeHtml(b.leftTitle ?? '')}</div><div>${escapeHtml(
            stripHtmlPlain(b.leftContent ?? '')
          ).replace(/\n/g, '<br/>')}</div></div>
          <div class="col-box"><div class="col-title">${escapeHtml(b.rightTitle ?? '')}</div><div>${escapeHtml(
            stripHtmlPlain(b.rightContent ?? '')
          ).replace(/\n/g, '<br/>')}</div></div>
        </div>`;
      }
      case 'quiz': {
        const qs = (b.quizQuestions ?? [])
          .map(
            (q, qIdx) => `<div style="margin-bottom:12px;">
              <strong>${qIdx + 1}. ${escapeHtml(q.question)}</strong>
              <ul style="margin:6px 0 0 18px;">${q.options
                .map((opt, oIdx) => `<li>${String.fromCharCode(65 + oIdx)}) ${escapeHtml(opt)}${oIdx === q.correctIndex ? ' ✓' : ''}</li>`)
                .join('')}</ul>
            </div>`
          )
          .join('');
        return `<div class="callout"><div class="callout-title">${escapeHtml(b.quizTitle || 'QCM')}</div>${qs}</div>`;
      }
      case 'code': {
        return `<div class="callout" style="font-family:monospace;background:#0b111a;color:#e6edf5;border-color:#8FB996;">
          <div class="callout-title">${escapeHtml(b.codeFilename || b.codeLanguage || 'Code')}</div>
          <pre style="margin:0;white-space:pre-wrap;font-size:12.5px;">${escapeHtml(b.content ?? '')}</pre>
        </div>`;
      }
      case 'image': {
        const widthPct = Math.max(25, Math.min(100, b.imageWidthPct ?? 100));
        const imgTag = b.imageDataUrl
          ? `<img src="${escapeHtml(b.imageDataUrl)}" alt="${escapeHtml(b.imageAlt || b.imageCaption || 'Image')}" style="width:${widthPct}%;max-width:100%;height:auto;border-radius:10px;display:block;margin:0 auto;" />`
          : '';
        const cap = b.imageCaption ? `<figcaption style="text-align:center;font-size:0.86em;color:${mutedColor};margin-top:8px;">${escapeHtml(b.imageCaption)}</figcaption>` : '';
        const notes = b.imageNotes ? `<p style="margin-top:8px;font-size:0.92em;">${escapeHtml(b.imageNotes)}</p>` : '';
        return `<figure style="margin:1.2em 0;break-inside:avoid;">${imgTag}${cap}${notes}</figure>`;
      }
    }
  };

  const borderStyleCss =
    doc.settings.pageBorder === 'double'
      ? `3px double ${hexToRgba(accent, 0.4)}`
      : doc.settings.pageBorder === 'thin'
      ? `1px solid ${hexToRgba(accent, 0.35)}`
      : doc.settings.pageBorder === 'ornate'
      ? `2px solid ${hexToRgba(accent, 0.45)}`
      : `1px solid ${border}`;

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(doc.title)} — Orchestra / Partition</title>
  <style>
    body { margin: 0; padding: 40px 20px; background: ${bg}; color: ${textColor}; font-family: ${bodyFont}; font-size: ${doc.settings.fontSize}px; line-height: ${doc.settings.lineHeight}; letter-spacing: ${doc.settings.letterSpacing ?? 0}em; text-align: ${doc.settings.textAlign ?? 'left'}; }
    main { position: relative; max-width: ${dims.maxWidth}; margin: 0 auto; background: ${sheetBgCss}; border: ${borderStyleCss}; border-radius: ${radius}px; padding: ${margins.top}px ${margins.right}px ${margins.bottom}px ${margins.left}px; overflow: hidden; }
    .running-header, .running-footer { display: flex; justify-content: space-between; font-size: 11px; color: ${mutedColor}; letter-spacing: 0.08em; text-transform: uppercase; }
    .running-header { margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid ${border}; }
    .running-footer { margin-top: 28px; padding-top: 10px; border-top: 1px solid ${border}; }
    .watermark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; font-size: 56px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; color: ${textColor}; opacity: ${doc.settings.watermarkOpacity ?? 0.08}; transform: rotate(-28deg); }
    .doc-body { ${cols > 1 ? `column-count: ${cols}; column-gap: 28px;` : ''} }
    h1, h2, h3 { font-family: ${headingFont}; color: ${headingColor}; }
    h1.doc-title { font-size: 2.1em; line-height: 1.2; margin: 0 0 8px 0; letter-spacing: -0.02em; }
    .doc-subtitle { color: ${mutedColor}; font-size: 1.05em; margin-bottom: 12px; }
    .doc-meta { color: ${mutedColor}; font-size: 0.85em; padding-bottom: 20px; border-bottom: 1px solid ${border}; margin-bottom: 24px; }
    h1 { font-size: 1.55em; margin: 1.4em 0 0.5em; }
    h2 { font-size: 1.28em; margin: 1.3em 0 0.45em; }
    h3 { font-size: 1.08em; margin: 1.1em 0 0.4em; color: ${accent}; }
    p { margin: 0 0 ${doc.settings.paragraphSpacing ?? 14}px 0; }
    .callout { background: ${accentTint}; border: 1px solid ${calloutBorder}; border-left: 4px solid ${calloutBorder}; border-radius: 8px; padding: 14px 18px; margin: 1.1em 0; break-inside: avoid; }
    .callout-title { font-weight: 600; color: ${accent}; margin-bottom: 6px; font-size: 0.92em; }
    blockquote { margin: 1.2em 0; padding: 14px 20px; border: 1px solid ${border}; border-radius: 8px; font-style: italic; break-inside: avoid; }
    blockquote cite { display: block; margin-top: 8px; font-size: 0.88em; color: ${mutedColor}; font-style: normal; }
    table { width: 100%; border-collapse: collapse; margin: 1.2em 0; font-variant-numeric: tabular-nums; break-inside: avoid; }
    th, td { border: 1px solid ${border}; padding: ${cellPad}; text-align: left; }
    th { font-weight: 600; background: ${tableHeaderBg}; color: ${tableHeaderColor}; }
    ${doc.settings.tableStyle === 'striped' ? `tbody tr:nth-child(even) { background: ${hexToRgba(textColor, 0.035)}; }` : ''}
    hr { border: none; border-top: 1px solid ${border}; margin: 1.6em 0; }
    .cols { display: grid; gap: 16px; margin: 1.2em 0; break-inside: avoid; }
    .col-box { border: 1px solid ${border}; border-radius: 8px; padding: 16px; }
    .col-title { font-weight: 600; font-size: 0.88em; color: ${accent}; margin-bottom: 8px; }
    @media print { body { background: #fff; padding: 0; } main { border: none; max-width: 100%; padding: 0; } }
  </style>
</head>
<body>
  <main>
    ${doc.settings.watermarkText ? `<div class="watermark">${escapeHtml(doc.settings.watermarkText)}</div>` : ''}
    ${
      doc.settings.headerText || doc.settings.showAutoDate
        ? `<div class="running-header"><span>${escapeHtml(doc.settings.headerText || '')}</span><span>${
            doc.settings.showAutoDate ? escapeHtml(new Date(doc.updatedAt).toLocaleDateString()) : ''
          }</span></div>`
        : ''
    }
    <h1 class="doc-title">${escapeHtml(doc.title)}</h1>
    ${doc.subtitle ? `<div class="doc-subtitle">${escapeHtml(doc.subtitle)}</div>` : ''}
    <div class="doc-meta">${escapeHtml(doc.author || 'Orchestra / Partition')} · ${new Date(
      doc.updatedAt
    ).toLocaleDateString()}</div>
    <div class="doc-body">
      ${doc.blocks.map(renderBlockHtml).join('\n      ')}
    </div>
    ${
      doc.settings.footerText || doc.settings.showPageNumber
        ? `<div class="running-footer"><span>${escapeHtml(doc.settings.footerText || '')}</span><span>${
            doc.settings.showPageNumber ? 'Page 1' : ''
          }</span></div>`
        : ''
    }
  </main>
</body>
</html>`;

  return html;
}

export function exportAsStandaloneHtml(doc: PartitionDocument, mode: AppThemeMode): void {
  const html = buildStandaloneHtmlString(doc, mode);
  downloadFile(`${slugifyFilename(doc.title)}.html`, html, 'text/html;charset=utf-8');
}
