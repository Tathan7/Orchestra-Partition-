import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Code2,
  Columns2,
  Copy,
  Download,
  Edit3,
  Eye,
  Heading as HeadingIcon,
  Image as ImageIcon,
  Lightbulb,
  List,
  ListChecks,
  ListOrdered,
  Loader2,
  Maximize2,
  Minus,
  Pilcrow,
  Play,
  Plus,
  Quote as QuoteIcon,
  ScanText,
  Sigma,
  Sparkles,
  Table as TableIcon,
  Trash2,
  Upload,
  WrapText,
} from 'lucide-react';
import { uid } from '../data/templates';
import { TranslationSchema } from '../i18n/translations';
import {
  AIConfig,
  AIQuickAction,
  AppThemeMode,
  BlockType,
  CalloutVariant,
  ColumnRatio,
  HeadingLevel,
  Language,
  MozartSelectionAIAction,
  PartitionBlock,
  PartitionDocument,
} from '../types/partition';
import { runAIQuickAction, runSelectionAIAction } from '../utils/aiClient';
import {
  CODE_LANGUAGES,
  getExtensionForLanguage,
  getLanguageLabel,
  TOKEN_COLOR_MAP,
  tokenizeCodeLine,
} from '../utils/codeHighlighter';
import { getTableParts, tryParseTextAsTable } from '../utils/documentImporter';
import { downloadFile } from '../utils/exporters';
import {
  cleanSelectionText,
  convertTextToBlock,
  transformSelectionCase,
} from '../utils/mozartEngine';
import {
  buildStructuredBlocksFromOcrText,
  fileToProcessedImage,
  getDefaultOcrLang,
  IMAGE_ONLY_ACCEPT,
  runLocalOcrOnImageSource,
} from '../utils/imageProcessor';
import {
  FONT_FAMILY_CSS,
  getDocumentAccentHex,
  getDocumentAccentTint,
  getDocumentCalloutBorderColor,
  getDocumentDerivedTokens,
  getDocumentHeadingColor,
  getDocumentSheetBackgroundCss,
  getDocumentSheetBg,
  getDocumentSheetText,
  hexToRgba,
  isValidHex,
  resolveSheetDimensions,
  resolveSheetMargins,
  resolveSheetShadow,
} from '../utils/theme';
import { RichTextInput } from './RichTextInput';
import { SelectionToolbar, SelectionToolbarPosition } from './SelectionToolbar';

interface AutoGrowTextareaProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  dataField?: string;
}

const AutoGrowTextarea: React.FC<AutoGrowTextareaProps> = ({
  value,
  onChange,
  placeholder,
  className = '',
  style,
  dataField,
}) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      data-block-field={dataField}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={style}
      className={`w-full resize-none overflow-hidden bg-transparent outline-none placeholder:text-[var(--doc-text-subtle)] ${className}`}
    />
  );
};

interface CapturedSelection {
  mode: 'contenteditable' | 'input';
  blockId: string;
  field: 'content' | 'calloutTitle' | 'attribution' | 'leftContent' | 'rightContent' | 'item';
  itemIndex?: number;
  text: string;
  position: SelectionToolbarPosition;
  range?: Range;
  editableEl?: HTMLElement;
  start?: number;
  end?: number;
}

interface DocumentEditorProps {
  doc: PartitionDocument;
  themeMode: AppThemeMode;
  lang: Language;
  aiConfig: AIConfig;
  t: TranslationSchema;
  onChangeDocument: (updater: (prev: PartitionDocument) => PartitionDocument) => void;
  onMozartApplyDocument?: (nextDoc: PartitionDocument, label: string) => void;
  focusBlockId?: string | null;
  onConsumeFocusBlock?: () => void;
  mozartShimmerBlockIds?: string[];
  onOpenQuizModal?: (blockId?: string) => void;
  onOpenCodeViewer?: (target: {
    blockId?: string;
    filename?: string;
    language?: string;
    code: string;
  }) => void;
}

