import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Check,
  Download,
  ExternalLink,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  GripVertical,
  ImagePlus,
  Languages,
  Layers,
  Loader2,
  Plus,
  ScanText,
  Sparkles,
  Table2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { uid } from '../data/templates';
import { TranslationSchema } from '../i18n/translations';
import { AppThemeMode, Language, PartitionBlock, PartitionDocument } from '../types/partition';
import { buildDocumentShell } from '../utils/documentImporter';
import { documentToMarkdown } from '../utils/exporters';
import {
  BinaryNotConvertibleError,
  buildConverterPreview,
  ConverterTargetFormat,
  downloadConvertedOutput,
  ParsedConverterInput,
  parseInputFileForConverter,
  TARGET_FORMATS,
} from '../utils/fileConverter';
import {
  ALL_STUDIO_IMPORT_ACCEPT,
  buildIllustratedDocumentFromImage,
  buildStructuredBlocksFromOcrText,
  fileToProcessedImage,
  getDefaultOcrLang,
  isImageFile,
  OcrExtractionResult,
  OcrLanguageCode,
  PDF_AND_IMAGE_ACCEPT,
  renderPdfPagesToImages,
  runLocalOcrOnFile,
} from '../utils/imageProcessor';
import {
  buildPartitionDocFromMergedPdf,
  downloadMergedPdf,
  formatFileSize,
  inspectPartitionDocForMerge,
  inspectPdfFile,
  MergedPdfResult,
  mergePdfItems,
  parsePageRange,
  PdfMergeItem,
} from '../utils/pdfMerger';
import { PdfImagesIcon } from './PdfImagesIcon';

export type FileConverterTab = 'merge' | 'ocr' | 'convert';

interface FileConverterModalProps {
  isOpen: boolean;
  initialTab?: FileConverterTab;
  preloadedOcrFile?: File | null;
  onConsumePreloadedOcrFile?: () => void;
  onClose: () => void;
  activeDoc: PartitionDocument | null;
  themeMode: AppThemeMode;
  lang: Language;
  t: TranslationSchema;
  onOpenInStudio: (doc: PartitionDocument) => void;
  onInsertBlocksToActiveDoc?: (blocks: PartitionBlock[]) => void;
}

