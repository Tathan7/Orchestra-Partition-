import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Check,
  Download,
  ExternalLink,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Loader2,
  Sparkles,
  Table2,
  Upload,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { TranslationSchema } from '../i18n/translations';
import { AppThemeMode, Language, PartitionDocument } from '../types/partition';
import {
  BinaryNotConvertibleError,
  buildConverterPreview,
  ConverterTargetFormat,
  downloadConvertedOutput,
  ParsedConverterInput,
  parseInputFileForConverter,
  TARGET_FORMATS,
} from '../utils/fileConverter';
import { documentToMarkdown } from '../utils/exporters';

interface FileConverterModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDoc: PartitionDocument | null;
  themeMode: AppThemeMode;
  lang: Language;
  t: TranslationSchema;
  onOpenInStudio: (doc: PartitionDocument) => void;
}

export const FileConverterModal: React.FC<FileConverterModalProps> = ({
  isOpen,
  onClose,
  activeDoc,
  themeMode,
  lang,
  t,
  onOpenInStudio,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsedInput, setParsedInput] = useState<ParsedConverterInput | null>(null);
  const [targetFormat, setTargetFormat] = useState<ConverterTargetFormat>('docx');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const afterPreview = useMemo(() => {
    if (!parsedInput) return '';
    return buildConverterPreview(parsedInput.document, targetFormat, themeMode);
  }, [parsedInput, targetFormat, themeMode]);

  if (!isOpen) return null;

  const copy = t.converterModal;

  const handleFile = async (file: File) => {
    setErrorMsg(null);
    setDownloadSuccess(false);
    setParsing(true);
    try {
      const result = await parseInputFileForConverter(file, lang);
      setParsedInput(result);
      // Pick a smart default target different from the source format
      if (result.sourceFormat === 'csv') setTargetFormat('docx');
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
      await downloadConvertedOutput(parsedInput.document, targetFormat, themeMode);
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
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/35 flex items-center justify-center shrink-0">
              <ArrowLeftRight className="w-4 h-4 text-[var(--ui-accent)]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-[var(--text-primary)] truncate">
                {copy.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)] truncate">{copy.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeDoc && (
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

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.md,.markdown,.html,.htm,.txt,.json,.csv,.tsv,.xml,.yaml,.yml,.rtf,.partition,.js,.jsx,.ts,.tsx,.py,.sql,.css,.java,.cpp,.c,.h,.rs,.go,.sh,.php,.rb,.swift,.kt"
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
                {parsing ? copy.parsing : parsedInput ? `${copy.replaceFile}: ${parsedInput.fileName}` : copy.dropPrompt}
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
                    <strong className="text-[var(--ui-accent)]">{targetFormat.toUpperCase()}</strong>
                  </span>
                </div>

                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)] mb-2">
                    {copy.targetLabel}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-1.5">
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
                  <pre className="p-3.5 text-[11px] leading-relaxed font-mono text-[var(--text-muted)] overflow-auto max-h-56 whitespace-pre-wrap break-words">
                    {parsedInput.rawPreview.slice(0, 3500) || '—'}
                  </pre>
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

        {/* Footer Actions */}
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
      </motion.div>
    </div>
  );
};
