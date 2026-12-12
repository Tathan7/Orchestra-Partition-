import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cpu,
  ExternalLink,
  GraduationCap,
  KeyRound,
  ShieldCheck,
  Table2,
  X,
} from 'lucide-react';
import { ORCHESTRA_LINKS } from '../config/orchestra';
import { TranslationSchema } from '../i18n/translations';
import { AITier, CloudAIProvider, LocalAIProvider } from '../types/partition';

export interface AIConnectorPreset {
  tier: AITier;
  localProvider?: LocalAIProvider;
  cloudProvider?: CloudAIProvider;
}

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationSchema;
  onOpenAiConnector: (preset: AIConnectorPreset) => void;
}

type TutorialTab = 'basics' | 'tables' | 'localAi' | 'cloudApi';

export const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  onClose,
  t,
  onOpenAiConnector,
}) => {
  const [activeTab, setActiveTab] = useState<TutorialTab>('basics');

  if (!isOpen) return null;

  const tabs: { id: TutorialTab; label: string; icon: React.ReactNode }[] = [
    { id: 'basics', label: t.tutorialModal.tabs.basics, icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'tables', label: t.tutorialModal.tabs.tables, icon: <Table2 className="w-3.5 h-3.5" /> },
    { id: 'localAi', label: t.tutorialModal.tabs.localAi, icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'cloudApi', label: t.tutorialModal.tabs.cloudApi, icon: <KeyRound className="w-3.5 h-3.5" /> },
  ];

  const handleGoAi = (preset: AIConnectorPreset) => {
    onClose();
    onOpenAiConnector(preset);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[3px] p-4"
      onClick={onClose}
    >
      <div
        className="glass-capsule w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl flex flex-col transition-all duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl border border-[var(--ui-accent)]/40 flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--ui-accent-tint)' }}
            >
              <GraduationCap className="w-4 h-4 text-[var(--ui-accent)]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {t.tutorialModal.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t.tutorialModal.subtitle}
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

        {/* 4 Interactive Tabs */}
        <div className="px-6 pt-3 pb-2 border-b border-[var(--border-hairline)] grid grid-cols-2 sm:grid-cols-4 gap-1.5 shrink-0">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-medium border transition-colors ${
                  active
                    ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className={active ? 'text-[var(--ui-accent)]' : ''}>{tab.icon}</span>
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {activeTab === 'basics' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {t.tutorialModal.basicsTitle}
              </h3>
              <ol className="space-y-3">
                {t.tutorialModal.basicsSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)]"
                  >
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5"
                      style={{
                        backgroundColor: 'var(--ui-accent-tint)',
                        color: 'var(--ui-accent)',
                      }}
                    >
                      {i + 1}
                    </span>
                    <p className="text-[var(--text-primary)] leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {activeTab === 'tables' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {t.tutorialModal.tablesTitle}
              </h3>
              <ol className="space-y-3">
                {t.tutorialModal.tablesSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)]"
                  >
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5"
                      style={{
                        backgroundColor: 'var(--ui-accent-tint)',
                        color: 'var(--ui-accent)',
                      }}
                    >
                      {i + 1}
                    </span>
                    <p className="text-[var(--text-primary)] leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {activeTab === 'localAi' && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {t.tutorialModal.localAiTitle}
              </h3>

              <ol className="space-y-2.5">
                {t.tutorialModal.localAiSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)]"
                  >
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5"
                      style={{
                        backgroundColor: 'var(--ui-accent-tint)',
                        color: 'var(--ui-accent)',
                      }}
                    >
                      {i + 1}
                    </span>
                    <p className="text-[var(--text-primary)] leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>

              {/* Direct Official Links + Pre-configured Connector Triggers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--text-primary)]">Ollama</span>
                    <span className="text-[10px] font-mono text-[var(--ui-accent)]">
                      localhost:11434
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={ORCHESTRA_LINKS.ollama}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3 text-[var(--ui-accent)]" />
                      <span>ollama.com</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleGoAi({ tier: 2, localProvider: 'ollama' })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: 'var(--ui-accent-btn-bg)',
                        color: 'var(--ui-accent-btn-text)',
                      }}
                    >
                      <span>{t.tutorialModal.goToAiConfig}</span>
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--text-primary)]">LM Studio</span>
                    <span className="text-[10px] font-mono text-[var(--ui-accent)]">
                      localhost:1234
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={ORCHESTRA_LINKS.lmstudio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3 text-[var(--ui-accent)]" />
                      <span>lmstudio.ai</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleGoAi({ tier: 2, localProvider: 'lmstudio' })}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: 'var(--ui-accent-btn-bg)',
                        color: 'var(--ui-accent-btn-text)',
                      }}
                    >
                      <span>{t.tutorialModal.goToAiConfig}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'cloudApi' && (
            <div className="space-y-4">
              {/* Reassuring Beginner Guide: What is an API key? */}
              <div className="p-4 rounded-xl border border-[var(--ui-accent)]/35 bg-[var(--ui-accent-tint)] space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--ui-accent)] shrink-0" />
                  <span>{t.tutorialModal.apiExplainerTitle}</span>
                </div>
                <div className="space-y-2.5">
                  {t.tutorialModal.apiExplainerItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)]"
                    >
                      <div className="font-semibold text-[var(--ui-accent)] mb-0.5">
                        {item.q}
                      </div>
                      <p className="text-[var(--text-primary)] leading-relaxed">{item.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {t.tutorialModal.cloudApiTitle}
              </h3>

              <ol className="space-y-2.5">
                {t.tutorialModal.cloudApiSteps.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)]"
                  >
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5"
                      style={{
                        backgroundColor: 'var(--ui-accent-tint)',
                        color: 'var(--ui-accent)',
                      }}
                    >
                      {i + 1}
                    </span>
                    <p className="text-[var(--text-primary)] leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>

              {/* Official Free-Tier Key Providers */}
              <div className="space-y-2.5 pt-1">
                <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">
                      Google AI Studio (Gemini)
                    </div>
                    <div className="text-[11px] text-[var(--text-subtle)] font-mono">
                      aistudio.google.com/apikey
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={ORCHESTRA_LINKS.geminiApiKey}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)]"
                    >
                      <ExternalLink className="w-3 h-3 text-[var(--ui-accent)]" />
                      <span>{t.tutorialModal.openLink}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleGoAi({ tier: 3, cloudProvider: 'gemini' })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--ui-accent-btn-bg)',
                        color: 'var(--ui-accent-btn-text)',
                      }}
                    >
                      <span>{t.tutorialModal.goToAiConfig}</span>
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">
                      Groq Cloud (Llama 3.3 ultra-rapide)
                    </div>
                    <div className="text-[11px] text-[var(--text-subtle)] font-mono">
                      console.groq.com/keys
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={ORCHESTRA_LINKS.groqKeys}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)]"
                    >
                      <ExternalLink className="w-3 h-3 text-[var(--ui-accent)]" />
                      <span>{t.tutorialModal.openLink}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleGoAi({ tier: 3, cloudProvider: 'groq' })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--ui-accent-btn-bg)',
                        color: 'var(--ui-accent-btn-text)',
                      }}
                    >
                      <span>{t.tutorialModal.goToAiConfig}</span>
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">
                      NVIDIA NIM (OpenAI-Compatible)
                    </div>
                    <div className="text-[11px] text-[var(--text-subtle)] font-mono">
                      build.nvidia.com
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={ORCHESTRA_LINKS.nvidiaNim}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[11px] text-[var(--text-primary)]"
                    >
                      <ExternalLink className="w-3 h-3 text-[var(--ui-accent)]" />
                      <span>{t.tutorialModal.openLink}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleGoAi({ tier: 3, cloudProvider: 'custom' })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--ui-accent-btn-bg)',
                        color: 'var(--ui-accent-btn-text)',
                      }}
                    >
                      <ArrowRight className="w-3 h-3" />
                      <span>{t.tutorialModal.goToAiConfig}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
