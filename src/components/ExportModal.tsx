import React, { useState } from 'react';
import {
  AlertCircle,
  Code2,
  FileCode,
  FileImage,
  FileJson,
  FileSpreadsheet,
  FileText,
  FileType,
  Image as ImageIcon,
  Loader2,
  Printer,
  X,
} from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';
import { AppThemeMode, PartitionDocument } from '../types/partition';
import {
  exportAsDocx,
  exportAsLatex,
  exportAsMarkdown,
  exportAsPartitionJson,
  exportAsPlainText,
  exportAsStandaloneHtml,
  exportSheetAsImage,
  exportTablesAsCsv,
} from '../utils/exporters';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDoc: PartitionDocument | null;
  themeMode: AppThemeMode;
  t: TranslationSchema;
}

type FormatKey = 'pdf' | 'docx' | 'md' | 'html' | 'txt' | 'partition' | 'tex' | 'csv' | 'png' | 'jpg';

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  activeDoc,
  themeMode,
  t,
}) => {
  const [busyKey, setBusyKey] = useState<FormatKey | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = async (key: FormatKey) => {
    if (!activeDoc || busyKey) return;
    setNotice(null);

    try {
      switch (key) {
        case 'pdf':
          onClose();
          setTimeout(() => window.print(), 120);
          return;
        case 'docx':
          setBusyKey('docx');
          await exportAsDocx(activeDoc, themeMode);
          return;
        case 'md':
          exportAsMarkdown(activeDoc);
          return;
        case 'html':
          exportAsStandaloneHtml(activeDoc, themeMode);
          return;
        case 'txt':
          exportAsPlainText(activeDoc);
          return;
        case 'partition':
          exportAsPartitionJson(activeDoc);
          return;
        case 'tex':
          exportAsLatex(activeDoc);
          return;
        case 'csv': {
          const ok = exportTablesAsCsv(activeDoc);
          if (!ok) setNotice(t.exportModal.noTablesForCsv);
          return;
        }
        case 'png':
          setBusyKey('png');
          await exportSheetAsImage(activeDoc, themeMode, 'png');
          return;
        case 'jpg':
          setBusyKey('jpg');
          await exportSheetAsImage(activeDoc, themeMode, 'jpeg');
          return;
      }
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Export error');
    } finally {
      setBusyKey(null);
    }
  };

  const items: {
    key: FormatKey;
    icon: React.ReactNode;
    name: string;
    desc: string;
    ext: string;
  }[] = [
    {
      key: 'pdf',
      icon: <Printer className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.pdf.name,
      desc: t.exportModal.formats.pdf.desc,
      ext: '.pdf',
    },
    {
      key: 'docx',
      icon: <FileType className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.docx.name,
      desc: t.exportModal.formats.docx.desc,
      ext: '.docx',
    },
    {
      key: 'md',
      icon: <FileText className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.md.name,
      desc: t.exportModal.formats.md.desc,
      ext: '.md',
    },
    {
      key: 'html',
      icon: <Code2 className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.html.name,
      desc: t.exportModal.formats.html.desc,
      ext: '.html',
    },
    {
      key: 'txt',
      icon: <FileText className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.txt.name,
      desc: t.exportModal.formats.txt.desc,
      ext: '.txt',
    },
    {
      key: 'partition',
      icon: <FileJson className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.partition.name,
      desc: t.exportModal.formats.partition.desc,
      ext: '.partition',
    },
    {
      key: 'tex',
      icon: <FileCode className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.tex.name,
      desc: t.exportModal.formats.tex.desc,
      ext: '.tex',
    },
    {
      key: 'csv',
      icon: <FileSpreadsheet className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.csv.name,
      desc: t.exportModal.formats.csv.desc,
      ext: '.csv',
    },
    {
      key: 'png',
      icon: <ImageIcon className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.png.name,
      desc: t.exportModal.formats.png.desc,
      ext: '.png',
    },
    {
      key: 'jpg',
      icon: <FileImage className="w-4 h-4 text-[var(--ui-accent)]" />,
      name: t.exportModal.formats.jpg.name,
      desc: t.exportModal.formats.jpg.desc,
      ext: '.jpg',
    },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="glass-capsule w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl transition-all duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {t.exportModal.title}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {t.exportModal.subtitle}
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

        <div className="p-6 space-y-4">
          {!activeDoc ? (
            <p className="text-xs text-[var(--text-muted)] py-6 text-center">
              {t.exportModal.noActiveDoc}
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {items.map((item) => {
                  const isBusy = busyKey === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      disabled={busyKey !== null}
                      onClick={() => void handleExport(item.key)}
                      className="text-left p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/45 transition-all space-y-1 disabled:opacity-50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                          {isBusy ? (
                            <Loader2 className="w-4 h-4 animate-spin text-[var(--ui-accent)]" />
                          ) : (
                            item.icon
                          )}
                          <span>{item.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-[var(--text-subtle)]">
                          {item.ext}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                        {isBusy ? t.exportModal.exportingImg : item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {notice && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{notice}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
