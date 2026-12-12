import {
  DocumentSettings,
  DocumentStylePreset,
  Language,
  PartitionDocument,
  PartitionFolder,
  TemplateId,
} from '../types/partition';

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`;
}

export const DEFAULT_DOCUMENT_SETTINGS: DocumentSettings = {
  stylePreset: 'minimal',
  fontFamily: 'sans',
  headingFontFamily: 'sans',
  fontSize: 16,
  lineHeight: 1.65,
  letterSpacing: 0,
  paragraphSpacing: 20,
  textAlign: 'left',
  dropCap: false,
  pageFormat: 'fluid',
  pageOrientation: 'portrait',
  pageWidth: 'standard',
  pageMargins: 'normal',
  marginTopPx: 48,
  marginBottomPx: 48,
  marginLeftPx: 52,
  marginRightPx: 52,
  sheetRadiusPx: 12,
  sheetShadow: 'levitating',
  pageBorder: 'none',
  layoutColumns: 1,
  accentColor: 'indigo',
  customAccentHex: null,
  customSheetBgHex: null,
  customSheetBgEndHex: null,
  customSheetTextHex: null,
  customHeadingHex: null,
  customCalloutBorderHex: null,
  headerText: '',
  footerText: '',
  showPageNumber: false,
  showAutoDate: false,
  watermarkText: '',
  watermarkOpacity: 0.08,
  calloutStyle: 'minimal',
  tableStyle: 'clean',
  tableDensity: 'normal',
  customTableHeaderHex: null,
  showToc: false,
};

export const STYLE_PRESET_DEFAULTS: Record<DocumentStylePreset, Partial<DocumentSettings>> = {
  minimal: {
    stylePreset: 'minimal',
    fontFamily: 'sans',
    headingFontFamily: 'sans',
    fontSize: 16,
    lineHeight: 1.65,
    pageWidth: 'standard',
    pageMargins: 'normal',
    marginTopPx: 48,
    marginBottomPx: 48,
    marginLeftPx: 52,
    marginRightPx: 52,
    accentColor: 'indigo',
    customAccentHex: null,
    showToc: false,
  },
  academic: {
    stylePreset: 'academic',
    fontFamily: 'serif',
    headingFontFamily: 'serif',
    fontSize: 16,
    lineHeight: 1.75,
    pageWidth: 'standard',
    pageMargins: 'generous',
    marginTopPx: 68,
    marginBottomPx: 68,
    marginLeftPx: 76,
    marginRightPx: 76,
    accentColor: 'graphite',
    customAccentHex: null,
    showToc: true,
  },
  executive: {
    stylePreset: 'executive',
    fontFamily: 'sans',
    headingFontFamily: 'display',
    fontSize: 15,
    lineHeight: 1.55,
    pageWidth: 'wide',
    pageMargins: 'normal',
    marginTopPx: 48,
    marginBottomPx: 48,
    marginLeftPx: 52,
    marginRightPx: 52,
    accentColor: 'indigo',
    customAccentHex: null,
    showToc: true,
  },
  creative: {
    stylePreset: 'creative',
    fontFamily: 'serif',
    headingFontFamily: 'display',
    fontSize: 17,
    lineHeight: 1.75,
    pageWidth: 'narrow',
    pageMargins: 'generous',
    marginTopPx: 68,
    marginBottomPx: 68,
    marginLeftPx: 76,
    marginRightPx: 76,
    accentColor: 'plum',
    customAccentHex: null,
    showToc: false,
  },
  cornell: {
    stylePreset: 'cornell',
    fontFamily: 'sans',
    headingFontFamily: 'sans',
    fontSize: 15,
    lineHeight: 1.6,
    pageWidth: 'wide',
    pageMargins: 'compact',
    marginTopPx: 32,
    marginBottomPx: 32,
    marginLeftPx: 32,
    marginRightPx: 32,
    accentColor: 'sage',
    customAccentHex: null,
    showToc: false,
  },
};

export function createDocumentFromTemplate(
  templateId: TemplateId,
  lang: Language,
  folderId: string | null = null
): PartitionDocument {
  const now = new Date().toISOString();

  if (templateId === 'cornell') {
    const isFr = lang === 'fr';
    const isZh = lang === 'zh';
    return {
      id: uid('doc'),
      folderId,
      title: isFr
        ? 'Fiche de révision Cornell'
        : isZh
        ? '康奈尔复习笔记'
        : 'Cornell Study Sheet',
      subtitle: isFr
        ? 'Méthode Cornell · Indices, notes et synthèse'
        : isZh
        ? '康奈尔学习法 · 线索、笔记与总结'
        : 'Cornell Method · Cues, notes & summary',
      author: '',
      createdAt: now,
      updatedAt: now,
      settings: {
        stylePreset: 'cornell',
        fontFamily: 'sans',
        fontSize: 15,
        lineHeight: 1.6,
        pageWidth: 'wide',
        pageMargins: 'normal',
        accentColor: 'sage',
        showToc: false,
      },
      blocks: [
        {
          id: uid('blk'),
          type: 'callout',
          calloutVariant: 'formula',
          calloutTitle: isFr ? 'Concept / Formule clé' : isZh ? '核心概念 / 公式' : 'Key Concept / Formula',
          content: '',
        },
        {
          id: uid('blk'),
          type: 'columns',
          columnRatio: '30-70',
          leftTitle: isFr ? 'Indices & Questions' : isZh ? '线索与问题' : 'Cues & Questions',
          rightTitle: isFr ? 'Notes détaillées' : isZh ? '核心笔记' : 'Detailed Notes',
          leftContent: '',
          rightContent: '',
        },
        {
          id: uid('blk'),
          type: 'callout',
          calloutVariant: 'tip',
          calloutTitle: isFr ? 'Synthèse' : isZh ? '总结' : 'Summary',
          content: '',
        },
      ],
    };
  }

  if (templateId === 'executive') {
    const isFr = lang === 'fr';
    const isZh = lang === 'zh';
    return {
      id: uid('doc'),
      folderId,
      title: isFr ? 'Rapport exécutif' : isZh ? '高管汇报' : 'Executive Report',
      subtitle: '',
      author: '',
      createdAt: now,
      updatedAt: now,
      settings: {
        stylePreset: 'executive',
        fontFamily: 'sans',
        fontSize: 15,
        lineHeight: 1.55,
        pageWidth: 'wide',
        pageMargins: 'normal',
        accentColor: 'indigo',
        showToc: true,
      },
      blocks: [
        {
          id: uid('blk'),
          type: 'heading',
          level: 1,
          content: isFr ? '1. Synthèse' : isZh ? '1. 战略摘要' : '1. Executive Summary',
        },
        { id: uid('blk'), type: 'paragraph', content: '' },
        {
          id: uid('blk'),
          type: 'heading',
          level: 2,
          content: isFr ? '2. Indicateurs clés' : isZh ? '2. 核心指标' : '2. Key Metrics',
        },
        {
          id: uid('blk'),
          type: 'table',
          rows: [
            [isFr ? 'Indicateur' : isZh ? '指标' : 'Metric', 'Q1', 'Q2', isFr ? 'Écart' : isZh ? '变化' : 'Delta'],
            ['', '', '', ''],
          ],
        },
        {
          id: uid('blk'),
          type: 'callout',
          calloutVariant: 'definition',
          calloutTitle: isFr ? 'Recommandation' : isZh ? '建议决议' : 'Recommendation',
          content: '',
        },
      ],
    };
  }

  if (templateId === 'meeting') {
    const isFr = lang === 'fr';
    const isZh = lang === 'zh';
    return {
      id: uid('doc'),
      folderId,
      title: isFr ? 'Compte-rendu de réunion' : isZh ? '会议纪要' : 'Meeting Minutes',
      subtitle: '',
      author: '',
      createdAt: now,
      updatedAt: now,
      settings: {
        stylePreset: 'minimal',
        fontFamily: 'sans',
        fontSize: 15,
        lineHeight: 1.6,
        pageWidth: 'standard',
        pageMargins: 'normal',
        accentColor: 'amber',
        showToc: true,
      },
      blocks: [
        {
          id: uid('blk'),
          type: 'heading',
          level: 1,
          content: isFr ? 'Ordre du jour' : isZh ? '会议议程' : 'Agenda',
        },
        { id: uid('blk'), type: 'list', listStyle: 'numbered', items: [''] },
        {
          id: uid('blk'),
          type: 'heading',
          level: 2,
          content: isFr ? 'Actions à suivre' : isZh ? '行动事项' : 'Action Items',
        },
        {
          id: uid('blk'),
          type: 'table',
          rows: [
            [
              isFr ? 'Action' : isZh ? '事项' : 'Action',
              isFr ? 'Responsable' : isZh ? '负责人' : 'Owner',
              isFr ? 'Échéance' : isZh ? '截止日期' : 'Due',
            ],
            ['', '', ''],
          ],
        },
      ],
    };
  }

  if (templateId === 'essay') {
    const isFr = lang === 'fr';
    const isZh = lang === 'zh';
    return {
      id: uid('doc'),
      folderId,
      title: isFr ? 'Nouvel essai' : isZh ? '新文章' : 'New Essay',
      subtitle: '',
      author: '',
      createdAt: now,
      updatedAt: now,
      settings: {
        stylePreset: 'creative',
        fontFamily: 'serif',
        fontSize: 17,
        lineHeight: 1.8,
        pageWidth: 'narrow',
        pageMargins: 'generous',
        accentColor: 'plum',
        showToc: false,
      },
      blocks: [
        { id: uid('blk'), type: 'paragraph', content: '' },
        { id: uid('blk'), type: 'quote', content: '', attribution: '' },
      ],
    };
  }

  // Blank document
  return {
    id: uid('doc'),
    folderId,
    title: lang === 'fr' ? 'Document sans titre' : lang === 'zh' ? '无标题文档' : 'Untitled document',
    subtitle: '',
    author: '',
    createdAt: now,
    updatedAt: now,
    settings: {
      stylePreset: 'minimal',
      fontFamily: 'sans',
      fontSize: 16,
      lineHeight: 1.65,
      pageWidth: 'standard',
      pageMargins: 'normal',
      accentColor: 'indigo',
      showToc: false,
    },
    blocks: [
      {
        id: uid('blk'),
        type: 'paragraph',
        content: '',
      },
    ],
  };
}

export function createEmptyWorkspace(): {
  folders: PartitionFolder[];
  documents: PartitionDocument[];
  activeDocumentId: string | null;
} {
  return {
    folders: [],
    documents: [],
    activeDocumentId: null,
  };
}
