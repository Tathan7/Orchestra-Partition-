export type Language = 'fr' | 'en' | 'zh';

export type AppThemeMode = 'night' | 'paper';

export type DocumentStylePreset = 'minimal' | 'academic' | 'executive' | 'creative' | 'cornell';

export type DocumentFontFamily = 'sans' | 'serif' | 'mono' | 'display' | 'handwriting';

export type PageWidthMode = 'narrow' | 'standard' | 'wide';

export type PageMarginMode = 'compact' | 'normal' | 'generous';

export type PageFormatMode = 'fluid' | 'a4' | 'letter' | 'a5' | 'slide169';

export type PageOrientation = 'portrait' | 'landscape';

export type TextAlignMode = 'left' | 'justify' | 'center';

export type SheetShadowMode = 'none' | 'soft' | 'levitating' | 'dramatic';

export type PageBorderMode = 'none' | 'thin' | 'double' | 'ornate';

export type CalloutStyleMode = 'minimal' | 'card' | 'sidebar' | 'neon';

export type TableStyleMode = 'clean' | 'striped' | 'bordered' | 'modern';

export type TableDensityMode = 'compact' | 'normal' | 'spacious';

export type AccentColorId = 'indigo' | 'sage' | 'amber' | 'plum' | 'graphite' | 'custom';

export type BlockType =
  | 'heading'
  | 'paragraph'
  | 'callout'
  | 'quote'
  | 'list'
  | 'table'
  | 'divider'
  | 'columns'
  | 'quiz'
  | 'code'
  | 'image';

export type CalloutVariant = 'definition' | 'tip' | 'alert' | 'formula';

export type HeadingLevel = 1 | 2 | 3;

export type ListStyle = 'bullet' | 'numbered';

export type ColumnRatio = '30-70' | '40-60' | '50-50';

export type QuizDifficulty = 'easy' | 'intermediate' | 'exam';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  hint?: string;
}

export interface PartitionBlock {
  id: string;
  type: BlockType;
  level?: HeadingLevel;
  content?: string;
  attribution?: string;
  calloutVariant?: CalloutVariant;
  calloutTitle?: string;
  listStyle?: ListStyle;
  items?: string[];
  headers?: string[];
  rows?: string[][];
  tableStriped?: boolean;
  tableCompact?: boolean;
  tableAlign?: ('left' | 'center' | 'right')[];
  leftTitle?: string;
  leftContent?: string;
  rightTitle?: string;
  rightContent?: string;
  columnRatio?: ColumnRatio;
  quizTitle?: string;
  quizDifficulty?: QuizDifficulty;
  quizQuestions?: QuizQuestion[];
  codeLanguage?: string;
  codeFilename?: string;
  imageDataUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  imageWidthPct?: number;
  imageNotes?: string;
}

export interface DocumentSettings {
  stylePreset: DocumentStylePreset;
  // Colors & Background
  accentColor: AccentColorId;
  customAccentHex?: string | null;
  customSheetBgHex?: string | null;
  customSheetBgEndHex?: string | null;
  customSheetTextHex?: string | null;
  customHeadingHex?: string | null;
  customCalloutBorderHex?: string | null;
  // Advanced Typography
  fontFamily: DocumentFontFamily;
  headingFontFamily?: DocumentFontFamily;
  fontSize: number; // 10 to 24
  lineHeight: number; // 1.1 to 2.4
  letterSpacing?: number; // -0.03 to 0.12 em
  paragraphSpacing?: number; // 8 to 36 px
  textAlign?: TextAlignMode;
  dropCap?: boolean;
  // Page & Layout
  pageFormat?: PageFormatMode;
  pageOrientation?: PageOrientation;
  pageWidth: PageWidthMode;
  pageMargins: PageMarginMode;
  marginTopPx?: number;
  marginBottomPx?: number;
  marginLeftPx?: number;
  marginRightPx?: number;
  sheetRadiusPx?: number;
  sheetShadow?: SheetShadowMode;
  pageBorder?: PageBorderMode;
  layoutColumns?: 1 | 2 | 3;
  // Header, Footer & Watermark
  headerText?: string;
  footerText?: string;
  showPageNumber?: boolean;
  showAutoDate?: boolean;
  watermarkText?: string;
  watermarkOpacity?: number;
  // Block & Table Styles
  calloutStyle?: CalloutStyleMode;
  tableStyle?: TableStyleMode;
  tableDensity?: TableDensityMode;
  customTableHeaderHex?: string | null;
  // Navigation
  showToc: boolean;
}

export interface CustomThemePreset {
  id: string;
  name: string;
  settings: DocumentSettings;
}

export interface PartitionFolder {
  id: string;
  name: string;
  createdAt: string;
  isExpanded?: boolean;
}

export interface PartitionDocument {
  id: string;
  folderId: string | null;
  title: string;
  subtitle: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  settings: DocumentSettings;
  blocks: PartitionBlock[];
}

export type TemplateCategoryId =
  | 'admissions'
  | 'studies'
  | 'finance'
  | 'business'
  | 'productivity'
  | 'career'
  | 'writing';

export type TemplateId =
  | 'study-plan'
  | 'research-proposal'
  | 'statement-of-purpose'
  | 'recommendation-letter'
  | 'academic-cv'
  | 'scholarship-dossier'
  | 'revision-schedule'
  | 'cornell'
  | 'synthesis-sheet'
  | 'thesis-plan'
  | 'grades-tracker'
  | 'balance-sheet'
  | 'monthly-budget'
  | 'income-statement'
  | 'investment-memo'
  | 'executive'
  | 'meeting'
  | 'commercial-proposal'
  | 'project-roadmap'
  | 'weekly-planner'
  | 'daily-timeblocking'
  | 'habit-tracker'
  | 'launch-checklist'
  | 'modern-cv'
  | 'cover-letter'
  | 'interview-prep'
  | 'blank'
  | 'essay'
  | 'book-notes'
  | 'creative-brief';

export type AITier = 1 | 2 | 3;

export type LocalAIProvider = 'ollama' | 'lmstudio';

export type CloudAIProvider = 'gemini' | 'groq' | 'openai' | 'claude' | 'deepseek' | 'custom';

export interface AIConfig {
  tier: AITier;
  localProvider: LocalAIProvider;
  localEndpoint: string;
  localModel: string;
  cloudProvider: CloudAIProvider;
  cloudBaseUrl: string;
  cloudModel: string;
  cloudApiKey: string;
}

export type AIQuickAction = 'rephrase' | 'summarize' | 'cornell' | 'proofread';

export interface PartitionExportEnvelope {
  format: 'orchestra.partition';
  version: '1.0';
  suite: 'Orchestra';
  exportedAt: string;
  document: PartitionDocument;
}

export interface PartitionWorkspaceSnapshot {
  folders: PartitionFolder[];
  documents: PartitionDocument[];
  activeDocumentId: string | null;
  themeMode: AppThemeMode;
  language: Language;
  customCss: string;
}

export interface DocumentSnapshot {
  id: string;
  documentId: string;
  name: string;
  createdAt: string;
  wordCount: number;
  isAuto?: boolean;
  document: PartitionDocument;
}

export type MozartSelectionAIAction =
  | 'rephrase'
  | 'shorten'
  | 'expand'
  | 'proofread'
  | 'translate'
  | 'custom';

export interface MozartUndoEntry {
  docId: string;
  label: string;
  previousDoc: PartitionDocument;
}

