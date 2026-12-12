import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GraduationCap,
  Send,
  Settings2,
  Wrench,
  X,
} from 'lucide-react';
import { STYLE_PRESET_DEFAULTS, uid } from '../data/templates';
import { TranslationSchema } from '../i18n/translations';
import {
  AIConfig,
  AITier,
  CloudAIProvider,
  DocumentSettings,
  Language,
  LocalAIProvider,
  PartitionDocument,
} from '../types/partition';
import {
  CLOUD_PROVIDER_DEFAULTS,
  detectLocalModels,
  normalizeCloudBaseUrl,
  runMozartDocumentAI,
  validateCloudApiKey,
} from '../utils/aiClient';
import { repairDocumentTables } from '../utils/documentImporter';
import {
  applyMozartOperations,
  executeLocalMozartCommand,
} from '../utils/mozartEngine';

interface MozartMessage {
  id: string;
  role: 'mozart' | 'user';
  text: string;
}

interface MozartDrawerProps {
  activeDoc: PartitionDocument | null;
  aiConfig: AIConfig;
  lang: Language;
  t: TranslationSchema;
  onSaveAiConfig: (next: AIConfig) => void;
  onUpdateDocument: (updater: (prev: PartitionDocument) => PartitionDocument) => void;
  onUpdateSettings: (patch: Partial<DocumentSettings>) => void;
  onMozartApplyDocument: (nextDoc: PartitionDocument, label: string) => void;
  onOpenTutorial: () => void;
  externalBusy?: boolean;
}

const COLOR_NAME_MAP: Record<string, string> = {
  bleu: '#3B82F6',
  blue: '#3B82F6',
  蓝: '#3B82F6',
  蓝色: '#3B82F6',
  vert: '#4B8F6B',
  green: '#4B8F6B',
  sauge: '#689F8B',
  sage: '#689F8B',
  绿: '#4B8F6B',
  绿色: '#4B8F6B',
  rouge: '#C84B4B',
  red: '#C84B4B',
  红: '#C84B4B',
  红色: '#C84B4B',
  ambre: '#C5925E',
  orange: '#D97706',
  amber: '#C5925E',
  violet: '#8B5CF6',
  purple: '#8B5CF6',
  prune: '#7C5C84',
  plum: '#7C5C84',
  紫: '#8B5CF6',
  noir: '#181A20',
  black: '#181A20',
  blanc: '#FFFDF9',
  white: '#FFFDF9',
  creme: '#F5F2EB',
  crème: '#F5F2EB',
  cream: '#F5F2EB',
};

function extractColorFromPrompt(lower: string): string | null {
  const hexMatch = lower.match(/#[0-9a-f]{6}\b/i);
  if (hexMatch) return hexMatch[0].toUpperCase();

  for (const [name, hex] of Object.entries(COLOR_NAME_MAP)) {
    if (lower.includes(name)) return hex;
  }
  return null;
}

const MozartAvatar: React.FC<{ size?: number; spinningFast?: boolean }> = ({
  size = 20,
  spinningFast = false,
}) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <g className={spinningFast ? 'mozart-orbit-ring-fast' : 'mozart-orbit-ring'}>
      <circle
        cx="14"
        cy="14"
        r="12"
        stroke="#8FB996"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="16 7 5 7"
      />
      <circle cx="14" cy="2" r="1.45" fill="#A3C9A8" />
    </g>
    <circle cx="14" cy="14" r="8.8" stroke="#8FB996" strokeWidth="1.45" />
    <path
      d="M9.6 16.5L12 11.6L14 15L16 11.6L18.4 16.5"
      stroke="#8FB996"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="14" cy="8.6" r="0.95" fill="#A3C9A8" />
  </svg>
);

