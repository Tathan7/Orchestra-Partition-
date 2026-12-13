import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FilePlus2,
  HelpCircle,
  Layers,
  Lightbulb,
  ListChecks,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  Wand2,
  X,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { uid } from '../data/templates';
import { TranslationSchema } from '../i18n/translations';
import {
  AIConfig,
  AppThemeMode,
  Language,
  PartitionDocument,
  QuizDifficulty,
  QuizQuestion,
} from '../types/partition';
import {
  buildQuizSummaryAlignmentLabel,
  enhanceQuizWithMozartAI,
  exportQuizDocument,
  extractQuizQuestionsFromDocument,
  generateQuizWithMozartAI,
  parseQuizFromRawText,
} from '../utils/quizEngine';

interface QuizStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDoc: PartitionDocument | null;
  targetBlockId?: string | null;
  aiConfig: AIConfig;
  themeMode: AppThemeMode;
  lang: Language;
  t: TranslationSchema;
  onSaveQuizToDocument: (
    payload: { title: string; difficulty: QuizDifficulty; questions: QuizQuestion[] },
    targetBlockId?: string | null
  ) => void;
}

export const QuizStudioModal: React.FC<QuizStudioModalProps> = ({
  isOpen,
  onClose,
  activeDoc,
  targetBlockId,
  aiConfig,
  themeMode,
  lang,
  t,
  onSaveQuizToDocument,
}) => {
  const [tab, setTab] = useState<'practice' | 'create'>('practice');
  const [quizTitle, setQuizTitle] = useState('QCM');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('intermediate');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);

  // Practice runner state
  const [viewMode, setViewMode] = useState<'single' | 'all'>('single');
  const [activeIdsSubset, setActiveIdsSubset] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  // Creator & Mozart state
  const [aiPrompt, setAiPrompt] = useState('');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [rawPasteText, setRawPasteText] = useState('');
  const [addBonusOnEnhance, setAddBonusOnEnhance] = useState(true);
  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'ok' | 'info' | 'err'; text: string } | null>(null);

  // Export state
  const [exportWithAnswers, setExportWithAnswers] = useState(false);

  // Hydrate when modal opens or target block changes
  useEffect(() => {
    if (!isOpen) return;
    setNotice(null);
    setAnswers({});
    setRevealedHints({});
    setActiveIdsSubset(null);
    setCurrentIndex(0);

    if (targetBlockId && activeDoc) {
      const blk = activeDoc.blocks.find((b) => b.id === targetBlockId && b.type === 'quiz');
      if (blk) {
        const qs = blk.quizQuestions ?? [];
        setQuizTitle(blk.quizTitle || activeDoc.title || 'QCM');
        setDifficulty(blk.quizDifficulty ?? 'intermediate');
        setQuestions(qs);
        setTab(qs.length > 0 ? 'practice' : 'create');
        return;
      }
    }

    const extracted = extractQuizQuestionsFromDocument(activeDoc);
    setQuizTitle(extracted.title || 'QCM');
    setDifficulty(extracted.difficulty);
    setQuestions(extracted.questions);
    setTab(extracted.questions.length > 0 ? 'practice' : 'create');
  }, [isOpen, targetBlockId, activeDoc]);

  const displayedQuestions = useMemo(() => {
    if (!activeIdsSubset) return questions;
    return questions.filter((q) => activeIdsSubset.includes(q.id));
  }, [questions, activeIdsSubset]);

  const answeredCount = useMemo(
    () => displayedQuestions.filter((q) => answers[q.id] !== undefined).length,
    [displayedQuestions, answers]
  );

  const scoreCount = useMemo(
    () => displayedQuestions.filter((q) => answers[q.id] === q.correctIndex).length,
    [displayedQuestions, answers]
  );

  const wrongIds = useMemo(
    () =>
      displayedQuestions
        .filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex)
        .map((q) => q.id),
    [displayedQuestions, answers]
  );

  const allAnswered = displayedQuestions.length > 0 && answeredCount === displayedQuestions.length;
  const pct =
    displayedQuestions.length > 0 ? Math.round((scoreCount / displayedQuestions.length) * 100) : 0;

  if (!isOpen) return null;

  const copy = t.quizModal;

  const resetSession = (subsetIds: string[] | null = null) => {
    setActiveIdsSubset(subsetIds);
    setAnswers({});
    setRevealedHints({});
    setCurrentIndex(0);
  };

  const handleGenerateWithMozart = async () => {
    setNotice(null);
    setBusyMsg(copy.generating);
    try {
      const res = await generateQuizWithMozartAI(
        aiConfig,
        aiPrompt,
        activeDoc,
        questionCount,
        difficulty,
        lang
      );
      setQuestions(res.questions);
      if (aiPrompt.trim()) {
        setQuizTitle(aiPrompt.trim().slice(0, 64));
      }
      resetSession(null);
      setNotice({
        type: res.usedFallback ? 'info' : 'ok',
        text: res.usedFallback ? copy.generatedLocalNotice : copy.generatedAiNotice,
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : copy.aiError,
      });
    } finally {
      setBusyMsg(null);
    }
  };

  const handleParseRawPaste = () => {
    setNotice(null);
    const parsed = parseQuizFromRawText(rawPasteText);
    if (parsed.length === 0) {
      setNotice({ type: 'err', text: copy.parseEmpty });
      return;
    }
    setQuestions(parsed);
    resetSession(null);
    setRawPasteText('');
    setNotice({
      type: 'ok',
      text: `${parsed.length} ${copy.parsedSuccess}`,
    });
  };

  const handleEnhanceWithMozart = async () => {
    if (questions.length === 0) return;
    setNotice(null);
    setBusyMsg(copy.enhancing);
    try {
      const res = await enhanceQuizWithMozartAI(
        aiConfig,
        questions,
        {
          difficulty,
          addBonusCount: addBonusOnEnhance ? 3 : 0,
          themeHint: quizTitle,
        },
        lang
      );
      setQuestions(res.questions);
      resetSession(null);
      setNotice({
        type: res.usedFallback ? 'info' : 'ok',
        text: res.usedFallback ? copy.enhancedLocalNotice : copy.enhancedAiNotice,
      });
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : copy.aiError,
      });
    } finally {
      setBusyMsg(null);
    }
  };

  const handleAddEmptyQuestion = () => {
    const newQ: QuizQuestion = {
      id: uid('q'),
      question: copy.newQuestionPlaceholder,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctIndex: 0,
      hint: '',
      explanation: '',
    };
    setQuestions((prev) => [...prev, newQ]);
  };

  const updateQuestionField = (qId: string, patch: Partial<QuizQuestion>) => {
    setQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, ...patch } : q)));
  };

  const handleSaveToDoc = () => {
    if (!activeDoc || questions.length === 0) return;
    onSaveQuizToDocument({ title: quizTitle, difficulty, questions }, targetBlockId);
    setNotice({ type: 'ok', text: copy.savedToDocNotice });
  };

  const renderQuestionCard = (q: QuizQuestion, displayIdx: number) => {
    const selected = answers[q.id];
    const hasAnswered = selected !== undefined;
    const hintOpen = Boolean(revealedHints[q.id]);

    return (
      <div
        key={q.id}
        className="p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ui-accent)]">
              Question {displayIdx + 1} / {displayedQuestions.length}
            </span>
            <h3 className="text-sm sm:text-[15px] font-semibold text-[var(--text-primary)] leading-snug">
              {q.question}
            </h3>
          </div>

          {q.hint && (
            <button
              type="button"
              onClick={() => setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors flex items-center gap-1 shrink-0 ${
                hintOpen
                  ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--ui-accent)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{copy.hintBtn}</span>
            </button>
          )}
        </div>

        {hintOpen && q.hint && (
          <div className="px-3.5 py-2.5 rounded-xl border border-[var(--ui-accent)]/30 bg-[var(--ui-accent-tint)] text-xs text-[var(--text-primary)] flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-[var(--ui-accent)] shrink-0 mt-0.5" />
            <span>{q.hint}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          {q.options.map((opt, optIdx) => {
            const letter = String.fromCharCode(65 + optIdx);
            const isSelected = selected === optIdx;
            const isRight = optIdx === q.correctIndex;

            let cardCls =
              'border-[var(--border-hairline)] bg-transparent hover:bg-[var(--surface-hover)] text-[var(--text-primary)]';
            if (hasAnswered) {
              if (isRight) {
                cardCls =
                  'border-[#8FB996] bg-[#8FB996]/18 text-[var(--text-primary)] shadow-sm';
              } else if (isSelected) {
                cardCls = 'border-rose-400/70 bg-rose-500/15 text-rose-200';
              } else {
                cardCls = 'border-[var(--border-hairline)] opacity-55 text-[var(--text-muted)]';
              }
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={hasAnswered}
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-[13px] transition-all flex items-center justify-between gap-3 ${cardCls}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center text-[11px] font-semibold shrink-0 ${
                      hasAnswered && isRight
                        ? 'border-[#8FB996] bg-[#8FB996] text-[#091118]'
                        : hasAnswered && isSelected
                        ? 'border-rose-400 bg-rose-500/30 text-rose-200'
                        : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="leading-snug break-words">{opt}</span>
                </div>

                {hasAnswered && isRight && (
                  <CheckCircle2 className="w-4 h-4 text-[#8FB996] shrink-0" />
                )}
                {hasAnswered && isSelected && !isRight && (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {hasAnswered && q.explanation && (
          <div className="px-4 py-3 rounded-xl border border-[var(--border-hairline)] bg-black/15 text-xs text-[var(--text-muted)] leading-relaxed space-y-1">
            <div className="text-[11px] font-semibold text-[var(--ui-accent)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{copy.mozartExplanation}</span>
            </div>
            <p>{q.explanation}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="glass-capsule w-full max-w-5xl max-h-[92vh] rounded-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/35 flex items-center justify-center shrink-0">
              <ListChecks className="w-4 h-4 text-[var(--ui-accent)]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-[var(--text-primary)] truncate">
                {copy.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)] truncate">
                {quizTitle} · {questions.length} {copy.questionsUnit}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode Switch */}
            <div className="flex items-center p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)]">
              <button
                type="button"
                onClick={() => setTab('practice')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  tab === 'practice'
                    ? 'bg-[var(--ui-accent)] text-[#091118] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {copy.tabPractice}
              </button>
              <button
                type="button"
                onClick={() => setTab('create')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                  tab === 'create'
                    ? 'bg-[var(--ui-accent)] text-[#091118] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{copy.tabCreate}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notice Banner */}
        {notice && (
          <div
            className={`mx-6 mt-4 px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2 ${
              notice.type === 'ok'
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                : notice.type === 'info'
                ? 'border-[var(--ui-accent)]/40 bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                : 'border-rose-500/35 bg-rose-500/10 text-rose-300'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{notice.text}</span>
          </div>
        )}

        {/* Main Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {tab === 'practice' ? (
            displayedQuestions.length === 0 ? (
              <div className="p-10 rounded-2xl border border-dashed border-[var(--border-hairline)] text-center space-y-3">
                <ListChecks className="w-8 h-8 text-[var(--ui-accent)] mx-auto opacity-80" />
                <p className="text-sm font-medium text-[var(--text-primary)]">{copy.emptyTitle}</p>
                <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                  {copy.emptySubtitle}
                </p>
                <button
                  type="button"
                  onClick={() => setTab('create')}
                  className="px-4 py-2 rounded-xl bg-[var(--ui-accent)] text-[#091118] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{copy.goToCreator}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Runner Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewMode('single')}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                        viewMode === 'single'
                          ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                          : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                      }`}
                    >
                      {copy.singleView}
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('all')}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                        viewMode === 'all'
                          ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                          : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                      }`}
                    >
                      {copy.allView}
                    </button>

                    {questions.length > 0 && (
                      <button
                        type="button"
                        disabled={Boolean(busyMsg)}
                        onClick={() => void handleEnhanceWithMozart()}
                        className="px-3 py-1.5 rounded-lg border border-[var(--ui-accent)]/40 bg-[var(--ui-accent-tint)] hover:border-[var(--ui-accent)] text-[11px] font-medium text-[var(--text-primary)] flex items-center gap-1.5 transition-colors"
                      >
                        {busyMsg ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--ui-accent)]" />
                        ) : (
                          <Wand2 className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                        )}
                        <span>{copy.improveWithMozart}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                    <span>
                      {copy.progressLabel}:{' '}
                      <strong className="text-[var(--text-primary)]">
                        {answeredCount}/{displayedQuestions.length}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => resetSession(null)}
                      className="p-1.5 rounded-lg border border-[var(--border-hairline)] hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      title={copy.restartAll}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 rounded-full bg-[var(--border-hairline)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--ui-accent)] transition-all duration-300"
                    style={{
                      width: `${
                        displayedQuestions.length > 0
                          ? Math.round((answeredCount / displayedQuestions.length) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>

                {/* Score Summary Card once completed */}
                {allAnswered && (
                  <div className="p-5 rounded-2xl border border-[var(--ui-accent)]/45 bg-[var(--ui-accent-tint)] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-[var(--ui-accent)] text-[#091118] flex items-center justify-center shrink-0">
                        <Trophy className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[var(--text-primary)]">
                          {copy.finalScore}: {scoreCount} / {displayedQuestions.length} ({pct}%)
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {buildQuizSummaryAlignmentLabel(scoreCount, displayedQuestions.length, lang)}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {wrongIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => resetSession(wrongIds)}
                          className="px-3.5 py-2 rounded-xl bg-[var(--ui-accent)] text-[#091118] text-xs font-semibold flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>
                            {copy.retryWrong} ({wrongIds.length})
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => resetSession(null)}
                        className="px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] text-xs font-medium text-[var(--text-primary)]"
                      >
                        {copy.restartAll}
                      </button>
                    </div>
                  </div>
                )}

                {/* Question Rendering */}
                {viewMode === 'single' ? (
                  <div className="space-y-3">
                    {renderQuestionCard(
                      displayedQuestions[Math.min(currentIndex, displayedQuestions.length - 1)],
                      Math.min(currentIndex, displayedQuestions.length - 1)
                    )}
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        disabled={currentIndex === 0}
                        onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                        className="px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] disabled:opacity-40 text-xs text-[var(--text-primary)] flex items-center gap-1"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>{copy.prevBtn}</span>
                      </button>

                      <div className="flex items-center gap-1">
                        {displayedQuestions.map((q, idx) => {
                          const ans = answers[q.id];
                          const dotColor =
                            ans === undefined
                              ? idx === currentIndex
                                ? 'bg-[var(--ui-accent)] w-4'
                                : 'bg-[var(--border-hairline)] w-2'
                              : ans === q.correctIndex
                              ? 'bg-[#8FB996] w-2.5'
                              : 'bg-rose-400 w-2.5';
                          return (
                            <button
                              key={q.id}
                              type="button"
                              onClick={() => setCurrentIndex(idx)}
                              className={`h-2 rounded-full transition-all ${dotColor}`}
                              title={`Q${idx + 1}`}
                            />
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        disabled={currentIndex >= displayedQuestions.length - 1}
                        onClick={() =>
                          setCurrentIndex((i) => Math.min(displayedQuestions.length - 1, i + 1))
                        }
                        className="px-3 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] disabled:opacity-40 text-xs text-[var(--text-primary)] flex items-center gap-1"
                      >
                        <span>{copy.nextBtn}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {displayedQuestions.map((q, idx) => renderQuestionCard(q, idx))}
                  </div>
                )}
              </div>
            )
          ) : (
            /* TAB 2: CREATION & AMELIORATION MOZART */
            <div className="space-y-5">
              {/* Metadata & Difficulty */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                    {copy.quizTitleLabel}
                  </label>
                  <input
                    type="text"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--ui-accent)]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                    {copy.difficultyLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-1">
                    {(['easy', 'intermediate', 'exam'] as QuizDifficulty[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficulty(lvl)}
                        className={`py-2 px-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                          difficulty === lvl
                            ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                            : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                        }`}
                      >
                        {copy.difficulties[lvl]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dual Cards: Mozart Prompt Generator vs Paste Existing QCM */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Mozart AI Generator */}
                <div className="p-4 rounded-2xl border border-[var(--ui-accent)]/35 bg-[var(--panel-bg)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--ui-accent)] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{copy.generatorTitle}</span>
                    </span>
                    <select
                      value={questionCount}
                      onChange={(e) => setQuestionCount(Number(e.target.value))}
                      className="px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-transparent text-[11px] text-[var(--text-primary)]"
                    >
                      <option value={3}>3 Q</option>
                      <option value={5}>5 Q</option>
                      <option value={10}>10 Q</option>
                      <option value={15}>15 Q</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder={copy.generatorPlaceholder}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-black/15 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--ui-accent)] resize-none"
                  />
                  <button
                    type="button"
                    disabled={Boolean(busyMsg)}
                    onClick={() => void handleGenerateWithMozart()}
                    className="w-full py-2 px-3 rounded-xl bg-[var(--ui-accent)] text-[#091118] text-xs font-semibold hover:brightness-105 disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {busyMsg === copy.generating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{copy.generateBtn}</span>
                  </button>
                </div>

                {/* Paste / Import Existing QCM */}
                <div className="p-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                      <span>{copy.pasteTitle}</span>
                    </span>
                    {activeDoc && (
                      <button
                        type="button"
                        onClick={() => {
                          const ext = extractQuizQuestionsFromDocument(activeDoc);
                          if (ext.questions.length > 0) {
                            setQuestions(ext.questions);
                            setNotice({
                              type: 'ok',
                              text: `${ext.questions.length} ${copy.parsedSuccess}`,
                            });
                          } else {
                            setNotice({ type: 'info', text: copy.noQuestionsInDoc });
                          }
                        }}
                        className="text-[11px] text-[var(--ui-accent)] hover:underline"
                      >
                        {copy.extractFromDoc}
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={rawPasteText}
                    onChange={(e) => setRawPasteText(e.target.value)}
                    placeholder={copy.pastePlaceholder}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-black/15 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[var(--ui-accent)] resize-none"
                  />
                  <button
                    type="button"
                    disabled={!rawPasteText.trim()}
                    onClick={handleParseRawPaste}
                    className="w-full py-2 px-3 rounded-xl border border-[var(--border-hairline)] hover:bg-[var(--surface-hover)] disabled:opacity-40 text-xs font-medium text-[var(--text-primary)] flex items-center justify-center gap-1.5"
                  >
                    <FilePlus2 className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                    <span>{copy.parseBtn}</span>
                  </button>
                </div>
              </div>

              {/* Mozart Enhance Action Strip */}
              <div className="p-4 rounded-2xl border border-[var(--ui-accent)]/35 bg-[var(--ui-accent-tint)] flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                    <span>{copy.enhanceBannerTitle}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">{copy.enhanceBannerDesc}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="flex items-center gap-1.5 text-[11px] text-[var(--text-primary)] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={addBonusOnEnhance}
                      onChange={(e) => setAddBonusOnEnhance(e.target.checked)}
                      className="accent-[#8FB996]"
                    />
                    <span>{copy.addBonusCheck}</span>
                  </label>

                  <button
                    type="button"
                    disabled={questions.length === 0 || Boolean(busyMsg)}
                    onClick={() => void handleEnhanceWithMozart()}
                    className="px-3.5 py-2 rounded-xl bg-[var(--ui-accent)] text-[#091118] text-xs font-semibold hover:brightness-105 disabled:opacity-40 flex items-center gap-1.5"
                  >
                    {busyMsg === copy.enhancing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{copy.improveWithMozart}</span>
                  </button>
                </div>
              </div>

              {/* Editable Questions List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {copy.editorListTitle} ({questions.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddEmptyQuestion}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] hover:bg-[var(--surface-hover)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
                    <span>{copy.addQuestionBtn}</span>
                  </button>
                </div>

                {questions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-[var(--ui-accent)] shrink-0">
                        Q{qIdx + 1}
                      </span>
                      <input
                        type="text"
                        value={q.question}
                        onChange={(e) => updateQuestionField(q.id, { question: e.target.value })}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-black/15 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--ui-accent)]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setQuestions((prev) => prev.filter((item) => item.id !== q.id))
                        }
                        className="p-1.5 rounded-lg text-[var(--text-subtle)] hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateQuestionField(q.id, { correctIndex: oIdx })}
                            className={`w-6 h-6 rounded-md border text-[10px] font-bold shrink-0 flex items-center justify-center transition-colors ${
                              q.correctIndex === oIdx
                                ? 'border-[#8FB996] bg-[#8FB996] text-[#091118]'
                                : 'border-[var(--border-hairline)] text-[var(--text-muted)]'
                            }`}
                            title={copy.markCorrectTip}
                          >
                            {q.correctIndex === oIdx ? <Check className="w-3 h-3" /> : String.fromCharCode(65 + oIdx)}
                          </button>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const nextOpts = [...q.options];
                              nextOpts[oIdx] = e.target.value;
                              updateQuestionField(q.id, { options: nextOpts });
                            }}
                            className="flex-1 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-black/10 text-[11px] text-[var(--text-primary)]"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <input
                        type="text"
                        value={q.hint ?? ''}
                        placeholder={copy.hintPlaceholder}
                        onChange={(e) => updateQuestionField(q.id, { hint: e.target.value })}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-black/10 text-[11px] text-[var(--text-muted)]"
                      />
                      <input
                        type="text"
                        value={q.explanation ?? ''}
                        placeholder={copy.explanationPlaceholder}
                        onChange={(e) => updateQuestionField(q.id, { explanation: e.target.value })}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-black/10 text-[11px] text-[var(--text-muted)]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer: Export Student / Answer Key + Save into Document */}
        <div className="px-6 py-4 border-t border-[var(--border-hairline)] bg-[var(--panel-bg)]/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setExportWithAnswers((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--panel-bg)] text-[11px] font-medium text-[var(--text-primary)] flex items-center gap-1.5"
            >
              {exportWithAnswers ? (
                <Eye className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              )}
              <span>{exportWithAnswers ? copy.exportAnswerKey : copy.exportStudent}</span>
            </button>

            {(['pdf', 'docx', 'md'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                disabled={questions.length === 0}
                onClick={() =>
                  void exportQuizDocument(
                    quizTitle,
                    questions,
                    exportWithAnswers,
                    fmt,
                    themeMode,
                    lang
                  )
                }
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] hover:bg-[var(--surface-hover)] disabled:opacity-40 text-[11px] font-medium text-[var(--text-primary)] flex items-center gap-1"
              >
                <Download className="w-3 h-3 text-[var(--ui-accent)]" />
                <span>{fmt.toUpperCase()}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!activeDoc || questions.length === 0}
            onClick={handleSaveToDoc}
            className="px-4 py-2 rounded-xl bg-[var(--ui-accent)] text-[#091118] text-xs font-semibold hover:brightness-105 disabled:opacity-40 transition-all flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{copy.saveToDocBtn}</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
