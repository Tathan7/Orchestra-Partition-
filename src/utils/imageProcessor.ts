import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker } from 'tesseract.js';
import { uid } from '../data/templates';
import { Language, PartitionBlock, PartitionDocument } from '../types/partition';
import { buildDocumentShell, importAnyFileToDocument, tryParseTextAsTable } from './documentImporter';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg'] as const;

export const IMAGE_ONLY_ACCEPT = '.jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,image/*';
export const PDF_AND_IMAGE_ACCEPT =
  '.pdf,.jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,image/*,application/pdf';
export const ALL_STUDIO_IMPORT_ACCEPT =
  '.pdf,.docx,.md,.markdown,.txt,.html,.htm,.partition,.json,.csv,.tsv,.xml,.yaml,.yml,.rtf,.jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,image/*,application/pdf,.js,.jsx,.ts,.tsx,.py,.sql,.css,.java,.cpp,.c,.h,.rs,.go,.sh';

export type OcrLanguageCode = 'fra' | 'eng' | 'chi_sim' | 'fra+eng';

export interface ProcessedImagePayload {
  dataUrl: string;
  bytes: Uint8Array;
  format: 'png' | 'jpg';
  width: number;
  height: number;
}

export interface RenderedPdfPageImage {
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

export interface OcrExtractionResult {
  text: string;
  confidence: number;
  pageCount: number;
  usedOcr: boolean;
  previewDataUrl?: string;
}

export function isImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  return (IMAGE_EXTENSIONS as readonly string[]).includes(ext);
}

export function getDefaultOcrLang(lang: Language): OcrLanguageCode {
  if (lang === 'fr') return 'fra';
  if (lang === 'zh') return 'chi_sim';
  return 'eng';
}

function loadHtmlImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Unable to decode image: ${file.name}`));
    };
    img.src = url;
  });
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
 * Normalizes ANY browser-readable image (JPG, JPEG, PNG, WEBP, GIF, BMP, SVG)
 * via Canvas into a safe, properly oriented PNG or JPEG DataURL + Uint8Array
 * compatible with DocumentEditor, DOCX ImageRun, PDF-lib, and Tesseract OCR.
 */
export async function fileToProcessedImage(
  file: File,
  maxDimension = 1800,
  preferFormat?: 'png' | 'jpg' | 'webp'
): Promise<ProcessedImagePayload> {
  let width = 0;
  let height = 0;
  let drawable: CanvasImageSource;
  let bitmapToClose: ImageBitmap | null = null;

  const isSvg =
    file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

  if (!isSvg && typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      bitmapToClose = bitmap;
      drawable = bitmap;
      width = bitmap.width;
      height = bitmap.height;
    } catch {
      const img = await loadHtmlImageFromFile(file);
      drawable = img;
      width = img.naturalWidth || 1200;
      height = img.naturalHeight || 800;
    }
  } else {
    const img = await loadHtmlImageFromFile(file);
    drawable = img;
    width = img.naturalWidth || 1200;
    height = img.naturalHeight || 800;
  }

  const scale =
    Math.max(width, height) > maxDimension
      ? maxDimension / Math.max(width, height)
      : 1;
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmapToClose?.close();
    throw new Error('Canvas 2D context unavailable');
  }

  const isSourceJpg =
    file.type === 'image/jpeg' || /\.(jpe?g)$/i.test(file.name);
  const chosen = preferFormat ?? (isSourceJpg ? 'jpg' : 'png');

  if (chosen === 'jpg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(drawable, 0, 0, targetW, targetH);
  bitmapToClose?.close();

  const mime =
    chosen === 'jpg'
      ? 'image/jpeg'
      : chosen === 'webp'
      ? 'image/webp'
      : 'image/png';
  const quality = chosen === 'png' ? undefined : 0.92;
  const dataUrl = canvas.toDataURL(mime, quality);
  const bytes = await dataUrlToBytes(dataUrl);

  return {
    dataUrl,
    bytes,
    format: chosen === 'jpg' ? 'jpg' : 'png',
    width: targetW,
    height: targetH,
  };
}

export async function convertImageFileToBlob(
  file: File,
  target: 'png' | 'jpeg' | 'webp'
): Promise<{ blob: Blob; ext: string; dataUrl: string }> {
  const prefer = target === 'jpeg' ? 'jpg' : target;
  const processed = await fileToProcessedImage(file, 2600, prefer);
  const mime =
    target === 'jpeg'
      ? 'image/jpeg'
      : target === 'webp'
      ? 'image/webp'
      : 'image/png';
  const ext = target === 'jpeg' ? 'jpg' : target;
  return {
    blob: new Blob([new Uint8Array(processed.bytes)], { type: mime }),
    ext,
    dataUrl: processed.dataUrl,
  };
}

export async function renderPdfPagesToImages(
  file: File,
  target: 'png' | 'jpeg' = 'png',
  scale = 2,
  maxPages = 25
): Promise<RenderedPdfPageImage[]> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const limit = Math.min(pdf.numPages, maxPages);
  const pages: RenderedPdfPageImage[] = [];

  for (let p = 1; p <= limit; p++) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport,
      canvas,
    }).promise;

    const mime = target === 'jpeg' ? 'image/jpeg' : 'image/png';
    const dataUrl = canvas.toDataURL(mime, target === 'jpeg' ? 0.92 : undefined);
    const bytes = await dataUrlToBytes(dataUrl);
    pages.push({
      pageNumber: p,
      dataUrl,
      blob: new Blob([new Uint8Array(bytes)], { type: mime }),
      width: canvas.width,
      height: canvas.height,
    });
  }

  return pages;
}

export async function runLocalOcrOnImageSource(
  source: string | File,
  ocrLang: OcrLanguageCode,
  onProgress?: (pct: number) => void
): Promise<{ text: string; confidence: number; previewDataUrl: string }> {
  let imageInput: string = '';
  if (typeof source === 'string') {
    imageInput = source;
  } else {
    const processed = await fileToProcessedImage(source, 2200, 'png');
    imageInput = processed.dataUrl;
  }

  onProgress?.(5);
  const worker = await createWorker(ocrLang, 1, {
    logger: (msg) => {
      if (msg.status === 'recognizing text' && typeof msg.progress === 'number') {
        onProgress?.(Math.min(99, Math.max(10, Math.round(msg.progress * 100))));
      }
    },
  });

  try {
    const result = await worker.recognize(imageInput);
    onProgress?.(100);
    return {
      text: (result.data.text || '').trim(),
      confidence: Math.round(result.data.confidence || 0),
      previewDataUrl: imageInput,
    };
  } finally {
    await worker.terminate();
  }
}

export async function runLocalOcrOnFile(
  file: File,
  ocrLang: OcrLanguageCode,
  forceVisualPdfOcr = false,
  onProgress?: (pct: number) => void
): Promise<OcrExtractionResult> {
  if (isImageFile(file)) {
    const res = await runLocalOcrOnImageSource(file, ocrLang, onProgress);
    return {
      text: res.text,
      confidence: res.confidence,
      pageCount: 1,
      usedOcr: true,
      previewDataUrl: res.previewDataUrl,
    };
  }

  // PDF input: try fast embedded digital text first unless user requested visual OCR
  if (!forceVisualPdfOcr) {
    onProgress?.(20);
    const parsedDoc = await importAnyFileToDocument(file);
    const digitalChunks: string[] = [];
    parsedDoc.blocks.forEach((b) => {
      if (b.type === 'table') {
        const hdr = (b.headers ?? []).join(' | ');
        const rows = (b.rows ?? []).map((r) => r.join(' | '));
        if (hdr) digitalChunks.push(hdr, ...rows);
      } else if (b.type === 'list') {
        (b.items ?? []).forEach((it) => digitalChunks.push(`- ${it}`));
      } else if (b.content) {
        digitalChunks.push(b.content.replace(/<[^>]+>/g, ''));
      }
    });
    const combinedDigital = digitalChunks.join('\n\n').trim();
    if (combinedDigital.length >= 25) {
      const renderedFirst = await renderPdfPagesToImages(file, 'png', 1.4, 1);
      onProgress?.(100);
      return {
        text: combinedDigital,
        confidence: 100,
        pageCount: renderedFirst.length > 0 ? Math.max(1, parsedDoc.blocks.length) : 1,
        usedOcr: false,
        previewDataUrl: renderedFirst[0]?.dataUrl,
      };
    }
  }

  // Scanned PDF or forced visual OCR: render up to 8 pages & OCR each page
  const renderedPages = await renderPdfPagesToImages(file, 'png', 2, 8);
  if (renderedPages.length === 0) {
    throw new Error('No renderable PDF pages found.');
  }

  const pageTexts: string[] = [];
  let totalConfidence = 0;

  for (let i = 0; i < renderedPages.length; i++) {
    const page = renderedPages[i];
    const res = await runLocalOcrOnImageSource(page.dataUrl, ocrLang, (subPct) => {
      const overall = Math.round(((i + subPct / 100) / renderedPages.length) * 100);
      onProgress?.(overall);
    });
    if (res.text) {
      pageTexts.push(
        renderedPages.length > 1
          ? `--- Page ${page.pageNumber} ---\n${res.text}`
          : res.text
      );
    }
    totalConfidence += res.confidence;
  }

  return {
    text: pageTexts.join('\n\n').trim(),
    confidence: Math.round(totalConfidence / renderedPages.length),
    pageCount: renderedPages.length,
    usedOcr: true,
    previewDataUrl: renderedPages[0]?.dataUrl,
  };
}

export function buildStructuredBlocksFromOcrText(rawText: string): PartitionBlock[] {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  if (!cleaned) {
    return [{ id: uid('blk'), type: 'paragraph', content: '' }];
  }

  const chunks = cleaned.split(/\n{2,}/);
  const blocks: PartitionBlock[] = [];

  chunks.forEach((chunk) => {
    const lines = chunk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const tableCandidate = tryParseTextAsTable(lines.join('\n'));
    if (tableCandidate) {
      blocks.push(tableCandidate);
      return;
    }

    const allBullets = lines.every((l) => /^[-*•]\s+/.test(l));
    const allNumbered = lines.every((l) => /^\d+[.)]\s+/.test(l));

    if (allBullets || allNumbered) {
      blocks.push({
        id: uid('blk'),
        type: 'list',
        listStyle: allNumbered ? 'numbered' : 'bullet',
        items: lines.map((l) => l.replace(/^([-*•]|\d+[.)])\s+/, '')),
      });
    } else if (lines.length === 1 && lines[0].length <= 72 && !/[.!?]$/.test(lines[0])) {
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

  return blocks.length > 0 ? blocks : [{ id: uid('blk'), type: 'paragraph', content: cleaned }];
}

export async function buildIllustratedDocumentFromImage(
  file: File,
  lang: Language,
  includeOcrText?: string
): Promise<PartitionDocument> {
  const processed = await fileToProcessedImage(file, 1600);
  const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Image';

  const blocks: PartitionBlock[] = [
    {
      id: uid('blk'),
      type: 'image',
      imageDataUrl: processed.dataUrl,
      imageAlt: file.name,
      imageCaption: cleanName,
      imageWidthPct: 90,
      imageNotes: '',
    },
  ];

  if (includeOcrText && includeOcrText.trim()) {
    blocks.push({
      id: uid('blk'),
      type: 'heading',
      level: 2,
      content: lang === 'fr' ? 'Texte extrait (OCR)' : lang === 'zh' ? 'OCR 识别文本' : 'Extracted Text (OCR)',
    });
    blocks.push(...buildStructuredBlocksFromOcrText(includeOcrText));
  }

  return buildDocumentShell(
    cleanName,
    blocks,
    `${processed.width} × ${processed.height} px`
  );
}
