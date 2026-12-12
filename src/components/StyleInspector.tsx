import React, { useState } from 'react';
import {
  BookmarkPlus,
  FileText,
  Layers,
  Palette,
  PanelRightClose,
  RotateCcw,
  Stamp,
  Trash2,
  Type,
} from 'lucide-react';
import { useMagneticGlass } from '../hooks/useMagneticGlass';
import { TranslationSchema } from '../i18n/translations';
import {
  AccentColorId,
  AppThemeMode,
  CalloutStyleMode,
  CustomThemePreset,
  DocumentFontFamily,
  DocumentSettings,
  PageBorderMode,
  PageFormatMode,
  PageMarginMode,
  PageOrientation,
  PageWidthMode,
  SheetShadowMode,
  TableDensityMode,
  TableStyleMode,
  TextAlignMode,
} from '../types/partition';
import {
  ACCENT_PRESETS,
  getDocumentAccentHex,
  getDocumentCalloutBorderColor,
  getDocumentHeadingColor,
  getDocumentSheetBg,
  getDocumentSheetText,
  isValidHex,
  PAGE_MARGIN_PX,
  SHEET_BG_SWATCHES,
  SHEET_TEXT_SWATCHES,
} from '../utils/theme';

interface StyleInspectorProps {
  isOpen: boolean;
  onToggle: () => void;
  settings: DocumentSettings | null;
  themeMode: AppThemeMode;
  customCssActive: boolean;
  customThemes: CustomThemePreset[];
  t: TranslationSchema;
  onUpdateSettings: (patch: Partial<DocumentSettings>) => void;
  onResetCustomCss: () => void;
  onSaveCustomTheme: (name: string) => void;
  onApplyCustomTheme: (theme: CustomThemePreset) => void;
  onDeleteCustomTheme: (id: string) => void;
  onResetAllStyle: () => void;
}

type StudioTab = 'colors' | 'typography' | 'page' | 'headerFooter' | 'blocksTables';

interface HexInputRowProps {
  value: string;
  onChange: (hex: string) => void;
  label: string;
}

const ColorPickerRow: React.FC<HexInputRowProps> = ({ value, onChange, label }) => {
  const safeHex = isValidHex(value) ? value : '#8FB996';
  return (
    <div className="flex items-center gap-2 mt-1.5">
      <label className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 cursor-pointer shrink-0 transition-colors">
        <span
          className="w-4 h-4 rounded-full border border-white/20 shrink-0 relative overflow-hidden"
          style={{ backgroundColor: safeHex }}
        >
          <input
            type="color"
            value={safeHex}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label={label}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          />
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">{label}</span>
      </label>
      <input
        type="text"
        value={value}
        maxLength={7}
        onChange={(e) => onChange(e.target.value)}
        placeholder="#RRGGBB"
        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus:border-[var(--ui-accent)]/50 text-xs font-mono tabular-nums text-[var(--text-primary)] outline-none uppercase transition-colors"
      />
    </div>
  );
};

