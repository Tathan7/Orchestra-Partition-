import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';
import { AIConfig, AITier, CloudAIProvider, Language, LocalAIProvider } from '../types/partition';
import {
  CLOUD_PROVIDER_DEFAULTS,
  detectLocalModels,
  normalizeCloudBaseUrl,
  validateCloudApiKey,
} from '../utils/aiClient';

import { AIConnectorPreset } from './TutorialModal';

interface AIConnectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AIConfig;
  initialPreset?: AIConnectorPreset | null;
  lang: Language;
  t: TranslationSchema;
  onSaveConfig: (next: AIConfig) => void;
}

export const AIConnectorModal: React.FC<AIConnectorModalProps> = ({
  isOpen,
  onClose,
  config,
  initialPreset,
  lang,
  t,
  onSaveConfig,
}) => {
  const [draft, setDraft] = useState<AIConfig>(config);
  const [detecting, setDetecting] = useState(false);
  const [localModels, setLocalModels] = useState<string[]>([]);
  const [localStatus, setLocalStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [testingCloud, setTestingCloud] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<{
    ok: boolean;
    status?: number;
    msg: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      let nextDraft: AIConfig = { ...config };
      if (initialPreset) {
        nextDraft.tier = initialPreset.tier;
        if (initialPreset.localProvider) {
          nextDraft.localProvider = initialPreset.localProvider;
          nextDraft.localEndpoint =
            initialPreset.localProvider === 'ollama'
              ? 'http://localhost:11434'
              : 'http://localhost:1234';
        }
        if (initialPreset.cloudProvider) {
          const def = CLOUD_PROVIDER_DEFAULTS[initialPreset.cloudProvider];
          nextDraft.cloudProvider = initialPreset.cloudProvider;
          nextDraft.cloudBaseUrl = def.baseUrl;
          nextDraft.cloudModel = def.model;
        }
      }
      nextDraft.cloudBaseUrl = normalizeCloudBaseUrl(
        nextDraft.cloudProvider,
        nextDraft.cloudBaseUrl
      );
      setDraft(nextDraft);
      setLocalStatus(null);
      setCloudStatus(null);
    }
  }, [isOpen, config, initialPreset]);

  if (!isOpen) return null;

  const handleSelectLocalProvider = (provider: LocalAIProvider) => {
    setDraft((prev) => ({
      ...prev,
      localProvider: provider,
      localEndpoint: provider === 'ollama' ? 'http://localhost:11434' : 'http://localhost:1234',
    }));
    setLocalStatus(null);
    setLocalModels([]);
  };

  const handleDetectLocal = async () => {
    setDetecting(true);
    setLocalStatus(null);
    const res = await detectLocalModels(draft.localProvider, draft.localEndpoint);
    setDetecting(false);
    if (res.ok) {
      setLocalModels(res.models);
      if (res.models.length > 0 && !res.models.includes(draft.localModel)) {
        setDraft((prev) => ({ ...prev, localModel: res.models[0] }));
      }
      setLocalStatus({
        ok: true,
        msg: `${t.aiModal.localConnected} (${res.models.length})`,
      });
    } else {
      setLocalModels([]);
      setLocalStatus({ ok: false, msg: t.aiModal.localNotFound });
    }
  };

  const handleSelectCloudProvider = (provider: CloudAIProvider) => {
    const preset = CLOUD_PROVIDER_DEFAULTS[provider];
    setDraft((prev) => ({
      ...prev,
      cloudProvider: provider,
      cloudBaseUrl: preset.baseUrl,
      cloudModel: preset.model,
    }));
    setCloudStatus(null);
  };

  const handleTestCloud = async () => {
    const trimmedKey = draft.cloudApiKey.trim();
    const cleanedDraft: AIConfig = {
      ...draft,
      tier: 3,
      cloudApiKey: trimmedKey,
      cloudBaseUrl: normalizeCloudBaseUrl(draft.cloudProvider, draft.cloudBaseUrl),
      cloudModel: draft.cloudModel.trim() || CLOUD_PROVIDER_DEFAULTS[draft.cloudProvider].model,
    };
    setDraft(cleanedDraft);
    setTestingCloud(true);
    setCloudStatus(null);
    const res = await validateCloudApiKey(cleanedDraft, lang);
    setTestingCloud(false);
    setCloudStatus({
      ok: res.ok,
      status: res.status,
      msg: res.message,
    });
  };

  const handleApply = () => {
    onSaveConfig({
      ...draft,
      localEndpoint: draft.localEndpoint.trim(),
      localModel: draft.localModel.trim(),
      cloudBaseUrl: draft.cloudBaseUrl.trim(),
      cloudModel: draft.cloudModel.trim(),
      cloudApiKey: draft.cloudApiKey.trim(),
    });
    onClose();
  };

  const tierCards: { tier: AITier; title: string; desc: string; icon: React.ReactNode }[] = [
    {
      tier: 1,
      title: t.aiModal.tier1Title,
      desc: t.aiModal.tier1Desc,
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      tier: 2,
      title: t.aiModal.tier2Title,
      desc: t.aiModal.tier2Desc,
      icon: <Cpu className="w-4 h-4" />,
    },
    {
      tier: 3,
      title: t.aiModal.tier3Title,
      desc: t.aiModal.tier3Desc,
      icon: <KeyRound className="w-4 h-4" />,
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
              {t.aiModal.title}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {t.aiModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Tier Selector */}
          <div className="space-y-2.5">
            {tierCards.map((card) => {
              const selected = draft.tier === card.tier;
              return (
                <button
                  key={card.tier}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, tier: card.tier }))}
                  className={`w-full text-left p-4 rounded-lg border transition-colors ${
                    selected
                      ? 'border-[var(--ui-accent)] bg-[var(--panel-bg)]'
                      : 'border-[var(--border-hairline)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--text-primary)]">
                      <span className="text-[var(--ui-accent)]">{card.icon}</span>
                      <span>{card.title}</span>
                    </div>
                    {selected && (
                      <span className="text-xs font-medium text-[var(--ui-accent)]">
                        {t.aiModal.activeTier}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                    {card.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Tier 2 Config */}
          {draft.tier === 2 && (
            <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] space-y-3 text-xs">
              <div className="flex items-center gap-2">
                {(['ollama', 'lmstudio'] as LocalAIProvider[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleSelectLocalProvider(p)}
                    className={`px-3 py-1.5 rounded-md border transition-colors ${
                      draft.localProvider === p
                        ? 'border-[var(--ui-accent)] bg-[var(--sheet-bg)] text-[var(--text-primary)] font-medium'
                        : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                    }`}
                  >
                    {p === 'ollama' ? 'Ollama (11434)' : 'LM Studio (1234)'}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleDetectLocal}
                  disabled={detecting}
                  className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--sheet-bg)] hover:bg-[var(--surface-hover)] text-[var(--text-primary)]"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${detecting ? 'animate-spin' : ''}`} />
                  <span>{detecting ? t.aiModal.detecting : t.aiModal.detectLocal}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-[var(--text-muted)] block">{t.aiModal.endpoint}</span>
                  <input
                    type="text"
                    value={draft.localEndpoint}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, localEndpoint: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] outline-none font-mono"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[var(--text-muted)] block">{t.aiModal.model}</span>
                  {localModels.length > 0 ? (
                    <select
                      value={draft.localModel}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, localModel: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] outline-none font-mono"
                    >
                      {localModels.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={draft.localModel}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, localModel: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] outline-none font-mono"
                    />
                  )}
                </label>
              </div>

              {localStatus && (
                <div
                  className={`flex items-center gap-2 text-xs ${
                    localStatus.ok ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {localStatus.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{localStatus.msg}</span>
                </div>
              )}
            </div>
          )}

          {/* Tier 3 Config */}
          {draft.tier === 3 && (
            <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-[var(--text-muted)] block">{t.aiModal.provider}</span>
                  <select
                    value={draft.cloudProvider}
                    onChange={(e) =>
                      handleSelectCloudProvider(e.target.value as CloudAIProvider)
                    }
                    className="w-full px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] outline-none"
                  >
                    {(Object.keys(CLOUD_PROVIDER_DEFAULTS) as CloudAIProvider[]).map((key) => (
                      <option key={key} value={key}>
                        {CLOUD_PROVIDER_DEFAULTS[key].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-[var(--text-muted)] block">{t.aiModal.model}</span>
                  <input
                    type="text"
                    list={draft.cloudProvider === 'groq' ? 'partition-groq-models' : undefined}
                    value={draft.cloudModel}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, cloudModel: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] outline-none font-mono"
                  />
                  {draft.cloudProvider === 'groq' && (
                    <datalist id="partition-groq-models">
                      <option value="llama-3.3-70b-versatile" />
                      <option value="openai/gpt-oss-120b" />
                      <option value="llama-3.1-8b-instant" />
                    </datalist>
                  )}
                </label>
              </div>

              <label className="space-y-1 block">
                <span className="text-[var(--text-muted)] block">{t.aiModal.endpoint}</span>
                <input
                  type="text"
                  value={draft.cloudBaseUrl}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, cloudBaseUrl: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] outline-none font-mono"
                />
              </label>

              <div className="space-y-1.5">
                <label className="text-[var(--text-muted)] block">{t.aiModal.apiKey}</label>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={draft.cloudApiKey}
                      onChange={(e) => {
                        setCloudStatus(null);
                        setDraft((prev) => ({ ...prev, cloudApiKey: e.target.value.trim() }));
                      }}
                      placeholder={
                        CLOUD_PROVIDER_DEFAULTS[draft.cloudProvider]?.keyHint ?? 'sk-... / AIza...'
                      }
                      className="w-full pl-3 pr-9 py-2 rounded-md border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey((v) => !v)}
                      title={showApiKey ? t.aiModal.hideKey : t.aiModal.showKey}
                      aria-label={showApiKey ? t.aiModal.hideKey : t.aiModal.showKey}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {showApiKey ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleTestCloud}
                    disabled={testingCloud || !draft.cloudApiKey.trim()}
                    className="px-3.5 py-2 rounded-md border border-[var(--ui-accent)]/45 bg-[var(--ui-accent-tint)] hover:border-[var(--ui-accent)] text-[var(--text-primary)] font-medium disabled:opacity-40 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {testingCloud ? t.aiModal.testing : t.aiModal.validateKeyBtn}
                  </button>
                </div>
                <span className="text-[11px] text-[var(--text-subtle)] block">
                  {t.aiModal.apiKeyNote}
                </span>
              </div>

              {cloudStatus && (
                <div
                  className={`rounded-lg px-3 py-2 border flex items-start gap-2 text-xs ${
                    cloudStatus.ok
                      ? 'border-[var(--ui-accent)]/45 bg-[var(--ui-accent-tint)] text-[var(--ui-accent)]'
                      : 'border-rose-500/35 bg-rose-500/10 text-rose-300'
                  }`}
                >
                  {cloudStatus.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold">
                      {cloudStatus.ok
                        ? t.aiModal.validBadge
                        : cloudStatus.status === 401 || cloudStatus.status === 403
                        ? t.aiModal.invalidBadge401
                        : t.aiModal.testFailed}
                    </div>
                    {!cloudStatus.ok && (
                      <div className="text-[11px] opacity-90 mt-0.5">
                        {cloudStatus.msg} ({t.aiModal.expectedPrefix} :{' '}
                        <span className="font-mono">
                          {CLOUD_PROVIDER_DEFAULTS[draft.cloudProvider]?.keyHint}
                        </span>
                        )
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Save Footer */}
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-2 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--ui-accent-btn-bg)',
                color: 'var(--ui-accent-btn-text)',
              }}
            >
              {t.aiModal.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
