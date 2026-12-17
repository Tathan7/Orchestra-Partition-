/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Clock,
  Code2,
  Cpu,
  Download,
  FileText,
  HelpCircle,
  Layers,
  ListChecks,
  Menu,
  Moon,
  Music2,
  PanelLeftOpen,
  PanelRightOpen,
  Plus,
  RotateCcw,
  ScanText,
  Settings,
  SlidersHorizontal,
  Terminal,
  X,
} from 'lucide-react';
import { AIConnectorModal } from './components/AIConnectorModal';
import { CodeViewerModal, CodeViewerTarget } from './components/CodeViewerModal';
import { ConductorView } from './components/ConductorView';
import { DocumentEditor } from './components/DocumentEditor';
import { ExportModal } from './components/ExportModal';
import { FileConverterModal, FileConverterTab } from './components/FileConverterModal';
import { ImportExportModal } from './components/ImportExportModal';
import { LandingGate } from './components/LandingGate';
import { LibrarySidebar } from './components/LibrarySidebar';
import { MacTerminal, PartitionSDKInterface } from './components/MacTerminal';
import { MozartDrawer } from './components/MozartDrawer';
import { PartitionLogo } from './components/PartitionLogo';
import { PdfImagesIcon } from './components/PdfImagesIcon';
import { QuizStudioModal } from './components/QuizStudioModal';
import { SettingsModal } from './components/SettingsModal';
import { SnapshotsModal } from './components/SnapshotsModal';
import { SpatialBackdrop } from './components/SpatialBackdrop';
import { StyleInspector } from './components/StyleInspector';
import { TemplateModal } from './components/TemplateModal';
import { AIConnectorPreset, TutorialModal } from './components/TutorialModal';
import { WelcomeScreen } from './components/WelcomeScreen';
import { MAESTRO_APP_URL } from './config/orchestra';
import {
  createDocumentFromTemplate,
  createEmptyWorkspace,
  DEFAULT_DOCUMENT_SETTINGS,
  STYLE_PRESET_DEFAULTS,
  uid,
} from './data/templates';
import { TRANSLATIONS } from './i18n/translations';
import {
  AIConfig,
  AppThemeMode,
  CustomThemePreset,
  DocumentSettings,
  DocumentSnapshot,
  DocumentStylePreset,
  Language,
  MozartUndoEntry,
  PartitionBlock,
  PartitionDocument,
  PartitionFolder,
  QuizDifficulty,
  QuizQuestion,
  TemplateId,
} from './types/partition';
import { DEFAULT_AI_CONFIG, normalizeCloudBaseUrl } from './utils/aiClient';
import { exportAsPartitionJson } from './utils/exporters';
import { countDocumentWords } from './utils/mozartEngine';

const STORAGE_KEYS = {
  WORKSPACE: 'orchestra_partition_workspace_v2',
  AI_CONFIG: 'orchestra_partition_ai_v1',
  CUSTOM_THEMES: 'orchestra_partition_themes_v1',
  MAESTRO_URL: 'orchestra_partition_maestro_url_v1',
  SNAPSHOTS: 'orchestra_partition_snapshots_v1',
  SKIP_LANDING: 'orchestra_partition_skip_landing_v1',
} as const;

interface StoredWorkspace {
  folders: PartitionFolder[];
  documents: PartitionDocument[];
  activeDocumentId: string | null;
  themeMode: AppThemeMode;
  language: Language;
  customCss: string;
}

function loadInitialWorkspace(): StoredWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WORKSPACE);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredWorkspace>;
      if (Array.isArray(parsed.documents)) {
        const docs = parsed.documents;
        const activeId =
          parsed.activeDocumentId && docs.some((d) => d.id === parsed.activeDocumentId)
            ? parsed.activeDocumentId
            : null;
        return {
          folders: Array.isArray(parsed.folders) ? parsed.folders : [],
          documents: docs,
          activeDocumentId: activeId,
          themeMode: parsed.themeMode === 'paper' ? 'paper' : 'night',
          language: parsed.language === 'en' || parsed.language === 'zh' ? parsed.language : 'fr',
          customCss: typeof parsed.customCss === 'string' ? parsed.customCss : '',
        };
      }
    }
  } catch {
    // Fallback to clean empty workspace
  }
  const empty = createEmptyWorkspace();
  return {
    folders: empty.folders,
    documents: empty.documents,
    activeDocumentId: empty.activeDocumentId,
    themeMode: 'night',
    language: 'fr',
    customCss: '',
  };
}

function loadInitialAIConfig(): AIConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AI_CONFIG);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AIConfig>;
      const merged: AIConfig = {
        ...DEFAULT_AI_CONFIG,
        ...parsed,
        cloudApiKey: typeof parsed.cloudApiKey === 'string' ? parsed.cloudApiKey.trim() : '',
      };
      return {
        ...merged,
        cloudBaseUrl: normalizeCloudBaseUrl(merged.cloudProvider, merged.cloudBaseUrl),
      };
    }
  } catch {
    // Fallback
  }
  return DEFAULT_AI_CONFIG;
}

function loadInitialCustomThemes(): CustomThemePreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_THEMES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback
  }
  return [];
}

function loadInitialMaestroUrl(): string {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MAESTRO_URL);
    if (raw && raw.trim()) {
      const cleaned = raw.trim();
      if (
        cleaned === 'https://maestro.orchestra.app' ||
        cleaned === 'https://maestro.orchestra.app/'
      ) {
        return MAESTRO_APP_URL;
      }
      return cleaned;
    }
  } catch {
    // Fallback
  }
  return MAESTRO_APP_URL;
}

