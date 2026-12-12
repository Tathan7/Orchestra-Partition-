import React, { useState } from 'react';
import {
  Bold,
  Eraser,
  Heading2,
  Highlighter,
  Lightbulb,
  List,
  Loader2,
  Palette,
  Quote,
  Send,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';
import {
  AIConfig,
  CalloutVariant,
  Language,
  MozartSelectionAIAction,
} from '../types/partition';

export interface SelectionToolbarPosition {
  top: number;
  left: number;
}

interface SelectionToolbarProps {
  position: SelectionToolbarPosition;
  selectedText: string;
  aiConfig: AIConfig;
  lang: Language;
  t: TranslationSchema;
  busy: boolean;
  onClose: () => void;
  onConvertToBlock: (
    target: 'table' | 'callout' | 'list' | 'quote' | 'heading',
    calloutVariant?: CalloutVariant
  ) => void;
  onApplyInlineStyle: (style: 'bold' | 'highlight' | 'color', colorHex?: string) => void;
  onTransformTextLocal: (mode: 'clean' | 'upper' | 'lower' | 'sentence') => void;
  onRunAI: (
    action: MozartSelectionAIAction,
    options?: { targetLang?: Language; customInstruction?: string }
  ) => void;
}

const QUICK_COLORS = ['#8FB996', '#D4AF37', '#60A5FA', '#F472B6', '#F87171'];

export const SelectionToolbar: React.FC<SelectionToolbarProps> = ({
  position,
  aiConfig,
  lang,
  t,
  busy,
  onClose,
  onConvertToBlock,
  onApplyInlineStyle,
  onTransformTextLocal,
  onRunAI,
}) => {
  const [customColor, setCustomColor] = useState('#8FB996');
  const [calloutMenuOpen, setCalloutMenuOpen] = useState(false);
  const [translateLang, setTranslateLang] = useState<Language>(lang === 'fr' ? 'en' : 'fr');
  const [customPrompt, setCustomPrompt] = useState('');

  const aiEnabled = aiConfig.tier > 1;

  // Clamp coordinates so the floating glass bar always fits comfortably in viewport
  const clampedLeft = Math.max(12, Math.min(window.innerWidth - 520, position.left - 180));
  const clampedTop = Math.max(64, position.top - 148);

  return (
    <div
      data-mozart-toolbar="true"
      onMouseDown={(e) => {
        // Keep focus on editor unless interacting with form inputs inside toolbar
        const tag = (e.target as HTMLElement).tagName;
        if (tag !== 'INPUT' && tag !== 'SELECT') {
          e.preventDefault();
        }
      }}
      style={{
        position: 'fixed',
        top: `${clampedTop}px`,
        left: `${clampedLeft}px`,
        zIndex: 60,
        maxWidth: 'min(510px, calc(100vw - 24px))',
      }}
      className="no-print glass-capsule rounded-2xl p-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.55)] border border-white/[0.14] space-y-2 animate-in fade-in duration-150"
    >
      {/* Row 1: Mozart Sage Badge + Block Conversions */}
      <div className="flex flex-wrap items-center gap-1">
        <span
          className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-semibold mr-1 shrink-0"
          style={{
            backgroundColor: 'var(--ui-accent-tint)',
            color: 'var(--ui-accent)',
          }}
        >
          <Sparkles className="w-3 h-3" />
          <span>{t.selectionToolbar.badge}</span>
        </span>

        <button
          type="button"
          onClick={() => onConvertToBlock('table')}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)] transition-colors"
        >
          <Table2 className="w-3 h-3 text-[var(--ui-accent)]" />
          <span>{t.selectionToolbar.toTable}</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setCalloutMenuOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)] transition-colors"
          >
            <Lightbulb className="w-3 h-3 text-[var(--ui-accent)]" />
            <span>{t.selectionToolbar.toCallout}</span>
          </button>
          {calloutMenuOpen && (
            <div className="glass-capsule absolute left-0 mt-1 w-36 rounded-xl py-1 z-20 text-[11px]">
              {(['definition', 'formula', 'tip'] as CalloutVariant[]).map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => {
                    setCalloutMenuOpen(false);
                    onConvertToBlock('callout', variant);
                  }}
                  className="w-full text-left px-3 py-1.5 hover:bg-[var(--surface-hover)] text-[var(--text-primary)]"
                >
                  {t.editor.calloutVariants[variant]}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onConvertToBlock('list')}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)] transition-colors"
        >
          <List className="w-3 h-3 text-[var(--ui-accent)]" />
          <span>{t.selectionToolbar.toList}</span>
        </button>

        <button
          type="button"
          onClick={() => onConvertToBlock('quote')}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)] transition-colors"
        >
          <Quote className="w-3 h-3 text-[var(--ui-accent)]" />
          <span>{t.selectionToolbar.toQuote}</span>
        </button>

        <button
          type="button"
          onClick={() => onConvertToBlock('heading')}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)] transition-colors"
        >
          <Heading2 className="w-3 h-3 text-[var(--ui-accent)]" />
          <span>{t.selectionToolbar.toHeading}</span>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="ml-auto p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Row 2: Stage 1 Local Edits (Color, Bold, Highlight, Clean Spaces, Case) */}
      <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-[var(--border-hairline)]">
        <div className="flex items-center gap-1 pr-1.5 mr-1 border-r border-[var(--border-hairline)]">
          {QUICK_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              title={`${t.selectionToolbar.color} ${hex}`}
              onClick={() => onApplyInlineStyle('color', hex)}
              className="w-4 h-4 rounded-full border border-white/25 hover:scale-110 transition-transform"
              style={{ backgroundColor: hex }}
            />
          ))}
          <label
            title={t.selectionToolbar.color}
            className="w-5 h-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] flex items-center justify-center cursor-pointer relative overflow-hidden"
          >
            <Palette className="w-3 h-3 text-[var(--text-muted)]" />
            <input
              type="color"
              value={customColor}
              onChange={(e) => {
                setCustomColor(e.target.value);
                onApplyInlineStyle('color', e.target.value);
              }}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </label>
        </div>

        <button
          type="button"
          title={t.selectionToolbar.bold}
          onClick={() => onApplyInlineStyle('bold')}
          className="p-1.5 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--text-primary)]"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          title={t.selectionToolbar.highlight}
          onClick={() => onApplyInlineStyle('highlight')}
          className="p-1.5 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--text-primary)]"
        >
          <Highlighter className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onTransformTextLocal('clean')}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[var(--surface-hover)] text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <Eraser className="w-3 h-3 text-[var(--ui-accent)]" />
          <span>{t.selectionToolbar.cleanSpaces}</span>
        </button>

        <button
          type="button"
          onClick={() => onTransformTextLocal('upper')}
          className="px-1.5 py-1 rounded-lg hover:bg-[var(--surface-hover)] text-[10px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          {t.selectionToolbar.upper}
        </button>
        <button
          type="button"
          onClick={() => onTransformTextLocal('lower')}
          className="px-1.5 py-1 rounded-lg hover:bg-[var(--surface-hover)] text-[10px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          {t.selectionToolbar.lower}
        </button>
        <button
          type="button"
          onClick={() => onTransformTextLocal('sentence')}
          className="px-1.5 py-1 rounded-lg hover:bg-[var(--surface-hover)] text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          {t.selectionToolbar.sentence}
        </button>
      </div>

      {/* Row 3: Stage 2 / 3 AI Actions + Custom Prompt */}
      <div className="pt-1.5 border-t border-[var(--border-hairline)] space-y-1.5">
        <div className="flex flex-wrap items-center gap-1">
          {busy ? (
            <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-[var(--ui-accent)]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{t.selectionToolbar.working}</span>
            </div>
          ) : (
            <>
              {(
                [
                  { id: 'rephrase', label: t.selectionToolbar.rephrase },
                  { id: 'shorten', label: t.selectionToolbar.shorten },
                  { id: 'expand', label: t.selectionToolbar.expand },
                  { id: 'proofread', label: t.selectionToolbar.proofread },
                ] as { id: MozartSelectionAIAction; label: string }[]
              ).map((act) => (
                <button
                  key={act.id}
                  type="button"
                  disabled={!aiEnabled}
                  title={!aiEnabled ? t.selectionToolbar.aiLockedHint : act.label}
                  onClick={() => onRunAI(act.id)}
                  className="px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)] disabled:opacity-40 transition-colors"
                >
                  {act.label}
                </button>
              ))}

              <div className="flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] overflow-hidden">
                <button
                  type="button"
                  disabled={!aiEnabled}
                  title={!aiEnabled ? t.selectionToolbar.aiLockedHint : t.selectionToolbar.translate}
                  onClick={() => onRunAI('translate', { targetLang: translateLang })}
                  className="px-2 py-1 text-[11px] text-[var(--text-primary)] hover:bg-white/5 disabled:opacity-40"
                >
                  {t.selectionToolbar.translate}
                </button>
                <select
                  aria-label="Target language"
                  disabled={!aiEnabled}
                  value={translateLang}
                  onChange={(e) => setTranslateLang(e.target.value as Language)}
                  className="bg-transparent text-[10px] font-mono text-[var(--ui-accent)] pr-1.5 py-1 outline-none disabled:opacity-40"
                >
                  <option value="fr">FR</option>
                  <option value="en">EN</option>
                  <option value="zh">中文</option>
                </select>
              </div>
            </>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!customPrompt.trim() || !aiEnabled || busy) return;
            onRunAI('custom', { customInstruction: customPrompt.trim() });
            setCustomPrompt('');
          }}
          className="flex items-center gap-1.5"
        >
          <input
            type="text"
            disabled={!aiEnabled || busy}
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder={
              aiEnabled ? t.selectionToolbar.customPlaceholder : t.selectionToolbar.aiLockedHint
            }
            className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] outline-none disabled:opacity-45"
          />
          <button
            type="submit"
            disabled={!aiEnabled || busy || !customPrompt.trim()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold disabled:opacity-40"
            style={{
              backgroundColor: 'var(--ui-accent-btn-bg)',
              color: 'var(--ui-accent-btn-text)',
            }}
          >
            <Send className="w-3 h-3" />
            <span>{t.selectionToolbar.apply}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
