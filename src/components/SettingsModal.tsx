import React, { useEffect, useState } from 'react';
import { ExternalLink, RotateCcw, Settings, X } from 'lucide-react';
import { MAESTRO_APP_URL } from '../config/orchestra';
import { TranslationSchema } from '../i18n/translations';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  maestroUrl: string;
  onSaveMaestroUrl: (nextUrl: string) => void;
  t: TranslationSchema;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  maestroUrl,
  onSaveMaestroUrl,
  t,
}) => {
  const [draftUrl, setDraftUrl] = useState(maestroUrl);

  useEffect(() => {
    if (isOpen) {
      setDraftUrl(maestroUrl);
    }
  }, [isOpen, maestroUrl]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftUrl.trim() || MAESTRO_APP_URL;
    onSaveMaestroUrl(cleaned);
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="glass-capsule w-full max-w-lg rounded-2xl overflow-hidden transition-all duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Settings className="w-4 h-4 text-[var(--ui-accent)]" />
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {t.settingsModal.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t.settingsModal.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[var(--text-primary)]">
              {t.settingsModal.maestroUrlLabel}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                placeholder={MAESTRO_APP_URL}
                className="flex-1 px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus:border-[var(--ui-accent)]/60 text-xs font-mono text-[var(--text-primary)] outline-none"
              />
              <a
                href={draftUrl.trim() || MAESTRO_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[var(--ui-accent)] transition-colors"
                title={t.topbar.maestroOs}
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
            <p className="text-[11px] text-[var(--text-subtle)]">
              {t.settingsModal.maestroUrlHint}
            </p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setDraftUrl(MAESTRO_APP_URL)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.settingsModal.resetUrl}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-xl border border-[var(--border-hairline)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                {t.settingsModal.close}
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--ui-accent-btn-bg)',
                  color: 'var(--ui-accent-btn-text)',
                }}
              >
                {t.settingsModal.save}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
