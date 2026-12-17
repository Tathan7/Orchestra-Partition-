import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, FolderOpen, HelpCircle, Loader2 } from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';
import { AppThemeMode, Language, PartitionDocument } from '../types/partition';
import { importAnyFileToDocument } from '../utils/documentImporter';
import { ALL_STUDIO_IMPORT_ACCEPT, isImageFile } from '../utils/imageProcessor';
import { PartitionLogo } from './PartitionLogo';
import { PdfImagesIcon } from './PdfImagesIcon';

interface LandingGateProps {
  t: TranslationSchema;
  language: Language;
  themeMode: AppThemeMode;
  maestroUrl: string;
  skipOnStartup: boolean;
  onToggleSkipOnStartup: (skip: boolean) => void;
  onChangeLanguage: (lang: Language) => void;
  onEnterStudio: () => void;
  onImportDocument: (doc: PartitionDocument) => void;
  onImportImageFile?: (file: File) => void;
  onOpenPdfImagesStudio: () => void;
  onOpenTutorial: () => void;
}

export const LandingGate: React.FC<LandingGateProps> = ({
  t,
  language,
  themeMode,
  maestroUrl,
  skipOnStartup,
  onToggleSkipOnStartup,
  onChangeLanguage,
  onEnterStudio,
  onImportDocument,
  onImportImageFile,
  onOpenPdfImagesStudio,
  onOpenTutorial,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const exitTimerRef = useRef<number | null>(null);
  const [exiting, setExiting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  const triggerCinematicEnter = (afterExit?: () => void) => {
    if (exiting) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onEnterStudio();
      afterExit?.();
      return;
    }
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onEnterStudio();
      afterExit?.();
    }, 360);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (isImageFile(file) && onImportImageFile) {
      onImportImageFile(file);
      return;
    }
    setErrorMsg(null);
    setImporting(true);
    try {
      const doc = await importAnyFileToDocument(file);
      setImporting(false);
      triggerCinematicEnter(() => onImportDocument(doc));
    } catch {
      setImporting(false);
      setErrorMsg(t.landing.importError);
    }
  };

  return (
    <div
      className={`relative z-20 flex-1 flex flex-col items-center justify-between px-6 py-8 sm:py-10 overflow-y-auto ${
        exiting ? 'landing-gate-exit' : 'landing-gate-enter'
      }`}
    >
      {/* Subtle Top Corner Language Selector */}
      <div className="w-full max-w-5xl flex items-center justify-end">
        <div className="glass-capsule inline-flex items-center rounded-xl p-0.5 border border-[var(--border-hairline)]">
          {(['fr', 'en', 'zh'] as Language[]).map((lng) => (
            <button
              key={lng}
              type="button"
              onClick={() => onChangeLanguage(lng)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                language === lng
                  ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {lng === 'fr' ? 'FR' : lng === 'en' ? 'EN' : '中文'}
            </button>
          ))}
        </div>
      </div>

      {/* Centered Apple / Maestro OS Spatial Hero Composition */}
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center my-auto py-8">
        {/* 1. Discreet Top Badge with Luminous Pulsing Sage Dot */}
        <div className="title-illuminate inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[var(--ui-accent)]/30 bg-[var(--ui-accent-tint)]/70 backdrop-blur-md mb-8">
          <span
            aria-hidden="true"
            className="landing-badge-dot w-1.5 h-1.5 rounded-full shrink-0"
            style={{
              backgroundColor: '#8FB996',
              boxShadow: '0 0 10px rgba(143, 185, 150, 0.9)',
            }}
          />
          <span className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-[var(--text-primary)]">
            {t.landing.badge}
          </span>
        </div>

        {/* 2. Hero Editorial Constellation Logo (size="lg", 88px) */}
        <div className="title-illuminate relative mb-7 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute w-40 h-40 rounded-full blur-3xl opacity-80 pointer-events-none"
            style={{ backgroundColor: 'var(--ui-accent-glow)' }}
          />
          <PartitionLogo size="lg" className="relative" />
        </div>

        {/* 3. Majestic Main Title with Pale Sage Gradient */}
        <h1
          className="title-illuminate text-5xl sm:text-6xl font-semibold tracking-[0.06em] mb-4 bg-clip-text text-transparent select-none"
          style={{
            backgroundImage:
              themeMode === 'night'
                ? 'linear-gradient(180deg, #E8F5EB 0%, #CFE7D5 48%, #8FB996 100%)'
                : 'linear-gradient(180deg, #16231B 0%, #2F523A 60%, #5B8A67 100%)',
          }}
        >
          {t.landing.title}
        </h1>

        {/* 4. Short Editorial Tagline */}
        <p
          className="title-illuminate-delayed text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-lg mb-10"
          style={{ textWrap: 'balance' }}
        >
          {t.landing.tagline}
        </p>

        {/* 5. Primary Enter Button (Spring Physics + Pale Sage Hover Halo) */}
        <div className="title-illuminate-delayed flex flex-col items-center gap-6 w-full">
          <button
            type="button"
            onClick={() => triggerCinematicEnter()}
            disabled={exiting}
            className="spring-btn group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-sm font-semibold tracking-tight transition-all duration-300 shadow-[0_8px_28px_rgba(143,185,150,0.28)] hover:shadow-[0_14px_44px_rgba(143,185,150,0.48)] hover:brightness-105 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--ui-accent-btn-bg)',
              color: 'var(--ui-accent-btn-text)',
            }}
          >
            <span>{t.landing.enterBtn}</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          {/* 6. Discreet Secondary Shortcuts */}
          <input
            ref={fileInputRef}
            type="file"
            accept={ALL_STUDIO_IMPORT_ACCEPT}
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 text-xs text-[var(--text-muted)]">
            <button
              type="button"
              disabled={importing || exiting}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap disabled:opacity-50"
            >
              {importing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--ui-accent)]" />
              ) : (
                <FolderOpen className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              )}
              <span>
                {importing ? t.landing.importingShortcut : t.landing.importShortcut}
              </span>
            </button>

            <button
              type="button"
              disabled={exiting}
              onClick={onOpenPdfImagesStudio}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--ui-accent)]/35 bg-[var(--ui-accent-tint)]/75 hover:border-[var(--ui-accent)] hover:bg-[var(--ui-accent-tint)] text-[var(--text-primary)] font-medium transition-all whitespace-nowrap disabled:opacity-50"
            >
              <PdfImagesIcon className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span>{t.landing.pdfImagesShortcut}</span>
            </button>

            <span aria-hidden="true" className="text-[var(--border-hairline)] hidden sm:inline">
              ·
            </span>

            <button
              type="button"
              onClick={onOpenTutorial}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span>{t.landing.tutorialShortcut}</span>
            </button>

            <span aria-hidden="true" className="text-[var(--border-hairline)] hidden sm:inline">
              ·
            </span>

            <a
              href={maestroUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-[var(--surface-hover)] hover:text-[var(--ui-accent)] transition-colors whitespace-nowrap"
            >
              <span>{t.landing.maestroShortcut}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {errorMsg && (
            <div className="px-4 py-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-400">
              {errorMsg}
            </div>
          )}
        </div>
      </div>

      {/* Discreet Bottom Preference Checkbox */}
      <div className="w-full max-w-5xl flex items-center justify-center pt-4">
        <label className="inline-flex items-center gap-2 text-xs text-[var(--text-subtle)] hover:text-[var(--text-muted)] cursor-pointer select-none transition-colors">
          <input
            type="checkbox"
            checked={skipOnStartup}
            onChange={(e) => onToggleSkipOnStartup(e.target.checked)}
            className="w-3.5 h-3.5 rounded accent-[#8FB996] cursor-pointer"
          />
          <span>{t.landing.dontShowAgain}</span>
        </label>
      </div>
    </div>
  );
};