function stripTagsForStats(str: string): string {
  return str.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  doc,
  themeMode,
  lang,
  aiConfig,
  t,
  onChangeDocument,
  onMozartApplyDocument,
  focusBlockId,
  onConsumeFocusBlock,
  mozartShimmerBlockIds = [],
  onOpenQuizModal,
  onOpenCodeViewer,
}) => {
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [aiBusyBlockId, setAiBusyBlockId] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [openAiBlockMenu, setOpenAiBlockMenu] = useState<string | null>(null);
  const [capturedSel, setCapturedSel] = useState<CapturedSelection | null>(null);
  const [selBusy, setSelBusy] = useState(false);
  const [highlightedBlockId, setHighlightedBlockId] = useState<string | null>(null);
  const [editingCodeBlockIds, setEditingCodeBlockIds] = useState<Record<string, boolean>>({});
  const [wrappedCodeBlockIds, setWrappedCodeBlockIds] = useState<Record<string, boolean>>({});
  const [copiedCodeBlockId, setCopiedCodeBlockId] = useState<string | null>(null);
  const [ocrBusyImageBlockId, setOcrBusyImageBlockId] = useState<string | null>(null);
  const [ocrProgressImageBlock, setOcrProgressImageBlock] = useState<number>(0);

  // Per-document independent PAO Studio tokens
  const accentHex = getDocumentAccentHex(doc.settings, themeMode);
  const accentTint = getDocumentAccentTint(doc.settings, themeMode);
  const sheetBgHex = getDocumentSheetBg(doc.settings, themeMode);
  const sheetBgCss = getDocumentSheetBackgroundCss(doc.settings, themeMode);
  const sheetTextHex = getDocumentSheetText(doc.settings, themeMode);
  const headingHex = getDocumentHeadingColor(doc.settings, themeMode);
  const docTokens = getDocumentDerivedTokens(sheetBgHex, sheetTextHex);
  const calloutBorderColor = getDocumentCalloutBorderColor(
    doc.settings,
    themeMode,
    docTokens.hairline
  );

  const resolvedMargins = resolveSheetMargins(doc.settings);
  const sheetFont = FONT_FAMILY_CSS[doc.settings.fontFamily] ?? FONT_FAMILY_CSS.sans;
  const headingFont =
    FONT_FAMILY_CSS[doc.settings.headingFontFamily ?? doc.settings.fontFamily] ?? sheetFont;
  const sheetDims = resolveSheetDimensions(doc.settings);
  const sheetShadowCss = resolveSheetShadow(doc.settings.sheetShadow);
  const sheetRadius = doc.settings.sheetRadiusPx ?? 12;
  const layoutCols = doc.settings.layoutColumns ?? 1;
  const paragraphGap = doc.settings.paragraphSpacing ?? 20;
  const letterSpacing = doc.settings.letterSpacing ?? 0;
  const textAlign = doc.settings.textAlign ?? 'left';
  const pageBorderMode = doc.settings.pageBorder ?? 'none';

  const firstParagraphId = useMemo(
    () => doc.blocks.find((b) => b.type === 'paragraph')?.id ?? null,
    [doc.blocks]
  );

  const isExecutive = doc.settings.stylePreset === 'executive';
  const isAcademic = doc.settings.stylePreset === 'academic';
  const isCreative = doc.settings.stylePreset === 'creative';
  const isCornell = doc.settings.stylePreset === 'cornell';

  // Live stats & TOC
  const { wordCount, readMinutes, tocItems } = useMemo(() => {
    const textChunks: string[] = [doc.title, doc.subtitle];
    const toc: { id: string; level: HeadingLevel; text: string }[] = [];

    doc.blocks.forEach((b) => {
      if (b.type === 'heading') {
        const clean = stripTagsForStats(b.content || '');
        textChunks.push(clean);
        if (clean) {
          toc.push({ id: b.id, level: b.level ?? 2, text: clean });
        }
      } else if (b.type === 'paragraph' || b.type === 'callout' || b.type === 'quote') {
        textChunks.push(stripTagsForStats(b.content || ''));
      } else if (b.type === 'list') {
        (b.items ?? []).forEach((it) => textChunks.push(it));
      } else if (b.type === 'columns') {
        textChunks.push(b.leftContent || '', b.rightContent || '');
      } else if (b.type === 'table') {
        const { headers, rows } = getTableParts(b);
        headers.forEach((h) => textChunks.push(h));
        rows.forEach((r) => r.forEach((c) => textChunks.push(c)));
      } else if (b.type === 'quiz') {
        textChunks.push(b.quizTitle || '');
        (b.quizQuestions ?? []).forEach((q) => textChunks.push(q.question, ...q.options));
      } else if (b.type === 'code') {
        textChunks.push(b.content || '');
      } else if (b.type === 'image') {
        textChunks.push(b.imageCaption || '', b.imageNotes || '');
      }
    });

    const joined = textChunks.join(' ').trim();
    const words = joined ? joined.split(/\s+/).length : 0;
    const mins = Math.max(1, Math.round(words / 210));
    return { wordCount: words, readMinutes: mins, tocItems: toc };
  }, [doc]);

  const updateBlock = (blockId: string, patch: Partial<PartitionBlock>) => {
    onChangeDocument((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      blocks: prev.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
    }));
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= doc.blocks.length) return;
    onChangeDocument((prev) => {
      const next = [...prev.blocks];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, updatedAt: new Date().toISOString(), blocks: next };
    });
  };

  const duplicateBlock = (index: number) => {
    onChangeDocument((prev) => {
      const source = prev.blocks[index];
      const clone: PartitionBlock = {
        ...JSON.parse(JSON.stringify(source)),
        id: uid('blk'),
      };
      const next = [...prev.blocks];
      next.splice(index + 1, 0, clone);
      return { ...prev, updatedAt: new Date().toISOString(), blocks: next };
    });
  };

  const deleteBlock = (blockId: string) => {
    onChangeDocument((prev) => {
      const filtered = prev.blocks.filter((b) => b.id !== blockId);
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        blocks: filtered.length > 0 ? filtered : [{ id: uid('blk'), type: 'paragraph', content: '' }],
      };
    });
  };

  const createBlock = (type: BlockType): PartitionBlock => {
    switch (type) {
      case 'heading':
        return { id: uid('blk'), type: 'heading', level: 2, content: '' };
      case 'paragraph':
        return { id: uid('blk'), type: 'paragraph', content: '' };
      case 'callout':
        return {
          id: uid('blk'),
          type: 'callout',
          calloutVariant: 'definition',
          calloutTitle: t.editor.calloutVariants.definition,
          content: '',
        };
      case 'quote':
        return { id: uid('blk'), type: 'quote', content: '', attribution: '' };
      case 'list':
        return { id: uid('blk'), type: 'list', listStyle: 'bullet', items: [''] };
      case 'table':
        return {
          id: uid('blk'),
          type: 'table',
          headers: ['Colonne 1', 'Colonne 2', 'Colonne 3'],
          rows: [
            ['', '', ''],
            ['', '', ''],
          ],
        };
      case 'divider':
        return { id: uid('blk'), type: 'divider' };
      case 'columns':
        return {
          id: uid('blk'),
          type: 'columns',
          columnRatio: '30-70',
          leftTitle: lang === 'fr' ? 'Indices & Questions' : lang === 'zh' ? '线索与问题' : 'Cues & Questions',
          rightTitle: lang === 'fr' ? 'Notes détaillées' : lang === 'zh' ? '详细笔记' : 'Detailed Notes',
          leftContent: '',
          rightContent: '',
        };
      case 'quiz':
        return {
          id: uid('blk'),
          type: 'quiz',
          quizTitle: lang === 'fr' ? 'QCM de révision' : lang === 'zh' ? '互动测试 QCM' : 'Practice Quiz',
          quizDifficulty: 'intermediate',
          quizQuestions: [
            {
              id: uid('q'),
              question:
                lang === 'fr'
                  ? 'Quelle affirmation résume le mieux ce concept clé ?'
                  : lang === 'zh'
                  ? '以下哪项最准确概括了该核心概念？'
                  : 'Which statement best summarizes this core concept?',
              options: [
                lang === 'fr' ? 'Réponse exacte (à personnaliser)' : lang === 'zh' ? '核心正确表述（可编辑）' : 'Correct statement (editable)',
                lang === 'fr' ? 'Proposition voisine incomplète' : lang === 'zh' ? '片面混淆选项' : 'Incomplete alternative',
                lang === 'fr' ? 'Contre-exemple hors sujet' : lang === 'zh' ? '脱离语境的反例' : 'Off-topic counterexample',
                lang === 'fr' ? 'Aucune des réponses précédentes' : lang === 'zh' ? '以上均不正确' : 'None of the above',
              ],
              correctIndex: 0,
              hint:
                lang === 'fr'
                  ? 'Relisez la définition principale ci-dessus.'
                  : lang === 'zh'
                  ? '提示：回顾上方核心定义。'
                  : 'Re-read the main definition above.',
              explanation:
                lang === 'fr'
                  ? 'Cliquez sur « ✨ Améliorer avec Mozart » pour enrichir automatiquement ce QCM.'
                  : lang === 'zh'
                  ? '点击“✨ 使用 Mozart 优化”可自动润色题干、干扰项与解析。'
                  : 'Click "✨ Improve with Mozart" to automatically polish questions and distractors.',
            },
          ],
        };
      case 'code':
        return {
          id: uid('blk'),
          type: 'code',
          codeLanguage: 'typescript',
          codeFilename: 'snippet.ts',
          content: `// ${lang === 'fr' ? 'Bloc de code Partition' : lang === 'zh' ? 'Partition 代码块' : 'Partition Code Block'}\nfunction solve(items: number[]): number {\n  return items.reduce((sum, n) => sum + n, 0);\n}`,
        };
      case 'image':
        return {
          id: uid('blk'),
          type: 'image',
          imageDataUrl: '',
          imageAlt: '',
          imageCaption: '',
          imageWidthPct: 85,
          imageNotes: '',
        };
    }
  };

  const appendBlock = (type: BlockType, afterIndex?: number) => {
    const newBlock = createBlock(type);
    onChangeDocument((prev) => {
      const next = [...prev.blocks];
      if (typeof afterIndex === 'number') {
        next.splice(afterIndex + 1, 0, newBlock);
      } else {
        next.push(newBlock);
      }
      return { ...prev, updatedAt: new Date().toISOString(), blocks: next };
    });
    setAddMenuOpen(false);
  };

  const handleAIAction = async (block: PartitionBlock, index: number, action: AIQuickAction) => {
    setOpenAiBlockMenu(null);
    setAiError(null);

    let sourceText = '';
    if (block.type === 'columns') {
      sourceText = `${block.leftContent || ''}\n\n${block.rightContent || ''}`.trim();
    } else if (block.type === 'list') {
      sourceText = (block.items ?? []).join('\n');
    } else {
      sourceText = stripTagsForStats(block.content || '');
    }

    if (!sourceText) return;

    setAiBusyBlockId(block.id);
    try {
      const result = await runAIQuickAction(aiConfig, action, sourceText, lang);
      if (action === 'cornell') {
        const jsonMatch = result.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const cornellBlock: PartitionBlock = {
            id: uid('blk'),
            type: 'columns',
            columnRatio: '30-70',
            leftTitle: parsed.leftTitle || (lang === 'fr' ? 'Indices' : 'Cues'),
            leftContent: parsed.leftContent || '',
            rightTitle: parsed.rightTitle || (lang === 'fr' ? 'Notes' : 'Notes'),
            rightContent: parsed.rightContent || '',
          };
          onChangeDocument((prev) => {
            const next = [...prev.blocks];
            next.splice(index + 1, 0, cornellBlock);
            return { ...prev, updatedAt: new Date().toISOString(), blocks: next };
          });
        } else {
          updateBlock(block.id, { content: result });
        }
      } else if (action === 'summarize') {
        const calloutBlock: PartitionBlock = {
          id: uid('blk'),
          type: 'callout',
          calloutVariant: 'tip',
          calloutTitle: t.editor.aiActions.summarize,
          content: result,
        };
        onChangeDocument((prev) => {
          const next = [...prev.blocks];
          next.splice(index + 1, 0, calloutBlock);
          return { ...prev, updatedAt: new Date().toISOString(), blocks: next };
        });
      } else {
        if (block.type === 'list') {
          updateBlock(block.id, {
            items: result
              .split('\n')
              .map((l) => l.replace(/^[-*\d.]+\s*/, '').trim())
              .filter(Boolean),
          });
        } else if (block.type === 'columns') {
          updateBlock(block.id, { rightContent: result });
        } else {
          updateBlock(block.id, { content: result });
        }
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI request failed');
    } finally {
      setAiBusyBlockId(null);
    }
  };

  const blockCatalog: { type: BlockType; label: string; icon: React.ReactNode }[] = [
    { type: 'heading', label: t.editor.blockTypes.heading, icon: <HeadingIcon className="w-4 h-4" /> },
    { type: 'paragraph', label: t.editor.blockTypes.paragraph, icon: <Pilcrow className="w-4 h-4" /> },
    { type: 'callout', label: t.editor.blockTypes.callout, icon: <Lightbulb className="w-4 h-4" /> },
    { type: 'quote', label: t.editor.blockTypes.quote, icon: <QuoteIcon className="w-4 h-4" /> },
    { type: 'list', label: t.editor.blockTypes.list, icon: <List className="w-4 h-4" /> },
    { type: 'table', label: t.editor.blockTypes.table, icon: <TableIcon className="w-4 h-4" /> },
    { type: 'columns', label: t.editor.blockTypes.columns, icon: <Columns2 className="w-4 h-4" /> },
    { type: 'quiz', label: t.editor.blockTypes.quiz, icon: <ListChecks className="w-4 h-4" /> },
    { type: 'code', label: t.editor.blockTypes.code, icon: <Code2 className="w-4 h-4" /> },
    { type: 'image', label: t.editor.blockTypes.image, icon: <ImageIcon className="w-4 h-4" /> },
    { type: 'divider', label: t.editor.blockTypes.divider, icon: <Minus className="w-4 h-4" /> },
  ];

  const getCalloutIcon = (variant: CalloutVariant) => {
    switch (variant) {
      case 'definition':
        return <BookOpen className="w-4 h-4 shrink-0" />;
      case 'tip':
        return <Lightbulb className="w-4 h-4 shrink-0" />;
      case 'alert':
        return <AlertTriangle className="w-4 h-4 shrink-0" />;
      case 'formula':
        return <Sigma className="w-4 h-4 shrink-0" />;
    }
  };

  const getCalloutSurface = (variant: CalloutVariant) => {
    if (variant === 'alert') {
      return themeMode === 'night'
        ? { bg: 'rgba(217, 119, 6, 0.12)', color: '#E2A04E' }
        : { bg: 'rgba(180, 83, 9, 0.08)', color: '#9A4A10' };
    }
    return { bg: accentTint, color: accentHex };
  };

  const sheetBorderStyle: React.CSSProperties =
    pageBorderMode === 'double'
      ? { border: `3px double ${calloutBorderColor}` }
      : pageBorderMode === 'ornate'
      ? {
          border: `2px solid ${accentHex}`,
          outline: `1px solid ${hexToRgba(accentHex, 0.35)}`,
          outlineOffset: '-8px',
        }
      : pageBorderMode === 'thin'
      ? { border: `1px solid ${calloutBorderColor}` }
      : { border: `1px solid ${docTokens.hairline}` };

  const hasRunningHeader = Boolean(doc.settings.headerText?.trim() || doc.settings.showAutoDate);
  const hasRunningFooter = Boolean(doc.settings.footerText?.trim() || doc.settings.showPageNumber);

  // Jump to block when coming from Conductor View
  useEffect(() => {
    if (!focusBlockId) return;
    const el = document.getElementById(`block-${focusBlockId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedBlockId(focusBlockId);
      const timer = setTimeout(() => setHighlightedBlockId(null), 1600);
      onConsumeFocusBlock?.();
      return () => clearTimeout(timer);
    }
    onConsumeFocusBlock?.();
  }, [focusBlockId, onConsumeFocusBlock]);

  // Dismiss floating selection toolbar on outside click or Escape
  useEffect(() => {
    if (!capturedSel) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-mozart-toolbar="true"]')) return;
      if (!target?.closest('#partition-document-sheet')) {
        setCapturedSel(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCapturedSel(null);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [capturedSel]);

  const captureSheetSelection = (pointerEvent?: React.MouseEvent) => {
    requestAnimationFrame(() => {
      const sheet = document.getElementById('partition-document-sheet');
      if (!sheet) return;

      const activeEl = document.activeElement;
      if (
        activeEl &&
        sheet.contains(activeEl) &&
        (activeEl instanceof HTMLTextAreaElement || activeEl instanceof HTMLInputElement)
      ) {
        const start = activeEl.selectionStart ?? 0;
        const end = activeEl.selectionEnd ?? 0;
        if (start !== end) {
          const text = activeEl.value.slice(start, end);
          if (text.trim().length > 0) {
            const blockEl = activeEl.closest('[data-block-id]') as HTMLElement | null;
            const fieldEl = activeEl.closest('[data-block-field]') as HTMLElement | null;
            const blockId = blockEl?.dataset.blockId;
            const rawField = fieldEl?.dataset.blockField ?? 'content';
            if (blockId) {
              const rect = activeEl.getBoundingClientRect();
              const isItem = rawField.startsWith('item-');
              setCapturedSel({
                mode: 'input',
                blockId,
                field: isItem
                  ? 'item'
                  : (rawField as CapturedSelection['field']),
                itemIndex: isItem ? parseInt(rawField.replace('item-', ''), 10) : undefined,
                text,
                start,
                end,
                position: {
                  top: pointerEvent ? pointerEvent.clientY : rect.top,
                  left: pointerEvent ? pointerEvent.clientX : rect.left + rect.width / 2,
                },
              });
              return;
            }
          }
        }
      }

      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
        const range = sel.getRangeAt(0);
        const text = sel.toString();
        if (text.trim().length > 0) {
          const containerEl =
            range.commonAncestorContainer instanceof Element
              ? range.commonAncestorContainer
              : range.commonAncestorContainer.parentElement;
          const editableEl = containerEl?.closest('[contenteditable="true"]') as HTMLElement | null;
          const blockEl = containerEl?.closest('[data-block-id]') as HTMLElement | null;
          if (editableEl && blockEl && sheet.contains(editableEl)) {
            const blockId = blockEl.dataset.blockId;
            if (blockId) {
              const rect = range.getBoundingClientRect();
              setCapturedSel({
                mode: 'contenteditable',
                blockId,
                field: 'content',
                text,
                range: range.cloneRange(),
                editableEl,
                position: {
                  top: rect.top || pointerEvent?.clientY || 120,
                  left: rect.left + rect.width / 2 || pointerEvent?.clientX || 260,
                },
              });
              return;
            }
          }
        }
      }

      setCapturedSel(null);
    });
  };

  const commitMozartDoc = (nextDoc: PartitionDocument, label: string) => {
    if (onMozartApplyDocument) {
      onMozartApplyDocument(nextDoc, label);
    } else {
      onChangeDocument(() => nextDoc);
    }
  };

  const handleReplaceSelection = (replacement: string, isHtml: boolean, label: string) => {
    if (!capturedSel) return;
    const { mode, blockId, field, itemIndex, range, editableEl, start, end } = capturedSel;

    if (mode === 'contenteditable' && range && editableEl) {
      range.deleteContents();
      if (isHtml) {
        const temp = document.createElement('div');
        temp.innerHTML = replacement;
        const frag = document.createDocumentFragment();
        while (temp.firstChild) {
          frag.appendChild(temp.firstChild);
        }
        range.insertNode(frag);
      } else {
        range.insertNode(document.createTextNode(replacement));
      }
      const nextHtml = editableEl.innerHTML;
      const nextDoc: PartitionDocument = {
        ...doc,
        updatedAt: new Date().toISOString(),
        blocks: doc.blocks.map((b) => (b.id === blockId ? { ...b, content: nextHtml } : b)),
      };
      commitMozartDoc(nextDoc, label);
      setCapturedSel(null);
      window.getSelection()?.removeAllRanges();
      return;
    }

    if (mode === 'input' && typeof start === 'number' && typeof end === 'number') {
      const targetBlock = doc.blocks.find((b) => b.id === blockId);
      if (!targetBlock) return;

      const spliceStr = (src: string) => src.slice(0, start) + replacement + src.slice(end);
      const nextBlocks = doc.blocks.map((b) => {
        if (b.id !== blockId) return b;
        if (field === 'item' && typeof itemIndex === 'number') {
          const items = [...(b.items ?? [])];
          items[itemIndex] = spliceStr(items[itemIndex] ?? '');
          return { ...b, items };
        }
        if (field === 'leftContent') return { ...b, leftContent: spliceStr(b.leftContent ?? '') };
        if (field === 'rightContent') return { ...b, rightContent: spliceStr(b.rightContent ?? '') };
        if (field === 'calloutTitle') return { ...b, calloutTitle: spliceStr(b.calloutTitle ?? '') };
        if (field === 'attribution') return { ...b, attribution: spliceStr(b.attribution ?? '') };
        return { ...b, content: spliceStr(b.content ?? '') };
      });

      commitMozartDoc(
        { ...doc, updatedAt: new Date().toISOString(), blocks: nextBlocks },
        label
      );
      setCapturedSel(null);
    }
  };

  const handleSelectionConvert = (
    target: 'table' | 'callout' | 'list' | 'quote' | 'heading',
    calloutVariant?: CalloutVariant
  ) => {
    if (!capturedSel) return;
    const newBlk = convertTextToBlock(capturedSel.text, target, calloutVariant ?? 'definition', lang);
    const idx = doc.blocks.findIndex((b) => b.id === capturedSel.blockId);
    if (idx === -1) return;

    const sourceBlock = doc.blocks[idx];
    const sourcePlain =
      sourceBlock.type === 'list'
        ? (sourceBlock.items ?? []).join(' ')
        : stripTagsForStats(sourceBlock.content ?? '');
    const selectedClean = capturedSel.text.replace(/\s+/g, ' ').trim();
    const replaceWhole =
      sourcePlain.length > 0 && selectedClean.length >= sourcePlain.length * 0.85;

    const nextBlocks = [...doc.blocks];
    if (replaceWhole) {
      nextBlocks[idx] = { ...newBlk, id: sourceBlock.id };
    } else {
      nextBlocks.splice(idx + 1, 0, newBlk);
    }

    commitMozartDoc(
      { ...doc, updatedAt: new Date().toISOString(), blocks: nextBlocks },
      `Mozart → ${target}`
    );
    setCapturedSel(null);
    window.getSelection()?.removeAllRanges();
  };

  const handleSelectionInlineStyle = (
    style: 'bold' | 'highlight' | 'color',
    colorHex?: string
  ) => {
    if (!capturedSel) return;
    const safeText = capturedSel.text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const targetBlock = doc.blocks.find((b) => b.id === capturedSel.blockId);

    // If coloring text inside a heading block, apply heading color cleanly
    if (style === 'color' && colorHex && targetBlock?.type === 'heading') {
      commitMozartDoc(
        {
          ...doc,
          updatedAt: new Date().toISOString(),
          settings: { ...doc.settings, customHeadingHex: colorHex },
        },
        `Heading ${colorHex}`
      );
      setCapturedSel(null);
      return;
    }

    if (capturedSel.mode === 'contenteditable') {
      if (style === 'bold') {
        handleReplaceSelection(`<strong>${safeText}</strong>`, true, t.selectionToolbar.bold);
      } else if (style === 'highlight') {
        handleReplaceSelection(
          `<mark style="background-color:${accentHex}28;color:inherit;padding:0 3px;border-radius:3px;">${safeText}</mark>`,
          true,
          t.selectionToolbar.highlight
        );
      } else if (style === 'color' && colorHex) {
        handleReplaceSelection(
          `<span style="color:${colorHex};">${safeText}</span>`,
          true,
          `${t.selectionToolbar.color} ${colorHex}`
        );
      }
    } else if (style === 'color' && colorHex) {
      // Fallback for non-rich blocks: update document accent hex
      commitMozartDoc(
        {
          ...doc,
          updatedAt: new Date().toISOString(),
          settings: { ...doc.settings, accentColor: 'custom', customAccentHex: colorHex },
        },
        `Accent ${colorHex}`
      );
      setCapturedSel(null);
    }
  };

  const handleSelectionLocalText = (mode: 'clean' | 'upper' | 'lower' | 'sentence') => {
    if (!capturedSel) return;
    const nextText =
      mode === 'clean'
        ? cleanSelectionText(capturedSel.text)
        : transformSelectionCase(capturedSel.text, mode);
    handleReplaceSelection(nextText, false, t.selectionToolbar.cleanSpaces);
  };

  const handleSelectionAI = async (
    action: MozartSelectionAIAction,
    options?: { targetLang?: Language; customInstruction?: string }
  ) => {
    if (!capturedSel || selBusy) return;
    setSelBusy(true);
    setAiError(null);
    try {
      const output = await runSelectionAIAction(
        aiConfig,
        action,
        capturedSel.text,
        lang,
        options
      );
      if (output) {
        handleReplaceSelection(output, false, `Mozart · ${action}`);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI request failed');
    } finally {
      setSelBusy(false);
    }
  };

  return (
    <div className="print-only-container view-cinematic-enter relative z-10 flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8">
      {capturedSel && (
        <SelectionToolbar
          position={capturedSel.position}
          selectedText={capturedSel.text}
          aiConfig={aiConfig}
          lang={lang}
          t={t}
          busy={selBusy}
          onClose={() => setCapturedSel(null)}
          onConvertToBlock={handleSelectionConvert}
          onApplyInlineStyle={handleSelectionInlineStyle}
          onTransformTextLocal={handleSelectionLocalText}
          onRunAI={(act, opts) => void handleSelectionAI(act, opts)}
        />
      )}

      <article
        key={doc.id}
        id="partition-document-sheet"
        onMouseUp={(e) => captureSheetSelection(e)}
        onKeyUp={() => captureSheetSelection()}
        data-custom-bg={doc.settings.customSheetBgHex ? 'true' : 'false'}
        data-custom-text={doc.settings.customSheetTextHex ? 'true' : 'false'}
        className="print-sheet sheet-enter sheet-breathe relative mx-auto overflow-hidden transition-all duration-300 ease-out flex flex-col"
        style={
          {
            '--doc-text-primary': docTokens.textPrimary,
            '--doc-text-muted': docTokens.textMuted,
            '--doc-text-subtle': docTokens.textSubtle,
            '--doc-panel-bg': docTokens.panelBg,
            '--doc-hairline': docTokens.hairline,
            '--doc-accent-color': accentHex,
            background: sheetBgCss,
            color: docTokens.textPrimary,
            borderRadius: `${sheetRadius}px`,
            boxShadow: sheetShadowCss,
            maxWidth: sheetDims.maxWidth,
            minHeight: sheetDims.minHeight,
            paddingLeft: `${resolvedMargins.left}px`,
            paddingRight: `${resolvedMargins.right}px`,
            paddingTop: `${resolvedMargins.top}px`,
            paddingBottom: `${resolvedMargins.bottom}px`,
            fontFamily: sheetFont,
            fontSize: `${doc.settings.fontSize}px`,
            lineHeight: doc.settings.lineHeight,
            letterSpacing: `${letterSpacing}em`,
            textAlign,
            ...sheetBorderStyle,
          } as React.CSSProperties
        }
      >
        {/* Diagonal Watermark Overlay */}
        {doc.settings.watermarkText?.trim() && (
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden z-0"
          >
            <span
              className="font-bold uppercase tracking-[0.22em] text-center whitespace-nowrap"
              style={{
                fontSize: 'clamp(2.5rem, 7vw, 5.2rem)',
                color: docTokens.textPrimary,
                opacity: doc.settings.watermarkOpacity ?? 0.08,
                transform: 'rotate(-32deg)',
              }}
            >
              {doc.settings.watermarkText}
            </span>
          </div>
        )}

        {/* Running Header */}
        {hasRunningHeader && (
          <div
            className="relative z-10 flex items-center justify-between gap-4 pb-3 mb-5 text-[11px] text-[var(--doc-text-subtle)]"
            style={{ borderBottom: `1px solid ${docTokens.hairline}` }}
          >
            <span className="truncate">{doc.settings.headerText || ''}</span>
            {doc.settings.showAutoDate && (
              <span className="shrink-0 tabular-nums">
                {new Date().toLocaleDateString()}
              </span>
            )}
          </div>
        )}

        {/* Document Header */}
        <header
          className={`relative z-10 pb-6 mb-7 ${isCreative || textAlign === 'center' ? 'text-center' : ''}`}
          style={{ borderBottom: `1px solid ${docTokens.hairline}` }}
        >
          {isExecutive && (
            <div
              className="text-xs font-medium tracking-wider mb-3"
              style={{ color: accentHex }}
            >
              Orchestra · Partition
            </div>
          )}

          <AutoGrowTextarea
            value={doc.title}
            onChange={(val) =>
              onChangeDocument((prev) => ({
                ...prev,
                title: val,
                updatedAt: new Date().toISOString(),
              }))
            }
            placeholder={t.editor.untitled}
            className={`font-bold tracking-tight ${
              isCreative ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
            } ${isCreative || textAlign === 'center' ? 'text-center' : ''}`}
            style={{
              fontFamily: isCreative && !doc.settings.headingFontFamily ? "'Playfair Display', Georgia, serif" : headingFont,
              color: headingHex,
              lineHeight: 1.2,
              textWrap: 'balance',
            }}
          />

          <AutoGrowTextarea
            value={doc.subtitle}
            onChange={(val) =>
              onChangeDocument((prev) => ({
                ...prev,
                subtitle: val,
                updatedAt: new Date().toISOString(),
              }))
            }
            placeholder={t.editor.subtitlePlaceholder}
            className={`mt-2 text-[0.98em] text-[var(--doc-text-muted)] ${
              isCreative ? 'text-center' : ''
            }`}
          />

          <div
            className={`mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--doc-text-subtle)] tabular-nums ${
              isCreative ? 'justify-center' : ''
            }`}
          >
            <input
              type="text"
              value={doc.author}
              onChange={(e) =>
                onChangeDocument((prev) => ({
                  ...prev,
                  author: e.target.value,
                  updatedAt: new Date().toISOString(),
                }))
              }
              placeholder={t.editor.authorPlaceholder}
              className="bg-transparent outline-none text-[var(--doc-text-muted)] placeholder:text-[var(--doc-text-subtle)] w-auto min-w-[90px] max-w-[200px]"
            />
            <span aria-hidden="true">·</span>
            <span>{new Date(doc.updatedAt).toLocaleDateString()}</span>
            <span aria-hidden="true">·</span>
            <span>
              {wordCount} {t.editor.words}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {readMinutes} {t.editor.minRead}
            </span>
            {isCornell && (
              <>
                <span aria-hidden="true">·</span>
                <span style={{ color: accentHex }}>{t.styles.cornell}</span>
              </>
            )}
          </div>
        </header>

        {/* Automatic Table of Contents */}
        {doc.settings.showToc && (
          <nav
            aria-label={t.editor.tocTitle}
            className="print-avoid-break mb-8 p-4 rounded-lg"
            style={{
              backgroundColor: accentTint,
              border: `1px solid ${docTokens.hairline}`,
            }}
          >
            <div
              className="text-xs font-semibold tracking-wide mb-2.5"
              style={{ color: accentHex }}
            >
              {t.editor.tocTitle}
            </div>
            {tocItems.length === 0 ? (
              <p className="text-xs text-[var(--doc-text-muted)]">{t.editor.tocEmpty}</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {tocItems.map((item) => (
                  <li
                    key={item.id}
                    style={{ paddingLeft: `${(item.level - 1) * 14}px` }}
                  >
                    <a
                      href={`#block-${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById(`block-${item.id}`)
                          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className="text-[var(--doc-text-muted)] hover:text-[var(--doc-text-primary)] transition-colors hover:underline"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </nav>
        )}

        {/* AI Error Banner if any */}
        {aiError && (
          <div className="no-print mb-4 px-3.5 py-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-xs flex items-center justify-between gap-3">
            <span>
              {t.editor.aiActions.errorPrefix} {aiError}
            </span>
            <button
              type="button"
              onClick={() => setAiError(null)}
              className="text-xs underline shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {/* Modular Blocks */}
        <div
          className="relative z-10 flex-1"
          style={
            layoutCols > 1
              ? { columnCount: layoutCols, columnGap: '28px' }
              : undefined
          }
        >
          {doc.blocks.map((block, index) => {
            const isAiBusy = aiBusyBlockId === block.id;
            const isMozartShimmer = mozartShimmerBlockIds.includes(block.id);
            const canRunAi =
              aiConfig.tier > 1 &&
              block.type !== 'divider' &&
              block.type !== 'table' &&
              block.type !== 'quiz' &&
              block.type !== 'code';

            return (
              <div
                key={block.id}
                id={`block-${block.id}`}
                data-block-id={block.id}
                style={{
                  marginBottom: index === doc.blocks.length - 1 ? 0 : `${paragraphGap}px`,
                  breakInside: layoutCols > 1 ? 'avoid' : undefined,
                  boxShadow:
                    highlightedBlockId === block.id
                      ? '0 0 0 2px rgba(143, 185, 150, 0.7), 0 0 24px rgba(143, 185, 150, 0.25)'
                      : undefined,
                }}
                className="group/block relative rounded-lg transition-all duration-300"
              >
                {/* Silky Lateral Sage Hover Indicator */}
                <span
                  aria-hidden="true"
                  className="no-print pointer-events-none absolute -left-2.5 top-1 bottom-1 w-[2px] rounded-full opacity-0 scale-y-50 group-hover/block:opacity-100 group-hover/block:scale-y-100 group-focus-within/block:opacity-100 group-focus-within/block:scale-y-100 transition-all duration-300 ease-out"
                  style={{
                    background:
                      'linear-gradient(to bottom, transparent, rgba(143, 185, 150, 0.85), transparent)',
                    boxShadow: '0 0 10px rgba(143, 185, 150, 0.4)',
                  }}
                />

                {/* Mozart Modification Shimmer Gradient Sweep */}
                {(isMozartShimmer || isAiBusy) && (
                  <div aria-hidden="true" className="no-print mozart-shimmer-overlay" />
                )}

                {/* Floating Block Action Bar */}
                <div className="no-print opacity-0 -translate-y-1 group-hover/block:opacity-100 group-hover/block:translate-y-0 group-focus-within/block:opacity-100 group-focus-within/block:translate-y-0 transition-all duration-200 ease-out flex items-center justify-end gap-0.5 mb-1">
                  {canRunAi && (
                    <div className="relative mr-1">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenAiBlockMenu(openAiBlockMenu === block.id ? null : block.id)
                        }
                        disabled={isAiBusy}
                        className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border border-[var(--doc-hairline)] bg-[var(--doc-panel-bg)] transition-colors whitespace-nowrap"
                        style={{ color: accentHex }}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{isAiBusy ? t.editor.aiActions.processing : t.editor.aiActions.label}</span>
                      </button>

                      {openAiBlockMenu === block.id && (
                        <div className="absolute right-0 mt-1 w-52 z-20 rounded-lg border border-[var(--border-hairline)] bg-[var(--sheet-bg)] text-[var(--text-primary)] shadow-lg py-1 text-xs">
                          {(['rephrase', 'summarize', 'cornell', 'proofread'] as AIQuickAction[]).map(
                            (act) => (
                              <button
                                key={act}
                                type="button"
                                onClick={() => handleAIAction(block, index, act)}
                                className="w-full text-left px-3 py-1.5 hover:bg-[var(--surface-hover)] transition-colors"
                              >
                                {t.editor.aiActions[act]}
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {(block.type === 'paragraph' || block.type === 'list') && (
                    <button
                      type="button"
                      title={t.editor.blockActions.toTable}
                      onClick={() => {
                        const raw =
                          block.type === 'list'
                            ? (block.items ?? []).join('\n')
                            : block.content ?? '';
                        const converted = tryParseTextAsTable(raw);
                        if (converted) {
                          updateBlock(block.id, {
                            type: 'table',
                            headers: converted.headers,
                            rows: converted.rows,
                          });
                        } else {
                          const lines = raw
                            .replace(/<[^>]+>/g, '')
                            .split('\n')
                            .map((l) => l.trim())
                            .filter(Boolean);
                          updateBlock(block.id, {
                            type: 'table',
                            headers: ['Col 1', 'Col 2'],
                            rows:
                              lines.length > 0
                                ? lines.map((l) => [l, ''])
                                : [['', '']],
                          });
                        }
                      }}
                      className="p-1 rounded text-[var(--doc-text-subtle)] hover:text-[var(--doc-text-primary)]"
                    >
                      <TableIcon className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    title={t.editor.blockActions.moveUp}
                    disabled={index === 0}
                    onClick={() => moveBlock(index, -1)}
                    className="p-1 rounded text-[var(--doc-text-subtle)] hover:text-[var(--doc-text-primary)] disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title={t.editor.blockActions.moveDown}
                    disabled={index === doc.blocks.length - 1}
                    onClick={() => moveBlock(index, 1)}
                    className="p-1 rounded text-[var(--doc-text-subtle)] hover:text-[var(--doc-text-primary)] disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title={t.editor.blockActions.duplicate}
                    onClick={() => duplicateBlock(index)}
                    className="p-1 rounded text-[var(--doc-text-subtle)] hover:text-[var(--doc-text-primary)]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title={t.editor.blockActions.delete}
                    onClick={() => deleteBlock(block.id)}
                    className="p-1 rounded text-[var(--doc-text-subtle)] hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* BLOCK RENDERERS */}
                {block.type === 'heading' && (
                  <div className="pt-2">
                    <div className="no-print flex items-center gap-1 mb-1 opacity-0 group-hover/block:opacity-100 focus-within:opacity-100 transition-opacity">
                      {([1, 2, 3] as HeadingLevel[]).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => updateBlock(block.id, { level: lvl })}
                          className={`px-1.5 py-0.5 text-[11px] rounded font-mono transition-colors ${
                            (block.level ?? 2) === lvl
                              ? 'text-[var(--doc-text-primary)] bg-[var(--doc-panel-bg)] font-semibold'
                              : 'text-[var(--doc-text-subtle)] hover:text-[var(--doc-text-primary)]'
                          }`}
                        >
                          H{lvl}
                        </button>
                      ))}
                    </div>
                    <AutoGrowTextarea
                      value={block.content ?? ''}
                      dataField="content"
                      onChange={(val) => updateBlock(block.id, { content: val })}
                      placeholder={t.editor.placeholders.heading}
                      className={`font-semibold tracking-tight ${
                        (block.level ?? 2) === 1
                          ? 'text-[1.5em]'
                          : (block.level ?? 2) === 2
                          ? 'text-[1.24em]'
                          : 'text-[1.06em]'
                      }`}
                      style={{
                        fontFamily: headingFont,
                        color: (block.level ?? 2) === 3 ? accentHex : headingHex,
                        borderBottom:
                          isAcademic && (block.level ?? 2) === 1
                            ? `1px solid ${docTokens.hairline}`
                            : undefined,
                        paddingBottom: isAcademic && (block.level ?? 2) === 1 ? '6px' : undefined,
                      }}
                    />
                  </div>
                )}

                {block.type === 'paragraph' && (
                  <div data-block-field="content">
                    <RichTextInput
                      value={block.content ?? ''}
                      onChange={(html) => updateBlock(block.id, { content: html })}
                      placeholder={t.editor.placeholders.paragraph}
                      accentHex={accentHex}
                      t={t}
                      className={`text-[var(--doc-text-primary)] min-h-[1.6em] ${
                        doc.settings.dropCap && block.id === firstParagraphId
                          ? 'partition-drop-cap'
                          : ''
                      }`}
                    />
                  </div>
                )}

                {block.type === 'callout' && (() => {
                  const calloutMode = doc.settings.calloutStyle ?? 'minimal';
                  const surface = getCalloutSurface(block.calloutVariant ?? 'definition');
                  const calloutExtraStyle: React.CSSProperties =
                    calloutMode === 'card'
                      ? {
                          backgroundColor: surface.bg,
                          border: `1px solid ${calloutBorderColor}`,
                          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.14)',
                        }
                      : calloutMode === 'sidebar'
                      ? {
                          backgroundColor: surface.bg,
                          border: `1px solid ${docTokens.hairline}`,
                          borderLeft: `3.5px solid ${
                            doc.settings.customCalloutBorderHex && isValidHex(doc.settings.customCalloutBorderHex)
                              ? doc.settings.customCalloutBorderHex
                              : accentHex
                          }`,
                        }
                      : calloutMode === 'neon'
                      ? {
                          backgroundColor: surface.bg,
                          border: `1px solid ${hexToRgba(accentHex, 0.55)}`,
                          boxShadow: `0 0 22px ${hexToRgba(accentHex, 0.22)}`,
                        }
                      : {
                          backgroundColor: surface.bg,
                          border: `1px solid ${calloutBorderColor}`,
                        };

                  return (
                  <div
                    className="print-avoid-break rounded-lg p-4"
                    style={calloutExtraStyle}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div
                        className="flex items-center gap-2 font-semibold text-sm flex-1 min-w-[160px]"
                        style={{
                          color: getCalloutSurface(block.calloutVariant ?? 'definition').color,
                        }}
                      >
                        {getCalloutIcon(block.calloutVariant ?? 'definition')}
                        <input
                          type="text"
                          value={block.calloutTitle ?? ''}
                          onChange={(e) => updateBlock(block.id, { calloutTitle: e.target.value })}
                          placeholder={t.editor.placeholders.calloutTitle}
                          className="bg-transparent outline-none w-full placeholder:opacity-50"
                        />
                      </div>

                      <div className="no-print flex items-center gap-1">
                        {(['definition', 'tip', 'alert', 'formula'] as CalloutVariant[]).map(
                          (v) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => updateBlock(block.id, { calloutVariant: v })}
                              className={`px-2 py-0.5 rounded text-[11px] transition-colors whitespace-nowrap ${
                                (block.calloutVariant ?? 'definition') === v
                                  ? 'bg-[var(--doc-panel-bg)] text-[var(--doc-text-primary)] border border-[var(--doc-hairline)] font-medium'
                                  : 'text-[var(--doc-text-muted)] hover:text-[var(--doc-text-primary)]'
                              }`}
                            >
                              {t.editor.calloutVariants[v]}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <AutoGrowTextarea
                      value={block.content ?? ''}
                      dataField="content"
                      onChange={(val) => updateBlock(block.id, { content: val })}
                      placeholder={t.editor.placeholders.calloutBody}
                      className={`text-[0.95em] text-[var(--doc-text-primary)] ${
                        block.calloutVariant === 'formula' ? 'font-mono text-[0.92em]' : ''
                      }`}
                    />
                  </div>
                  );
                })()}

                {block.type === 'quote' && (
                  <blockquote
                    className="print-avoid-break rounded-lg px-5 py-4"
                    style={{
                      backgroundColor: docTokens.panelBg,
                      border: `1px solid ${docTokens.hairline}`,
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="text-2xl leading-none font-serif select-none mt-0.5"
                        style={{ color: accentHex }}
                      >
                        “
                      </span>
                      <div className="flex-1 space-y-2">
                        <AutoGrowTextarea
                          value={block.content ?? ''}
                          dataField="content"
                          onChange={(val) => updateBlock(block.id, { content: val })}
                          placeholder={t.editor.placeholders.quote}
                          className="italic text-[1.02em] text-[var(--doc-text-primary)]"
                        />
                        <input
                          type="text"
                          data-block-field="attribution"
                          value={block.attribution ?? ''}
                          onChange={(e) => updateBlock(block.id, { attribution: e.target.value })}
                          placeholder={t.editor.placeholders.attribution}
                          className="w-full bg-transparent outline-none text-xs text-[var(--doc-text-muted)] placeholder:text-[var(--doc-text-subtle)]"
                        />
                      </div>
                    </div>
                  </blockquote>
                )}

                {block.type === 'list' && (
                  <div className="space-y-1.5">
                    <div className="no-print flex items-center gap-1 opacity-0 group-hover/block:opacity-100 focus-within:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => updateBlock(block.id, { listStyle: 'bullet' })}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] ${
                          (block.listStyle ?? 'bullet') === 'bullet'
                            ? 'bg-[var(--doc-panel-bg)] text-[var(--doc-text-primary)] font-medium'
                            : 'text-[var(--doc-text-subtle)]'
                        }`}
                      >
                        <List className="w-3 h-3" />
                        <span>{t.editor.listModes.bullet}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBlock(block.id, { listStyle: 'numbered' })}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] ${
                          block.listStyle === 'numbered'
                            ? 'bg-[var(--doc-panel-bg)] text-[var(--doc-text-primary)] font-medium'
                            : 'text-[var(--doc-text-subtle)]'
                        }`}
                      >
                        <ListOrdered className="w-3 h-3" />
                        <span>{t.editor.listModes.numbered}</span>
                      </button>
                    </div>

                    <div className="space-y-1.5 pl-1">
                      {(block.items ?? ['']).map((item, itemIdx) => (
                        <div key={itemIdx} className="flex items-start gap-2.5 group/item">
                          <span
                            className="select-none text-sm mt-0.5 w-5 text-right shrink-0 tabular-nums"
                            style={{ color: accentHex }}
                          >
                            {block.listStyle === 'numbered' ? `${itemIdx + 1}.` : '•'}
                          </span>
                          <input
                            type="text"
                            data-block-field={`item-${itemIdx}`}
                            value={item}
                            onChange={(e) => {
                              const nextItems = [...(block.items ?? [])];
                              nextItems[itemIdx] = e.target.value;
                              updateBlock(block.id, { items: nextItems });
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const nextItems = [...(block.items ?? [])];
                                nextItems.splice(itemIdx + 1, 0, '');
                                updateBlock(block.id, { items: nextItems });
                              } else if (
                                e.key === 'Backspace' &&
                                item === '' &&
                                (block.items?.length ?? 0) > 1
                              ) {
                                e.preventDefault();
                                const nextItems = (block.items ?? []).filter((_, i) => i !== itemIdx);
                                updateBlock(block.id, { items: nextItems });
                              }
                            }}
                            placeholder={t.editor.placeholders.listItem}
                            className="flex-1 bg-transparent outline-none text-[var(--doc-text-primary)] placeholder:text-[var(--doc-text-subtle)]"
                          />
                          {(block.items?.length ?? 0) > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const nextItems = (block.items ?? []).filter((_, i) => i !== itemIdx);
                                updateBlock(block.id, { items: nextItems });
                              }}
                              className="no-print opacity-0 group-hover/item:opacity-100 text-xs text-[var(--doc-text-subtle)] hover:text-rose-400 px-1"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(block.id, { items: [...(block.items ?? []), ''] })
                        }
                        className="no-print ml-7 text-xs text-[var(--doc-text-subtle)] hover:text-[var(--doc-text-primary)] transition-colors"
                      >
                        + {t.editor.listModes.addItem}
                      </button>
                    </div>
                  </div>
                )}

                {block.type === 'table' && (() => {
                  const { headers, rows } = getTableParts(block);
                  const globalTableStyle = doc.settings.tableStyle ?? 'clean';
                  const globalDensity = doc.settings.tableDensity ?? 'normal';
                  const isStriped =
                    block.tableStriped !== undefined
                      ? block.tableStriped
                      : globalTableStyle === 'striped';
                  const isCompact =
                    block.tableCompact !== undefined
                      ? block.tableCompact
                      : globalDensity === 'compact';
                  const colAligns = block.tableAlign ?? headers.map(() => 'left' as const);
                  const cellPad = isCompact
                    ? 'px-2 py-1.5'
                    : globalDensity === 'spacious'
                    ? 'px-3.5 py-3.5'
                    : 'p-2.5';
                  const showVerticalLines = globalTableStyle !== 'modern';
                  const headerBg =
                    doc.settings.customTableHeaderHex && isValidHex(doc.settings.customTableHeaderHex)
                      ? hexToRgba(doc.settings.customTableHeaderHex, 0.22)
                      : accentTint;
                  const outerBorderWidth = globalTableStyle === 'bordered' ? '1.5px' : '1px';
                  const outerBorderColor =
                    globalTableStyle === 'bordered' ? calloutBorderColor : docTokens.hairline;

                  const cycleColumnAlign = () => {
                    const nextAlign = headers.map((_, ci) => {
                      const curr = colAligns[ci] ?? 'left';
                      if (ci === 0) return curr;
                      return curr === 'left' ? 'right' : curr === 'right' ? 'center' : 'left';
                    });
                    updateBlock(block.id, { tableAlign: nextAlign });
                  };

                  return (
                    <div className="print-avoid-break space-y-2">
                      <div
                        className="overflow-x-auto rounded-lg"
                        style={{ border: `${outerBorderWidth} solid ${outerBorderColor}` }}
                      >
                        <table className="w-full border-collapse text-sm tabular-nums">
                          <thead>
                            <tr className="font-semibold" style={{ backgroundColor: headerBg }}>
                              {headers.map((headerCell, cIdx) => {
                                const align = colAligns[cIdx] ?? 'left';
                                return (
                                  <th
                                    key={cIdx}
                                    className={`${cellPad} text-${align}`}
                                    style={
                                      showVerticalLines && cIdx > 0
                                        ? { borderLeft: `1px solid ${outerBorderColor}` }
                                        : undefined
                                    }
                                  >
                                    <input
                                      type="text"
                                      value={headerCell}
                                      onChange={(e) => {
                                        const nextHeaders = headers.map((h, ci) =>
                                          ci === cIdx ? e.target.value : h
                                        );
                                        updateBlock(block.id, { headers: nextHeaders, rows });
                                      }}
                                      style={{ textAlign: align }}
                                      className="w-full bg-transparent outline-none text-[var(--doc-text-primary)] font-semibold"
                                    />
                                  </th>
                                );
                              })}
                              <th className="no-print w-7" />
                            </tr>
                          </thead>
                          <tbody>
                            {rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="group/trow"
                                style={{
                                  borderTop: `1px solid ${outerBorderColor}`,
                                  backgroundColor:
                                    isStriped && rIdx % 2 === 1 ? docTokens.panelBg : undefined,
                                }}
                              >
                                {row.map((cell, cIdx) => {
                                  const align = colAligns[cIdx] ?? 'left';
                                  return (
                                    <td
                                      key={cIdx}
                                      className={cellPad}
                                      style={
                                        showVerticalLines && cIdx > 0
                                          ? { borderLeft: `1px solid ${outerBorderColor}` }
                                          : undefined
                                      }
                                    >
                                      <input
                                        type="text"
                                        value={cell}
                                        onChange={(e) => {
                                          const nextRows = rows.map((r, ri) =>
                                            ri === rIdx
                                              ? r.map((c, ci) => (ci === cIdx ? e.target.value : c))
                                              : r
                                          );
                                          updateBlock(block.id, { headers, rows: nextRows });
                                        }}
                                        style={{ textAlign: align }}
                                        className="w-full bg-transparent outline-none text-[var(--doc-text-primary)]"
                                      />
                                    </td>
                                  );
                                })}
                                <td className="no-print w-7 text-center">
                                  {rows.length > 1 && (
                                    <button
                                      type="button"
                                      title={t.editor.tableControls.removeRow}
                                      onClick={() =>
                                        updateBlock(block.id, {
                                          headers,
                                          rows: rows.filter((_, ri) => ri !== rIdx),
                                        })
                                      }
                                      className="opacity-0 group-hover/trow:opacity-100 text-xs text-[var(--doc-text-subtle)] hover:text-rose-400 px-1 transition-opacity"
                                    >
                                      ×
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="no-print flex flex-wrap items-center gap-1.5 text-xs text-[var(--doc-text-muted)]">
                        <button
                          type="button"
                          onClick={() => {
                            const cols = headers.length || 2;
                            updateBlock(block.id, {
                              headers,
                              rows: [...rows, Array(cols).fill('')],
                            });
                          }}
                          className="px-2 py-1 rounded border border-[var(--doc-hairline)] hover:opacity-80"
                        >
                          {t.editor.tableControls.addRow}
                        </button>
                        <button
                          type="button"
                          disabled={rows.length <= 1}
                          onClick={() =>
                            updateBlock(block.id, {
                              headers,
                              rows: rows.slice(0, -1),
                            })
                          }
                          className="px-2 py-1 rounded border border-[var(--doc-hairline)] hover:opacity-80 disabled:opacity-30"
                        >
                          {t.editor.tableControls.removeRow}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateBlock(block.id, {
                              headers: [...headers, `Col ${headers.length + 1}`],
                              rows: rows.map((r) => [...r, '']),
                              tableAlign: [...colAligns, 'left'],
                            })
                          }
                          className="px-2 py-1 rounded border border-[var(--doc-hairline)] hover:opacity-80"
                        >
                          {t.editor.tableControls.addCol}
                        </button>
                        <button
                          type="button"
                          disabled={headers.length <= 2}
                          onClick={() =>
                            updateBlock(block.id, {
                              headers: headers.slice(0, -1),
                              rows: rows.map((r) => r.slice(0, -1)),
                              tableAlign: colAligns.slice(0, -1),
                            })
                          }
                          className="px-2 py-1 rounded border border-[var(--doc-hairline)] hover:opacity-80 disabled:opacity-30"
                        >
                          {t.editor.tableControls.removeCol}
                        </button>

                        <span className="mx-1 text-[var(--doc-text-subtle)]">·</span>

                        <button
                          type="button"
                          onClick={() => updateBlock(block.id, { tableStriped: !isStriped })}
                          className={`px-2 py-1 rounded border transition-colors ${
                            isStriped
                              ? 'border-[var(--ui-accent)]/60 text-[var(--doc-text-primary)]'
                              : 'border-[var(--doc-hairline)] hover:opacity-80'
                          }`}
                          style={isStriped ? { backgroundColor: accentTint } : undefined}
                        >
                          {t.editor.tableControls.striped}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBlock(block.id, { tableCompact: !isCompact })}
                          className={`px-2 py-1 rounded border transition-colors ${
                            isCompact
                              ? 'border-[var(--ui-accent)]/60 text-[var(--doc-text-primary)]'
                              : 'border-[var(--doc-hairline)] hover:opacity-80'
                          }`}
                          style={isCompact ? { backgroundColor: accentTint } : undefined}
                        >
                          {t.editor.tableControls.compact}
                        </button>
                        <button
                          type="button"
                          onClick={cycleColumnAlign}
                          className="px-2 py-1 rounded border border-[var(--doc-hairline)] hover:opacity-80"
                        >
                          {t.editor.tableControls.alignCols}
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {block.type === 'divider' && (
                  <div className="py-3">
                    <hr style={{ border: 'none', borderTop: `1px solid ${docTokens.hairline}` }} />
                  </div>
                )}

                {block.type === 'columns' && (
                  <div className="print-avoid-break space-y-2">
                    <div className="no-print flex items-center gap-1 opacity-0 group-hover/block:opacity-100 focus-within:opacity-100 transition-opacity">
                      {(
                        [
                          { id: '30-70', label: t.editor.columnsControls.ratio3070 },
                          { id: '40-60', label: t.editor.columnsControls.ratio4060 },
                          { id: '50-50', label: t.editor.columnsControls.ratio5050 },
                        ] as { id: ColumnRatio; label: string }[]
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => updateBlock(block.id, { columnRatio: r.id })}
                          className={`px-2 py-0.5 rounded text-[11px] whitespace-nowrap ${
                            (block.columnRatio ?? '30-70') === r.id
                              ? 'bg-[var(--doc-panel-bg)] text-[var(--doc-text-primary)] font-medium'
                              : 'text-[var(--doc-text-subtle)]'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>

                    <div
                      className="grid grid-cols-1 md:grid-cols-12 gap-4 rounded-lg p-4"
                      style={{
                        backgroundColor: docTokens.panelBg,
                        border: `1px solid ${docTokens.hairline}`,
                      }}
                    >
                      <div
                        className={`${
                          (block.columnRatio ?? '30-70') === '30-70'
                            ? 'md:col-span-4'
                            : block.columnRatio === '40-60'
                            ? 'md:col-span-5'
                            : 'md:col-span-6'
                        } md:pr-4 space-y-2`}
                        style={{ borderRight: `1px solid ${docTokens.hairline}` }}
                      >
                        <input
                          type="text"
                          value={block.leftTitle ?? ''}
                          onChange={(e) => updateBlock(block.id, { leftTitle: e.target.value })}
                          className="w-full bg-transparent outline-none text-xs font-semibold tracking-wide"
                          style={{ color: accentHex }}
                        />
                        <AutoGrowTextarea
                          value={block.leftContent ?? ''}
                          dataField="leftContent"
                          onChange={(val) => updateBlock(block.id, { leftContent: val })}
                          placeholder={t.editor.columnsControls.cuesPlaceholder}
                          className="text-[0.92em] text-[var(--doc-text-muted)]"
                        />
                      </div>

                      <div
                        className={`${
                          (block.columnRatio ?? '30-70') === '30-70'
                            ? 'md:col-span-8'
                            : block.columnRatio === '40-60'
                            ? 'md:col-span-7'
                            : 'md:col-span-6'
                        } space-y-2`}
                      >
                        <input
                          type="text"
                          value={block.rightTitle ?? ''}
                          onChange={(e) => updateBlock(block.id, { rightTitle: e.target.value })}
                          className="w-full bg-transparent outline-none text-xs font-semibold tracking-wide"
                          style={{ color: accentHex }}
                        />
                        <AutoGrowTextarea
                          value={block.rightContent ?? ''}
                          dataField="rightContent"
                          onChange={(val) => updateBlock(block.id, { rightContent: val })}
                          placeholder={t.editor.columnsControls.notesPlaceholder}
                          className="text-[0.96em] text-[var(--doc-text-primary)]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {block.type === 'quiz' && (() => {
                  const qs = block.quizQuestions ?? [];
                  return (
                    <div
                      className="print-avoid-break rounded-xl p-4 sm:p-5 space-y-3"
                      style={{
                        backgroundColor: docTokens.panelBg,
                        border: `1px solid ${docTokens.hairline}`,
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <ListChecks className="w-4 h-4 shrink-0" style={{ color: accentHex }} />
                          <input
                            type="text"
                            value={block.quizTitle ?? ''}
                            onChange={(e) => updateBlock(block.id, { quizTitle: e.target.value })}
                            placeholder={t.quizModal.quizTitleLabel}
                            className="bg-transparent outline-none font-semibold text-sm text-[var(--doc-text-primary)] w-full"
                          />
                        </div>

                        <div className="no-print flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-[var(--doc-text-subtle)] px-2 py-0.5 rounded border border-[var(--doc-hairline)]">
                            {qs.length} {t.quizModal.questionsUnit}
                          </span>
                          {onOpenQuizModal && (
                            <button
                              type="button"
                              onClick={() => onOpenQuizModal(block.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all hover:opacity-90"
                              style={{
                                backgroundColor: '#8FB996',
                                color: '#091118',
                              }}
                            >
                              <Play className="w-3 h-3" />
                              <span>{t.quizModal.launchInteractive}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {qs.slice(0, 4).map((q, qIdx) => (
                          <div
                            key={q.id}
                            className="rounded-lg p-3 space-y-1.5"
                            style={{ border: `1px solid ${docTokens.hairline}` }}
                          >
                            <div className="text-xs font-semibold text-[var(--doc-text-primary)]">
                              {qIdx + 1}. {q.question}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-[var(--doc-text-muted)]">
                              {q.options.map((opt, oIdx) => (
                                <div key={oIdx} className="flex items-center gap-1.5">
                                  <span
                                    className="w-4 h-4 rounded text-[10px] font-mono flex items-center justify-center shrink-0"
                                    style={{
                                      border: `1px solid ${docTokens.hairline}`,
                                      color: oIdx === q.correctIndex ? accentHex : undefined,
                                    }}
                                  >
                                    {String.fromCharCode(65 + oIdx)}
                                  </span>
                                  <span className="truncate">{opt}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                        {qs.length > 4 && (
                          <div className="text-[11px] text-[var(--doc-text-subtle)]">
                            +{qs.length - 4} {t.quizModal.questionsUnit}…
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {block.type === 'code' && (() => {
                  const codeLang = block.codeLanguage || 'typescript';
                  const isEditing = Boolean(editingCodeBlockIds[block.id]);
                  const isWrapped = Boolean(wrappedCodeBlockIds[block.id]);
                  const codeLines = (block.content ?? '').replace(/\r\n/g, '\n').split('\n');

                  return (
                    <div className="print-avoid-break rounded-xl overflow-hidden border border-[#8FB996]/30 bg-[#0A0F17] text-[#E6EDF5] shadow-md">
                      {/* Code Block Header */}
                      <div className="no-print px-3.5 py-2 border-b border-white/10 bg-[#0F1622] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Code2 className="w-3.5 h-3.5 text-[#8FB996] shrink-0" />
                          <input
                            type="text"
                            value={block.codeFilename ?? ''}
                            onChange={(e) => updateBlock(block.id, { codeFilename: e.target.value })}
                            placeholder={t.codeViewerModal.untitledSnippet}
                            className="bg-transparent outline-none text-xs font-mono text-[#E6EDF5] placeholder:text-white/35 w-32 sm:w-44"
                          />
                          <select
                            value={codeLang}
                            onChange={(e) => updateBlock(block.id, { codeLanguage: e.target.value })}
                            className="px-2 py-0.5 rounded bg-white/5 border border-white/15 text-[11px] font-mono text-[#8FB996] outline-none"
                          >
                            {CODE_LANGUAGES.map((l) => (
                              <option key={l.id} value={l.id} className="bg-[#0F1622] text-[#E6EDF5]">
                                {l.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingCodeBlockIds((prev) => ({ ...prev, [block.id]: !isEditing }))
                            }
                            className={`px-2 py-1 rounded text-[11px] flex items-center gap-1 transition-colors ${
                              isEditing ? 'bg-[#8FB996] text-[#091118] font-semibold' : 'text-white/70 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            {isEditing ? <Eye className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
                            <span>{isEditing ? t.codeViewerModal.viewBtn : t.codeViewerModal.editBtn}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setWrappedCodeBlockIds((prev) => ({ ...prev, [block.id]: !isWrapped }))
                            }
                            className={`p-1 rounded transition-colors ${
                              isWrapped ? 'bg-[#8FB996]/20 text-[#8FB996]' : 'text-white/65 hover:text-white hover:bg-white/10'
                            }`}
                            title={t.codeViewerModal.wrapBtn}
                          >
                            <WrapText className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(block.content ?? '');
                              setCopiedCodeBlockId(block.id);
                              setTimeout(() => setCopiedCodeBlockId(null), 1600);
                            }}
                            className="p-1 rounded text-white/65 hover:text-white hover:bg-white/10 transition-colors"
                            title={t.codeViewerModal.copyBtn}
                          >
                            {copiedCodeBlockId === block.id ? (
                              <Check className="w-3.5 h-3.5 text-[#8FB996]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const ext = getExtensionForLanguage(codeLang);
                              const name = block.codeFilename?.trim() || `snippet.${ext}`;
                              downloadFile(name, block.content ?? '', 'text/plain;charset=utf-8');
                            }}
                            className="p-1 rounded text-white/65 hover:text-white hover:bg-white/10 transition-colors"
                            title={t.codeViewerModal.downloadBtn}
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>

                          {onOpenCodeViewer && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenCodeViewer({
                                  blockId: block.id,
                                  filename: block.codeFilename,
                                  language: codeLang,
                                  code: block.content ?? '',
                                })
                              }
                              className="px-2 py-1 rounded bg-[#8FB996]/15 border border-[#8FB996]/35 hover:bg-[#8FB996]/25 text-[11px] font-medium text-[#8FB996] flex items-center gap-1 transition-colors"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Mozart</span>
                              <Maximize2 className="w-3 h-3 ml-0.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Code Surface */}
                      {isEditing ? (
                        <textarea
                          rows={Math.min(18, Math.max(4, codeLines.length + 1))}
                          value={block.content ?? ''}
                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                          spellCheck={false}
                          className="w-full p-4 bg-[#0A0F17] text-[#E6EDF5] font-mono text-[12.5px] leading-[1.6] outline-none resize-y"
                        />
                      ) : (
                        <div className="p-3.5 overflow-x-auto font-mono text-[12px] leading-[1.6]">
                          <div className="hidden print:block text-[10px] text-[#8FB996] mb-1">
                            {block.codeFilename || getLanguageLabel(codeLang)}
                          </div>
                          {codeLines.map((line, lIdx) => {
                            const tokens = tokenizeCodeLine(line, codeLang);
                            return (
                              <div key={lIdx} className="flex items-start gap-3">
                                <span className="w-7 shrink-0 select-none text-right text-[10.5px] text-[#556377] tabular-nums">
                                  {lIdx + 1}
                                </span>
                                <span
                                  className={`flex-1 ${
                                    isWrapped ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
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
                  );
                })()}

                {block.type === 'image' && (() => {
                  const widthPct = Math.max(25, Math.min(100, block.imageWidthPct ?? 85));
                  const isOcrBusy = ocrBusyImageBlockId === block.id;

                  const handleSelectBlockImage = async (file: File) => {
                    try {
                      const processed = await fileToProcessedImage(file, 1600);
                      updateBlock(block.id, {
                        imageDataUrl: processed.dataUrl,
                        imageAlt: file.name,
                        imageCaption:
                          block.imageCaption || file.name.replace(/\.[^.]+$/, ''),
                      });
                    } catch {
                      // Ignore malformed image silently
                    }
                  };

                  const handleExtractOcrBelow = async () => {
                    if (!block.imageDataUrl || isOcrBusy) return;
                    setOcrBusyImageBlockId(block.id);
                    setOcrProgressImageBlock(5);
                    try {
                      const res = await runLocalOcrOnImageSource(
                        block.imageDataUrl,
                        getDefaultOcrLang(lang),
                        (pct) => setOcrProgressImageBlock(pct)
                      );
                      const extractedBlocks = buildStructuredBlocksFromOcrText(res.text);
                      onChangeDocument((prev) => {
                        const curIdx = prev.blocks.findIndex((b) => b.id === block.id);
                        if (curIdx === -1) return prev;
                        const next = [...prev.blocks];
                        next.splice(curIdx + 1, 0, ...extractedBlocks);
                        return { ...prev, updatedAt: new Date().toISOString(), blocks: next };
                      });
                    } finally {
                      setOcrBusyImageBlockId(null);
                      setOcrProgressImageBlock(0);
                    }
                  };

                  return (
                    <figure
                      className="print-avoid-break rounded-xl p-3 space-y-2.5"
                      style={{
                        border: `1px solid ${docTokens.hairline}`,
                        backgroundColor: docTokens.panelBg,
                      }}
                    >
                      {/* Controls Bar */}
                      <div className="no-print flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5" style={{ color: accentHex }} />
                          <span className="font-medium text-[var(--doc-text-muted)]">
                            {t.editor.blockTypes.image}
                          </span>
                          {block.imageDataUrl && (
                            <>
                              <span className="text-[var(--doc-text-subtle)]">·</span>
                              {[35, 60, 85, 100].map((pct) => (
                                <button
                                  key={pct}
                                  type="button"
                                  onClick={() => updateBlock(block.id, { imageWidthPct: pct })}
                                  className={`px-1.5 py-0.5 rounded border text-[10px] tabular-nums transition-colors ${
                                    Math.abs(widthPct - pct) <= 4
                                      ? 'font-semibold text-[var(--doc-text-primary)]'
                                      : 'text-[var(--doc-text-muted)]'
                                  }`}
                                  style={{
                                    borderColor:
                                      Math.abs(widthPct - pct) <= 4 ? accentHex : docTokens.hairline,
                                    backgroundColor:
                                      Math.abs(widthPct - pct) <= 4 ? accentTint : 'transparent',
                                  }}
                                >
                                  {pct}%
                                </button>
                              ))}
                              <input
                                type="range"
                                min={25}
                                max={100}
                                value={widthPct}
                                onChange={(e) =>
                                  updateBlock(block.id, { imageWidthPct: Number(e.target.value) })
                                }
                                className="w-20 accent-[#8FB996] cursor-pointer"
                              />
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <label
                            className="cursor-pointer px-2 py-1 rounded border text-[11px] text-[var(--doc-text-muted)] hover:text-[var(--doc-text-primary)] transition-colors flex items-center gap-1"
                            style={{ borderColor: docTokens.hairline }}
                          >
                            <Upload className="w-3 h-3" style={{ color: accentHex }} />
                            <span>
                              {block.imageDataUrl
                                ? t.converterModal.imageReplaceBtn
                                : t.converterModal.imageUploadBtn}
                            </span>
                            <input
                              type="file"
                              accept={IMAGE_ONLY_ACCEPT}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void handleSelectBlockImage(file);
                                e.target.value = '';
                              }}
                              className="hidden"
                            />
                          </label>

                          {block.imageDataUrl && (
                            <button
                              type="button"
                              disabled={isOcrBusy}
                              onClick={() => void handleExtractOcrBelow()}
                              className="px-2 py-1 rounded border text-[11px] font-medium transition-colors flex items-center gap-1 disabled:opacity-50"
                              style={{
                                borderColor: hexToRgba(accentHex, 0.45),
                                backgroundColor: accentTint,
                                color: accentHex,
                              }}
                            >
                              {isOcrBusy ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <ScanText className="w-3 h-3" />
                              )}
                              <span>
                                {isOcrBusy
                                  ? `${ocrProgressImageBlock}%`
                                  : t.converterModal.imageBlockOcrBtn}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Image Frame or Empty Upload Target */}
                      {block.imageDataUrl ? (
                        <div className="flex justify-center">
                          <img
                            src={block.imageDataUrl}
                            alt={block.imageAlt || block.imageCaption || 'Image'}
                            style={{ width: `${widthPct}%` }}
                            className="max-w-full h-auto rounded-lg object-contain shadow-sm"
                          />
                        </div>
                      ) : (
                        <label
                          className="no-print py-8 px-4 rounded-lg border border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer text-xs text-[var(--doc-text-muted)] hover:text-[var(--doc-text-primary)] transition-colors"
                          style={{ borderColor: docTokens.hairline }}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const file = e.dataTransfer.files?.[0];
                            if (file) void handleSelectBlockImage(file);
                          }}
                        >
                          <Upload className="w-5 h-5" style={{ color: accentHex }} />
                          <span>{t.converterModal.imageBlockEmpty}</span>
                          <input
                            type="file"
                            accept={IMAGE_ONLY_ACCEPT}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleSelectBlockImage(file);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                      )}

                      {/* Editable Caption & Annotation Notes */}
                      <div className="space-y-1 pt-1">
                        <input
                          type="text"
                          value={block.imageCaption ?? ''}
                          onChange={(e) => updateBlock(block.id, { imageCaption: e.target.value })}
                          placeholder={t.converterModal.imageCaptionPlaceholder}
                          className="w-full text-center bg-transparent outline-none text-xs italic text-[var(--doc-text-muted)] placeholder:text-[var(--doc-text-subtle)]"
                        />
                        <AutoGrowTextarea
                          value={block.imageNotes ?? ''}
                          onChange={(val) => updateBlock(block.id, { imageNotes: val })}
                          placeholder={t.converterModal.imageNotesPlaceholder}
                          className="text-xs text-[var(--doc-text-primary)] leading-relaxed pt-1"
                        />
                      </div>
                    </figure>
                  );
                })()}
              </div>
            );
          })}
        </div>

        {/* Add Block Picker */}
        <div
          className="no-print relative z-10 mt-8 pt-6"
          style={{ borderTop: `1px solid ${docTokens.hairline}` }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAddMenuOpen((v) => !v)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium text-[var(--doc-text-primary)] transition-colors whitespace-nowrap"
              style={{
                border: `1px solid ${docTokens.hairline}`,
                backgroundColor: docTokens.panelBg,
              }}
            >
              <Plus className="w-3.5 h-3.5" style={{ color: accentHex }} />
              <span>{t.editor.addBlock}</span>
            </button>

            {addMenuOpen && (
              <div className="flex flex-wrap items-center gap-1.5">
                {blockCatalog.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => appendBlock(item.type)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-[var(--doc-text-muted)] hover:text-[var(--doc-text-primary)] transition-colors whitespace-nowrap"
                    style={{
                      border: `1px solid ${docTokens.hairline}`,
                      backgroundColor: docTokens.panelBg,
                    }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Running Footer */}
        {hasRunningFooter && (
          <div
            className="relative z-10 mt-8 pt-3 flex items-center justify-between gap-4 text-[11px] text-[var(--doc-text-subtle)]"
            style={{ borderTop: `1px solid ${docTokens.hairline}` }}
          >
            <span className="truncate">{doc.settings.footerText || ''}</span>
            {doc.settings.showPageNumber && (
              <span className="shrink-0 font-mono tabular-nums">
                {t.editor.pageLabel} 1 / 1
              </span>
            )}
          </div>
        )}
      </article>
    </div>
  );
};
