import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bug,
  Check,
  Code2,
  Copy,
  Download,
  Edit3,
  Eye,
  FilePlus2,
  Loader2,
  Maximize2,
  MessageSquareCode,
  Minimize2,
  Sparkles,
  Upload,
  WrapText,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { TranslationSchema } from '../i18n/translations';
import { AIConfig, Language, PartitionDocument } from '../types/partition';
import { runRawPromptWithAI } from '../utils/aiClient';
import {
  CODE_LANGUAGES,
  detectCodeLanguage,
  explainCodeLocally,
  getExtensionForLanguage,
  getLanguageLabel,
  TOKEN_COLOR_MAP,
  tokenizeCodeLine,
} from '../utils/codeHighlighter';
import { downloadFile } from '../utils/exporters';

export interface CodeViewerTarget {
  blockId?: string;
  filename?: string;
  language?: string;
  code: string;
}

interface CodeViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTarget: CodeViewerTarget | null;
  activeDoc: PartitionDocument | null;
  aiConfig: AIConfig;
  lang: Language;
  t: TranslationSchema;
  onSaveCodeToDocument: (
    payload: { code: string; language: string; filename?: string },
    targetBlockId?: string
  ) => void;
}

export const CodeViewerModal: React.FC<CodeViewerModalProps> = ({
  isOpen,
  onClose,
  initialTarget,
  activeDoc,
  aiConfig,
  lang,
  t,
  onSaveCodeToDocument,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [filename, setFilename] = useState('');
  const [codeLang, setCodeLang] = useState('typescript');
  const [targetBlockId, setTargetBlockId] = useState<string | undefined>(undefined);
  const [wordWrap, setWordWrap] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Mozart analysis state
  const [mozartBusy, setMozartBusy] = useState<'explain' | 'bugs' | 'comment' | null>(null);
  const [mozartOutput, setMozartOutput] = useState<string | null>(null);
  const [proposedCode, setProposedCode] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setMozartOutput(null);
    setProposedCode(null);
    setSavedNotice(false);
    setEditMode(false);

    if (initialTarget) {
      setCode(initialTarget.code);
      setFilename(initialTarget.filename ?? '');
      setCodeLang(
        initialTarget.language || detectCodeLanguage(initialTarget.filename, initialTarget.code)
      );
      setTargetBlockId(initialTarget.blockId);
      return;
    }

    const firstCodeBlock = activeDoc?.blocks.find((b) => b.type === 'code');
    if (firstCodeBlock) {
      setCode(firstCodeBlock.content ?? '');
      setFilename(firstCodeBlock.codeFilename ?? '');
      setCodeLang(
        firstCodeBlock.codeLanguage ||
          detectCodeLanguage(firstCodeBlock.codeFilename, firstCodeBlock.content ?? '')
      );
      setTargetBlockId(firstCodeBlock.id);
      return;
    }

    setCode(
      `// Orchestra / Partition — Lecteur de code universel\nfunction partitionHarmony(tracks: number[]): number {\n  return tracks.reduce((acc, value) => acc + value, 0);\n}\n`
    );
    setFilename('harmony.ts');
    setCodeLang('typescript');
    setTargetBlockId(undefined);
  }, [isOpen, initialTarget, activeDoc]);

  const lines = useMemo(() => code.replace(/\r\n/g, '\n').split('\n'), [code]);

  if (!isOpen) return null;

  const copy = t.codeViewerModal;

  const loadCodeFile = async (file: File) => {
    const text = await file.text();
    const detected = detectCodeLanguage(file.name, text);
    setCode(text);
    setFilename(file.name);
    setCodeLang(detected);
    setTargetBlockId(undefined);
    setMozartOutput(null);
    setProposedCode(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard denied fallback ignored
    }
  };

  const handleDownload = () => {
    const ext = getExtensionForLanguage(codeLang);
    const outName = filename.trim() || `snippet.${ext}`;
    downloadFile(outName, code, 'text/plain;charset=utf-8');
  };

  const handleMozartAnalyze = async (mode: 'explain' | 'bugs' | 'comment') => {
    if (!code.trim() || mozartBusy) return;
    setMozartBusy(mode);
    setProposedCode(null);
    try {
      if (aiConfig.tier === 1) {
        const res = explainCodeLocally(code, codeLang, lang, mode);
        setMozartOutput(res.analysis);
        if (res.commentedCode) setProposedCode(res.commentedCode);
        return;
      }

      const targetLangName =
        lang === 'fr' ? 'French' : lang === 'zh' ? 'Simplified Chinese' : 'English';
      const langLabel = getLanguageLabel(codeLang);

      if (mode === 'comment') {
        const systemPrompt = `You are Mozart, a senior software engineer inside Orchestra / Partition.
Add clear, concise, pedagogical inline comments in ${targetLangName} to the provided ${langLabel} code.
Return ONLY the commented source code without surrounding markdown fences.`;
        const result = await runRawPromptWithAI(aiConfig, systemPrompt, code.slice(0, 7500), lang, 2800);
        const cleaned = result
          .replace(/^```[a-zA-Z0-9_-]*\n?/i, '')
          .replace(/\n?```$/, '')
          .trim();
        setProposedCode(cleaned);
        setMozartOutput(copy.commentsReadyNotice);
      } else {
        const systemPrompt =
          mode === 'explain'
            ? `You are Mozart, a pedagogical code explainer inside Orchestra / Partition. Explain what this ${langLabel} code does clearly, step-by-step / line-by-line, in ${targetLangName}. Keep it concise and structured.`
            : `You are Mozart, a senior code reviewer inside Orchestra / Partition. Inspect this ${langLabel} code for potential bugs, edge cases, security risks, and concrete improvements in ${targetLangName}.`;
        const result = await runRawPromptWithAI(aiConfig, systemPrompt, code.slice(0, 7500), lang, 1600);
        setMozartOutput(result);
      }
    } catch {
      const fallback = explainCodeLocally(code, codeLang, lang, mode);
      setMozartOutput(fallback.analysis);
      if (fallback.commentedCode) setProposedCode(fallback.commentedCode);
    } finally {
      setMozartBusy(null);
    }
  };

  const handleSaveToDoc = () => {
    if (!activeDoc) return;
    onSaveCodeToDocument(
      { code, language: codeLang, filename: filename.trim() || undefined },
      targetBlockId
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void loadCodeFile(f);
        }}
        onClick={(e) => e.stopPropagation()}
        className={`glass-capsule rounded-2xl overflow-hidden flex flex-col transition-all duration-200 ${
          isFullscreen ? 'w-[96vw] h-[94vh]' : 'w-full max-w-6xl max-h-[90vh]'
        } ${dragging ? 'ring-2 ring-[#8FB996]' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".js,.jsx,.ts,.tsx,.py,.html,.htm,.css,.scss,.json,.sql,.c,.h,.cpp,.cc,.java,.rs,.go,.sh,.yaml,.yml,.xml,.md,.php,.rb,.swift,.kt,.txt"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void loadCodeFile(f);
            e.target.value = '';
          }}
          className="hidden"
        />

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/35 flex items-center justify-center shrink-0">
              <Code2 className="w-4 h-4 text-[var(--ui-accent)]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] truncate">
                  {copy.title}
                </h2>
                <span className="px-2 py-0.5 rounded-md border border-[var(--ui-accent)]/35 bg-[var(--ui-accent-tint)] text-[10px] font-mono font-semibold text-[var(--ui-accent)]">
                  {getLanguageLabel(codeLang)}
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {filename || copy.untitledSnippet} · {lines.length} {copy.linesUnit}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={codeLang}
              onChange={(e) => setCodeLang(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--ui-accent)]"
            >
              {CODE_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] text-xs text-[var(--text-primary)] flex items-center gap-1.5"
              title={copy.openFileBtn}
            >
              <Upload className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span className="hidden sm:inline">{copy.openFileBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
                editMode
                  ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--panel-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {editMode ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">{editMode ? copy.viewBtn : copy.editBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setWordWrap((w) => !w)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 transition-colors ${
                wordWrap
                  ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--panel-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              title={copy.wrapBtn}
            >
              <WrapText className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{copy.wrapBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopy()}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] text-xs text-[var(--text-primary)] flex items-center gap-1.5"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#8FB996]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              )}
              <span className="hidden sm:inline">{copied ? copy.copiedBtn : copy.copyBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] text-xs text-[var(--text-primary)] flex items-center gap-1.5"
              title={copy.downloadBtn}
            >
              <Download className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              <span className="hidden lg:inline">{copy.downloadBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen((f) => !f)}
              className="p-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              title={copy.fullscreenBtn}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mozart Bar */}
        <div className="px-5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--panel-bg)]/50 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-[var(--ui-accent)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Mozart Code</span>
            </span>

            <button
              type="button"
              disabled={Boolean(mozartBusy)}
              onClick={() => void handleMozartAnalyze('explain')}
              className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--ui-accent)]/50 bg-[var(--panel-bg)] text-[11px] text-[var(--text-primary)] flex items-center gap-1.5 transition-colors"
            >
              {mozartBusy === 'explain' ? (
                <Loader2 className="w-3 h-3 animate-spin text-[var(--ui-accent)]" />
              ) : (
                <Sparkles className="w-3 h-3 text-[var(--ui-accent)]" />
              )}
              <span>{copy.mozartExplain}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(mozartBusy)}
              onClick={() => void handleMozartAnalyze('bugs')}
              className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--ui-accent)]/50 bg-[var(--panel-bg)] text-[11px] text-[var(--text-primary)] flex items-center gap-1.5 transition-colors"
            >
              {mozartBusy === 'bugs' ? (
                <Loader2 className="w-3 h-3 animate-spin text-[var(--ui-accent)]" />
              ) : (
                <Bug className="w-3 h-3 text-[var(--ui-accent)]" />
              )}
              <span>{copy.mozartBugs}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(mozartBusy)}
              onClick={() => void handleMozartAnalyze('comment')}
              className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--ui-accent)]/50 bg-[var(--panel-bg)] text-[11px] text-[var(--text-primary)] flex items-center gap-1.5 transition-colors"
            >
              {mozartBusy === 'comment' ? (
                <Loader2 className="w-3 h-3 animate-spin text-[var(--ui-accent)]" />
              ) : (
                <MessageSquareCode className="w-3 h-3 text-[var(--ui-accent)]" />
              )}
              <span>{copy.mozartComment}</span>
            </button>
          </div>

          {activeDoc && (
            <button
              type="button"
              onClick={handleSaveToDoc}
              className="px-3 py-1 rounded-lg bg-[var(--ui-accent)] text-[#091118] text-[11px] font-semibold hover:brightness-105 flex items-center gap-1.5"
            >
              {savedNotice ? <Check className="w-3 h-3" /> : <FilePlus2 className="w-3 h-3" />}
              <span>
                {savedNotice
                  ? copy.savedToDoc
                  : targetBlockId
                  ? copy.updateDocBlock
                  : copy.insertDocBlock}
              </span>
            </button>
          )}
        </div>

        {/* Main Code Surface + Optional Mozart Output Drawer */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* Spatial Nocturne Syntax-Highlighted Surface */}
          <div className="flex-1 min-h-0 bg-[#0A0F17] overflow-auto font-mono text-[12.5px] leading-[1.65]">
            {editMode ? (
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                className="w-full h-full min-h-[340px] p-5 bg-[#0A0F17] text-[#E6EDF5] font-mono text-[12.5px] leading-[1.65] outline-none resize-none"
              />
            ) : (
              <div className="p-4 sm:p-5 min-w-max">
                {lines.map((line, lIdx) => {
                  const tokens = tokenizeCodeLine(line, codeLang);
                  return (
                    <div
                      key={lIdx}
                      className="flex items-start gap-4 px-2 py-0.5 rounded hover:bg-white/[0.03] transition-colors"
                    >
                      <span className="w-9 shrink-0 select-none text-right text-[11px] text-[#556377] tabular-nums">
                        {lIdx + 1}
                      </span>
                      <span
                        className={`flex-1 ${
                          wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
                        }`}
                      >
                        {tokens.map((tok, tIdx) => (
                          <span key={tIdx} style={{ color: TOKEN_COLOR_MAP[tok.kind] }}>
                            {tok.value}
                          </span>
                        ))}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mozart Analysis Side Panel */}
          {(mozartOutput || proposedCode) && (
            <div className="lg:w-96 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] bg-[var(--panel-bg)] p-4 overflow-y-auto space-y-3 shrink-0 max-h-64 lg:max-h-none">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--ui-accent)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{copy.mozartPanelTitle}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMozartOutput(null);
                    setProposedCode(null);
                  }}
                  className="text-xs text-[var(--text-subtle)] hover:text-[var(--text-primary)]"
                >
                  ×
                </button>
              </div>

              {mozartOutput && (
                <pre className="text-xs text-[var(--text-primary)] whitespace-pre-wrap font-sans leading-relaxed">
                  {mozartOutput}
                </pre>
              )}

              {proposedCode && (
                <button
                  type="button"
                  onClick={() => {
                    setCode(proposedCode);
                    setProposedCode(null);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-[var(--ui-accent)] text-[#091118] text-xs font-semibold hover:brightness-105 flex items-center justify-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{copy.applyCommentsBtn}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
