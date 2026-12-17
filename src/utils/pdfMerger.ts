import { PDFDocument } from 'pdf-lib';
import { uid } from '../data/templates';
import { Language, PartitionBlock, PartitionDocument } from '../types/partition';
import { buildDocumentShell, importAnyFileToDocument } from './documentImporter';
import { buildStandaloneHtmlString, documentToMarkdown, downloadBlob } from './exporters';
import { fileToProcessedImage, isImageFile } from './imageProcessor';
import { parseInputFileUniversal } from './structuredParsers';

export interface PdfMergeItem {
  id: string;
  kind: 'pdf' | 'image' | 'document';
  file?: File;
  name: string;
  sizeBytes: number;
  pageCount: number;
  pageRangeInput: string;
  bytes: Uint8Array;
  previewDataUrl?: string;
  imageFormat?: 'png' | 'jpg';
  imageWidth?: number;
  imageHeight?: number;
  sourceDocument?: PartitionDocument;
  sourceFormat?: string;
}

export interface PageRangeParseResult {
  valid: boolean;
  indices: number[];
}

export interface MergedPdfResult {
  bytes: Uint8Array;
  blob: Blob;
  totalPages: number;
  sizeBytes: number;
  sourceNames: string[];
  pdfCount: number;
  imageCount: number;
  docCount: number;
}

// Standard A4 portrait in PDF points (72 DPI)
const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;
const A4_MARGIN_PT = 36;
const A4_RENDER_WIDTH_PX = 794;
const A4_RENDER_HEIGHT_PX = Math.round(A4_RENDER_WIDTH_PX * (A4_HEIGHT_PT / A4_WIDTH_PT)); // ~1123px

export function parsePageRange(input: string, maxPages: number): PageRangeParseResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      valid: true,
      indices: Array.from({ length: maxPages }, (_, idx) => idx),
    };
  }

  const parts = trimmed
    .split(/[,;]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return { valid: false, indices: [] };
  }

  const indices: number[] = [];

  for (const part of parts) {
    const singleMatch = part.match(/^(\d+)$/);
    if (singleMatch) {
      const pageNum = Number(singleMatch[1]);
      if (pageNum < 1 || pageNum > maxPages) {
        return { valid: false, indices: [] };
      }
      indices.push(pageNum - 1);
      continue;
    }

    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || start > maxPages || end < 1 || end > maxPages) {
        return { valid: false, indices: [] };
      }
      if (start <= end) {
        for (let p = start; p <= end; p++) indices.push(p - 1);
      } else {
        for (let p = start; p >= end; p--) indices.push(p - 1);
      }
      continue;
    }

    return { valid: false, indices: [] };
  }

  if (indices.length === 0) {
    return { valid: false, indices: [] };
  }

  return { valid: true, indices };
}