export const MozartDrawer: React.FC<MozartDrawerProps> = ({
  activeDoc,
  aiConfig,
  lang,
  t,
  onSaveAiConfig,
  onMozartApplyDocument,
  onOpenTutorial,
  externalBusy = false,
}) => {
  const [open, setOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<MozartMessage[]>([
    { id: 'init', role: 'mozart', text: t.mozart.welcomeMsg },
  ]);

  const [detectingLocal, setDetectingLocal] = useState(false);
  const [localModels, setLocalModels] = useState<string[]>([]);
  const [localFeedback, setLocalFeedback] = useState<string | null>(null);
  const [showApiKey, setShowApiKey] = useState(false);
  const [testingCloudKey, setTestingCloudKey] = useState(false);
  const [cloudKeyResult, setCloudKeyResult] = useState<{
    ok: boolean;
    status?: number;
    message: string;
  } | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'init'
        ? [{ id: 'init', role: 'mozart', text: t.mozart.welcomeMsg }]
        : prev
    );
  }, [t.mozart.welcomeMsg]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open]);

  const stageLabel =
    aiConfig.tier === 1
      ? t.mozart.badgeLocal
      : aiConfig.tier === 2
      ? t.mozart.badgeFreeAi
      : `Mozart · ${CLOUD_PROVIDER_DEFAULTS[aiConfig.cloudProvider]?.shortName ?? 'API'}`;

  const appendMessage = (role: MozartMessage['role'], text: string) => {
    setMessages((prev) => [...prev, { id: uid('moz'), role, text }]);
  };

  const handleRepairTables = () => {
    if (!activeDoc) {
      appendMessage('mozart', t.mozart.noDocOpen);
      return;
    }
    const result = repairDocumentTables(activeDoc.blocks);
    if (result.repairedCount > 0) {
      onMozartApplyDocument(
        {
          ...activeDoc,
          updatedAt: new Date().toISOString(),
          blocks: result.blocks,
        },
        'Table repair'
      );
      appendMessage('mozart', `✓ ${result.repairedCount} ${t.mozart.repairedCount}`);
    } else {
      appendMessage('mozart', t.mozart.noMalformedTables);
    }
  };

  const applyQuickSettings = (patch: Partial<DocumentSettings>, label: string, confirmMsg: string) => {
    if (!activeDoc) {
      appendMessage('mozart', t.mozart.noDocOpen);
      return;
    }
    onMozartApplyDocument(
      {
        ...activeDoc,
        updatedAt: new Date().toISOString(),
        settings: { ...activeDoc.settings, ...patch },
      },
      label
    );
    appendMessage('mozart', `✓ ${confirmMsg}`);
  };

  const handleSend = async (customText?: string) => {
    const query = (customText ?? input).trim();
    if (!query || busy) return;
    if (!customText) setInput('');

    appendMessage('user', query);

    // Run deterministic Stage 1 engine first when in Tier 1 OR when it matches a direct structural mutation
    const localRes = executeLocalMozartCommand(query, activeDoc, lang, t);
    if (localRes.mutatedDoc) {
      onMozartApplyDocument(localRes.mutatedDoc, localRes.editLabel || 'Mozart');
      appendMessage('mozart', localRes.reply);
      return;
    }

    if (aiConfig.tier === 1) {
      appendMessage('mozart', localRes.reply);
      return;
    }

    // Stage 2 or Stage 3 AI with real document operations support
    setBusy(true);
    try {
      const res = await runMozartDocumentAI(aiConfig, activeDoc, query, lang);
      if (activeDoc && res.operations && res.operations.length > 0) {
        const nextDoc = applyMozartOperations(activeDoc, res.operations, lang);
        onMozartApplyDocument(nextDoc, 'Mozart AI');
      }
      appendMessage('mozart', res.reply || '…');
    } catch (err) {
      appendMessage(
        'mozart',
        err instanceof Error ? err.message : `${t.editor.aiActions.errorPrefix} Error`
      );
    } finally {
      setBusy(false);
    }
  };

  const handleTestCloudKey = async () => {
    const trimmedKey = aiConfig.cloudApiKey.trim();
    const normalizedBaseUrl = normalizeCloudBaseUrl(
      aiConfig.cloudProvider,
      aiConfig.cloudBaseUrl
    );
    const normalizedModel =
      aiConfig.cloudModel.trim() || CLOUD_PROVIDER_DEFAULTS[aiConfig.cloudProvider].model;
    const nextConfig: AIConfig = {
      ...aiConfig,
      cloudApiKey: trimmedKey,
      cloudBaseUrl: normalizedBaseUrl,
      cloudModel: normalizedModel,
    };
    if (
      trimmedKey !== aiConfig.cloudApiKey ||
      normalizedBaseUrl !== aiConfig.cloudBaseUrl ||
      normalizedModel !== aiConfig.cloudModel
    ) {
      onSaveAiConfig(nextConfig);
    }
    setTestingCloudKey(true);
    setCloudKeyResult(null);
    const res = await validateCloudApiKey(nextConfig, lang);
    setTestingCloudKey(false);
    setCloudKeyResult(res);
  };

  const handleDetectLocal = async () => {
    setDetectingLocal(true);
    setLocalFeedback(null);
    const res = await detectLocalModels(aiConfig.localProvider, aiConfig.localEndpoint);
    setDetectingLocal(false);
    if (res.ok) {
      setLocalModels(res.models);
      if (res.models.length > 0 && !res.models.includes(aiConfig.localModel)) {
        onSaveAiConfig({ ...aiConfig, localModel: res.models[0] });
      }
      setLocalFeedback(`${t.aiModal.localConnected} (${res.models.length})`);
    } else {
      setLocalModels([]);
      setLocalFeedback(t.aiModal.localNotFound);
    }
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {open && (
        <div className="glass-capsule view-cinematic-enter mb-3 w-[min(390px,calc(100vw-2.5rem))] h-[min(560px,calc(100vh-7rem))] rounded-2xl flex flex-col overflow-hidden transition-all duration-300 ease-out">
          {/* Header with Honest Active Stage Label */}
          <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-7 h-7 rounded-xl border border-[var(--ui-accent)]/40 flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--ui-accent-tint)' }}
              >
                <MozartAvatar size={20} spinningFast={busy || testingCloudKey || externalBusy} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {stageLabel}
                </div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-subtle)]">
                  Orchestra Companion
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setConfigOpen((v) => !v)}
                title={configOpen ? t.mozart.hideConfig : t.mozart.configureStage}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                <Settings2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 3-Stage Switcher Bar */}
          <div className="px-3 py-2 border-b border-[var(--border-hairline)] space-y-2">
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)]">
              {(
                [
                  { tier: 1, label: t.mozart.stage1Tab },
                  { tier: 2, label: t.mozart.stage2Tab },
                  { tier: 3, label: t.mozart.stage3Tab },
                ] as { tier: AITier; label: string }[]
              ).map((item) => {
                const active = aiConfig.tier === item.tier;
                return (
                  <button
                    key={item.tier}
                    type="button"
                    onClick={() => {
                      onSaveAiConfig({ ...aiConfig, tier: item.tier });
                      if (item.tier > 1) setConfigOpen(true);
                    }}
                    className={`py-1 px-1.5 rounded-lg text-[11px] font-medium transition-colors truncate ${
                      active
                        ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Inline Stage 2 / Stage 3 Configuration Drawer */}
            {configOpen && aiConfig.tier === 2 && (
              <div className="p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] space-y-2 text-[11px]">
                <div className="flex items-center gap-1.5">
                  {(['ollama', 'lmstudio'] as LocalAIProvider[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() =>
                        onSaveAiConfig({
                          ...aiConfig,
                          localProvider: p,
                          localEndpoint:
                            p === 'ollama' ? 'http://localhost:11434' : 'http://localhost:1234',
                        })
                      }
                      className={`px-2 py-1 rounded-lg border ${
                        aiConfig.localProvider === p
                          ? 'border-[var(--ui-accent)] text-[var(--text-primary)]'
                          : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                      }`}
                    >
                      {p === 'ollama' ? 'Ollama' : 'LM Studio'}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleDetectLocal}
                    disabled={detectingLocal}
                    className="ml-auto px-2 py-1 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--ui-accent)]/40 text-[var(--text-primary)]"
                  >
                    {detectingLocal ? t.aiModal.detecting : t.aiModal.detectLocal}
                  </button>
                </div>

                {localModels.length > 0 ? (
                  <select
                    value={aiConfig.localModel}
                    onChange={(e) =>
                      onSaveAiConfig({ ...aiConfig, localModel: e.target.value })
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] font-mono outline-none"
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
                    value={aiConfig.localModel}
                    onChange={(e) =>
                      onSaveAiConfig({ ...aiConfig, localModel: e.target.value })
                    }
                    placeholder="llama3.2"
                    className="w-full px-2 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] font-mono outline-none"
                  />
                )}
                {localFeedback && (
                  <div className="flex items-center gap-1 text-[var(--ui-accent)]">
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    <span>{localFeedback}</span>
                  </div>
                )}
              </div>
            )}

            {configOpen && aiConfig.tier === 3 && (
              <div className="p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] space-y-2 text-[11px]">
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={aiConfig.cloudProvider}
                    onChange={(e) => {
                      const p = e.target.value as CloudAIProvider;
                      const def = CLOUD_PROVIDER_DEFAULTS[p];
                      setCloudKeyResult(null);
                      onSaveAiConfig({
                        ...aiConfig,
                        cloudProvider: p,
                        cloudBaseUrl: def.baseUrl,
                        cloudModel: def.model,
                      });
                    }}
                    className="px-2 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] outline-none"
                  >
                    {(Object.keys(CLOUD_PROVIDER_DEFAULTS) as CloudAIProvider[]).map((k) => (
                      <option key={k} value={k}>
                        {CLOUD_PROVIDER_DEFAULTS[k].label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={aiConfig.cloudModel}
                    onChange={(e) => {
                      setCloudKeyResult(null);
                      onSaveAiConfig({ ...aiConfig, cloudModel: e.target.value.trim() });
                    }}
                    className="px-2 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] font-mono outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1 min-w-0">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={aiConfig.cloudApiKey}
                      onChange={(e) => {
                        setCloudKeyResult(null);
                        onSaveAiConfig({ ...aiConfig, cloudApiKey: e.target.value.trim() });
                      }}
                      placeholder={`${t.aiModal.apiKey} (${CLOUD_PROVIDER_DEFAULTS[aiConfig.cloudProvider]?.keyHint ?? 'sk-...'})`}
                      className="w-full pl-2 pr-7 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] font-mono outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey((v) => !v)}
                      title={showApiKey ? t.aiModal.hideKey : t.aiModal.showKey}
                      aria-label={showApiKey ? t.aiModal.hideKey : t.aiModal.showKey}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
                    onClick={handleTestCloudKey}
                    disabled={testingCloudKey || !aiConfig.cloudApiKey.trim()}
                    className="px-2.5 py-1.5 rounded-lg border border-[var(--ui-accent)]/40 bg-[var(--ui-accent-tint)] hover:border-[var(--ui-accent)] text-[11px] font-medium text-[var(--text-primary)] disabled:opacity-40 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {testingCloudKey ? t.aiModal.testing : t.aiModal.validateKeyBtn}
                  </button>
                </div>

                {cloudKeyResult && (
                  <div
                    className={`rounded-lg px-2.5 py-1.5 border flex items-start gap-1.5 text-[11px] leading-snug ${
                      cloudKeyResult.ok
                        ? 'border-[var(--ui-accent)]/45 bg-[var(--ui-accent-tint)] text-[var(--ui-accent)]'
                        : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                    }`}
                  >
                    {cloudKeyResult.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold">
                        {cloudKeyResult.ok
                          ? t.aiModal.validBadge
                          : cloudKeyResult.status === 401 || cloudKeyResult.status === 403
                          ? t.aiModal.invalidBadge401
                          : t.aiModal.testFailed}
                      </div>
                      {!cloudKeyResult.ok && (
                        <div className="text-[10px] opacity-90 mt-0.5">
                          {cloudKeyResult.message} ({t.aiModal.expectedPrefix} :{' '}
                          <span className="font-mono">
                            {CLOUD_PROVIDER_DEFAULTS[aiConfig.cloudProvider]?.keyHint}
                          </span>
                          )
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Built-in Table Repair Action + Tutorial Shortcut + 1-Click Layout Controls */}
            <div className="space-y-1.5">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleRepairTables}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--ui-accent)]/35 bg-[var(--ui-accent-tint)] hover:border-[var(--ui-accent)] text-[11px] font-medium text-[var(--text-primary)] transition-colors truncate"
                >
                  <Wrench className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ui-accent)' }} />
                  <span className="truncate">{t.mozart.repairTablesBtn.replace(/^🔧\s*/, '')}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenTutorial}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/45 text-[11px] font-medium text-[var(--text-primary)] transition-colors truncate"
                >
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ui-accent)' }} />
                  <span className="truncate">{t.mozart.tutorialBtn.replace(/^🎓\s*/, '')}</span>
                </button>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-0.5">
                <button
                  type="button"
                  onClick={() =>
                    applyQuickSettings({ fontFamily: 'serif' }, 'Serif', t.mozart.oneClickTypoSerif)
                  }
                  className="px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors"
                >
                  {t.mozart.oneClickTypoSerif}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyQuickSettings({ fontFamily: 'sans' }, 'Sans', t.mozart.oneClickTypoSans)
                  }
                  className="px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors"
                >
                  {t.mozart.oneClickTypoSans}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyQuickSettings(
                      STYLE_PRESET_DEFAULTS.cornell,
                      'Cornell',
                      t.mozart.oneClickCornell
                    )
                  }
                  className="px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors"
                >
                  {t.mozart.oneClickCornell}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyQuickSettings(
                      { pageMargins: 'generous', marginLeftPx: 76, marginRightPx: 76 },
                      'Margins',
                      t.mozart.oneClickMarginsWide
                    )
                  }
                  className="px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors"
                >
                  {t.mozart.oneClickMarginsWide}
                </button>
              </div>
            </div>
          </div>

          {/* Conversation Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/30 text-[var(--text-primary)]'
                      : 'bg-[var(--surface-hover)] border border-[var(--border-hairline)] text-[var(--text-primary)]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {busy && (
              <div className="text-[11px] font-mono text-[var(--text-subtle)] px-1">
                {t.editor.aiActions.processing}
              </div>
            )}
          </div>

          {/* Quick Suggestion Chips */}
          <div className="px-3 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {t.mozart.quickPrompts.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void handleSend(q)}
                className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar (Supports Multi-Line Tabular Paste) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-3 border-t border-[var(--border-hairline)] flex items-end gap-2"
          >
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={t.mozart.inputPlaceholder}
              className="flex-1 max-h-24 resize-none px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus:border-[var(--ui-accent)]/50 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label={t.mozart.send}
              className="p-2 rounded-xl transition-opacity hover:opacity-90 disabled:opacity-40 shrink-0"
              style={{
                backgroundColor: 'var(--ui-accent-btn-bg)',
                color: 'var(--ui-accent-btn-text)',
              }}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Interactive Floating Mozart Bubble with Sage Avatar & Status Badge */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="glass-capsule spring-btn group flex items-center gap-2.5 px-3.5 py-2 rounded-2xl hover:border-[var(--ui-accent)]/50 hover:shadow-[0_12px_36px_rgba(143,185,150,0.22)] transition-all duration-300 ease-out"
      >
        <MozartAvatar size={20} spinningFast={busy || testingCloudKey || externalBusy} />
        <span className="text-xs font-semibold text-[var(--text-primary)]">{t.mozart.name}</span>
        <span className="text-[10px] font-mono text-[var(--text-muted)] flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full"
            style={{
              backgroundColor: 'var(--ui-accent)',
              boxShadow: '0 0 8px var(--ui-accent)',
            }}
          />
          <span>
            {aiConfig.tier === 1
              ? t.status.aiOff
              : aiConfig.tier === 2
              ? t.status.aiLocal
              : CLOUD_PROVIDER_DEFAULTS[aiConfig.cloudProvider]?.shortName ?? 'API'}
          </span>
        </span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" />
        ) : (
          <ChevronUp className="w-3.5 h-3.5 text-[var(--text-muted)]" />
        )}
      </button>
    </div>
  );
};
