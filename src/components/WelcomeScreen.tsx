import React, { useRef, useState } from 'react';
import { FolderOpen, Loader2, Plus, Upload } from 'lucide-react';
import { useMagneticGlass } from '../hooks/useMagneticGlass';
import { TranslationSchema } from '../i18n/translations';
import { PartitionDocument } from '../types/partition';
import { importAnyFileToDocument } from '../utils/documentImporter';
import { ALL_STUDIO_IMPORT_ACCEPT, isImageFile } from '../utils/imageProcessor';
import { PartitionLogo } from './PartitionLogo';

interface WelcomeScreenProps {
  t: TranslationSchema;
  onNewDocument: () => void;
  onImportDocument: (doc: PartitionDocument) => void;
  onImportImageFile?: (file: File) => void;
}

interface GlowCardProps {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

const CursorGlowCard: React.FC<GlowCardProps> = ({
  onClick,
  disabled,
  className = '',
  children,
}) => {
  const { ref, glassHandlers } = useMagneticGlass<HTMLButtonElement>({
    tilt: true,
    maxTilt: 6,
    disabled,
  });

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled}
      {...glassHandlers}
      className={`group glass-capsule magnetic-glass magnetic-sheen rounded-2xl p-6 sm:p-7 text-left hover:border-[var(--ui-accent)]/60 hover:shadow-[0_24px_60px_rgba(143,185,150,0.18)] active:scale-[0.985] flex flex-col justify-between gap-6 disabled:opacity-60 ${className}`}
    >
      <div className="relative z-10 flex flex-col justify-between gap-6 h-full w-full">
        {children}
      </div>
    </button>
  );
};

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  t,
  onNewDocument,
  onImportDocument,
  onImportImageFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const processFile = async (file: File) => {
    if (isImageFile(file) && onImportImageFile) {
      onImportImageFile(file);
      return;
    }
    setErrorMsg(null);
    setImporting(true);
    try {
      const doc = await importAnyFileToDocument(file);
      onImportDocument(doc);
    } catch {
      setErrorMsg(t.welcome.importError);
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

  return (
    <div
      className="view-cinematic-enter relative z-10 flex-1 overflow-y-auto flex items-center justify-center p-6 sm:p-12"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div className="w-full max-w-3xl mx-auto flex flex-col items-center text-center">
        {/* Bespoke Editorial Constellation Partition Emblem */}
        <div className="title-illuminate relative mb-6 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute w-36 h-36 rounded-full blur-2xl opacity-75 pointer-events-none"
            style={{ backgroundColor: 'var(--ui-accent-glow)' }}
          />
          <PartitionLogo size="lg" className="relative" />
        </div>

        {/* Maestro OS Suite Kicker */}
        <div
          className="title-illuminate text-[11px] uppercase tracking-[0.16em] font-medium mb-3"
          style={{ color: 'var(--ui-accent)' }}
        >
          {t.brand.suite} / {t.brand.app}
        </div>

        <h1
          className="title-illuminate text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] mb-4"
          style={{ textWrap: 'balance' }}
        >
          {t.welcome.title}
        </h1>

        <p className="title-illuminate-delayed text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed max-w-lg mb-11">
          {t.welcome.subtitle}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept={ALL_STUDIO_IMPORT_ACCEPT}
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Two Floating Liquid-Glass Cards with Pale Sage Halo */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
          <CursorGlowCard onClick={onNewDocument}>
            <div className="flex items-center justify-between w-full">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105 shadow-[0_6px_20px_rgba(143,185,150,0.28)]"
                style={{
                  backgroundColor: 'var(--ui-accent-btn-bg)',
                  color: 'var(--ui-accent-btn-text)',
                }}
              >
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-[11px] uppercase tracking-[0.14em] text-[var(--text-subtle)] group-hover:text-[var(--ui-accent)] transition-colors tabular-nums">
                01
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-base font-semibold text-[var(--text-primary)]">
                {t.welcome.newDocBtn}
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {t.welcome.newDocDesc}
              </p>
            </div>
          </CursorGlowCard>

          <CursorGlowCard
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            className={
              dragging
                ? 'border-[var(--ui-accent)] ring-1 ring-[var(--ui-accent)]/50 -translate-y-0.5'
                : ''
            }
          >
            <div className="flex items-center justify-between w-full">
              <div
                className="w-10 h-10 rounded-xl border border-[var(--border-hairline)] flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                style={{ backgroundColor: 'var(--ui-accent-tint)', color: 'var(--ui-accent)' }}
              >
                {importing ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <FolderOpen className="w-5 h-5" />
                )}
              </div>
              <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[var(--text-subtle)] group-hover:text-[var(--ui-accent)] transition-colors">
                <Upload className="w-3 h-3" />
                <span>{t.welcome.dropHint}</span>
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-base font-semibold text-[var(--text-primary)]">
                {importing ? t.welcome.importing : t.welcome.importBtn}
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {t.welcome.importDesc}
              </p>
              <div className="pt-1 font-mono text-[11px] text-[var(--text-subtle)] tabular-nums">
                {t.welcome.supportedFormats}
              </div>
            </div>
          </CursorGlowCard>
        </div>

        {errorMsg && (
          <div className="mt-5 px-4 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-400">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
};