export const FileConverterModal: React.FC<FileConverterModalProps> = ({
  isOpen,
  initialTab = 'merge',
  preloadedOcrFile = null,
  onConsumePreloadedOcrFile,
  onClose,
  activeDoc,
  themeMode,
  lang,
  t,
  onOpenInStudio,
  onInsertBlocksToActiveDoc,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const ocrInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<FileConverterTab>(initialTab);

  // Single-file converter state
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsedInput, setParsedInput] = useState<ParsedConverterInput | null>(null);
  const [targetFormat, setTargetFormat] = useState<ConverterTargetFormat>('docx');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Mixed PDF + Images Merger state
  const [pdfItems, setPdfItems] = useState<PdfMergeItem[]>([]);
  const [pdfDraggingOver, setPdfDraggingOver] = useState(false);
  const [inspectingPdfs, setInspectingPdfs] = useState(false);
  const [mergingPdfs, setMergingPdfs] = useState(false);
  const [extractingToStudio, setExtractingToStudio] = useState(false);
  const [mergeError, setMergeError] = useState<string | null>(null);
  const [mergedResult, setMergedResult] = useState<MergedPdfResult | null>(null);
  const [outputFilename, setOutputFilename] = useState<string>(
    `${t.converterModal.mergeDefaultFilename}.pdf`
  );
  const [mergeDownloaded, setMergeDownloaded] = useState(false);
  const [draggedRowId, setDraggedRowId] = useState<string | null>(null);
  const [dragOverRowId, setDragOverRowId] = useState<string | null>(null);

  // OCR & Dual-Mode Image/PDF Reader state
  const [ocrFile, setOcrFile] = useState<File | null>(null);
  const [ocrPreviewUrl, setOcrPreviewUrl] = useState<string | null>(null);
  const [ocrIsImage, setOcrIsImage] = useState<boolean>(false);
  const [ocrDimensions, setOcrDimensions] = useState<string | null>(null);
  const [ocrLang, setOcrLang] = useState<OcrLanguageCode>(() => getDefaultOcrLang(lang));
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [ocrRunning, setOcrRunning] = useState<boolean>(false);
  const [ocrResult, setOcrResult] = useState<OcrExtractionResult | null>(null);
  const [ocrEditableText, setOcrEditableText] = useState<string>('');
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [ocrDragging, setOcrDragging] = useState<boolean>(false);
  const [ocrBuildingDoc, setOcrBuildingDoc] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    setOcrLang(getDefaultOcrLang(lang));
  }, [lang]);

  useEffect(() => {
    setOutputFilename((prev) => {
      const defaults = [
        'Dossier_Complet_Fusionne.pdf',
        'Merged_Document.pdf',
        '合并完整文档.pdf',
      ];
      if (!prev.trim() || defaults.includes(prev)) {
        return `${t.converterModal.mergeDefaultFilename}.pdf`;
      }
      return prev;
    });
  }, [t.converterModal.mergeDefaultFilename]);

  const loadOcrCandidateFile = async (file: File) => {
    setOcrError(null);
    setOcrResult(null);
    setOcrEditableText('');
    setOcrProgress(0);
    setOcrFile(file);

    const imgFlag = isImageFile(file);
    setOcrIsImage(imgFlag);

    if (imgFlag) {
      try {
        const processed = await fileToProcessedImage(file, 1400);
        setOcrPreviewUrl(processed.dataUrl);
        setOcrDimensions(`${processed.width} × ${processed.height} px`);
      } catch {
        setOcrPreviewUrl(null);
        setOcrDimensions(null);
        setOcrError(t.converterModal.genericError);
      }
      return;
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (isPdf) {
      setOcrDimensions(null);
      try {
        const rendered = await renderPdfPagesToImages(file, 'png', 1.3, 1);
        setOcrPreviewUrl(rendered[0]?.dataUrl ?? null);
      } catch {
        setOcrPreviewUrl(null);
      }
    } else {
      setOcrPreviewUrl(null);
      setOcrDimensions(null);
      setOcrError(t.converterModal.genericError);
    }
  };

  useEffect(() => {
    if (isOpen && preloadedOcrFile) {
      setActiveTab('ocr');
      void loadOcrCandidateFile(preloadedOcrFile);
      onConsumePreloadedOcrFile?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, preloadedOcrFile]);

  const afterPreview = useMemo(() => {
    if (!parsedInput) return '';
    return buildConverterPreview(parsedInput.document, targetFormat, themeMode);
  }, [parsedInput, targetFormat, themeMode]);

  const mergeStats = useMemo(() => {
    let totalSelectedPages = 0;
    let hasInvalidRange = false;

    const perItem = pdfItems.map((item) => {
      if (item.kind === 'image') {
        totalSelectedPages += 1;
        return { id: item.id, valid: true, selectedCount: 1 };
      }
      const parsed = parsePageRange(item.pageRangeInput, item.pageCount);
      if (!parsed.valid) {
        hasInvalidRange = true;
      } else {
        totalSelectedPages += parsed.indices.length;
      }
      return {
        id: item.id,
        valid: parsed.valid,
        selectedCount: parsed.valid ? parsed.indices.length : 0,
      };
    });

    return {
      perItemMap: new Map(perItem.map((p) => [p.id, p])),
      totalSelectedPages,
      hasInvalidRange,
    };
  }, [pdfItems]);

  if (!isOpen) return null;

  const copy = t.converterModal;

  // --- Converter Handlers ---
  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setDownloadSuccess(false);
    setParsing(true);
    try {
      const result = await parseInputFileForConverter(file, lang);
      setParsedInput(result);
      if (result.sourceFormat === 'image') setTargetFormat('pdf');
      else if (result.sourceFormat === 'csv') setTargetFormat('docx');
      else if (result.sourceFormat === 'pdf' || result.sourceFormat === 'docx') setTargetFormat('md');
      else if (result.sourceFormat === 'md') setTargetFormat('docx');
      else if (result.sourceFormat === 'json' || result.sourceFormat === 'xml') setTargetFormat('csv');
      else setTargetFormat('pdf');
    } catch (err) {
      setParsedInput(null);
      if (err instanceof BinaryNotConvertibleError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(err instanceof Error ? err.message : copy.genericError);
      }
    } finally {
      setParsing(false);
    }
  };

  const handleUseActiveDoc = () => {
    if (!activeDoc) return;
    setErrorMsg(null);
    setDownloadSuccess(false);
    const md = documentToMarkdown(activeDoc);
    setParsedInput({
      fileName: `${activeDoc.title || 'document'}.partition`,
      sourceFormat: 'partition',
      document: activeDoc,
      rawPreview: md,
      tableCount: activeDoc.blocks.filter((b) => b.type === 'table').length,
      blockCount: activeDoc.blocks.length,
    });
    setTargetFormat('docx');
  };

  const handleDownload = async () => {
    if (!parsedInput) return;
    setDownloading(true);
    setDownloadSuccess(false);
    try {
      await downloadConvertedOutput(
        parsedInput.document,
        targetFormat,
        themeMode,
        parsedInput.sourceFile,
        lang
      );
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2200);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : copy.genericError);
    } finally {
      setDownloading(false);
    }
  };

  const handleOpenInStudio = () => {
    if (!parsedInput) return;
    onOpenInStudio(parsedInput.document);
    onClose();
  };

  // --- Mixed PDF + Images Merger Handlers ---
  const handlePdfFilesAdded = async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    setMergeError(null);
    setMergeDownloaded(false);
    setMergedResult(null);
    setInspectingPdfs(true);

    const added: PdfMergeItem[] = [];
    const errors: string[] = [];

    for (const file of incoming) {
      try {
        const inspected = await inspectPdfFile(file, lang);
        added.push(inspected);
      } catch (err) {
        errors.push(err instanceof Error ? err.message : copy.genericError);
      }
    }

    if (added.length > 0) {
      setPdfItems((prev) => [...prev, ...added]);
    }
    if (errors.length > 0) {
      setMergeError(errors[0]);
    }
    setInspectingPdfs(false);
  };

  const handleAddActiveDocToMerge = async () => {
    if (!activeDoc || inspectingPdfs) return;
    setMergeError(null);
    setMergeDownloaded(false);
    setMergedResult(null);
    setInspectingPdfs(true);
    try {
      const item = await inspectPartitionDocForMerge(
        activeDoc,
        `${activeDoc.title || 'document'}.partition`,
        'partition'
      );
      setPdfItems((prev) => [...prev, item]);
    } catch (err) {
      setMergeError(err instanceof Error ? err.message : copy.genericError);
    } finally {
      setInspectingPdfs(false);
    }
  };

  const handleMovePdfItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= pdfItems.length) return;
    setMergedResult(null);
    setMergeDownloaded(false);
    setPdfItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleReorderByDrop = (targetId: string) => {
    if (!draggedRowId || draggedRowId === targetId) {
      setDraggedRowId(null);
      setDragOverRowId(null);
      return;
    }
    setMergedResult(null);
    setMergeDownloaded(false);
    setPdfItems((prev) => {
      const fromIdx = prev.findIndex((p) => p.id === draggedRowId);
      const toIdx = prev.findIndex((p) => p.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDraggedRowId(null);
    setDragOverRowId(null);
  };

  const handleUpdatePageRange = (id: string, value: string) => {
    setMergedResult(null);
    setMergeDownloaded(false);
    setMergeError(null);
    setPdfItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pageRangeInput: value } : item))
    );
  };

  const handleRemovePdfItem = (id: string) => {
    setMergedResult(null);
    setMergeDownloaded(false);
    setMergeError(null);
    setPdfItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearPdfQueue = () => {
    setPdfItems([]);
    setMergedResult(null);
    setMergeDownloaded(false);
    setMergeError(null);
  };

  const canMerge =
    !inspectingPdfs &&
    !mergingPdfs &&
    !mergeStats.hasInvalidRange &&
    mergeStats.totalSelectedPages > 0 &&
    (pdfItems.length >= 2 ||
      (pdfItems.length === 1 &&
        (pdfItems[0].kind === 'image' ||
          pdfItems[0].kind === 'document' ||
          pdfItems[0].pageRangeInput.trim().length > 0)));

  const handleRunMerge = async () => {
    if (!canMerge) return;
    setMergeError(null);
    setMergeDownloaded(false);
    setMergingPdfs(true);
    try {
      const result = await mergePdfItems(pdfItems, lang);
      setMergedResult(result);
    } catch (err) {
      setMergeError(err instanceof Error ? err.message : copy.genericError);
    } finally {
      setMergingPdfs(false);
    }
  };

  const handleDownloadMerged = () => {
    if (!mergedResult) return;
    const savedName = downloadMergedPdf(
      mergedResult,
      outputFilename,
      copy.mergeDefaultFilename
    );
    setOutputFilename(savedName);
    setMergeDownloaded(true);
    setTimeout(() => setMergeDownloaded(false), 2400);
  };

  const handleOpenMergedInStudio = async () => {
    if (!mergedResult || extractingToStudio) return;
    setMergeError(null);
    setExtractingToStudio(true);
    try {
      const doc = await buildPartitionDocFromMergedPdf(
        mergedResult,
        outputFilename,
        copy.mergeDefaultFilename,
        pdfItems
      );
      onOpenInStudio(doc);
      onClose();
    } catch (err) {
      setMergeError(err instanceof Error ? err.message : copy.genericError);
    } finally {
      setExtractingToStudio(false);
    }
  };

  // --- OCR & Dual-Mode Image/PDF Handlers ---
  const handleRunOcr = async (forceVisualPdf = false) => {
    if (!ocrFile || ocrRunning) return;
    setOcrError(null);
    setOcrRunning(true);
    setOcrProgress(4);
    try {
      const res = await runLocalOcrOnFile(ocrFile, ocrLang, forceVisualPdf, setOcrProgress);
      setOcrResult(res);
      setOcrEditableText(res.text);
      if (res.previewDataUrl) {
        setOcrPreviewUrl(res.previewDataUrl);
      }
      if (!res.text.trim()) {
        setOcrError(copy.ocrEmptyNotice);
      }
    } catch (err) {
      setOcrError(err instanceof Error ? err.message : copy.genericError);
    } finally {
      setOcrRunning(false);
    }
  };

  const handleOpenOcrAsStructuredDoc = () => {
    if (!ocrFile || !ocrEditableText.trim()) return;
    const title = ocrFile.name.replace(/\.[^.]+$/, '') || 'Document OCR';
    const blocks = buildStructuredBlocksFromOcrText(ocrEditableText);
    const doc = buildDocumentShell(
      title,
      blocks,
      ocrResult?.usedOcr ? `OCR (${ocrLang.toUpperCase()})` : 'PDF'
    );
    onOpenInStudio(doc);
    onClose();
  };

  const handleOpenOcrAsIllustratedDoc = async () => {
    if (!ocrFile || !ocrIsImage || ocrBuildingDoc) return;
    setOcrBuildingDoc(true);
    setOcrError(null);
    try {
      const doc = await buildIllustratedDocumentFromImage(
        ocrFile,
        lang,
        ocrEditableText.trim() || undefined
      );
      onOpenInStudio(doc);
      onClose();
    } catch (err) {
      setOcrError(err instanceof Error ? err.message : copy.genericError);
    } finally {
      setOcrBuildingDoc(false);
    }
  };

  const handleInsertOcrTextToActive = () => {
    if (!activeDoc || !onInsertBlocksToActiveDoc || !ocrEditableText.trim()) return;
    const blocks = buildStructuredBlocksFromOcrText(ocrEditableText);
    onInsertBlocksToActiveDoc(blocks);
    onClose();
  };

  const handleInsertHdImageToActive = async () => {
    if (!activeDoc || !onInsertBlocksToActiveDoc || !ocrFile || !ocrIsImage || ocrBuildingDoc) {
      return;
    }
    setOcrBuildingDoc(true);
    setOcrError(null);
    try {
      const processed = await fileToProcessedImage(ocrFile, 1600);
      const imgBlock: PartitionBlock = {
        id: uid('blk'),
        type: 'image',
        imageDataUrl: processed.dataUrl,
        imageAlt: ocrFile.name,
        imageCaption: ocrFile.name.replace(/\.[^.]+$/, ''),
        imageWidthPct: 85,
        imageNotes: '',
      };
      onInsertBlocksToActiveDoc([imgBlock]);
      onClose();
    } catch (err) {
      setOcrError(err instanceof Error ? err.message : copy.genericError);
    } finally {
      setOcrBuildingDoc(false);
    }
  };

  const headerSubtitle =
    activeTab === 'merge'
      ? copy.mergeSubtitle
      : activeTab === 'ocr'
      ? copy.ocrSubtitle
      : copy.subtitle;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="glass-capsule w-full max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex flex-col gap-3 shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/35 flex items-center justify-center shrink-0">
                {activeTab === 'merge' ? (
                  <PdfImagesIcon className="w-4 h-4 text-[var(--ui-accent)]" />
                ) : activeTab === 'ocr' ? (
                  <ScanText className="w-4 h-4 text-[var(--ui-accent)]" />
                ) : (
                  <ArrowLeftRight className="w-4 h-4 text-[var(--ui-accent)]" />
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[var(--text-primary)] truncate">
                  {copy.studioTitle}
                </h2>
                <p className="text-xs text-[var(--text-muted)] truncate">{headerSubtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeTab === 'convert' && activeDoc && (
                <button
                  type="button"
                  onClick={handleUseActiveDoc}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] text-[11px] font-medium text-[var(--text-primary)] transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                  <span>{copy.useActiveDoc}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3 Mode Tabs */}
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] self-start">
            <button
              type="button"
              onClick={() => setActiveTab('merge')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'merge'
                  ? 'bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/40 text-[var(--text-primary)] shadow-sm'
                  : 'border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span>{copy.tabMergePdf}</span>
              {pdfItems.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[var(--ui-accent)] text-[#091118] text-[10px] font-bold leading-none">
                  {pdfItems.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('ocr')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'ocr'
                  ? 'bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/40 text-[var(--text-primary)] shadow-sm'
                  : 'border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <ScanText className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span>{copy.tabOcr}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('convert')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                activeTab === 'convert'
                  ? 'bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/40 text-[var(--text-primary)] shadow-sm'
                  : 'border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span>{copy.tabConvert}</span>
            </button>
          </div>
        </div>

        {/* BODY */}
        {activeTab === 'merge' ? (
          /* TAB 1: MIXED PDF + IMAGES MERGER */
          <>
            <div
              className="p-6 overflow-y-auto space-y-4 flex-1"
              onDragOver={(e) => {
                if (e.dataTransfer.types.includes('Files')) {
                  e.preventDefault();
                  setPdfDraggingOver(true);
                }
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setPdfDraggingOver(false);
                }
              }}
              onDrop={(e) => {
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  e.preventDefault();
                  setPdfDraggingOver(false);
                  void handlePdfFilesAdded(e.dataTransfer.files);
                }
              }}
            >
              <input
                ref={pdfInputRef}
                type="file"
                accept={ALL_STUDIO_IMPORT_ACCEPT}
                multiple
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    void handlePdfFilesAdded(e.target.files);
                  }
                  e.target.value = '';
                }}
                className="hidden"
              />

              {pdfItems.length === 0 ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => pdfInputRef.current?.click()}
                    disabled={inspectingPdfs}
                    className={`w-full py-10 px-6 rounded-xl border border-dashed transition-all flex flex-col items-center justify-center gap-3 text-center ${
                      pdfDraggingOver
                        ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] scale-[1.005]'
                        : 'border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/35 flex items-center justify-center">
                      {inspectingPdfs ? (
                        <Loader2 className="w-5 h-5 animate-spin text-[var(--ui-accent)]" />
                      ) : (
                        <PdfImagesIcon className="w-5 h-5 text-[var(--ui-accent)]" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        {inspectingPdfs ? copy.mergeInspecting : copy.mergeDropPrompt}
                      </div>
                      <div className="text-[11px] text-[var(--text-subtle)] mt-1">
                        PDF · DOCX · MD · TXT · HTML · JPG · PNG · WEBP · SVG · .partition
                      </div>
                    </div>
                  </button>

                  {activeDoc && (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        disabled={inspectingPdfs}
                        onClick={() => void handleAddActiveDocToMerge()}
                        className="px-3.5 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-xs font-medium text-[var(--text-primary)] transition-colors flex items-center gap-1.5 disabled:opacity-45"
                      >
                        <FileText className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                        <span>
                          {copy.mergeAddActiveDoc} ({activeDoc.title})
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {copy.mergeOrderHint}
                    </span>

                    <div className="flex flex-wrap items-center gap-2">
                      {activeDoc && (
                        <button
                          type="button"
                          onClick={() => void handleAddActiveDocToMerge()}
                          disabled={inspectingPdfs}
                          className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] text-[11px] font-medium text-[var(--text-primary)] transition-colors flex items-center gap-1.5 disabled:opacity-45"
                        >
                          <FileText className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                          <span>{copy.mergeAddActiveDoc}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => pdfInputRef.current?.click()}
                        disabled={inspectingPdfs}
                        className="px-3 py-1.5 rounded-lg border border-[var(--ui-accent)]/40 bg-[var(--ui-accent-tint)] hover:brightness-105 text-[11px] font-semibold text-[var(--text-primary)] transition-all flex items-center gap-1.5"
                      >
                        {inspectingPdfs ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--ui-accent)]" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                        )}
                        <span>{copy.mergeAddMore}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleClearPdfQueue}
                        className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] text-[11px] text-[var(--text-muted)] hover:text-rose-300 transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{copy.mergeClearAll}</span>
                      </button>
                    </div>
                  </div>

                  <div
                    className={`space-y-2 rounded-xl transition-colors ${
                      pdfDraggingOver
                        ? 'ring-2 ring-[var(--ui-accent)]/60 bg-[var(--ui-accent-tint)]/30 p-1.5'
                        : ''
                    }`}
                  >
                    {pdfItems.map((item, idx) => {
                      const itemStat = mergeStats.perItemMap.get(item.id);
                      const isRangeValid = itemStat?.valid ?? true;
                      const selectedCount = itemStat?.selectedCount ?? item.pageCount;
                      const isDragTarget = dragOverRowId === item.id && draggedRowId !== item.id;

                      return (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={() => setDraggedRowId(item.id)}
                          onDragOver={(e) => {
                            if (draggedRowId) {
                              e.preventDefault();
                              setDragOverRowId(item.id);
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverRowId === item.id) setDragOverRowId(null);
                          }}
                          onDrop={(e) => {
                            if (draggedRowId) {
                              e.preventDefault();
                              e.stopPropagation();
                              handleReorderByDrop(item.id);
                            }
                          }}
                          onDragEnd={() => {
                            setDraggedRowId(null);
                            setDragOverRowId(null);
                          }}
                          className={`p-3 rounded-xl border bg-[var(--panel-bg)] transition-all flex flex-col md:flex-row md:items-center gap-3 ${
                            isDragTarget
                              ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)]'
                              : 'border-[var(--border-hairline)] hover:border-[var(--ui-accent)]/35'
                          }`}
                        >
                          {/* Drag Handle + Index + Preview/Meta */}
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span
                              className="cursor-grab active:cursor-grabbing text-[var(--text-subtle)] hover:text-[var(--text-primary)] p-1 shrink-0"
                              title={copy.mergeOrderHint}
                            >
                              <GripVertical className="w-4 h-4" />
                            </span>

                            <span className="w-6 h-6 rounded-lg bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/35 text-[11px] font-bold text-[var(--ui-accent)] flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>

                            {(item.kind === 'image' || item.kind === 'document') && item.previewDataUrl ? (
                              <img
                                src={item.previewDataUrl}
                                alt={item.name}
                                className="w-10 h-10 rounded-lg object-cover border border-[var(--border-hairline)] shrink-0 bg-white"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] flex items-center justify-center shrink-0">
                                <FileText className="w-4 h-4 text-[var(--ui-accent)]" />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                                  {item.name}
                                </span>
                                {item.kind === 'image' && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/30 text-[10px] font-medium text-[var(--ui-accent)] shrink-0">
                                    {copy.mergeImageBadge}
                                  </span>
                                )}
                                {item.kind === 'document' && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/30 text-[10px] font-medium text-[var(--ui-accent)] shrink-0">
                                    {item.sourceFormat ? `${item.sourceFormat} → PDF` : copy.mergeDocBadge}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)] mt-0.5">
                                {item.kind === 'image' ? (
                                  <>
                                    <span>
                                      {item.imageWidth} × {item.imageHeight} px
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{formatFileSize(item.sizeBytes, lang)}</span>
                                  </>
                                ) : (
                                  <>
                                    <span>
                                      {item.pageCount} {copy.mergePagesUnit}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span>{formatFileSize(item.sizeBytes, lang)}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Page Range (PDF & Document) + Reorder / Delete Controls */}
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {(item.kind === 'pdf' || item.kind === 'document') && (
                              <div className="flex items-center gap-1.5">
                                <label className="text-[10px] uppercase tracking-[0.08em] text-[var(--text-subtle)] whitespace-nowrap">
                                  {copy.mergeRangeLabel}
                                </label>
                                <input
                                  type="text"
                                  value={item.pageRangeInput}
                                  onChange={(e) => handleUpdatePageRange(item.id, e.target.value)}
                                  placeholder={copy.mergeRangePlaceholder}
                                  className={`w-40 px-2.5 py-1.5 rounded-lg text-[11px] bg-[var(--surface-hover)] border outline-none transition-colors text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] ${
                                    isRangeValid
                                      ? 'border-[var(--border-hairline)] focus:border-[var(--ui-accent)]'
                                      : 'border-rose-500/70 focus:border-rose-400'
                                  }`}
                                />
                                <span
                                  className={`text-[10px] font-medium whitespace-nowrap min-w-[74px] ${
                                    isRangeValid ? 'text-[var(--ui-accent)]' : 'text-rose-400'
                                  }`}
                                >
                                  {isRangeValid
                                    ? item.pageRangeInput.trim()
                                      ? `${selectedCount} / ${item.pageCount}`
                                      : copy.mergeRangeAll
                                    : copy.mergeRangeInvalid}
                                </span>
                              </div>
                            )}

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMovePdfItem(idx, -1)}
                                title={copy.mergeMoveUp}
                                aria-label={copy.mergeMoveUp}
                                className="p-1.5 rounded-lg border border-[var(--border-hairline)] bg-transparent hover:bg-[var(--surface-hover)] disabled:opacity-30 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === pdfItems.length - 1}
                                onClick={() => handleMovePdfItem(idx, 1)}
                                title={copy.mergeMoveDown}
                                aria-label={copy.mergeMoveDown}
                                className="p-1.5 rounded-lg border border-[var(--border-hairline)] bg-transparent hover:bg-[var(--surface-hover)] disabled:opacity-30 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemovePdfItem(item.id)}
                                title={copy.mergeRemove}
                                aria-label={copy.mergeRemove}
                                className="px-2 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-transparent hover:bg-rose-500/10 hover:border-rose-500/40 text-[var(--text-muted)] hover:text-rose-300 transition-colors flex items-center gap-1 text-[11px]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">{copy.mergeRemove}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {mergeError && (
                <div className="p-3.5 rounded-xl border border-rose-500/35 bg-rose-500/10 flex items-start gap-2.5 text-xs text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{mergeError}</span>
                </div>
              )}

              {pdfItems.length > 0 && (
                <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/35 font-semibold text-[var(--ui-accent)]">
                      <Layers className="w-3.5 h-3.5" />
                      {pdfItems.length} {copy.mergeTotalFiles}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--border-hairline)] font-semibold text-[var(--text-primary)]">
                      <FileText className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                      {mergeStats.totalSelectedPages} {copy.mergeTotalPages}
                    </span>
                    {pdfItems.length === 1 &&
                      pdfItems[0].kind === 'pdf' &&
                      !pdfItems[0].pageRangeInput.trim() && (
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {copy.mergeMinHint}
                        </span>
                      )}
                  </div>

                  <button
                    type="button"
                    disabled={!canMerge}
                    onClick={() => void handleRunMerge()}
                    className="px-4 py-2 rounded-xl bg-[var(--ui-accent)] text-[#091118] font-semibold text-xs hover:brightness-105 disabled:opacity-40 transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    {mergingPdfs ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Layers className="w-3.5 h-3.5" />
                    )}
                    <span>{mergingPdfs ? copy.mergingBtn : copy.mergeActionBtn}</span>
                  </button>
                </div>
              )}

              {mergedResult && (
                <div className="p-4 rounded-xl border border-[var(--ui-accent)]/45 bg-[var(--ui-accent-tint)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                      <Check className="w-4 h-4 text-[var(--ui-accent)]" />
                      <span>{copy.mergeReadyTitle}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                      <span>
                        {mergedResult.totalPages} {copy.mergePagesUnit}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatFileSize(mergedResult.sizeBytes, lang)}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <label className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
                      {copy.mergeOutputNameLabel}
                    </label>
                    <input
                      type="text"
                      value={outputFilename}
                      onChange={(e) => setOutputFilename(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-[var(--panel-bg)] border border-[var(--border-hairline)] focus:border-[var(--ui-accent)] text-[var(--text-primary)] outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[var(--panel-bg)]/50">
              <div className="text-[11px] text-[var(--text-subtle)]">{copy.clientOnlyNote}</div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!mergedResult || extractingToStudio}
                  onClick={() => void handleOpenMergedInStudio()}
                  className="px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] disabled:opacity-40 text-xs font-medium text-[var(--text-primary)] transition-colors flex items-center gap-1.5"
                >
                  {extractingToStudio ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--ui-accent)]" />
                  ) : (
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                  )}
                  <span>
                    {extractingToStudio ? copy.mergeExtractingStudio : copy.mergeOpenStudioBtn}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={!mergedResult}
                  onClick={handleDownloadMerged}
                  className="px-4 py-2 rounded-xl bg-[var(--ui-accent)] text-[#091118] font-semibold text-xs hover:brightness-105 disabled:opacity-40 transition-all flex items-center gap-1.5 shadow-sm"
                >
                  {mergeDownloaded ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {mergeDownloaded ? copy.downloaded : copy.mergeDownloadBtn}
                  </span>
                </button>
              </div>
            </div>
          </>
        ) : activeTab === 'ocr' ? (
          /* TAB 2: LOCAL OCR & DUAL-MODE IMAGE/PDF READER */
          <>
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              <input
                ref={ocrInputRef}
                type="file"
                accept={PDF_AND_IMAGE_ACCEPT}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void loadOcrCandidateFile(file);
                  e.target.value = '';
                }}
                className="hidden"
              />

              {/* Dropzone */}
              <button
                type="button"
                onClick={() => ocrInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOcrDragging(true);
                }}
                onDragLeave={() => setOcrDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setOcrDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void loadOcrCandidateFile(file);
                }}
                disabled={ocrRunning}
                className={`w-full p-5 rounded-xl border border-dashed transition-all flex flex-col sm:flex-row items-center justify-center gap-3 text-left ${
                  ocrDragging
                    ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] scale-[1.005]'
                    : 'border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {ocrRunning ? (
                  <Loader2 className="w-5 h-5 animate-spin text-[var(--ui-accent)] shrink-0" />
                ) : (
                  <ScanText className="w-5 h-5 text-[var(--ui-accent)] shrink-0" />
                )}
                <div className="text-center sm:text-left">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    {ocrRunning
                      ? `${copy.ocrRunning} (${ocrProgress}%)`
                      : ocrFile
                      ? `${copy.replaceFile}: ${ocrFile.name}`
                      : copy.ocrDropPrompt}
                  </div>
                  <div className="text-[11px] text-[var(--text-subtle)] mt-0.5">
                    {copy.ocrSupportedHint}
                  </div>
                </div>
              </button>

              {ocrError && (
                <div className="p-3.5 rounded-xl border border-rose-500/35 bg-rose-500/10 flex items-start gap-2.5 text-xs text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{ocrError}</span>
                </div>
              )}

              {ocrFile && (
                <div className="space-y-4">
                  {/* Controls bar: Language + OCR Triggers + Direct Visual Mode */}
                  <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                        <Languages className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                        <span>{copy.ocrLangLabel}</span>
                      </label>
                      <select
                        value={ocrLang}
                        onChange={(e) => setOcrLang(e.target.value as OcrLanguageCode)}
                        disabled={ocrRunning}
                        className="px-2.5 py-1.5 rounded-lg text-xs border border-[var(--border-hairline)] bg-[var(--surface-hover)] text-[var(--text-primary)] outline-none"
                      >
                        <option value="fra">Français (fra)</option>
                        <option value="eng">English (eng)</option>
                        <option value="fra+eng">Français + English</option>
                        <option value="chi_sim">中文简体 (chi_sim)</option>
                      </select>
                      {ocrDimensions && (
                        <span className="text-[11px] text-[var(--text-subtle)] tabular-nums">
                          {ocrDimensions}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={ocrRunning}
                        onClick={() => void handleRunOcr(false)}
                        className="px-3.5 py-1.5 rounded-xl bg-[var(--ui-accent)] text-[#091118] font-semibold text-xs hover:brightness-105 disabled:opacity-50 transition-all flex items-center gap-1.5 shadow-sm"
                      >
                        {ocrRunning ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <ScanText className="w-3.5 h-3.5" />
                        )}
                        <span>{copy.ocrRunBtn}</span>
                      </button>

                      {!ocrIsImage && (
                        <button
                          type="button"
                          disabled={ocrRunning}
                          onClick={() => void handleRunOcr(true)}
                          className="px-3 py-1.5 rounded-xl border border-[var(--ui-accent)]/40 bg-[var(--ui-accent-tint)] hover:brightness-105 disabled:opacity-50 text-xs font-medium text-[var(--text-primary)] transition-all flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                          <span>{copy.ocrVisualPdfBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Progress bar during Tesseract execution */}
                  {ocrRunning && (
                    <div className="w-full h-1.5 rounded-full bg-[var(--panel-bg)] overflow-hidden border border-[var(--border-hairline)]">
                      <div
                        className="h-full bg-[var(--ui-accent)] transition-all duration-200"
                        style={{ width: `${Math.max(5, ocrProgress)}%` }}
                      />
                    </div>
                  )}

                  {/* Dual Preview + Editable OCR Output */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] overflow-hidden flex flex-col">
                      <div className="px-3.5 py-2 border-b border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
                        <span className="flex items-center gap-1.5 truncate">
                          <FileImage className="w-3.5 h-3.5 text-[var(--ui-accent)] shrink-0" />
                          <span className="truncate">{ocrFile.name}</span>
                        </span>
                        <span className="text-[10px] text-[var(--text-subtle)] shrink-0">
                          {formatFileSize(ocrFile.size, lang)}
                        </span>
                      </div>
                      <div className="p-3 flex items-center justify-center bg-black/20 min-h-[210px] max-h-72 overflow-hidden">
                        {ocrPreviewUrl ? (
                          <img
                            src={ocrPreviewUrl}
                            alt={ocrFile.name}
                            className="max-h-64 w-auto object-contain rounded-lg border border-[var(--border-hairline)]"
                          />
                        ) : (
                          <FileText className="w-10 h-10 text-[var(--text-subtle)]" />
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--ui-accent)]/30 bg-[var(--panel-bg)] overflow-hidden flex flex-col">
                      <div className="px-3.5 py-2 border-b border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-medium text-[var(--ui-accent)]">
                        <span className="flex items-center gap-1.5">
                          <ScanText className="w-3.5 h-3.5" />
                          <span>{copy.ocrResultTitle}</span>
                        </span>
                        {ocrResult && (
                          <span className="text-[10px] text-[var(--text-muted)]">
                            {ocrResult.usedOcr
                              ? `${copy.ocrConfidence}: ${ocrResult.confidence}%`
                              : copy.ocrDigitalUsed}
                          </span>
                        )}
                      </div>
                      <textarea
                        value={ocrEditableText}
                        onChange={(e) => setOcrEditableText(e.target.value)}
                        placeholder={copy.ocrRunning}
                        className="flex-1 min-h-[210px] max-h-72 w-full p-3.5 bg-transparent text-xs leading-relaxed text-[var(--text-primary)] outline-none resize-none font-sans placeholder:text-[var(--text-subtle)]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions (Dual Mode: Text OCR vs HD Visual Image) */}
            <div className="px-6 py-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[var(--panel-bg)]/50">
              <div className="text-[11px] text-[var(--text-subtle)]">{copy.clientOnlyNote}</div>
              <div className="flex flex-wrap items-center gap-2">
                {ocrFile && ocrIsImage && activeDoc && onInsertBlocksToActiveDoc && (
                  <button
                    type="button"
                    disabled={ocrBuildingDoc}
                    onClick={() => void handleInsertHdImageToActive()}
                    className="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] disabled:opacity-40 text-xs font-medium text-[var(--text-primary)] transition-colors flex items-center gap-1.5"
                  >
                    <ImagePlus className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                    <span>{copy.ocrInsertToActiveImageBtn}</span>
                  </button>
                )}

                {ocrFile && ocrIsImage && (
                  <button
                    type="button"
                    disabled={ocrBuildingDoc}
                    onClick={() => void handleOpenOcrAsIllustratedDoc()}
                    className="px-3.5 py-2 rounded-xl border border-[var(--ui-accent)]/40 bg-[var(--ui-accent-tint)] hover:brightness-105 disabled:opacity-40 text-xs font-medium text-[var(--text-primary)] transition-colors flex items-center gap-1.5"
                  >
                    {ocrBuildingDoc ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--ui-accent)]" />
                    ) : (
                      <FileImage className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                    )}
                    <span>{copy.ocrOpenIllustratedBtn}</span>
                  </button>
                )}

                {activeDoc && onInsertBlocksToActiveDoc && ocrEditableText.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={handleInsertOcrTextToActive}
                    className="px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] text-xs font-medium text-[var(--text-primary)] transition-colors flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                    <span>{copy.ocrInsertToActiveTextBtn}</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={!ocrFile || !ocrEditableText.trim()}
                  onClick={handleOpenOcrAsStructuredDoc}
                  className="px-4 py-2 rounded-xl bg-[var(--ui-accent)] text-[#091118] font-semibold text-xs hover:brightness-105 disabled:opacity-40 transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{copy.ocrOpenStructuredBtn}</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          /* TAB 3: UNIVERSAL FILE CONVERTER */
          <>
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              <input
                ref={fileInputRef}
                type="file"
                accept={ALL_STUDIO_IMPORT_ACCEPT}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                  e.target.value = '';
                }}
                className="hidden"
              />

              {/* Dropzone */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) void handleFile(file);
                }}
                disabled={parsing}
                className={`w-full p-5 rounded-xl border border-dashed transition-all flex flex-col sm:flex-row items-center justify-center gap-3 text-left ${
                  dragging
                    ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] scale-[1.005]'
                    : 'border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {parsing ? (
                  <Loader2 className="w-5 h-5 animate-spin text-[var(--ui-accent)] shrink-0" />
                ) : (
                  <Upload className="w-5 h-5 text-[var(--ui-accent)] shrink-0" />
                )}
                <div className="text-center sm:text-left">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    {parsing
                      ? copy.parsing
                      : parsedInput
                      ? `${copy.replaceFile}: ${parsedInput.fileName}`
                      : copy.dropPrompt}
                  </div>
                  <div className="text-[11px] text-[var(--text-subtle)] mt-0.5">
                    {copy.supportedInput}
                  </div>
                </div>
              </button>

              {errorMsg && (
                <div className="p-3.5 rounded-xl border border-rose-500/35 bg-rose-500/10 flex items-start gap-2.5 text-xs text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {parsedInput && (
                <div className="space-y-4">
                  {/* Detected source summary + Target format picker */}
                  <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/35 text-[11px] font-semibold text-[var(--ui-accent)]">
                          <FileCode2 className="w-3.5 h-3.5" />
                          {copy.detectedBadge}: {parsedInput.sourceFormat.toUpperCase()}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[var(--border-hairline)] text-[11px] text-[var(--text-muted)]">
                          <Sparkles className="w-3 h-3 text-[var(--ui-accent)]" />
                          {parsedInput.blockCount} {copy.blocksLabel}
                        </span>
                        {parsedInput.tableCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-[11px] text-emerald-300">
                            <Table2 className="w-3 h-3" />
                            {parsedInput.tableCount} {copy.tablesPreserved}
                          </span>
                        )}
                      </div>

                      <span className="text-[11px] text-[var(--text-subtle)] flex items-center gap-1">
                        {parsedInput.sourceFormat.toUpperCase()}
                        <ArrowRight className="w-3 h-3 text-[var(--ui-accent)]" />
                        <strong className="text-[var(--ui-accent)]">
                          {targetFormat.toUpperCase()}
                        </strong>
                      </span>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)] mb-2">
                        {copy.targetLabel}
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1.5">
                        {TARGET_FORMATS.map((fmt) => {
                          const active = targetFormat === fmt.id;
                          return (
                            <button
                              key={fmt.id}
                              type="button"
                              onClick={() => setTargetFormat(fmt.id)}
                              className={`px-2.5 py-2 rounded-lg text-xs font-medium transition-all border text-center ${
                                active
                                  ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)] shadow-sm'
                                  : 'border-[var(--border-hairline)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]'
                              }`}
                            >
                              {fmt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Before / After Live Preview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] overflow-hidden flex flex-col">
                      <div className="px-3.5 py-2 border-b border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
                        <span className="flex items-center gap-1.5">
                          <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--text-subtle)]" />
                          {copy.beforeTitle} ({parsedInput.sourceFormat.toUpperCase()})
                        </span>
                        <span className="truncate max-w-[140px] text-[var(--text-subtle)]">
                          {parsedInput.fileName}
                        </span>
                      </div>
                      {parsedInput.previewImageUrl ? (
                        <div className="p-3 flex items-center justify-center bg-black/20 max-h-56 overflow-hidden">
                          <img
                            src={parsedInput.previewImageUrl}
                            alt={parsedInput.fileName}
                            className="max-h-48 w-auto object-contain rounded-lg border border-[var(--border-hairline)]"
                          />
                        </div>
                      ) : (
                        <pre className="p-3.5 text-[11px] leading-relaxed font-mono text-[var(--text-muted)] overflow-auto max-h-56 whitespace-pre-wrap break-words">
                          {parsedInput.rawPreview.slice(0, 3500) || '—'}
                        </pre>
                      )}
                    </div>

                    <div className="rounded-xl border border-[var(--ui-accent)]/30 bg-[var(--panel-bg)] overflow-hidden flex flex-col">
                      <div className="px-3.5 py-2 border-b border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-medium text-[var(--ui-accent)]">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          {copy.afterTitle} ({targetFormat.toUpperCase()})
                        </span>
                        <span className="text-[10px] text-[var(--text-subtle)]">100% Client</span>
                      </div>
                      <pre className="p-3.5 text-[11px] leading-relaxed font-mono text-[var(--text-primary)] overflow-auto max-h-56 whitespace-pre-wrap break-words">
                        {afterPreview.slice(0, 3500) || '—'}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[var(--panel-bg)]/50">
              <div className="text-[11px] text-[var(--text-subtle)]">{copy.clientOnlyNote}</div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!parsedInput}
                  onClick={handleOpenInStudio}
                  className="px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] disabled:opacity-40 text-xs font-medium text-[var(--text-primary)] transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                  <span>{copy.openInStudio}</span>
                </button>

                <button
                  type="button"
                  disabled={!parsedInput || downloading}
                  onClick={() => void handleDownload()}
                  className="px-4 py-2 rounded-xl bg-[var(--ui-accent)] text-[#091118] font-semibold text-xs hover:brightness-105 disabled:opacity-40 transition-all flex items-center gap-1.5 shadow-sm"
                >
                  {downloading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : downloadSuccess ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{downloadSuccess ? copy.downloaded : copy.downloadBtn}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};