export function formatFileSize(bytes: number, lang: Language): string {
  if (bytes < 1024) {
    return `${bytes} ${lang === 'fr' ? 'o' : 'B'}`;
  }
  if (bytes < 1024 * 1024) {
    const kb = bytes / 1024;
    return `${kb >= 100 ? Math.round(kb) : kb.toFixed(1)} ${lang === 'fr' ? 'Ko' : 'KB'}`;
  }
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(2)} ${lang === 'fr' ? 'Mo' : 'MB'}`;
}

async function dataUrlToBytes(dataUrl: string): Promise<Uint8Array> {
  const base64 = dataUrl.split(',')[1] ?? '';
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

/**
 * Fallback Canvas 2D renderer for any PartitionDocument in case html2canvas encounters
 * an unexpected DOM restriction. Supports Unicode (accents, CJK) via browser font shaping.
 */
async function renderDocumentFallbackToPdfBytes(
  doc: PartitionDocument
): Promise<{ bytes: Uint8Array; pageCount: number; previewDataUrl?: string }> {
  const plainText = documentToMarkdown(doc);
  const pageW = A4_RENDER_WIDTH_PX;
  const pageH = A4_RENDER_HEIGHT_PX;
  const padX = 56;
  const padY = 64;
  const maxTextW = pageW - padX * 2;
  const lineHeight = 24;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d')!;
  mCtx.font = '15px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

  const wrappedLines: string[] = [];
  for (const rawLine of plainText.split('\n')) {
    if (!rawLine.trim()) {
      wrappedLines.push('');
      continue;
    }
    const words = rawLine.split(' ');
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (mCtx.measureText(candidate).width > maxTextW && current) {
        wrappedLines.push(current);
        current = w;
      } else {
        current = candidate;
      }
    }
    if (current) wrappedLines.push(current);
  }

  const linesPerPage = Math.max(10, Math.floor((pageH - padY * 2) / lineHeight));
  const totalPages = Math.max(1, Math.ceil(wrappedLines.length / linesPerPage));
  const pdfDoc = await PDFDocument.create();
  let previewDataUrl: string | undefined;

  for (let p = 0; p < totalPages; p++) {
    const canvas = document.createElement('canvas');
    canvas.width = pageW * 2;
    canvas.height = pageH * 2;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(2, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, pageW, pageH);
    ctx.fillStyle = '#181A20';
    ctx.font = '15px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

    const slice = wrappedLines.slice(p * linesPerPage, (p + 1) * linesPerPage);
    slice.forEach((line, idx) => {
      const y = padY + (idx + 1) * lineHeight;
      if (line.startsWith('#')) {
        ctx.font = '700 19px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(line.replace(/^#+\s*/, ''), padX, y);
        ctx.font = '15px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      } else {
        ctx.fillText(line, padX, y);
      }
    });

    const dataUrl = canvas.toDataURL('image/png');
    if (p === 0) previewDataUrl = dataUrl;
    const pngBytes = await dataUrlToBytes(dataUrl);
    const embedded = await pdfDoc.embedPng(pngBytes);
    const page = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
    page.drawImage(embedded, { x: 0, y: 0, width: A4_WIDTH_PT, height: A4_HEIGHT_PT });
  }

  const outBytes = new Uint8Array(await pdfDoc.save());
  return { bytes: outBytes, pageCount: pdfDoc.getPageCount(), previewDataUrl };
}

/**
 * Renders any PartitionDocument (imported DOCX, MD, HTML, TXT, CSV, .partition, or active document)
 * into clean multi-page A4 PDF bytes inside an isolated iframe (no Tailwind CSS v4 oklch bleed).
 */
export async function renderPartitionDocumentToPdfBytes(
  doc: PartitionDocument
): Promise<{ bytes: Uint8Array; pageCount: number; previewDataUrl?: string }> {
  const cleanPaperDoc: PartitionDocument = {
    ...doc,
    settings: {
      ...doc.settings,
      pageWidth: 'wide',
      customSheetBgHex: '#FFFFFF',
      customSheetTextHex: '#181A20',
      watermarkText: '',
    },
  };

  const standaloneHtml = buildStandaloneHtmlString(cleanPaperDoc, 'paper').replace(
    'body {',
    'body { background: #FFFFFF !important; padding: 0 !important; margin: 0 !important; width: 794px !important;'
  );

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-99999px';
  iframe.style.top = '0';
  iframe.style.width = `${A4_RENDER_WIDTH_PX}px`;
  iframe.style.height = `${A4_RENDER_HEIGHT_PX}px`;
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  try {
    const iframeDoc = iframe.contentDocument;
    if (!iframeDoc) {
      return await renderDocumentFallbackToPdfBytes(doc);
    }

    iframeDoc.open();
    iframeDoc.write(standaloneHtml);
    iframeDoc.close();

    // Ensure main stretches cleanly with white background and subtle outer border removed
    const mainEl = iframeDoc.querySelector('main') as HTMLElement | null;
    if (mainEl) {
      mainEl.style.maxWidth = `${A4_RENDER_WIDTH_PX}px`;
      mainEl.style.width = `${A4_RENDER_WIDTH_PX}px`;
      mainEl.style.border = 'none';
      mainEl.style.borderRadius = '0px';
      mainEl.style.boxSizing = 'border-box';
      mainEl.style.padding = '44px 52px';
      mainEl.style.background = '#FFFFFF';
    }

    // Wait one animation frame, font readiness, and image decoding
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    try {
      await iframeDoc.fonts?.ready;
    } catch {
      // Ignore font readiness check failure
    }
    const imgs = Array.from(iframeDoc.images ?? []);
    if (imgs.length > 0) {
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((res) => {
                img.onload = () => res();
                img.onerror = () => res();
                setTimeout(res, 1500);
              })
        )
      );
    }

    const totalDocHeight = Math.max(
      A4_RENDER_HEIGHT_PX,
      iframeDoc.body.scrollHeight,
      mainEl?.scrollHeight ?? 0
    );

    // Collect block bottom boundaries in CSS px so we can break cleanly between blocks
    const breakCandidates: number[] = [];
    if (mainEl) {
      const containerTop = mainEl.getBoundingClientRect().top;
      const bodyNodes = iframeDoc.querySelectorAll('.doc-body > *, .doc-meta, .doc-subtitle');
      bodyNodes.forEach((node) => {
        const rect = (node as HTMLElement).getBoundingClientRect();
        const bottom = Math.round(rect.bottom - containerTop);
        if (bottom > 40) {
          breakCandidates.push(bottom);
        }
      });
    }

    const { default: html2canvas } = await import('html2canvas');
    const targetEl = mainEl || iframeDoc.body;
    const renderScale = 2;
    const fullCanvas = await html2canvas(targetEl, {
      scale: renderScale,
      backgroundColor: '#FFFFFF',
      useCORS: true,
      width: A4_RENDER_WIDTH_PX,
      height: totalDocHeight,
      windowWidth: A4_RENDER_WIDTH_PX,
    });

    const pageSliceHeightPx = A4_RENDER_HEIGHT_PX;
    const totalCssHeight = fullCanvas.height / renderScale;

    // Compute clean page break offsets in CSS pixels
    const pageOffsets: { startCssY: number; endCssY: number }[] = [];
    let cursorCssY = 0;

    while (cursorCssY < totalCssHeight - 8) {
      const maxEnd = Math.min(totalCssHeight, cursorCssY + pageSliceHeightPx);
      let chosenEnd = maxEnd;

      if (maxEnd < totalCssHeight - 8) {
        // Look for the latest block bottom within [cursor + 45% page, maxEnd - 8]
        const minAccept = cursorCssY + pageSliceHeightPx * 0.45;
        let bestCandidate = -1;
        for (const c of breakCandidates) {
          if (c >= minAccept && c <= maxEnd - 6) {
            bestCandidate = c;
          }
        }
        if (bestCandidate > cursorCssY + 80) {
          chosenEnd = bestCandidate;
        }
      }

      pageOffsets.push({ startCssY: cursorCssY, endCssY: chosenEnd });
      cursorCssY = chosenEnd;
      if (pageOffsets.length >= 60) break;
    }

    if (pageOffsets.length === 0) {
      pageOffsets.push({ startCssY: 0, endCssY: Math.min(totalCssHeight, pageSliceHeightPx) });
    }

    const pdfDoc = await PDFDocument.create();
    let previewDataUrl: string | undefined;

    for (let i = 0; i < pageOffsets.length; i++) {
      const { startCssY, endCssY } = pageOffsets[i];
      const srcY = Math.max(0, Math.round(startCssY * renderScale));
      const srcH = Math.max(1, Math.round((endCssY - startCssY) * renderScale));

      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = fullCanvas.width;
      pageCanvas.height = Math.round(pageSliceHeightPx * renderScale);
      const pCtx = pageCanvas.getContext('2d')!;
      pCtx.fillStyle = '#FFFFFF';
      pCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      pCtx.drawImage(
        fullCanvas,
        0,
        srcY,
        fullCanvas.width,
        Math.min(srcH, fullCanvas.height - srcY),
        0,
        0,
        pageCanvas.width,
        Math.min(srcH, fullCanvas.height - srcY)
      );

      const pageDataUrl = pageCanvas.toDataURL('image/png');
      if (i === 0) previewDataUrl = pageDataUrl;
      const pngBytes = await dataUrlToBytes(pageDataUrl);
      const embedded = await pdfDoc.embedPng(pngBytes);
      const pdfPage = pdfDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
      pdfPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: A4_WIDTH_PT,
        height: A4_HEIGHT_PT,
      });
    }

    const outBytes = new Uint8Array(await pdfDoc.save());
    return {
      bytes: outBytes,
      pageCount: pdfDoc.getPageCount(),
      previewDataUrl,
    };
  } catch {
    return await renderDocumentFallbackToPdfBytes(doc);
  } finally {
    if (iframe.parentNode) {
      document.body.removeChild(iframe);
    }
  }
}

export async function inspectPartitionDocForMerge(
  doc: PartitionDocument,
  labelName?: string,
  sourceFormat = 'partition',
  sourceFile?: File
): Promise<PdfMergeItem> {
  const rendered = await renderPartitionDocumentToPdfBytes(doc);
  const displayName = labelName || `${doc.title || 'document'}.partition`;
  return {
    id: uid('docm'),
    kind: 'document',
    file: sourceFile,
    name: displayName,
    sizeBytes: sourceFile?.size ?? rendered.bytes.byteLength,
    pageCount: rendered.pageCount,
    pageRangeInput: '',
    bytes: rendered.bytes,
    previewDataUrl: rendered.previewDataUrl,
    sourceDocument: doc,
    sourceFormat: sourceFormat.toUpperCase(),
  };
}

export async function inspectPdfFile(file: File, lang: Language): Promise<PdfMergeItem> {
  if (isImageFile(file)) {
    try {
      const processed = await fileToProcessedImage(file, 2400);
      return {
        id: uid('img'),
        kind: 'image',
        file,
        name: file.name,
        sizeBytes: file.size,
        pageCount: 1,
        pageRangeInput: '',
        bytes: processed.bytes,
        previewDataUrl: processed.dataUrl,
        imageFormat: processed.format,
        imageWidth: processed.width,
        imageHeight: processed.height,
      };
    } catch {
      throw new Error(
        lang === 'fr'
          ? `Impossible de lire l’image « ${file.name} ».`
          : lang === 'zh'
          ? `无法读取图片“${file.name}”。`
          : `Could not read image "${file.name}".`
      );
    }
  }

  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  if (!isPdf) {
    // Attempt universal document inspection (DOCX, MD, HTML, TXT, RTF, CSV, JSON, XML, YAML, .partition, code)
    const parsed = await parseInputFileUniversal(file, lang);
    return await inspectPartitionDocForMerge(
      parsed.document,
      file.name,
      parsed.sourceFormat,
      file
    );
  }

  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const pdfDoc = await PDFDocument.load(bytes);
    const pageCount = pdfDoc.getPageCount();
    if (pageCount <= 0) {
      throw new Error(
        lang === 'fr'
          ? `Le PDF « ${file.name} » ne contient aucune page.`
          : lang === 'zh'
          ? `PDF “${file.name}” 不包含任何页面。`
          : `PDF "${file.name}" has no pages.`
      );
    }
    return {
      id: uid('pdf'),
      kind: 'pdf',
      file,
      name: file.name,
      sizeBytes: file.size,
      pageCount,
      pageRangeInput: '',
      bytes,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (/encrypted/i.test(msg)) {
      throw new Error(
        lang === 'fr'
          ? `Le PDF « ${file.name} » est chiffré ou protégé par mot de passe.`
          : lang === 'zh'
          ? `PDF “${file.name}” 已加密或受密码保护。`
          : `PDF "${file.name}" is encrypted or password-protected.`
      );
    }
    throw new Error(
      lang === 'fr'
        ? `Impossible de lire le PDF « ${file.name} ».`
        : lang === 'zh'
        ? `无法读取 PDF “${file.name}”。`
        : `Could not read PDF "${file.name}".`
    );
  }
}

export async function mergePdfItems(
  items: PdfMergeItem[],
  lang: Language
): Promise<MergedPdfResult> {
  if (items.length === 0) {
    throw new Error(
      lang === 'fr'
        ? 'Ajoutez au moins un fichier (PDF, image ou document).'
        : lang === 'zh'
        ? '请至少添加一个文件（PDF、图片或文档）。'
        : 'Add at least one file (PDF, image, or document).'
    );
  }

  const mergedPdf = await PDFDocument.create();
  let pdfCount = 0;
  let imageCount = 0;
  let docCount = 0;

  for (const item of items) {
    if (item.kind === 'image') {
      imageCount++;
      const embedded =
        item.imageFormat === 'jpg'
          ? await mergedPdf.embedJpg(item.bytes)
          : await mergedPdf.embedPng(item.bytes);

      const page = mergedPdf.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
      const availW = A4_WIDTH_PT - A4_MARGIN_PT * 2;
      const availH = A4_HEIGHT_PT - A4_MARGIN_PT * 2;
      const scale = Math.min(availW / embedded.width, availH / embedded.height);
      const drawW = embedded.width * scale;
      const drawH = embedded.height * scale;
      const x = (A4_WIDTH_PT - drawW) / 2;
      const y = (A4_HEIGHT_PT - drawH) / 2;

      page.drawImage(embedded, {
        x,
        y,
        width: drawW,
        height: drawH,
      });
      continue;
    }

    if (item.kind === 'document') {
      docCount++;
    } else {
      pdfCount++;
    }

    const range = parsePageRange(item.pageRangeInput, item.pageCount);
    if (!range.valid) {
      throw new Error(
        lang === 'fr'
          ? `Plage de pages invalide pour « ${item.name} » (ex: 1-3, 5).`
          : lang === 'zh'
          ? `“${item.name}” 的页码范围无效（例如：1-3, 5）。`
          : `Invalid page range for "${item.name}" (e.g. 1-3, 5).`
      );
    }

    const srcDoc = await PDFDocument.load(item.bytes);
    const copiedPages = await mergedPdf.copyPages(srcDoc, range.indices);
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  const mergedBytes = await mergedPdf.save();
  const normalizedBytes = new Uint8Array(mergedBytes);

  return {
    bytes: normalizedBytes,
    blob: new Blob([normalizedBytes], { type: 'application/pdf' }),
    totalPages: mergedPdf.getPageCount(),
    sizeBytes: normalizedBytes.byteLength,
    sourceNames: items.map((item) => item.name),
    pdfCount,
    imageCount,
    docCount,
  };
}

export function normalizePdfFilename(rawName: string, fallbackBase: string): string {
  const cleaned = rawName
    .trim()
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, '_');
  const base = cleaned || fallbackBase;
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

export function downloadMergedPdf(
  result: MergedPdfResult,
  rawFilename: string,
  fallbackBase: string
): string {
  const finalName = normalizePdfFilename(rawFilename, fallbackBase);
  downloadBlob(finalName, result.blob);
  return finalName;
}

export async function buildPartitionDocFromMergedPdf(
  result: MergedPdfResult,
  rawFilename: string,
  fallbackBase: string,
  items?: PdfMergeItem[]
): Promise<PartitionDocument> {
  const finalName = normalizePdfFilename(rawFilename, fallbackBase);
  const displayTitle = finalName.replace(/\.pdf$/i, '');

  // When mixed items include images or structured documents, reconstruct exact sequence
  // preserving lossless blocks from documents, text/tables from PDFs, and crisp image blocks!
  if (items && items.some((i) => i.kind === 'image' || i.kind === 'document')) {
    const blocks: PartitionBlock[] = [];

    for (const item of items) {
      if (item.kind === 'image' && item.file) {
        const processed = await fileToProcessedImage(item.file, 1500);
        blocks.push({
          id: uid('blk'),
          type: 'image',
          imageDataUrl: processed.dataUrl,
          imageAlt: item.name,
          imageCaption: item.name.replace(/\.[^.]+$/, ''),
          imageWidthPct: 90,
          imageNotes: '',
        });
      } else if (item.kind === 'document' && item.sourceDocument) {
        const docTitle = item.sourceDocument.title?.trim();
        if (docTitle) {
          blocks.push({
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: docTitle,
          });
        }
        const clonedBlocks = JSON.parse(
          JSON.stringify(item.sourceDocument.blocks)
        ) as PartitionBlock[];
        blocks.push(...clonedBlocks.map((b) => ({ ...b, id: uid('blk') })));
      } else {
        const range = parsePageRange(item.pageRangeInput, item.pageCount);
        const subDoc = await PDFDocument.create();
        const srcDoc = await PDFDocument.load(item.bytes);
        const copied = await subDoc.copyPages(
          srcDoc,
          range.valid ? range.indices : Array.from({ length: item.pageCount }, (_, idx) => idx)
        );
        copied.forEach((p) => subDoc.addPage(p));
        const subBytes = await subDoc.save();
        const subFile = new File([new Uint8Array(subBytes)], item.name, {
          type: 'application/pdf',
        });
        const parsedSub = await importAnyFileToDocument(subFile);
        if (parsedSub.title && parsedSub.title.trim()) {
          blocks.push({
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: parsedSub.title.trim(),
          });
        }
        blocks.push(...parsedSub.blocks);
      }
    }

    const sourcesLabel =
      result.sourceNames.length > 3
        ? `${result.sourceNames.slice(0, 3).join(' + ')} +${result.sourceNames.length - 3}`
        : result.sourceNames.join(' + ');

    return buildDocumentShell(
      displayTitle,
      blocks,
      `${result.totalPages} pages · ${sourcesLabel}`
    );
  }

  const mergedFile = new File([new Uint8Array(result.bytes)], finalName, {
    type: 'application/pdf',
  });

  const parsedDoc = await importAnyFileToDocument(mergedFile);

  let nextBlocks: PartitionBlock[] = parsedDoc.blocks;
  if (
    parsedDoc.title &&
    parsedDoc.title.trim() &&
    parsedDoc.title.trim().toLowerCase() !== displayTitle.toLowerCase()
  ) {
    nextBlocks = [
      { id: uid('blk'), type: 'heading', level: 1, content: parsedDoc.title.trim() },
      ...parsedDoc.blocks,
    ];
  }

  const sourcesLabel =
    result.sourceNames.length > 3
      ? `${result.sourceNames.slice(0, 3).join(' + ')} +${result.sourceNames.length - 3}`
      : result.sourceNames.join(' + ');

  return {
    ...parsedDoc,
    title: displayTitle,
    subtitle: `${result.totalPages} pages · ${sourcesLabel}`,
    blocks: nextBlocks,
    settings: {
      ...parsedDoc.settings,
      showToc: nextBlocks.some((b) => b.type === 'heading'),
    },
  };
}