export const StyleInspector: React.FC<StyleInspectorProps> = ({
  isOpen,
  onToggle,
  settings,
  themeMode,
  customCssActive,
  customThemes,
  t,
  onUpdateSettings,
  onResetCustomCss,
  onSaveCustomTheme,
  onApplyCustomTheme,
  onDeleteCustomTheme,
  onResetAllStyle,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('colors');
  const [themeNameInput, setThemeNameInput] = useState('');
  const { ref: inspectorRef, glassHandlers } = useMagneticGlass<HTMLElement>({
    tilt: false,
  });

  if (!isOpen) return null;

  const activeAccentHex = settings ? getDocumentAccentHex(settings, themeMode) : '#8FB996';
  const activeSheetBg = settings ? getDocumentSheetBg(settings, themeMode) : '#131822';
  const activeSheetBgEnd = settings?.customSheetBgEndHex || activeSheetBg;
  const activeSheetText = settings ? getDocumentSheetText(settings, themeMode) : '#E8ECF4';
  const activeHeadingHex = settings ? getDocumentHeadingColor(settings, themeMode) : activeSheetText;
  const activeCalloutBorderHex = settings
    ? getDocumentCalloutBorderColor(settings, themeMode, activeAccentHex)
    : activeAccentHex;
  const activeTableHeaderHex = settings?.customTableHeaderHex || activeAccentHex;

  const tabs: { id: StudioTab; label: string; icon: React.ReactNode }[] = [
    { id: 'colors', label: t.inspector.tabs.colors, icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'typography', label: t.inspector.tabs.typography, icon: <Type className="w-3.5 h-3.5" /> },
    { id: 'page', label: t.inspector.tabs.page, icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'headerFooter', label: t.inspector.tabs.headerFooter, icon: <Stamp className="w-3.5 h-3.5" /> },
    { id: 'blocksTables', label: t.inspector.tabs.blocksTables, icon: <Layers className="w-3.5 h-3.5" /> },
  ];

  const fontChoices: { id: DocumentFontFamily; label: string; css: string }[] = [
    { id: 'sans', label: t.inspector.fonts.sans, css: 'Plus Jakarta Sans' },
    { id: 'serif', label: t.inspector.fonts.serif, css: 'Source Serif 4' },
    { id: 'mono', label: t.inspector.fonts.mono, css: 'JetBrains Mono' },
    { id: 'display', label: t.inspector.fonts.display, css: 'Outfit' },
    { id: 'handwriting', label: t.inspector.fonts.handwriting, css: 'Caveat' },
  ];

  return (
    <aside
      ref={inspectorRef}
      {...glassHandlers}
      className="no-print glass-capsule magnetic-glass panel-enter-right w-80 shrink-0 rounded-2xl flex flex-col h-full select-none overflow-hidden"
    >
      {/* Studio Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-[var(--border-hairline)]">
        <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--text-muted)]">
          {t.inspector.title}
        </span>
        <button
          type="button"
          onClick={onToggle}
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          aria-label={t.inspector.title}
        >
          <PanelRightClose className="w-3.5 h-3.5" />
        </button>
      </div>

      {!settings ? (
        <div className="p-5 text-xs text-[var(--text-muted)] leading-relaxed">
          {t.inspector.noDocument}
        </div>
      ) : (
        <>
          {/* 5 Compact Studio Tabs */}
          <div className="px-2.5 py-2 border-b border-[var(--border-hairline)] grid grid-cols-5 gap-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl text-[10px] font-medium transition-colors ${
                    active
                      ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] border border-[var(--ui-accent)]/40'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] border border-transparent'
                  }`}
                >
                  <span style={active ? { color: 'var(--ui-accent)' } : undefined}>{tab.icon}</span>
                  <span className="truncate max-w-full">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
            {/* TAB 1: COLORS & BACKGROUND */}
            {activeTab === 'colors' && (
              <>
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.accentColor}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap pt-0.5">
                    {(Object.keys(ACCENT_PRESETS) as Exclude<AccentColorId, 'custom'>[]).map((id) => {
                      const def = ACCENT_PRESETS[id];
                      const hex = themeMode === 'night' ? def.nightHex : def.paperHex;
                      const active = settings.accentColor === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          title={t.inspector.accents[id]}
                          onClick={() => onUpdateSettings({ accentColor: id, customAccentHex: null })}
                          className={`w-6 h-6 rounded-full transition-all duration-200 ${
                            active
                              ? 'scale-110 ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-transparent'
                              : 'opacity-80 hover:opacity-100 hover:scale-105'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                  <ColorPickerRow
                    value={activeAccentHex}
                    label={t.inspector.freeColorLabel}
                    onChange={(hex) =>
                      onUpdateSettings({ accentColor: 'custom', customAccentHex: hex })
                    }
                  />
                </div>

                {/* Sheet Background + Soft Gradient */}
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.sheetBgColor}
                    </span>
                    {(settings.customSheetBgHex || settings.customSheetBgEndHex) && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSettings({ customSheetBgHex: null, customSheetBgEndHex: null })
                        }
                        className="text-[11px] hover:underline"
                        style={{ color: 'var(--ui-accent)' }}
                      >
                        {t.inspector.resetColor}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap pt-0.5">
                    {SHEET_BG_SWATCHES.map((hex) => {
                      const active = activeSheetBg.toUpperCase() === hex.toUpperCase();
                      return (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => onUpdateSettings({ customSheetBgHex: hex })}
                          className={`w-6 h-6 rounded-full border border-[var(--border-hairline)] transition-all duration-200 ${
                            active
                              ? 'scale-110 ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-transparent'
                              : 'opacity-85 hover:opacity-100 hover:scale-105'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                  <ColorPickerRow
                    value={activeSheetBg}
                    label={t.inspector.freeColorLabel}
                    onChange={(hex) => onUpdateSettings({ customSheetBgHex: hex })}
                  />

                  <div className="pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {t.inspector.sheetBgGradient}
                      </span>
                      {settings.customSheetBgEndHex && (
                        <button
                          type="button"
                          onClick={() => onUpdateSettings({ customSheetBgEndHex: null })}
                          className="text-[10px] hover:underline"
                          style={{ color: 'var(--ui-accent)' }}
                        >
                          {t.inspector.resetColor}
                        </button>
                      )}
                    </div>
                    <ColorPickerRow
                      value={activeSheetBgEnd}
                      label={t.inspector.freeColorLabel}
                      onChange={(hex) =>
                        onUpdateSettings({
                          customSheetBgHex: settings.customSheetBgHex || activeSheetBg,
                          customSheetBgEndHex: hex,
                        })
                      }
                    />
                  </div>
                </div>

                {/* Body Text Color */}
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.sheetTextColor}
                    </span>
                    {settings.customSheetTextHex && (
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ customSheetTextHex: null })}
                        className="text-[11px] hover:underline"
                        style={{ color: 'var(--ui-accent)' }}
                      >
                        {t.inspector.resetColor}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap pt-0.5">
                    {SHEET_TEXT_SWATCHES.map((hex) => {
                      const active = activeSheetText.toUpperCase() === hex.toUpperCase();
                      return (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => onUpdateSettings({ customSheetTextHex: hex })}
                          className={`w-6 h-6 rounded-full border border-[var(--border-hairline)] transition-all duration-200 ${
                            active
                              ? 'scale-110 ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-transparent'
                              : 'opacity-85 hover:opacity-100 hover:scale-105'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                  <ColorPickerRow
                    value={activeSheetText}
                    label={t.inspector.freeColorLabel}
                    onChange={(hex) => onUpdateSettings({ customSheetTextHex: hex })}
                  />
                </div>

                {/* Heading Color */}
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.headingColor}
                    </span>
                    {settings.customHeadingHex && (
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ customHeadingHex: null })}
                        className="text-[11px] hover:underline"
                        style={{ color: 'var(--ui-accent)' }}
                      >
                        {t.inspector.resetColor}
                      </button>
                    )}
                  </div>
                  <ColorPickerRow
                    value={activeHeadingHex}
                    label={t.inspector.freeColorLabel}
                    onChange={(hex) => onUpdateSettings({ customHeadingHex: hex })}
                  />
                </div>

                {/* Callout / Border Color */}
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.calloutBorderColor}
                    </span>
                    {settings.customCalloutBorderHex && (
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ customCalloutBorderHex: null })}
                        className="text-[11px] hover:underline"
                        style={{ color: 'var(--ui-accent)' }}
                      >
                        {t.inspector.resetColor}
                      </button>
                    )}
                  </div>
                  <ColorPickerRow
                    value={activeCalloutBorderHex}
                    label={t.inspector.freeColorLabel}
                    onChange={(hex) => onUpdateSettings({ customCalloutBorderHex: hex })}
                  />
                </div>
              </>
            )}

            {/* TAB 2: ADVANCED TYPOGRAPHY */}
            {activeTab === 'typography' && (
              <>
                <div className="space-y-2">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.headingFontFamily}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {fontChoices.map((f) => {
                      const active = (settings.headingFontFamily ?? settings.fontFamily) === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onUpdateSettings({ headingFontFamily: f.id })}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-left transition-colors ${
                            active
                              ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] border-[var(--ui-accent)]/50 font-medium'
                              : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <span className="truncate">{f.label}</span>
                          <span style={{ fontFamily: f.css }} className="text-xs ml-1 shrink-0">
                            Aa
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.bodyFontFamily}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {fontChoices.map((f) => {
                      const active = settings.fontFamily === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => onUpdateSettings({ fontFamily: f.id })}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-left transition-colors ${
                            active
                              ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] border-[var(--ui-accent)]/50 font-medium'
                              : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          <span className="truncate">{f.label}</span>
                          <span style={{ fontFamily: f.css }} className="text-xs ml-1 shrink-0">
                            Aa
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Font Size 10-24px */}
                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.fontSize}
                    </span>
                    <span className="font-mono tabular-nums text-[var(--text-primary)]">
                      {settings.fontSize}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={24}
                    step={1}
                    value={settings.fontSize}
                    onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
                    className="w-full accent-[var(--ui-accent)] cursor-pointer"
                  />
                </div>

                {/* Line Height 1.1-2.4 */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.lineHeight}
                    </span>
                    <span className="font-mono tabular-nums text-[var(--text-primary)]">
                      {settings.lineHeight.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1.1}
                    max={2.4}
                    step={0.05}
                    value={settings.lineHeight}
                    onChange={(e) => onUpdateSettings({ lineHeight: Number(e.target.value) })}
                    className="w-full accent-[var(--ui-accent)] cursor-pointer"
                  />
                </div>

                {/* Letter Spacing */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.letterSpacing}
                    </span>
                    <span className="font-mono tabular-nums text-[var(--text-primary)]">
                      {(settings.letterSpacing ?? 0).toFixed(2)}em
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-0.03}
                    max={0.12}
                    step={0.01}
                    value={settings.letterSpacing ?? 0}
                    onChange={(e) => onUpdateSettings({ letterSpacing: Number(e.target.value) })}
                    className="w-full accent-[var(--ui-accent)] cursor-pointer"
                  />
                </div>

                {/* Paragraph Spacing */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.paragraphSpacing}
                    </span>
                    <span className="font-mono tabular-nums text-[var(--text-primary)]">
                      {settings.paragraphSpacing ?? 20}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={36}
                    step={2}
                    value={settings.paragraphSpacing ?? 20}
                    onChange={(e) => onUpdateSettings({ paragraphSpacing: Number(e.target.value) })}
                    className="w-full accent-[var(--ui-accent)] cursor-pointer"
                  />
                </div>

                {/* Alignment */}
                <div className="space-y-1.5">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.textAlign}
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)]">
                    {(['left', 'justify', 'center'] as TextAlignMode[]).map((al) => {
                      const active = (settings.textAlign ?? 'left') === al;
                      return (
                        <button
                          key={al}
                          type="button"
                          onClick={() => onUpdateSettings({ textAlign: al })}
                          className={`py-1.5 rounded-lg text-center transition-colors ${
                            active
                              ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] font-medium'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {t.inspector.alignments[al]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Drop Cap */}
                <label className="pt-2 flex items-center justify-between gap-3 cursor-pointer">
                  <span className="font-medium text-[var(--text-primary)]">{t.inspector.dropCap}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.dropCap)}
                    onChange={(e) => onUpdateSettings({ dropCap: e.target.checked })}
                    className="sr-only"
                  />
                  <span
                    className="w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0"
                    style={{
                      backgroundColor: settings.dropCap
                        ? 'var(--ui-accent)'
                        : 'var(--border-hairline)',
                    }}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                        settings.dropCap ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </label>
              </>
            )}

            {/* TAB 3: PAGE & LAYOUT */}
            {activeTab === 'page' && (
              <>
                <div className="space-y-1.5">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.pageFormat}
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['fluid', 'a4', 'letter', 'a5', 'slide169'] as PageFormatMode[]).map((fmt) => {
                      const active = (settings.pageFormat ?? 'fluid') === fmt;
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => onUpdateSettings({ pageFormat: fmt })}
                          className={`py-1.5 px-2 rounded-xl border text-[11px] transition-colors ${
                            active
                              ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] border-[var(--ui-accent)]/50 font-medium'
                              : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          {t.inspector.formats[fmt]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Orientation */}
                <div className="space-y-1.5">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.orientation}
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)]">
                    {(['portrait', 'landscape'] as PageOrientation[]).map((ori) => {
                      const active = (settings.pageOrientation ?? 'portrait') === ori;
                      return (
                        <button
                          key={ori}
                          type="button"
                          onClick={() => onUpdateSettings({ pageOrientation: ori })}
                          className={`py-1.5 rounded-lg text-center transition-colors ${
                            active
                              ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] font-medium'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {t.inspector.orientations[ori]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {(settings.pageFormat ?? 'fluid') === 'fluid' && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.pageWidth}
                    </div>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)]">
                      {(['narrow', 'standard', 'wide'] as PageWidthMode[]).map((w) => {
                        const active = settings.pageWidth === w;
                        return (
                          <button
                            key={w}
                            type="button"
                            onClick={() => onUpdateSettings({ pageWidth: w })}
                            className={`py-1.5 rounded-lg text-center transition-colors ${
                              active
                                ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] font-medium'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {t.inspector.widths[w]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quick Margins + Precise Top/Bottom/Left/Right */}
                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.margins}
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)]">
                    {(['compact', 'normal', 'generous'] as PageMarginMode[]).map((m) => {
                      const active = settings.pageMargins === m;
                      const px = PAGE_MARGIN_PX[m];
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({
                              pageMargins: m,
                              marginTopPx: px.numY,
                              marginBottomPx: px.numY,
                              marginLeftPx: px.numX,
                              marginRightPx: px.numX,
                            })
                          }
                          className={`py-1.5 rounded-lg text-center transition-colors ${
                            active
                              ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] font-medium'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {t.inspector.marginSizes[m]}
                        </button>
                      );
                    })}
                  </div>

                  <div className="text-[11px] text-[var(--text-muted)] pt-1">
                    {t.inspector.marginsPrecise}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { key: 'marginTopPx', label: t.inspector.marginTop, def: PAGE_MARGIN_PX[settings.pageMargins].numY },
                        { key: 'marginBottomPx', label: t.inspector.marginBottom, def: PAGE_MARGIN_PX[settings.pageMargins].numY },
                        { key: 'marginLeftPx', label: t.inspector.marginLeft, def: PAGE_MARGIN_PX[settings.pageMargins].numX },
                        { key: 'marginRightPx', label: t.inspector.marginRight, def: PAGE_MARGIN_PX[settings.pageMargins].numX },
                      ] as const
                    ).map((mItem) => (
                      <label key={mItem.key} className="space-y-0.5 text-center">
                        <span className="text-[10px] text-[var(--text-subtle)] block">
                          {mItem.label}
                        </span>
                        <input
                          type="number"
                          min={12}
                          max={140}
                          value={settings[mItem.key] ?? mItem.def}
                          onChange={(e) =>
                            onUpdateSettings({ [mItem.key]: Math.max(12, Math.min(140, Number(e.target.value))) })
                          }
                          className="w-full px-1.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] text-center font-mono tabular-nums text-[11px] outline-none"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Radius, Shadow, Page Border */}
                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                        {t.inspector.sheetRadius}
                      </span>
                      <span className="font-mono tabular-nums">{settings.sheetRadiusPx ?? 12}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={28}
                      step={2}
                      value={settings.sheetRadiusPx ?? 12}
                      onChange={(e) => onUpdateSettings({ sheetRadiusPx: Number(e.target.value) })}
                      className="w-full accent-[var(--ui-accent)] cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.sheetShadow}
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {(['none', 'soft', 'levitating', 'dramatic'] as SheetShadowMode[]).map((sh) => (
                        <button
                          key={sh}
                          type="button"
                          onClick={() => onUpdateSettings({ sheetShadow: sh })}
                          className={`py-1.5 rounded-xl border text-[11px] transition-colors ${
                            (settings.sheetShadow ?? 'levitating') === sh
                              ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] border-[var(--ui-accent)]/50 font-medium'
                              : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          {t.inspector.shadows[sh]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.pageBorder}
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {(['none', 'thin', 'double', 'ornate'] as PageBorderMode[]).map((bd) => (
                        <button
                          key={bd}
                          type="button"
                          onClick={() => onUpdateSettings({ pageBorder: bd })}
                          className={`py-1.5 rounded-xl border text-[11px] transition-colors ${
                            (settings.pageBorder ?? 'none') === bd
                              ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] border-[var(--ui-accent)]/50 font-medium'
                              : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)]'
                          }`}
                        >
                          {t.inspector.borders[bd]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                      {t.inspector.layoutColumns}
                    </div>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)]">
                      {([1, 2, 3] as const).map((cols) => (
                        <button
                          key={cols}
                          type="button"
                          onClick={() => onUpdateSettings({ layoutColumns: cols })}
                          className={`py-1.5 rounded-lg font-mono tabular-nums transition-colors ${
                            (settings.layoutColumns ?? 1) === cols
                              ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] font-medium'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {cols} col
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* TAB 4: HEADER, FOOTER & WATERMARK */}
            {activeTab === 'headerFooter' && (
              <>
                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)] block">
                    {t.inspector.headerText}
                  </label>
                  <input
                    type="text"
                    value={settings.headerText ?? ''}
                    onChange={(e) => onUpdateSettings({ headerText: e.target.value })}
                    placeholder={t.inspector.headerPlaceholder}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus:border-[var(--ui-accent)]/50 text-xs text-[var(--text-primary)] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)] block">
                    {t.inspector.footerText}
                  </label>
                  <input
                    type="text"
                    value={settings.footerText ?? ''}
                    onChange={(e) => onUpdateSettings({ footerText: e.target.value })}
                    placeholder={t.inspector.footerPlaceholder}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus:border-[var(--ui-accent)]/50 text-xs text-[var(--text-primary)] outline-none"
                  />
                </div>

                <div className="pt-2 space-y-2.5">
                  {(
                    [
                      { key: 'showPageNumber', label: t.inspector.showPageNumber },
                      { key: 'showAutoDate', label: t.inspector.showAutoDate },
                      { key: 'showToc', label: t.inspector.showToc },
                    ] as const
                  ).map((tog) => {
                    const checked = Boolean(settings[tog.key]);
                    return (
                      <label key={tog.key} className="flex items-center justify-between gap-3 cursor-pointer">
                        <span className="font-medium text-[var(--text-primary)]">{tog.label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => onUpdateSettings({ [tog.key]: e.target.checked })}
                          className="sr-only"
                        />
                        <span
                          className="w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0"
                          style={{
                            backgroundColor: checked ? 'var(--ui-accent)' : 'var(--border-hairline)',
                          }}
                        >
                          <span
                            className={`w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                              checked ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                  <label className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)] block">
                    {t.inspector.watermarkText}
                  </label>
                  <input
                    type="text"
                    value={settings.watermarkText ?? ''}
                    onChange={(e) => onUpdateSettings({ watermarkText: e.target.value })}
                    placeholder={t.inspector.watermarkPlaceholder}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus:border-[var(--ui-accent)]/50 text-xs text-[var(--text-primary)] outline-none"
                  />

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {t.inspector.watermarkOpacity}
                      </span>
                      <span className="font-mono tabular-nums">
                        {Math.round((settings.watermarkOpacity ?? 0.08) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.03}
                      max={0.25}
                      step={0.01}
                      value={settings.watermarkOpacity ?? 0.08}
                      onChange={(e) =>
                        onUpdateSettings({ watermarkOpacity: Number(e.target.value) })
                      }
                      className="w-full accent-[var(--ui-accent)] cursor-pointer"
                    />
                  </div>
                </div>
              </>
            )}

            {/* TAB 5: BLOCKS, TABLES & SAVED THEMES */}
            {activeTab === 'blocksTables' && (
              <>
                <div className="space-y-1.5">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.calloutStyle}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {(['minimal', 'card', 'sidebar', 'neon'] as CalloutStyleMode[]).map((cs) => (
                      <button
                        key={cs}
                        type="button"
                        onClick={() => onUpdateSettings({ calloutStyle: cs })}
                        className={`py-1.5 px-2 rounded-xl border text-[11px] transition-colors ${
                          (settings.calloutStyle ?? 'minimal') === cs
                            ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] border-[var(--ui-accent)]/50 font-medium'
                            : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)]'
                        }`}
                      >
                        {t.inspector.calloutStyles[cs]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.tableStyle}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {(['clean', 'striped', 'bordered', 'modern'] as TableStyleMode[]).map((ts) => (
                      <button
                        key={ts}
                        type="button"
                        onClick={() => onUpdateSettings({ tableStyle: ts })}
                        className={`py-1.5 px-2 rounded-xl border text-[11px] transition-colors ${
                          (settings.tableStyle ?? 'clean') === ts
                            ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] border-[var(--ui-accent)]/50 font-medium'
                            : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)]'
                        }`}
                      >
                        {t.inspector.tableStyles[ts]}
                      </button>
                    ))}
                  </div>

                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)] pt-2">
                    {t.inspector.tableDensity}
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)]">
                    {(['compact', 'normal', 'spacious'] as TableDensityMode[]).map((td) => (
                      <button
                        key={td}
                        type="button"
                        onClick={() => onUpdateSettings({ tableDensity: td })}
                        className={`py-1.5 rounded-lg text-[11px] transition-colors ${
                          (settings.tableDensity ?? 'normal') === td
                            ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] font-medium'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {t.inspector.tableDensities[td]}
                      </button>
                    ))}
                  </div>

                  <div className="pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {t.inspector.tableHeaderColor}
                      </span>
                      {settings.customTableHeaderHex && (
                        <button
                          type="button"
                          onClick={() => onUpdateSettings({ customTableHeaderHex: null })}
                          className="text-[10px] hover:underline"
                          style={{ color: 'var(--ui-accent)' }}
                        >
                          {t.inspector.resetColor}
                        </button>
                      )}
                    </div>
                    <ColorPickerRow
                      value={activeTableHeaderHex}
                      label={t.inspector.freeColorLabel}
                      onChange={(hex) => onUpdateSettings({ customTableHeaderHex: hex })}
                    />
                  </div>
                </div>

                {/* Custom Saved Themes */}
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                  <div className="text-[11px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.inspector.savedThemesTitle}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const clean = themeNameInput.trim();
                      if (!clean) return;
                      onSaveCustomTheme(clean);
                      setThemeNameInput('');
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      value={themeNameInput}
                      onChange={(e) => setThemeNameInput(e.target.value)}
                      placeholder={t.inspector.themeNamePlaceholder}
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] text-xs outline-none text-[var(--text-primary)]"
                    />
                    <button
                      type="submit"
                      disabled={!themeNameInput.trim()}
                      title={t.inspector.saveThemeBtn}
                      className="p-2 rounded-xl transition-opacity disabled:opacity-40"
                      style={{
                        backgroundColor: 'var(--ui-accent-btn-bg)',
                        color: 'var(--ui-accent-btn-text)',
                      }}
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                    </button>
                  </form>

                  {customThemes.length > 0 && (
                    <div className="space-y-1">
                      {customThemes.map((th) => (
                        <div
                          key={th.id}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)]"
                        >
                          <button
                            type="button"
                            onClick={() => onApplyCustomTheme(th)}
                            className="flex-1 text-left truncate text-xs font-medium text-[var(--text-primary)] hover:underline"
                          >
                            {th.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCustomTheme(th.id)}
                            className="p-1 text-[var(--text-subtle)] hover:text-rose-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onResetAllStyle}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-hairline)] hover:bg-[var(--surface-hover)] text-[var(--text-primary)] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.inspector.resetAllStyle}</span>
                  </button>
                </div>

                {customCssActive && (
                  <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">
                      {t.inspector.customCssActive}
                    </div>
                    <button
                      type="button"
                      onClick={onResetCustomCss}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] hover:bg-[var(--surface-hover)] text-[var(--text-primary)] transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.inspector.resetCss}</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </aside>
  );
};
