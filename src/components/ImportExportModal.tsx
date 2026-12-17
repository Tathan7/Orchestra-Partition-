import React, { useRef, useState } from 'react';
import { Code2, FileCode, FileJson, FileText, Loader2, Printer, Upload, X } from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';
import { AppThemeMode, PartitionDocument } from '../types/partition';
import {
  exportAsMarkdown,
  exportAsPartitionJson,
  exportAsStandaloneHtml,
  importAnyFileToDocument,
} from '../utils/exporters';
import { ALL_STUDIO_IMPORT_ACCEPT, isImageFile } from '../utils/imageProcessor';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDoc: PartitionDocument | null;
  themeMode: AppThemeMode;
  t: TranslationSchema;
  onImportDocument: (doc: PartitionDocument) => void;
  onImportImageFile?: (file: File) => void;
  onOpenFullExport?: () => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  activeDoc,
  themeMode,
  t,
  onImportDocument,
  onImportImageFile,
  onOpenFullExport,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [importing, setImporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!isOpen) return null;

  const processFile = async (file: File) => {
    if (isImageFile(file) && onImportImageFile) {
      onClose();
      onImportImageFile(file);
      return;
    }
    setStatusMsg(null);
    setImporting(true);
    try {
      const imported = await importAnyFileToDocument(file);
      onImportDocument(imported);
      setStatusMsg({ type: 'ok', text: t.ioModal.importSuccess });
      setTimeout(() => {
        setStatusMsg(null);
        onClose();
      }, 450);
    } catch {
      setStatusMsg({ type: 'err', text: t.ioModal.importError });
    } finally {
      setImporting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handlePdfPrint = () => {
    onClose();
    setTimeout(() => {
      window.print();
    }, 120);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="glass-capsule w-full max-w-xl rounded-2xl overflow-hidden transition-all duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {t.ioModal.title}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {t.ioModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Import (Click or Drag & Drop) */}
          <div className="space-y-2.5">
            <h3 className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--text-subtle)]">
              {t.ioModal.importSection}
            </h3>

            <input
              ref={fileInputRef}
              type="file"
              accept={ALL_STUDIO_IMPORT_ACCEPT}
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              disabled={importing}
              className={`w-full p-5 rounded-lg border border-dashed transition-colors flex items-center justify-center gap-3 text-xs ${
                dragging
                  ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)]'
                  : 'border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {importing ? (
                <Loader2 className="w-5 h-5 animate-spin text-[var(--ui-accent)] shrink-0" />
              ) : (
                <Upload className="w-5 h-5 text-[var(--ui-accent)] shrink-0" />
              )}
              <div className="text-left">
                <div className="font-medium text-[var(--text-primary)]">
                  {importing ? t.ioModal.importing : t.ioModal.importDrop}
                </div>
                <div className="text-[11px] text-[var(--text-subtle)] flex items-center gap-1 mt-0.5">
                  <FileCode className="w-3 h-3 shrink-0" />
                  <span>{t.ioModal.importFormats}</span>
                </div>
              </div>
            </button>

            {statusMsg && (
              <div
                className={`text-xs px-3 py-2 rounded-lg border ${
                  statusMsg.type === 'ok'
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                }`}
              >
                {statusMsg.text}
              </div>
            )}
          </div>

          {/* Export */}
          <div className="space-y-3 pt-2 border-t border-[var(--border-hairline)]">
            <h3 className="text-xs font-semibold text-[var(--text-muted)]">
              {t.ioModal.exportSection}
            </h3>

            {!activeDoc ? (
              <p className="text-xs text-[var(--text-subtle)]">{t.ioModal.noActiveDocExport}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => exportAsPartitionJson(activeDoc)}
                  className="text-left p-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] transition-colors space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <FileJson className="w-4 h-4 text-[var(--ui-accent)]" />
                    <span>{t.ioModal.exportPartition}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    {t.ioModal.exportPartitionDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => exportAsMarkdown(activeDoc)}
                  className="text-left p-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] transition-colors space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <FileText className="w-4 h-4 text-[var(--ui-accent)]" />
                    <span>{t.ioModal.exportMarkdown}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    {t.ioModal.exportMarkdownDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => exportAsStandaloneHtml(activeDoc, themeMode)}
                  className="text-left p-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] transition-colors space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <Code2 className="w-4 h-4 text-[var(--ui-accent)]" />
                    <span>{t.ioModal.exportHtml}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    {t.ioModal.exportHtmlDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={handlePdfPrint}
                  className="text-left p-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] transition-colors space-y-1"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <Printer className="w-4 h-4 text-[var(--ui-accent)]" />
                    <span>{t.ioModal.exportPdf}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    {t.ioModal.exportPdfDesc}
                  </p>
                </button>
              </div>
            )}

            {onOpenFullExport && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullExport();
                }}
                className="w-full py-2 px-3 rounded-xl border border-[var(--ui-accent)]/35 bg-[var(--ui-accent-tint)] hover:border-[var(--ui-accent)] text-xs font-medium text-[var(--text-primary)] transition-colors"
              >
                {t.ioModal.openFullExport}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