function loadInitialSnapshots(): DocumentSnapshot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SNAPSHOTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Fallback
  }
  return [];
}

function loadInitialSkipLanding(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.SKIP_LANDING) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const initial = useMemo(() => loadInitialWorkspace(), []);

  const [folders, setFolders] = useState<PartitionFolder[]>(initial.folders);
  const [documents, setDocuments] = useState<PartitionDocument[]>(initial.documents);
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(initial.activeDocumentId);
  const [themeMode, setThemeMode] = useState<AppThemeMode>(initial.themeMode);
  const [language, setLanguage] = useState<Language>(initial.language);
  const [customCss, setCustomCss] = useState<string>(initial.customCss);
  const [aiConfig, setAiConfig] = useState<AIConfig>(() => loadInitialAIConfig());
  const [customThemes, setCustomThemes] = useState<CustomThemePreset[]>(() =>
    loadInitialCustomThemes()
  );
  const [maestroUrl, setMaestroUrl] = useState<string>(() => loadInitialMaestroUrl());
  const [snapshots, setSnapshots] = useState<DocumentSnapshot[]>(() => loadInitialSnapshots());
  const [skipLandingOnStartup, setSkipLandingOnStartup] = useState<boolean>(() =>
    loadInitialSkipLanding()
  );
  const [landingOpen, setLandingOpen] = useState<boolean>(() => !loadInitialSkipLanding());

  // Workspace view & Mozart Undo / Shimmer FX
  const [viewMode, setViewMode] = useState<'sheet' | 'conductor'>('sheet');
  const [focusBlockId, setFocusBlockId] = useState<string | null>(null);
  const [mozartUndoStack, setMozartUndoStack] = useState<MozartUndoEntry[]>([]);
  const [mozartBanner, setMozartBanner] = useState<{ docId: string; label: string } | null>(null);
  const [mozartShimmerBlockIds, setMozartShimmerBlockIds] = useState<string[]>([]);
  const [mozartPulse, setMozartPulse] = useState<boolean>(false);

  // Panels & Modals
  const [leftOpen, setLeftOpen] = useState<boolean>(true);
  const [rightOpen, setRightOpen] = useState<boolean>(true);
  const [toolsMenuOpen, setToolsMenuOpen] = useState<boolean>(false);
  const [templateModalOpen, setTemplateModalOpen] = useState<boolean>(false);
  const [terminalOpen, setTerminalOpen] = useState<boolean>(false);
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [aiPreset, setAiPreset] = useState<AIConnectorPreset | null>(null);
  const [ioModalOpen, setIoModalOpen] = useState<boolean>(false);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [snapshotsModalOpen, setSnapshotsModalOpen] = useState<boolean>(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState<boolean>(false);
  const [tutorialModalOpen, setTutorialModalOpen] = useState<boolean>(false);
  const [converterModalOpen, setConverterModalOpen] = useState<boolean>(false);
  const [converterInitialTab, setConverterInitialTab] = useState<FileConverterTab>('merge');
  const [preloadedOcrFile, setPreloadedOcrFile] = useState<File | null>(null);
  const [quizModalOpen, setQuizModalOpen] = useState<boolean>(false);
  const [quizTargetBlockId, setQuizTargetBlockId] = useState<string | null>(null);
  const [codeViewerOpen, setCodeViewerOpen] = useState<boolean>(false);
  const [codeViewerTarget, setCodeViewerTarget] = useState<CodeViewerTarget | null>(null);

  const toolsMenuRef = useRef<HTMLDivElement>(null);
  const shimmerTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const t = TRANSLATIONS[language];

  const activeDoc = useMemo(
    () => (activeDocumentId ? documents.find((d) => d.id === activeDocumentId) ?? null : null),
    [documents, activeDocumentId]
  );

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'night') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = language;
  }, [themeMode, language]);

  // Persist workspace to localStorage
  useEffect(() => {
    const snapshot: StoredWorkspace = {
      folders,
      documents,
      activeDocumentId: activeDoc?.id ?? null,
      themeMode,
      language,
      customCss,
    };
    try {
      localStorage.setItem(STORAGE_KEYS.WORKSPACE, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [folders, documents, activeDoc?.id, themeMode, language, customCss]);

  // Persist AI config
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.AI_CONFIG, JSON.stringify(aiConfig));
    } catch {
      // Ignore
    }
  }, [aiConfig]);

  // Persist custom PAO themes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_THEMES, JSON.stringify(customThemes));
    } catch {
      // Ignore
    }
  }, [customThemes]);

  // Persist Maestro OS URL
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MAESTRO_URL, maestroUrl);
    } catch {
      // Ignore
    }
  }, [maestroUrl]);

  // Persist Document Snapshots (Time-Machine)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SNAPSHOTS, JSON.stringify(snapshots));
    } catch {
      // Ignore storage quota gracefully
    }
  }, [snapshots]);

  // Persist Landing Gate preference
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SKIP_LANDING, skipLandingOnStartup ? '1' : '0');
    } catch {
      // Ignore
    }
  }, [skipLandingOnStartup]);

  // Inject custom CSS from Terminal SDK
  useEffect(() => {
    const styleId = 'partition-sdk-custom-css';
    let el = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement('style');
      el.id = styleId;
      document.head.appendChild(el);
    }
    el.textContent = customCss;
  }, [customCss]);

  // Close Tools dropdown on outside click
  useEffect(() => {
    if (!toolsMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(e.target as Node)) {
        setToolsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [toolsMenuOpen]);

  const updateActiveDocument = useCallback(
    (updater: (prev: PartitionDocument) => PartitionDocument) => {
      if (!activeDoc) return;
      const targetId = activeDoc.id;
      setDocuments((prevDocs) =>
        prevDocs.map((d) => (d.id === targetId ? updater(d) : d))
      );
    },
    [activeDoc]
  );

  const createSnapshotForDoc = useCallback(
    (targetDoc: PartitionDocument, name: string, isAuto = false) => {
      const cloned = JSON.parse(JSON.stringify(targetDoc)) as PartitionDocument;
      const entry: DocumentSnapshot = {
        id: uid('snp'),
        documentId: targetDoc.id,
        name: name.trim() || new Date().toLocaleTimeString(),
        createdAt: new Date().toISOString(),
        wordCount: countDocumentWords(cloned),
        isAuto,
        document: cloned,
      };
      setSnapshots((prev) => [entry, ...prev].slice(0, 30));
    },
    []
  );

  const handleMozartApplyDocument = useCallback(
    (nextDoc: PartitionDocument, label: string) => {
      const targetDoc =
        (activeDoc && activeDoc.id === nextDoc.id ? activeDoc : null) ??
        documents.find((d) => d.id === nextDoc.id);
      if (!targetDoc) return;

      const oldMap = new Map(targetDoc.blocks.map((b) => [b.id, b]));
      let changedIds = nextDoc.blocks
        .filter((b) => {
          const old = oldMap.get(b.id);
          return !old || JSON.stringify(old) !== JSON.stringify(b);
        })
        .map((b) => b.id);
      if (changedIds.length === 0 && nextDoc.blocks.length > 0) {
        changedIds = [nextDoc.blocks[0].id];
      }

      const previousClone = JSON.parse(JSON.stringify(targetDoc)) as PartitionDocument;
      createSnapshotForDoc(previousClone, `Mozart · ${label}`, true);
      setMozartUndoStack((prev) =>
        [...prev, { docId: targetDoc.id, label, previousDoc: previousClone }].slice(-25)
      );
      setDocuments((prevDocs) =>
        prevDocs.map((d) => (d.id === targetDoc.id ? nextDoc : d))
      );
      setMozartBanner({ docId: targetDoc.id, label });

      if (shimmerTimerRef.current) window.clearTimeout(shimmerTimerRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
      setMozartShimmerBlockIds(changedIds);
      setMozartPulse(true);
      shimmerTimerRef.current = window.setTimeout(() => {
        setMozartShimmerBlockIds([]);
      }, 1300);
      pulseTimerRef.current = window.setTimeout(() => {
        setMozartPulse(false);
      }, 1250);
    },
    [activeDoc, documents, createSnapshotForDoc]
  );

  const handleUndoMozart = useCallback(() => {
    const targetDocId = activeDoc?.id ?? mozartBanner?.docId;
    if (!targetDocId) return;

    let poppedEntry: MozartUndoEntry | undefined;
    const remaining: MozartUndoEntry[] = [];
    for (let i = mozartUndoStack.length - 1; i >= 0; i--) {
      const item = mozartUndoStack[i];
      if (!poppedEntry && item.docId === targetDocId) {
        poppedEntry = item;
      } else {
        remaining.unshift(item);
      }
    }
    if (!poppedEntry) return;

    const restored = poppedEntry.previousDoc;
    setDocuments((prevDocs) =>
      prevDocs.map((d) => (d.id === restored.id ? restored : d))
    );
    setMozartUndoStack(remaining);
    const nextForDoc = [...remaining].reverse().find((e) => e.docId === targetDocId);
    setMozartBanner(nextForDoc ? { docId: targetDocId, label: nextForDoc.label } : null);
  }, [activeDoc?.id, mozartBanner?.docId, mozartUndoStack]);

  // Global Ctrl+Z / Cmd+Z undo for Mozart edits when focus isn't inside a text input
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        if (!mozartBanner || !activeDoc || mozartBanner.docId !== activeDoc.id) return;
        const activeEl = document.activeElement as HTMLElement | null;
        const tag = activeEl?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || activeEl?.isContentEditable) {
          return;
        }
        e.preventDefault();
        handleUndoMozart();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [mozartBanner, activeDoc, handleUndoMozart]);

  const handleRestoreFullSnapshot = useCallback(
    (snap: DocumentSnapshot) => {
      const targetDoc = documents.find((d) => d.id === snap.documentId);
      if (!targetDoc) return;
      const previousClone = JSON.parse(JSON.stringify(targetDoc)) as PartitionDocument;
      setMozartUndoStack((prev) =>
        [
          ...prev,
          { docId: targetDoc.id, label: snap.name, previousDoc: previousClone },
        ].slice(-25)
      );
      const restored = JSON.parse(JSON.stringify(snap.document)) as PartitionDocument;
      restored.id = snap.documentId;
      restored.updatedAt = new Date().toISOString();
      setDocuments((prevDocs) =>
        prevDocs.map((d) => (d.id === snap.documentId ? restored : d))
      );
      setMozartBanner({ docId: snap.documentId, label: snap.name });
    },
    [documents]
  );

  const handleRestoreSingleBlock = useCallback(
    (block: PartitionBlock, targetIndex: number) => {
      if (!activeDoc) return;
      const previousClone = JSON.parse(JSON.stringify(activeDoc)) as PartitionDocument;
      setMozartUndoStack((prev) =>
        [
          ...prev,
          { docId: activeDoc.id, label: t.snapshots.restoreBlock, previousDoc: previousClone },
        ].slice(-25)
      );
      const clonedBlock = JSON.parse(JSON.stringify(block)) as PartitionBlock;
      updateActiveDocument((prev) => {
        const exists = prev.blocks.some((b) => b.id === clonedBlock.id);
        const nextBlocks = exists
          ? prev.blocks.map((b) => (b.id === clonedBlock.id ? clonedBlock : b))
          : [
              ...prev.blocks.slice(0, Math.min(Math.max(0, targetIndex), prev.blocks.length)),
              clonedBlock,
              ...prev.blocks.slice(Math.min(Math.max(0, targetIndex), prev.blocks.length)),
            ];
        return {
          ...prev,
          updatedAt: new Date().toISOString(),
          blocks: nextBlocks,
        };
      });
      setMozartBanner({ docId: activeDoc.id, label: t.snapshots.restoreBlock });
    },
    [activeDoc, updateActiveDocument, t.snapshots.restoreBlock]
  );

  const handleDeleteSnapshot = useCallback((snapshotId: string) => {
    setSnapshots((prev) => prev.filter((s) => s.id !== snapshotId));
  }, []);

  const handleUpdateSettings = useCallback(
    (patch: Partial<DocumentSettings>) => {
      updateActiveDocument((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        settings: { ...prev.settings, ...patch },
      }));
    },
    [updateActiveDocument]
  );

  const handleApplyStylePreset = (preset: DocumentStylePreset) => {
    if (!activeDoc) return;
    const defaults = STYLE_PRESET_DEFAULTS[preset];
    handleUpdateSettings(defaults);
  };

  const handleSaveCustomTheme = (name: string) => {
    if (!activeDoc) return;
    const next: CustomThemePreset = {
      id: uid('thm'),
      name,
      settings: { ...activeDoc.settings },
    };
    setCustomThemes((prev) => [next, ...prev]);
  };

  const handleApplyCustomTheme = (theme: CustomThemePreset) => {
    if (!activeDoc) return;
    handleUpdateSettings({ ...theme.settings });
  };

  const handleDeleteCustomTheme = (id: string) => {
    setCustomThemes((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetAllStyle = () => {
    if (!activeDoc) return;
    handleUpdateSettings({ ...DEFAULT_DOCUMENT_SETTINGS });
  };

  const handleCreateFromTemplate = (templateId: TemplateId) => {
    const created = createDocumentFromTemplate(templateId, language, null);
    setDocuments((prev) => [created, ...prev]);
    setActiveDocumentId(created.id);
    setViewMode('sheet');
  };

  const handleCreateFolder = (name: string) => {
    setFolders((prev) => [
      ...prev,
      { id: uid('fld'), name, createdAt: new Date().toISOString(), isExpanded: true },
    ]);
  };

  const handleToggleFolder = (id: string) => {
    setFolders((prev) =>
      prev.map((f) => (f.id === id ? { ...f, isExpanded: f.isExpanded === false } : f))
    );
  };

  const handleDeleteFolder = (id: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== id));
    setDocuments((prev) =>
      prev.map((d) => (d.folderId === id ? { ...d, folderId: null } : d))
    );
  };

  const handleRenameDocument = (id: string, newTitle: string) => {
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, title: newTitle, updatedAt: new Date().toISOString() } : d
      )
    );
  };

  const handleDuplicateDocument = (id: string) => {
    const source = documents.find((d) => d.id === id);
    if (!source) return;
    const now = new Date().toISOString();
    const copy: PartitionDocument = {
      ...JSON.parse(JSON.stringify(source)),
      id: uid('doc'),
      title: `${source.title} (2)`,
      createdAt: now,
      updatedAt: now,
      blocks: source.blocks.map((b) => ({ ...JSON.parse(JSON.stringify(b)), id: uid('blk') })),
    };
    setDocuments((prev) => [copy, ...prev]);
    setActiveDocumentId(copy.id);
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments((prev) => {
      const remaining = prev.filter((d) => d.id !== id);
      if (activeDocumentId === id) {
        setActiveDocumentId(remaining.length > 0 ? remaining[0].id : null);
      }
      return remaining;
    });
  };

  const handleMoveDocument = (id: string, folderId: string | null) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, folderId } : d))
    );
  };

  const handleImportDocument = (doc: PartitionDocument) => {
    setDocuments((prev) => [doc, ...prev]);
    setActiveDocumentId(doc.id);
    setViewMode('sheet');
    if (doc.blocks.length === 1 && doc.blocks[0].type === 'code') {
      setCodeViewerTarget({
        blockId: doc.blocks[0].id,
        filename: doc.blocks[0].codeFilename,
        language: doc.blocks[0].codeLanguage,
        code: doc.blocks[0].content ?? '',
      });
      setCodeViewerOpen(true);
    }
  };

  const handleImportImageFile = (file: File) => {
    setPreloadedOcrFile(file);
    setConverterInitialTab('ocr');
    setConverterModalOpen(true);
  };

  const handleInsertBlocksToActiveDoc = (blocks: PartitionBlock[]) => {
    if (!activeDoc || blocks.length === 0) return;
    updateActiveDocument((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      blocks: [...prev.blocks, ...blocks],
    }));
  };

  const handleSaveQuizToDocument = (
    payload: { title: string; difficulty: QuizDifficulty; questions: QuizQuestion[] },
    targetBlockId?: string | null
  ) => {
    if (!activeDoc) return;
    updateActiveDocument((prev) => {
      const hasTarget = targetBlockId && prev.blocks.some((b) => b.id === targetBlockId && b.type === 'quiz');
      const nextBlocks: PartitionBlock[] = hasTarget
        ? prev.blocks.map((b) =>
            b.id === targetBlockId
              ? {
                  ...b,
                  quizTitle: payload.title,
                  quizDifficulty: payload.difficulty,
                  quizQuestions: payload.questions,
                }
              : b
          )
        : [
            ...prev.blocks,
            {
              id: uid('blk'),
              type: 'quiz',
              quizTitle: payload.title,
              quizDifficulty: payload.difficulty,
              quizQuestions: payload.questions,
            },
          ];
      return { ...prev, updatedAt: new Date().toISOString(), blocks: nextBlocks };
    });
  };

  const handleSaveCodeToDocument = (
    payload: { code: string; language: string; filename?: string },
    targetBlockId?: string
  ) => {
    if (!activeDoc) return;
    updateActiveDocument((prev) => {
      const hasTarget = targetBlockId && prev.blocks.some((b) => b.id === targetBlockId && b.type === 'code');
      const nextBlocks: PartitionBlock[] = hasTarget
        ? prev.blocks.map((b) =>
            b.id === targetBlockId
              ? {
                  ...b,
                  content: payload.code,
                  codeLanguage: payload.language,
                  codeFilename: payload.filename,
                }
              : b
          )
        : [
            ...prev.blocks,
            {
              id: uid('blk'),
              type: 'code',
              codeLanguage: payload.language,
              codeFilename: payload.filename,
              content: payload.code,
            },
          ];
      return { ...prev, updatedAt: new Date().toISOString(), blocks: nextBlocks };
    });
  };

  // Build window.PartitionSDK for Mac Terminal & local scripting
  const sdk: PartitionSDKInterface = useMemo(
    () => ({
      listDocs: () =>
        documents.map((d) => ({
          id: d.id,
          title: d.title,
          blocks: d.blocks.length,
        })),
      getActiveDoc: () => activeDoc,
      createDoc: (title: string, preset: DocumentStylePreset = 'minimal') => {
        const doc = createDocumentFromTemplate('blank', language, null);
        doc.title = title || doc.title;
        doc.settings = { ...doc.settings, ...STYLE_PRESET_DEFAULTS[preset] };
        setDocuments((prev) => [doc, ...prev]);
        setActiveDocumentId(doc.id);
        return doc.id;
      },
      addBlock: (type, content = '') => {
        const newBlockId = uid('blk');
        if (!activeDoc) {
          const doc = createDocumentFromTemplate('blank', language, null);
          doc.blocks = [
            {
              id: newBlockId,
              type,
              level: type === 'heading' ? 2 : undefined,
              calloutVariant: type === 'callout' ? 'definition' : undefined,
              calloutTitle: type === 'callout' ? 'Note' : undefined,
              content,
            },
          ];
          setDocuments((prev) => [doc, ...prev]);
          setActiveDocumentId(doc.id);
          return newBlockId;
        }
        updateActiveDocument((prev) => ({
          ...prev,
          updatedAt: new Date().toISOString(),
          blocks: [
            ...prev.blocks,
            type === 'list'
              ? { id: newBlockId, type: 'list', listStyle: 'bullet', items: [content] }
              : type === 'table'
              ? {
                  id: newBlockId,
                  type: 'table',
                  rows: [
                    ['Col 1', 'Col 2'],
                    [content || '—', '—'],
                  ],
                }
              : type === 'columns'
              ? {
                  id: newBlockId,
                  type: 'columns',
                  columnRatio: '30-70',
                  leftTitle: 'Cues',
                  rightTitle: 'Notes',
                  leftContent: '',
                  rightContent: content,
                }
              : {
                  id: newBlockId,
                  type,
                  level: type === 'heading' ? 2 : undefined,
                  calloutVariant: type === 'callout' ? 'definition' : undefined,
                  calloutTitle: type === 'callout' ? 'Note' : undefined,
                  content,
                },
          ],
        }));
        return newBlockId;
      },
      updateBlock: (indexOrId, patch) => {
        if (!activeDoc) return false;
        let found = false;
        updateActiveDocument((prev) => ({
          ...prev,
          updatedAt: new Date().toISOString(),
          blocks: prev.blocks.map((b, idx) => {
            if (idx === indexOrId || b.id === indexOrId) {
              found = true;
              return { ...b, ...patch };
            }
            return b;
          }),
        }));
        return found;
      },
      setTheme: (mode) => {
        if (mode === 'night' || mode === 'paper') {
          setThemeMode(mode);
        }
      },
      setStyle: (patch) => {
        if (activeDoc) handleUpdateSettings(patch);
      },
      injectCSS: (css) => {
        setCustomCss(css);
      },
      clearCSS: () => {
        setCustomCss('');
      },
      exportActive: () => {
        if (!activeDoc) return false;
        exportAsPartitionJson(activeDoc);
        return true;
      },
    }),
    [documents, activeDoc, language, updateActiveDocument, handleUpdateSettings]
  );

  useEffect(() => {
    window.PartitionSDK = sdk;
    return () => {
      delete window.PartitionSDK;
    };
  }, [sdk]);

  return (
    <div className="relative h-screen flex flex-col overflow-hidden text-[var(--text-primary)] p-2.5 sm:p-3 gap-3">
      {/* Maestro OS Spatial Living Backdrop */}
      <SpatialBackdrop themeMode={themeMode} />

      {landingOpen ? (
        <LandingGate
          t={t}
          language={language}
          themeMode={themeMode}
          maestroUrl={maestroUrl}
          skipOnStartup={skipLandingOnStartup}
          onToggleSkipOnStartup={setSkipLandingOnStartup}
          onChangeLanguage={setLanguage}
          onEnterStudio={() => setLandingOpen(false)}
          onImportDocument={(doc) => {
            handleImportDocument(doc);
            setLandingOpen(false);
          }}
          onImportImageFile={handleImportImageFile}
          onOpenPdfImagesStudio={() => {
            setConverterInitialTab('merge');
            setConverterModalOpen(true);
          }}
          onOpenTutorial={() => setTutorialModalOpen(true)}
        />
      ) : (
        <>
          {/* Floating Smoked-Glass Top Bar */}
          <header className="no-print glass-capsule header-enter relative z-30 h-13 shrink-0 px-4 rounded-2xl flex items-center justify-between gap-3 transition-all duration-300 ease-out">
            {/* Left Brand + Maestro OS Gateway Link */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setLandingOpen(true)}
                className="flex items-center gap-2 whitespace-nowrap shrink-0 text-left hover:opacity-85 transition-opacity"
              >
                <PartitionLogo size="sm" />
            <span className="text-sm tracking-tight font-semibold">
              <span className="text-[var(--text-muted)] font-normal">{t.brand.suite} / </span>
              <span className="text-[var(--text-primary)]">{t.brand.app}</span>
            </span>
          </button>

          <a
            href={maestroUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="spring-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-medium border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/50 text-[var(--text-muted)] hover:text-[var(--ui-accent)] transition-colors whitespace-nowrap"
          >
            <span>{t.topbar.maestroOs}</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>

        {/* Center/Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar">
          {/* + New Document */}
          <button
            type="button"
            onClick={() => setTemplateModalOpen(true)}
            className="spring-btn flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 hover:brightness-105 whitespace-nowrap shrink-0 shadow-[0_2px_12px_rgba(143,185,150,0.2)]"
            style={{
              backgroundColor: 'var(--ui-accent-btn-bg)',
              color: 'var(--ui-accent-btn-text)',
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.topbar.newDocument.replace(/^\+\s*/, '')}</span>
          </button>

          {/* Direct PDF & Images Studio Button */}
          <button
            type="button"
            onClick={() => {
              setConverterInitialTab('merge');
              setConverterModalOpen(true);
            }}
            className="spring-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border border-[var(--ui-accent)]/40 bg-[var(--ui-accent-tint)] hover:border-[var(--ui-accent)] text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            <PdfImagesIcon className="w-3.5 h-3.5 text-[var(--ui-accent)]" />
            <span>{t.topbar.pdfImagesBtn}</span>
          </button>

          {/* Quick Style / Theme Selector */}
          <select
            aria-label={t.topbar.styleLabel}
            disabled={!activeDoc}
            value={activeDoc?.settings.stylePreset ?? 'minimal'}
            onChange={(e) => handleApplyStylePreset(e.target.value as DocumentStylePreset)}
            className="px-2.5 py-1.5 rounded-xl text-xs border border-[var(--border-hairline)] bg-[var(--surface-hover)] text-[var(--text-primary)] outline-none cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-default transition-colors"
          >
            {(['minimal', 'academic', 'executive', 'creative', 'cornell'] as DocumentStylePreset[]).map(
              (preset) => (
                <option key={preset} value={preset}>
                  {t.topbar.styleLabel} · {t.styles[preset]}
                </option>
              )
            )}
          </select>

          {/* Conductor Panoramic Orchestra Mode Toggle */}
          <button
            type="button"
            disabled={!activeDoc}
            onClick={() => setViewMode((m) => (m === 'sheet' ? 'conductor' : 'sheet'))}
            className={`spring-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-default ${
              viewMode === 'conductor' && activeDoc
                ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[var(--text-primary)]'
            }`}
          >
            <Music2 className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
            <span>
              {viewMode === 'conductor' ? t.topbar.sheetBtn : t.topbar.conductorBtn}
            </span>
          </button>

          {/* Interactive Quiz Studio Quick Launch */}
          <button
            type="button"
            onClick={() => {
              setQuizTargetBlockId(null);
              setQuizModalOpen(true);
            }}
            className="spring-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            <ListChecks className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
            <span>QCM</span>
          </button>

          {/* Universal Export Button */}
          <button
            type="button"
            disabled={!activeDoc}
            onClick={() => setExportModalOpen(true)}
            className="spring-btn flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-default"
          >
            <Download className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
            <span>{t.topbar.exportBtn}</span>
          </button>

          {/* Night / Paper Toggle */}
          <button
            type="button"
            onClick={() => setThemeMode((m) => (m === 'night' ? 'paper' : 'night'))}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            {themeMode === 'night' ? (
              <>
                <Moon className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                <span>{t.topbar.nightMode}</span>
              </>
            ) : (
              <>
                <FileText className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                <span>{t.topbar.paperMode}</span>
              </>
            )}
          </button>

          {/* Language Selector FR / EN / 中文 */}
          <div className="flex items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] p-0.5 shrink-0">
            {(['fr', 'en', 'zh'] as Language[]).map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => setLanguage(lng)}
                className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                  language === lng
                    ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lng === 'fr' ? 'FR' : lng === 'en' ? 'EN' : '中文'}
              </button>
            ))}
          </div>

          {/* ? Guide Button */}
          <button
            type="button"
            onClick={() => setTutorialModalOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
            <span>{t.topbar.guideBtn}</span>
          </button>

          {/* Tools Menu */}
          <div ref={toolsMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setToolsMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/40 text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              <Menu className="w-3.5 h-3.5" />
              <span>{t.topbar.tools}</span>
            </button>

            {toolsMenuOpen && (
              <div className="glass-capsule absolute right-0 mt-2 w-56 z-40 rounded-2xl py-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setTerminalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <Terminal className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.macTerminal}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAiPreset(null);
                    setAiModalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <Cpu className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.aiConnector}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIoModalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.importExport}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConverterInitialTab('merge');
                    setConverterModalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <Layers className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.mergePdfBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConverterInitialTab('ocr');
                    setConverterModalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <ScanText className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.ocrBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConverterInitialTab('convert');
                    setConverterModalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.convertBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizTargetBlockId(null);
                    setQuizModalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <ListChecks className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.quizBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCodeViewerTarget(null);
                    setCodeViewerOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.codeViewerBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportModalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <Download className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.exportModal.title}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSnapshotsModalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <Clock className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.snapshots}</span>
                </button>
                <div className="my-1 border-t border-[var(--border-hairline)]" />
                <button
                  type="button"
                  onClick={() => {
                    setSettingsModalOpen(true);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.settings}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRightOpen((v) => !v);
                    setToolsMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] text-left transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--ui-accent)' }} />
                  <span>{t.topbar.pageSettings}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main 3-Pane Spatial Workspace */}
      <div className="relative z-10 flex-1 flex min-h-0 gap-3">
        {/* Left Floating Capsule */}
        <LibrarySidebar
          isOpen={leftOpen}
          onToggle={() => setLeftOpen(false)}
          folders={folders}
          documents={documents}
          activeDocumentId={activeDoc?.id ?? null}
          aiTier={aiConfig.tier}
          t={t}
          onSelectDocument={setActiveDocumentId}
          onOpenImport={() => setIoModalOpen(true)}
          onOpenConverter={() => {
            setConverterInitialTab('convert');
            setConverterModalOpen(true);
          }}
          onCreateFolder={handleCreateFolder}
          onToggleFolder={handleToggleFolder}
          onRenameDocument={handleRenameDocument}
          onDuplicateDocument={handleDuplicateDocument}
          onDeleteDocument={handleDeleteDocument}
          onMoveDocument={handleMoveDocument}
          onDeleteFolder={handleDeleteFolder}
        />

        {/* Floating Glass Reopen Pills when drawers are collapsed */}
        {!leftOpen && (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            title={t.library.expand}
            className="no-print glass-capsule absolute left-1 top-1 z-20 p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--ui-accent)]/40 transition-all duration-200"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        {!rightOpen && (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            title={t.inspector.title}
            className="no-print glass-capsule absolute right-1 top-1 z-20 p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--ui-accent)]/40 transition-all duration-200"
          >
            <PanelRightOpen className="w-4 h-4" />
          </button>
        )}

        {/* Center Area: Studio Welcome Scene, Conductor Mode OR Levitating Document Sheet */}
        {activeDoc ? (
          viewMode === 'conductor' ? (
            <ConductorView
              doc={activeDoc}
              themeMode={themeMode}
              t={t}
              onChangeDocument={updateActiveDocument}
              onJumpToBlock={(blockId) => {
                setViewMode('sheet');
                setFocusBlockId(blockId);
              }}
            />
          ) : (
            <DocumentEditor
              doc={activeDoc}
              themeMode={themeMode}
              lang={language}
              aiConfig={aiConfig}
              t={t}
              onChangeDocument={updateActiveDocument}
              onMozartApplyDocument={handleMozartApplyDocument}
              focusBlockId={focusBlockId}
              onConsumeFocusBlock={() => setFocusBlockId(null)}
              mozartShimmerBlockIds={mozartShimmerBlockIds}
              onOpenQuizModal={(blockId) => {
                setQuizTargetBlockId(blockId ?? null);
                setQuizModalOpen(true);
              }}
              onOpenCodeViewer={(target) => {
                setCodeViewerTarget(target);
                setCodeViewerOpen(true);
              }}
            />
          )
        ) : (
          <WelcomeScreen
            t={t}
            onNewDocument={() => setTemplateModalOpen(true)}
            onImportDocument={handleImportDocument}
            onImportImageFile={handleImportImageFile}
          />
        )}

        {/* Right Floating Capsule */}
        <StyleInspector
          isOpen={rightOpen}
          onToggle={() => setRightOpen(false)}
          settings={activeDoc?.settings ?? null}
          themeMode={themeMode}
          customCssActive={customCss.trim().length > 0}
          customThemes={customThemes}
          t={t}
          onUpdateSettings={handleUpdateSettings}
          onResetCustomCss={() => setCustomCss('')}
          onSaveCustomTheme={handleSaveCustomTheme}
          onApplyCustomTheme={handleApplyCustomTheme}
          onDeleteCustomTheme={handleDeleteCustomTheme}
          onResetAllStyle={handleResetAllStyle}
        />
      </div>

      {/* Modals & Mac Terminal */}
      <TemplateModal
        isOpen={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        onSelectTemplate={handleCreateFromTemplate}
        t={t}
      />

      <ImportExportModal
        isOpen={ioModalOpen}
        onClose={() => setIoModalOpen(false)}
        activeDoc={activeDoc}
        themeMode={themeMode}
        t={t}
        onImportDocument={handleImportDocument}
        onImportImageFile={handleImportImageFile}
        onOpenFullExport={() => setExportModalOpen(true)}
      />

      <ExportModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        activeDoc={activeDoc}
        themeMode={themeMode}
        t={t}
      />

      <SettingsModal
        isOpen={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        maestroUrl={maestroUrl}
        onSaveMaestroUrl={setMaestroUrl}
        t={t}
      />

      <MacTerminal
        isOpen={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        sdk={sdk}
        t={t}
      />

      <SnapshotsModal
        isOpen={snapshotsModalOpen}
        onClose={() => setSnapshotsModalOpen(false)}
        activeDoc={activeDoc}
        snapshots={snapshots}
        t={t}
        onCreateSnapshot={(name) => {
          if (activeDoc) createSnapshotForDoc(activeDoc, name, false);
        }}
        onRestoreFullDocument={handleRestoreFullSnapshot}
        onRestoreSingleBlock={handleRestoreSingleBlock}
        onDeleteSnapshot={handleDeleteSnapshot}
      />


      <QuizStudioModal
        isOpen={quizModalOpen}
        onClose={() => {
          setQuizModalOpen(false);
          setQuizTargetBlockId(null);
        }}
        activeDoc={activeDoc}
        targetBlockId={quizTargetBlockId}
        aiConfig={aiConfig}
        themeMode={themeMode}
        lang={language}
        t={t}
        onSaveQuizToDocument={handleSaveQuizToDocument}
      />

      <CodeViewerModal
        isOpen={codeViewerOpen}
        onClose={() => {
          setCodeViewerOpen(false);
          setCodeViewerTarget(null);
        }}
        initialTarget={codeViewerTarget}
        activeDoc={activeDoc}
        aiConfig={aiConfig}
        lang={language}
        t={t}
        onSaveCodeToDocument={handleSaveCodeToDocument}
      />

      {/* Mozart Active Edit Undo Banner */}
      {mozartBanner && activeDoc && mozartBanner.docId === activeDoc.id && (
        <div className="no-print glass-capsule fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-3.5 py-2 rounded-2xl flex items-center gap-2.5 text-xs border border-[var(--ui-accent)]/40 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full shrink-0"
            style={{
              backgroundColor: 'var(--ui-accent)',
              boxShadow: '0 0 8px var(--ui-accent)',
            }}
          />
          <span className="text-[var(--text-primary)] font-medium whitespace-nowrap">
            {t.mozart.undoBanner}
          </span>
          <span className="text-[var(--text-muted)] truncate max-w-[140px]">
            · {mozartBanner.label}
          </span>
          <button
            type="button"
            onClick={handleUndoMozart}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--ui-accent-tint)] border border-[var(--ui-accent)]/45 hover:border-[var(--ui-accent)] text-[11px] font-semibold text-[var(--text-primary)] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3 text-[var(--ui-accent)]" />
            <span>{t.mozart.undoBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setMozartBanner(null)}
            aria-label={t.snapshots.close}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <MozartDrawer
        activeDoc={activeDoc}
        aiConfig={aiConfig}
        lang={language}
        t={t}
        onSaveAiConfig={setAiConfig}
        onUpdateDocument={updateActiveDocument}
        onUpdateSettings={handleUpdateSettings}
        onMozartApplyDocument={handleMozartApplyDocument}
        onOpenTutorial={() => setTutorialModalOpen(true)}
        externalBusy={mozartPulse}
      />
        </>
      )}

      {/* Tutorial & AI Connector stay accessible from both LandingGate and Studio */}
      <TutorialModal
        isOpen={tutorialModalOpen}
        onClose={() => setTutorialModalOpen(false)}
        t={t}
        onOpenAiConnector={(preset) => {
          setAiPreset(preset);
          setAiModalOpen(true);
        }}
      />

      <AIConnectorModal
        isOpen={aiModalOpen}
        onClose={() => {
          setAiModalOpen(false);
          setAiPreset(null);
        }}
        config={aiConfig}
        initialPreset={aiPreset}
        lang={language}
        t={t}
        onSaveConfig={setAiConfig}
      />

      <FileConverterModal
        isOpen={converterModalOpen}
        initialTab={converterInitialTab}
        preloadedOcrFile={preloadedOcrFile}
        onConsumePreloadedOcrFile={() => setPreloadedOcrFile(null)}
        onClose={() => setConverterModalOpen(false)}
        activeDoc={activeDoc}
        themeMode={themeMode}
        lang={language}
        t={t}
        onOpenInStudio={(convertedDoc) => {
          handleImportDocument(convertedDoc);
          setLandingOpen(false);
        }}
        onInsertBlocksToActiveDoc={handleInsertBlocksToActiveDoc}
      />
    </div>
  );
}
