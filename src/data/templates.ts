import {
  AccentColorId,
  DocumentSettings,
  DocumentStylePreset,
  Language,
  PartitionBlock,
  PartitionDocument,
  PartitionFolder,
  TemplateCategoryId,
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

export type TemplatePreviewKind =
  | 'blank'
  | 'table'
  | 'cornell'
  | 'editorial'
  | 'checklist'
  | 'report'
  | 'cv';

export interface TemplateCatalogItem {
  id: TemplateId;
  category: TemplateCategoryId;
  popular?: boolean;
  essential?: boolean;
  hasTable?: boolean;
  hasColumns?: boolean;
  blockCount: number;
  previewKind: TemplatePreviewKind;
  accentColor: AccentColorId;
  stylePreset: DocumentStylePreset;
}

export const TEMPLATE_CATEGORIES: TemplateCategoryId[] = [
  'studies',
  'finance',
  'business',
  'productivity',
  'career',
  'writing',
];

export const TEMPLATE_CATALOG: TemplateCatalogItem[] = [
  // 1. Études & Révisions
  {
    id: 'study-plan',
    category: 'studies',
    popular: true,
    essential: true,
    hasTable: true,
    blockCount: 6,
    previewKind: 'table',
    accentColor: 'sage',
    stylePreset: 'executive',
  },
  {
    id: 'cornell',
    category: 'studies',
    popular: true,
    essential: true,
    hasColumns: true,
    blockCount: 3,
    previewKind: 'cornell',
    accentColor: 'sage',
    stylePreset: 'cornell',
  },
  {
    id: 'synthesis-sheet',
    category: 'studies',
    hasColumns: false,
    blockCount: 7,
    previewKind: 'report',
    accentColor: 'indigo',
    stylePreset: 'academic',
  },
  {
    id: 'thesis-plan',
    category: 'studies',
    blockCount: 8,
    previewKind: 'editorial',
    accentColor: 'graphite',
    stylePreset: 'academic',
  },
  {
    id: 'grades-tracker',
    category: 'studies',
    hasTable: true,
    blockCount: 5,
    previewKind: 'table',
    accentColor: 'indigo',
    stylePreset: 'executive',
  },

  // 2. Finance, Comptabilité & Analyse
  {
    id: 'balance-sheet',
    category: 'finance',
    popular: true,
    essential: true,
    hasTable: true,
    blockCount: 6,
    previewKind: 'table',
    accentColor: 'sage',
    stylePreset: 'executive',
  },
  {
    id: 'monthly-budget',
    category: 'finance',
    popular: true,
    hasTable: true,
    blockCount: 6,
    previewKind: 'table',
    accentColor: 'amber',
    stylePreset: 'executive',
  },
  {
    id: 'income-statement',
    category: 'finance',
    hasTable: true,
    blockCount: 5,
    previewKind: 'table',
    accentColor: 'graphite',
    stylePreset: 'executive',
  },
  {
    id: 'investment-memo',
    category: 'finance',
    hasTable: true,
    blockCount: 7,
    previewKind: 'report',
    accentColor: 'indigo',
    stylePreset: 'executive',
  },

  // 3. Business & Travail
  {
    id: 'executive',
    category: 'business',
    popular: true,
    essential: true,
    hasTable: true,
    blockCount: 6,
    previewKind: 'report',
    accentColor: 'indigo',
    stylePreset: 'executive',
  },
  {
    id: 'meeting',
    category: 'business',
    popular: true,
    essential: true,
    hasTable: true,
    blockCount: 6,
    previewKind: 'table',
    accentColor: 'amber',
    stylePreset: 'minimal',
  },
  {
    id: 'commercial-proposal',
    category: 'business',
    hasTable: true,
    blockCount: 7,
    previewKind: 'report',
    accentColor: 'indigo',
    stylePreset: 'executive',
  },
  {
    id: 'project-roadmap',
    category: 'business',
    hasTable: true,
    blockCount: 6,
    previewKind: 'table',
    accentColor: 'sage',
    stylePreset: 'executive',
  },

  // 4. Productivité & Organisation
  {
    id: 'weekly-planner',
    category: 'productivity',
    popular: true,
    hasTable: true,
    blockCount: 6,
    previewKind: 'table',
    accentColor: 'sage',
    stylePreset: 'minimal',
  },
  {
    id: 'daily-timeblocking',
    category: 'productivity',
    hasTable: true,
    blockCount: 6,
    previewKind: 'checklist',
    accentColor: 'amber',
    stylePreset: 'minimal',
  },
  {
    id: 'habit-tracker',
    category: 'productivity',
    hasTable: true,
    blockCount: 5,
    previewKind: 'table',
    accentColor: 'sage',
    stylePreset: 'cornell',
  },
  {
    id: 'launch-checklist',
    category: 'productivity',
    blockCount: 6,
    previewKind: 'checklist',
    accentColor: 'indigo',
    stylePreset: 'minimal',
  },

  // 5. Carrière & Candidatures
  {
    id: 'modern-cv',
    category: 'career',
    popular: true,
    hasColumns: true,
    blockCount: 7,
    previewKind: 'cv',
    accentColor: 'graphite',
    stylePreset: 'executive',
  },
  {
    id: 'cover-letter',
    category: 'career',
    blockCount: 6,
    previewKind: 'editorial',
    accentColor: 'indigo',
    stylePreset: 'academic',
  },
  {
    id: 'interview-prep',
    category: 'career',
    hasTable: true,
    blockCount: 6,
    previewKind: 'table',
    accentColor: 'plum',
    stylePreset: 'minimal',
  },

  // 6. Écriture, Création & Basiques
  {
    id: 'blank',
    category: 'writing',
    popular: true,
    essential: true,
    blockCount: 1,
    previewKind: 'blank',
    accentColor: 'indigo',
    stylePreset: 'minimal',
  },
  {
    id: 'essay',
    category: 'writing',
    popular: true,
    blockCount: 6,
    previewKind: 'editorial',
    accentColor: 'plum',
    stylePreset: 'creative',
  },
  {
    id: 'book-notes',
    category: 'writing',
    hasTable: true,
    blockCount: 7,
    previewKind: 'editorial',
    accentColor: 'amber',
    stylePreset: 'creative',
  },
  {
    id: 'creative-brief',
    category: 'writing',
    hasTable: true,
    blockCount: 7,
    previewKind: 'report',
    accentColor: 'plum',
    stylePreset: 'minimal',
  },
];

function tr(lang: Language, fr: string, en: string, zh: string): string {
  return lang === 'fr' ? fr : lang === 'zh' ? zh : en;
}

function makeSettings(
  preset: DocumentStylePreset,
  overrides: Partial<DocumentSettings> = {}
): DocumentSettings {
  return {
    ...DEFAULT_DOCUMENT_SETTINGS,
    ...STYLE_PRESET_DEFAULTS[preset],
    ...overrides,
  };
}

function buildTemplatePayload(
  templateId: TemplateId,
  lang: Language
): {
  title: string;
  subtitle: string;
  settings: DocumentSettings;
  blocks: PartitionBlock[];
} {
  switch (templateId) {
    case 'study-plan':
      return {
        title: tr(lang, 'Planning de révision hebdomadaire', 'Weekly Study Plan', '每周复习计划'),
        subtitle: tr(
          lang,
          'Objectifs ciblés, créneaux de révision et suivi des chapitres',
          'Targeted objectives, study blocks & exam readiness tracker',
          '分科复习日程、章节目标与考前准备清单'
        ),
        settings: makeSettings('executive', {
          accentColor: 'sage',
          tableStyle: 'striped',
          calloutStyle: 'sidebar',
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Stratégie de la semaine', 'Weekly Strategy', '本周复习策略'),
            content: tr(
              lang,
              'Alterner 50 min de rappel actif (exercices sans cours) et 10 min de pause. Prioriser les chapitres à fort coefficient le matin.',
              'Alternate 50 min active recall sessions with 10 min breaks. Prioritize high-weight modules in the morning.',
              '采用 50 分钟主动回忆练习 + 10 分钟休息节奏，上午优先攻克高权重核心章节。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Programme jour par jour', 'Weekly Schedule', '每日复习安排'),
          },
          {
            id: uid('blk'),
            type: 'table',
            headers: [
              tr(lang, 'Jour', 'Day', '日期'),
              tr(lang, 'Matière', 'Subject', '科目'),
              tr(lang, 'Objectif précis', 'Key Objective', '复习目标'),
              tr(lang, 'Statut', 'Status', '状态'),
            ],
            rows: [
              [
                tr(lang, 'Lundi', 'Monday', '周一'),
                tr(lang, 'Mathématiques', 'Mathematics', '数学'),
                tr(lang, 'Chapitres 1–2 + 3 annales', 'Ch. 1–2 + 3 past problems', '第 1–2 章 + 3 套真题'),
                tr(lang, '☐ À faire', '☐ To do', '☐ 待完成'),
              ],
              [
                tr(lang, 'Mardi', 'Tuesday', '周二'),
                tr(lang, 'Physique / Chimie', 'Physics / Chemistry', '物理 / 化学'),
                tr(lang, 'Fiches formules & TD n°4', 'Formula sheets & Lab #4', '公式梳理 + 习题集 4'),
                tr(lang, '☐ À faire', '☐ To do', '☐ 待完成'),
              ],
              [
                tr(lang, 'Mercredi', 'Wednesday', '周三'),
                tr(lang, 'Économie / Droit', 'Economics / Law', '经济 / 法律'),
                tr(lang, 'Plan détaillé + cas pratique', 'Essay outline + case study', '论文提纲 + 案例分析'),
                tr(lang, '☐ À faire', '☐ To do', '☐ 待完成'),
              ],
              [
                tr(lang, 'Jeudi', 'Thursday', '周四'),
                tr(lang, 'Langues', 'Languages', '外语'),
                tr(lang, 'Vocabulaire thématique + essai', 'Vocabulary + timed essay', '核心词汇 + 限时写作'),
                tr(lang, '☐ À faire', '☐ To do', '☐ 待完成'),
              ],
              [
                tr(lang, 'Vendredi', 'Friday', '周五'),
                tr(lang, 'Simulation examen', 'Mock Exam', '全真模拟'),
                tr(lang, 'Sujet complet en temps limité', 'Full timed mock paper', '限时完成整套模拟卷'),
                tr(lang, '☐ À faire', '☐ To do', '☐ 待完成'),
              ],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Checklist avant examen', 'Exam Readiness Checklist', '考前核对清单'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, '☐ Revoir les erreurs de la semaine sur fiche dédiée', '☐ Review weekly mistakes on dedicated sheet', '☐ 复盘本周错题并整理专页'),
              tr(lang, '☐ Refaire sans aide les 2 exercices les plus difficiles', '☐ Redo top 2 hardest problems from memory', '☐ 独立重做 2 道高难度典型题'),
              tr(lang, '☐ Préparer calculatrice, convocation et pièces d’identité', '☐ Pack calculator, admit slip & ID', '☐ 准备好计算器、准考证与证件'),
            ],
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Bilan de fin de semaine : notez ici les notions à consolider la semaine prochaine.',
              'End-of-week reflection: note topics requiring deeper review next week.',
              '周末小结：在此记录下周需要重点巩固的知识点。'
            ),
          },
        ],
      };

    case 'cornell':
      return {
        title: tr(lang, 'Fiche de révision Cornell', 'Cornell Study Sheet', '康奈尔复习笔记'),
        subtitle: tr(
          lang,
          'Méthode Cornell · Indices, notes et synthèse',
          'Cornell Method · Cues, notes & summary',
          '康奈尔学习法 · 线索、笔记与总结'
        ),
        settings: makeSettings('cornell', { accentColor: 'sage', calloutStyle: 'sidebar' }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'formula',
            calloutTitle: tr(lang, 'Concept / Formule clé', 'Key Concept / Formula', '核心概念 / 公式'),
            content: tr(
              lang,
              'Notez ici la loi fondamentale ou l’équation centrale du cours.',
              'Write the core principle or central equation of this lecture here.',
              '在此写下本节课程的核心定律或关键公式。'
            ),
          },
          {
            id: uid('blk'),
            type: 'columns',
            columnRatio: '30-70',
            leftTitle: tr(lang, 'Indices & Questions', 'Cues & Questions', '线索与提问'),
            rightTitle: tr(lang, 'Notes détaillées', 'Detailed Notes', '详细笔记'),
            leftContent: tr(
              lang,
              '• Quelle est l’hypothèse de départ ?\n• Quelles limites s’appliquent ?\n• Exemple concret ?',
              '• What is the starting assumption?\n• Where does it break down?\n• Real-world example?',
              '• 核心前提是什么？\n• 适用边界条件？\n• 典型应用示例？'
            ),
            rightContent: tr(
              lang,
              'Développez vos idées principales avec des phrases courtes, schémas mentaux et mots-clés soulignés.',
              'Capture main concepts with concise phrases, cause-and-effect chains, and highlighted keywords.',
              '用精炼语言记录主干逻辑、因果链条以及需要重点记忆的关键词。'
            ),
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Synthèse en 3 lignes', '3-Line Summary', '三句话总结'),
            content: tr(
              lang,
              'Résumez l’essentiel de la page avec vos propres mots dans les 24h suivant le cours.',
              'Summarize this page in your own words within 24 hours of the lecture.',
              '课后 24 小时内用自己的话提炼整页内容的核心结论。'
            ),
          },
        ],
      };

    case 'synthesis-sheet':
      return {
        title: tr(lang, 'Fiche de Synthèse de Cours', 'Course Synthesis Sheet', '课程知识精要卡'),
        subtitle: tr(
          lang,
          'Matière · Chapitre · Enseignant',
          'Course · Chapter · Instructor',
          '学科 · 章节 · 授课人'
        ),
        settings: makeSettings('academic', {
          accentColor: 'indigo',
          calloutStyle: 'card',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, '1. Objectifs du chapitre', '1. Learning Objectives', '1. 本章学习目标'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, 'Maîtriser les 3 concepts fondateurs et leur démonstration', 'Master the 3 core theorems and derivations', '掌握 3 个核心概念及其推导思路'),
              tr(lang, 'Savoir appliquer les formules sur un cas standard', 'Apply core formulas to canonical exercises', '能够将关键公式应用于标准例题'),
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '2. Définitions clés', '2. Key Definitions', '2. 关键定义'),
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'definition',
            calloutTitle: tr(lang, 'Définition fondamentale', 'Core Definition', '核心定义'),
            content: tr(
              lang,
              'Formulez la définition rigoureuse telle qu’attendue à l’examen.',
              'State the precise definition as expected in assessments.',
              '写下考试或答辩中要求的严谨规范定义。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '3. Formules & Théorèmes', '3. Formulas & Theorems', '3. 核心公式与定理'),
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'formula',
            calloutTitle: tr(lang, 'Relation principale', 'Primary Equation', '主公式'),
            content: 'E = ΔU + W   |   η = W_utile / Q_reçue',
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Exemple résolu : détaillez les étapes de calcul, les unités SI et les pièges classiques à éviter.',
              'Worked example: detail calculation steps, units, and common pitfalls to avoid.',
              '典型例题解析：写明推导步骤、量纲单位以及常见易错点。'
            ),
          },
        ],
      };

    case 'thesis-plan':
      return {
        title: tr(lang, 'Plan de Mémoire / Dissertation', 'Thesis & Dissertation Outline', '学位论文 / 专题大纲'),
        subtitle: tr(
          lang,
          'Problématique, architecture argumentative I / II / III & bibliographie',
          'Research question, structured I / II / III outline & bibliography',
          '核心论题、三段式论证结构与参考文献'
        ),
        settings: makeSettings('academic', {
          accentColor: 'graphite',
          textAlign: 'justify',
          calloutStyle: 'sidebar',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'definition',
            calloutTitle: tr(lang, 'Problématique centrale', 'Central Research Question', '核心研究问题'),
            content: tr(
              lang,
              'Dans quelle mesure [phénomène étudié] transforme-t-il [cadre d’analyse] sous l’effet de [variable clé] ?',
              'To what extent does [studied phenomenon] reshape [analytical scope] under [key variable]?',
              '在[关键变量]的影响下，[研究对象]在多大程度上重构了[分析框架]？'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, 'I. Cadre théorique & état de l’art', 'I. Theoretical Framework & Literature', '一、理论框架与文献综述'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'numbered',
            items: [
              tr(lang, 'A. Fondements conceptuels et définition des termes', 'A. Conceptual foundations & terminology', '1. 概念溯源与核心术语界定'),
              tr(lang, 'B. Revue critique des travaux existants', 'B. Critical review of existing scholarship', '2. 既有研究成果的评述与研究空白'),
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, 'II. Méthodologie & analyse empirique', 'II. Methodology & Empirical Analysis', '二、研究方法与实证分析'),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Présentez votre corpus, vos critères de sélection et les premiers résultats quantitatifs ou qualitatifs.',
              'Describe your dataset, sampling criteria, and primary quantitative or qualitative findings.',
              '阐述研究样本、筛选标准以及核心定量/定性观察结果。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, 'III. Discussion, limites & perspectives', 'III. Discussion, Limits & Outlook', '三、讨论、局限与未来展望'),
          },
          {
            id: uid('blk'),
            type: 'quote',
            content: tr(
              lang,
              'Insérez ici une citation académique structurante qui éclaire votre thèse.',
              'Insert a defining scholarly quote that anchors your central argument.',
              '在此引用一句能够支撑全文主论点的经典学术引言。'
            ),
            attribution: tr(lang, 'Auteur, Ouvrage (Année)', 'Author, Work (Year)', '作者，《著作》（年份）'),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Bibliographie indicative', 'Working Bibliography', '核心参考文献'),
          },
        ],
      };

    case 'grades-tracker':
      return {
        title: tr(lang, 'Suivi des Notes & Coefficients', 'Grades & Weighted GPA Tracker', '成绩与学分绩点跟踪表'),
        subtitle: tr(
          lang,
          'Semestre en cours · Calcul de moyenne pondérée',
          'Current semester · Weighted grade tracking',
          '本学期各科成绩、权重及加权平均记录'
        ),
        settings: makeSettings('executive', {
          accentColor: 'indigo',
          tableStyle: 'bordered',
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'formula',
            calloutTitle: tr(lang, 'Formule moyenne pondérée', 'Weighted Average Formula', '加权平均计算公式'),
            content: tr(
              lang,
              'Moyenne = Σ (Note × Coefficient) / Σ Coefficients',
              'Weighted GPA = Σ (Score × Weight) / Σ Weights',
              '加权均分 = Σ (单科成绩 × 学分权重) / 总学分权重'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Relevé par matière', 'Course Breakdown', '各科成绩明细'),
          },
          {
            id: uid('blk'),
            type: 'table',
            tableAlign: ['left', 'right', 'right', 'right', 'left'],
            headers: [
              tr(lang, 'Matière', 'Subject', '课程名称'),
              tr(lang, 'Coef.', 'Weight', '权重'),
              tr(lang, 'Note /20', 'Score', '成绩'),
              tr(lang, 'Points', 'Weighted', '加权分'),
              tr(lang, 'Objectif', 'Target', '目标'),
            ],
            rows: [
              [tr(lang, 'Analyse & Algèbre', 'Calculus & Algebra', '微积分与线代'), '6', '15.5', '93.0', '16.0'],
              [tr(lang, 'Algorithmique', 'Algorithms & CS', '算法与数据结构'), '5', '17.0', '85.0', '17.0'],
              [tr(lang, 'Économie appliquée', 'Applied Economics', '应用经济学'), '4', '14.0', '56.0', '15.0'],
              [tr(lang, 'Anglais académique', 'Academic English', '学术英语'), '3', '16.5', '49.5', '16.5'],
              [tr(lang, 'Total / Moyenne', 'Total / Average', '合计 / 平均'), '18', '15.75', '283.5', '16.0'],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 3,
            content: tr(lang, 'Axes d’amélioration', 'Focus Areas', '重点提分方向'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, 'Gagner +1 pt en Économie via les études de cas corrigées', 'Boost Applied Economics by practicing graded case studies', '通过真题案例解析巩固应用经济学得分点'),
              tr(lang, 'Maintenir l’avance en Algorithmique sur le projet final', 'Keep CS momentum through the final capstone', '保持算法课程实验与期末项目优势'),
            ],
          },
        ],
      };

    case 'balance-sheet':
      return {
        title: tr(lang, 'Bilan & Suivi Comptable', 'Balance Sheet & Accounting Log', '资产负债表与财务核算'),
        subtitle: tr(
          lang,
          'Exercice en cours · Synthèse Actif / Passif / Soldes',
          'Current fiscal period · Assets, Liabilities & Equity',
          '当前会计期间 · 资产 / 负债 / 权益净额汇总'
        ),
        settings: makeSettings('executive', {
          accentColor: 'sage',
          tableStyle: 'striped',
          calloutStyle: 'sidebar',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, '1. État patrimonial (Actif / Passif)', '1. Assets & Liabilities', '1. 资产与负债明细'),
          },
          {
            id: uid('blk'),
            type: 'table',
            tableAlign: ['left', 'left', 'right', 'right', 'right'],
            headers: [
              tr(lang, 'Poste comptable', 'Account Line', '会计科目'),
              tr(lang, 'Catégorie', 'Category', '类别'),
              tr(lang, 'N-1 (€)', 'Prior ($)', '上期金额'),
              tr(lang, 'N (€)', 'Current ($)', '本期金额'),
              tr(lang, 'Solde / Var.', 'Variance', '变动额'),
            ],
            rows: [
              [tr(lang, 'Immobilisations corporelles', 'Fixed Assets', '固定资产'), tr(lang, 'Actif', 'Asset', '资产'), '42 000', '46 500', '+4 500'],
              [tr(lang, 'Créances clients', 'Accounts Receivable', '应收账款'), tr(lang, 'Actif', 'Asset', '资产'), '18 400', '21 200', '+2 800'],
              [tr(lang, 'Disponibilités / Banque', 'Cash & Equivalents', '货币资金'), tr(lang, 'Actif', 'Asset', '资产'), '29 600', '35 800', '+6 200'],
              [tr(lang, 'Capitaux propres', 'Shareholders Equity', '所有者权益'), tr(lang, 'Passif', 'Equity', '权益'), '55 000', '64 200', '+9 200'],
              [tr(lang, 'Dettes fournisseurs & fiscales', 'Accounts Payable & Tax', '应付及税费'), tr(lang, 'Passif', 'Liability', '负债'), '35 000', '39 300', '+4 300'],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '2. Rapprochement & Soldes de trésorerie', '2. Cash Reconciliation', '2. 资金对账与余额'),
          },
          {
            id: uid('blk'),
            type: 'table',
            tableAlign: ['left', 'right', 'right'],
            headers: [
              tr(lang, 'Indicateur de solvabilité', 'Solvency Ratio', '偿债与流动性指标'),
              tr(lang, 'Valeur', 'Value', '当前数值'),
              tr(lang, 'Appréciation', 'Assessment', '评估'),
            ],
            rows: [
              [tr(lang, 'Fonds de roulement net', 'Working Capital', '营运资金净额'), '17 700 €', tr(lang, 'Sain', 'Healthy', '稳健')],
              [tr(lang, 'Trésorerie nette', 'Net Cash Position', '净现金头寸'), '35 800 €', tr(lang, '+20,9 %', '+20.9%', '+20.9%')],
            ],
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'definition',
            calloutTitle: tr(lang, 'Notes de clôture', 'Closing Notes', '期末结账说明'),
            content: tr(
              lang,
              'Les écritures d’inventaire, amortissements linéaires et provisions clients ont été validés avant arrêté des comptes.',
              'Inventory adjustments, straight-line depreciation, and receivable provisions were reconciled prior to close.',
              '存货盘点、直线法折旧及应收账款坏账准备均已在结账前完成核对。'
            ),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Visa direction financière / expert-comptable : document prêt pour archivage ou export PDF.',
              'Finance sign-off: ready for archive or PDF export.',
              '财务审核签字：本表已完成核验，可直接存档或导出 PDF。'
            ),
          },
        ],
      };

    case 'monthly-budget':
      return {
        title: tr(lang, 'Budget Mensuel & Trésorerie', 'Monthly Budget & Cashflow', '月度预算与现金流规划'),
        subtitle: tr(
          lang,
          'Suivi des revenus, charges fixes, variables et capacité d’épargne',
          'Track income, fixed costs, variable spend & savings rate',
          '收入、固定支出、弹性消费与储蓄率跟踪'
        ),
        settings: makeSettings('executive', {
          accentColor: 'amber',
          tableStyle: 'striped',
          calloutStyle: 'sidebar',
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'alert',
            calloutTitle: tr(lang, 'Seuil d’alerte trésorerie', 'Cashflow Threshold Alert', '现金流警戒阈值'),
            content: tr(
              lang,
              'Règle 50 / 30 / 20 : ne pas dépasser 30 % du revenu net en dépenses variables. Seuil de sécurité minimum : 1 500 €.',
              '50/30/20 guardrail: keep discretionary spend under 30% of net income and maintain a $1,500 cash buffer.',
              '遵循 50/30/20 法则：弹性支出不超过净收入的 30%，安全备用金下限保持在 15,000 元。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Ventilation mensuelle', 'Monthly Breakdown', '月度收支明细表'),
          },
          {
            id: uid('blk'),
            type: 'table',
            tableAlign: ['left', 'left', 'right', 'right', 'right'],
            headers: [
              tr(lang, 'Poste', 'Line Item', '收支项目'),
              tr(lang, 'Type', 'Type', '分类'),
              tr(lang, 'Prévu', 'Planned', '预算'),
              tr(lang, 'Réel', 'Actual', '实际'),
              tr(lang, 'Écart', 'Diff', '偏差'),
            ],
            rows: [
              [tr(lang, 'Revenus nets / Salaire', 'Net Income / Salary', '税后收入 / 薪资'), tr(lang, 'Revenus', 'Income', '收入'), '3 400', '3 400', '0'],
              [tr(lang, 'Loyer & Énergie', 'Rent & Utilities', '房租与水电'), tr(lang, 'Charge fixe', 'Fixed', '固定支出'), '1 150', '1 150', '0'],
              [tr(lang, 'Abonnements & Transport', 'Subscriptions & Transit', '订阅与交通'), tr(lang, 'Charge fixe', 'Fixed', '固定支出'), '240', '225', '+15'],
              [tr(lang, 'Alimentation & Sorties', 'Groceries & Dining', '餐饮与社交'), tr(lang, 'Variable', 'Variable', '弹性支出'), '580', '610', '-30'],
              [tr(lang, 'Épargne & Investissement', 'Savings & ETF', '储蓄与定投'), tr(lang, 'Épargne', 'Savings', '储蓄'), '750', '750', '0'],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 3,
            content: tr(lang, 'Actions d’optimisation', 'Optimization Actions', '下月优化措施'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, 'Automatiser le virement épargne dès J+2 après réception du salaire', 'Automate savings transfer on day +2 after payday', '发薪日后第 2 天自动划转定投储蓄'),
              tr(lang, 'Auditer les abonnements récurrents inutilisés ce trimestre', 'Audit unused recurring subscriptions this quarter', '每季度清理一次低频订阅服务'),
            ],
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Solde net disponible en fin de mois : +665 € reportés en réserve.',
              'End-of-month surplus: +$665 rolled into reserve.',
              '月末结余：+665 已转入储备账户。'
            ),
          },
        ],
      };

    case 'income-statement':
      return {
        title: tr(lang, 'Compte de Résultat Simplifié', 'Simplified Income Statement (P&L)', '简易损益表（利润表）'),
        subtitle: tr(
          lang,
          'Produits d’exploitation, charges et formation du résultat net',
          'Operating revenue, expense structure & net profit',
          '营业收入、成本费用及净利润核算'
        ),
        settings: makeSettings('executive', {
          accentColor: 'graphite',
          tableStyle: 'bordered',
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, 'Tableau des Produits & Charges', 'Revenue & Expenses Summary', '收入与费用汇总表'),
          },
          {
            id: uid('blk'),
            type: 'table',
            tableAlign: ['left', 'left', 'right', 'right'],
            headers: [
              tr(lang, 'Rubrique P&L', 'P&L Line', '损益项目'),
              tr(lang, 'Nature', 'Class', '性质'),
              tr(lang, 'Montant (€)', 'Amount ($)', '金额'),
              tr(lang, '% CA', '% Rev', '占营收比'),
            ],
            rows: [
              [tr(lang, 'Chiffre d’affaires net', 'Net Revenue', '营业收入'), tr(lang, 'Produit', 'Revenue', '收入'), '148 000', '100 %'],
              [tr(lang, 'Achats & Sous-traitance', 'COGS / Direct Costs', '直接成本'), tr(lang, 'Charge', 'Expense', '成本'), '-44 400', '30,0 %'],
              [tr(lang, 'Marge brute', 'Gross Profit', '毛利润'), tr(lang, 'Solde', 'Subtotal', '小计'), '103 600', '70,0 %'],
              [tr(lang, 'Charges de personnel & structure', 'Payroll & OpEx', '人力与运营费用'), tr(lang, 'Charge', 'Expense', '费用'), '-68 200', '46,1 %'],
              [tr(lang, 'Résultat d’exploitation (EBIT)', 'Operating Profit (EBIT)', '营业利润 (EBIT)'), tr(lang, 'Solde', 'Subtotal', '小计'), '35 400', '23,9 %'],
              [tr(lang, 'Impôt sur les sociétés', 'Corporate Tax', '企业所得税'), tr(lang, 'Charge', 'Tax', '税费'), '-7 080', '4,8 %'],
              [tr(lang, 'Résultat Net', 'Net Income', '净利润'), tr(lang, 'Résultat', 'Net', '净利'), '28 320', '19,1 %'],
            ],
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Lecture de la marge', 'Margin Reading', '利润率解读'),
            content: tr(
              lang,
              'La marge brute à 70 % offre un fort levier opérationnel ; la maîtrise des frais fixes porte la marge nette à 19,1 %.',
              '70% gross margin supports strong operating leverage; disciplined OpEx yields a 19.1% net margin.',
              '70% 的毛利率体现良好定价能力，严格管控运营费用使净利率稳定在 19.1%。'
            ),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Commentaires de gestion et hypothèses retenues pour le trimestre suivant.',
              'Management commentary and assumptions for the upcoming quarter.',
              '管理层附注与下季度关键假设说明。'
            ),
          },
        ],
      };

    case 'investment-memo':
      return {
        title: tr(lang, 'Note d’Investissement & Étude de Marché', 'Investment Memo & Market Brief', '投资备忘录与市场研报'),
        subtitle: tr(
          lang,
          'Thèse d’investissement, métriques clés, risques et verdict',
          'Investment thesis, unit economics, risk matrix & verdict',
          '投资逻辑、核心指标、风险评估与决策结论'
        ),
        settings: makeSettings('executive', {
          accentColor: 'indigo',
          tableStyle: 'clean',
          calloutStyle: 'card',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'definition',
            calloutTitle: tr(lang, 'Thèse centrale', 'Core Thesis', '核心投资论点'),
            content: tr(
              lang,
              'Synthétisez en 3 phrases pourquoi cette opportunité possède un avantage durable et un timing favorable.',
              'Summarize in 3 crisp sentences why this opportunity has a durable moat and compelling timing.',
              '用三句话概括标的核心护城河、增长驱动力与最佳切入窗口期。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, '1. Indicateurs financiers & marché', '1. Market & Unit Economics', '1. 市场规模与单位经济模型'),
          },
          {
            id: uid('blk'),
            type: 'table',
            tableAlign: ['left', 'right', 'right', 'left'],
            headers: [
              tr(lang, 'Indicateur', 'Metric', '核心指标'),
              tr(lang, 'Actuel', 'Current', '当前值'),
              tr(lang, 'Cible 24M', '24M Target', '24 个月目标'),
              tr(lang, 'Commentaire', 'Note', '说明'),
            ],
            rows: [
              ['TAM / SAM', '4,2 Md€', '6,1 Md€', tr(lang, 'Croissance +18 % / an', '+18% CAGR', '年复合增长 +18%')],
              ['ARR / Revenus', '1,8 M€', '5,4 M€', tr(lang, 'Net Retention 118 %', '118% NRR', '净留存率 118%')],
              ['LTV / CAC', '4,6x', '5,5x', tr(lang, 'Payback 7 mois', '7-mo payback', '回本周期 7 个月')],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '2. Risques & facteurs d’atténuation', '2. Key Risks & Mitigants', '2. 主要风险与缓释措施'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, 'Risque d’exécution commerciale → suivi mensuel du pipeline qualifié', 'Go-to-market execution → track qualified pipeline monthly', '市场拓展风险 → 按月跟踪高质量销售漏斗'),
              tr(lang, 'Risque concurrentiel → verrouillage par intégrations critiques', 'Competitive pressure → deepen workflow lock-in', '竞争加剧风险 → 深化核心工作流集成壁垒'),
            ],
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Verdict du comité', 'Committee Verdict', '投委最终结论'),
            content: tr(
              lang,
              'GO conditionnel · Poursuivre la due diligence technique et financière.',
              'Conditional GO · Proceed to technical & financial diligence.',
              '建议推进 · 进入技术与财务尽职调查阶段。'
            ),
          },
        ],
      };

    case 'executive':
      return {
        title: tr(lang, 'Rapport Exécutif', 'Executive Report', '高管决策汇报'),
        subtitle: tr(
          lang,
          'Synthèse stratégique, indicateurs clés et recommandations',
          'Strategic summary, KPI scorecard & action recommendations',
          '战略摘要、关键指标看板与可执行建议'
        ),
        settings: makeSettings('executive', {
          accentColor: 'indigo',
          tableStyle: 'striped',
          calloutStyle: 'sidebar',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, '1. Synthèse exécutive', '1. Executive Summary', '1. 战略摘要'),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Présentez la conclusion principale dès les premières lignes : résultats atteints, écarts majeurs et décision attendue.',
              'Lead with the primary takeaway: outcomes achieved, key variances, and decision requested.',
              '开门见山列出核心结论、阶段成果、关键偏差以及需要管理层拍板的事项。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '2. Tableau des indicateurs clés (KPI)', '2. Key Performance Indicators', '2. 关键绩效指标'),
          },
          {
            id: uid('blk'),
            type: 'table',
            tableAlign: ['left', 'right', 'right', 'right'],
            headers: [
              tr(lang, 'Indicateur', 'Metric', '指标'),
              'Q1',
              'Q2',
              tr(lang, 'Écart', 'Delta', '环比变化'),
            ],
            rows: [
              [tr(lang, 'Revenus récurrents', 'Recurring Revenue', '经常性收入'), '120 k€', '148 k€', '+23,3 %'],
              [tr(lang, 'Rétention clients', 'Customer Retention', '客户留存率'), '92 %', '95 %', '+3 pts'],
              [tr(lang, 'Délai de livraison', 'Delivery Lead Time', '交付周期'), '6,4 j', '4,8 j', '-25 %'],
            ],
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'definition',
            calloutTitle: tr(lang, 'Recommandation prioritaire', 'Primary Recommendation', '优先决策建议'),
            content: tr(
              lang,
              'Allouer les ressources du T3 à l’automatisation du processus d’onboarding afin de consolider la rétention au-dessus de 95 %.',
              'Focus Q3 capacity on onboarding automation to sustain retention above 95%.',
              '第三季度重点投入新客引导自动化，确保客户留存率稳定保持在 95% 以上。'
            ),
          },
        ],
      };

    case 'meeting':
      return {
        title: tr(lang, 'Compte-rendu de Réunion', 'Meeting Minutes', '会议纪要'),
        subtitle: tr(
          lang,
          'Participants, ordre du jour, décisions actées et plan d’action',
          'Attendees, agenda, key decisions & assigned action items',
          '参会人员、议程、核心决议与行动跟踪表'
        ),
        settings: makeSettings('minimal', {
          accentColor: 'amber',
          tableStyle: 'clean',
          calloutStyle: 'sidebar',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'definition',
            calloutTitle: tr(lang, 'Participants & Contexte', 'Attendees & Context', '参会人员与背景'),
            content: tr(
              lang,
              'Date : [JJ/MM/AAAA] · Présents : [Noms] · Animateur : [Nom]',
              'Date: [YYYY-MM-DD] · Present: [Names] · Facilitator: [Name]',
              '日期：[YYYY-MM-DD] · 参会：[姓名列表] · 主持：[姓名]'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, '1. Ordre du jour', '1. Agenda', '1. 会议议程'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'numbered',
            items: [
              tr(lang, 'Point d’avancement sur les livrables de la semaine', 'Progress review on weekly deliverables', '本周交付物进度同步'),
              tr(lang, 'Arbitrage des priorités produit & budget', 'Product & budget priority alignment', '产品与预算优先级对齐'),
              tr(lang, 'Validation des prochaines échéances', 'Sign-off on upcoming milestones', '确认下阶段关键里程碑'),
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '2. Décisions actées', '2. Key Decisions', '2. 已达成决议'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, 'Validation du périmètre v1 pour mise en production vendredi', 'Approved v1 scope for Friday release', '确认 v1 范围并于周五上线'),
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '3. Tableau des actions à suivre', '3. Action Items', '3. 行动跟踪表'),
          },
          {
            id: uid('blk'),
            type: 'table',
            headers: [
              tr(lang, 'Action', 'Action', '事项'),
              tr(lang, 'Responsable', 'Owner', '负责人'),
              tr(lang, 'Échéance', 'Due Date', '截止时间'),
              tr(lang, 'Statut', 'Status', '状态'),
            ],
            rows: [
              [tr(lang, 'Finaliser la maquette finale', 'Finalize release mockups', '完成最终版设计稿'), 'Camille', tr(lang, 'Jeudi 17h', 'Thu 5pm', '周四 17:00'), tr(lang, 'En cours', 'In progress', '进行中')],
              [tr(lang, 'Envoyer le récapitulatif client', 'Send client recap', '发送客户纪要邮件'), 'Alex', tr(lang, 'Vendredi', 'Friday', '周五'), tr(lang, 'À faire', 'To do', '待处理')],
            ],
          },
        ],
      };

    case 'commercial-proposal':
      return {
        title: tr(lang, 'Proposition Commerciale & Devis', 'Commercial Proposal & Quote', '商业提案与报价单'),
        subtitle: tr(
          lang,
          'Périmètre, livrables chiffrés, planning et conditions générales',
          'Scope, priced deliverables, delivery timeline & terms',
          '项目范围、交付清单与报价、周期及条款'
        ),
        settings: makeSettings('executive', {
          accentColor: 'indigo',
          tableStyle: 'bordered',
          calloutStyle: 'card',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, '1. Contexte & Objectifs client', '1. Client Context & Goals', '1. 客户背景与目标'),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Reformulez les enjeux exprimés par votre client et la valeur mesurable apportée par votre solution.',
              'Restate the client challenge and the measurable value your engagement delivers.',
              '概述客户当前面临的业务痛点，以及本方案将带来的可量化价值。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '2. Livrables & Chiffrage détaillé', '2. Deliverables & Pricing', '2. 交付内容与报价明细'),
          },
          {
            id: uid('blk'),
            type: 'table',
            tableAlign: ['left', 'left', 'right', 'right'],
            headers: [
              tr(lang, 'Lot / Livrable', 'Deliverable', '交付项'),
              tr(lang, 'Détail', 'Description', '说明'),
              tr(lang, 'Jours', 'Days', '人天'),
              tr(lang, 'Montant HT', 'Amount', '金额'),
            ],
            rows: [
              [tr(lang, 'Phase 1 · Audit & Architecture', 'Phase 1 · Discovery & Spec', '阶段一：调研与架构'), tr(lang, 'Atelier + dossier d’architecture', 'Workshop + blueprint', '需求调研 + 方案蓝图'), '3', '2 400 €'],
              [tr(lang, 'Phase 2 · Réalisation', 'Phase 2 · Implementation', '阶段二：核心实施'), tr(lang, 'Déploiement, tests & recette', 'Build, QA & UAT', '开发交付与验收测试'), '8', '6 400 €'],
              [tr(lang, 'Phase 3 · Formation & Suivi', 'Phase 3 · Handover', '阶段三：培训与陪跑'), tr(lang, 'Documentation + 2 sessions équipe', 'Docs + 2 training workshops', '文档交付 + 团队培训'), '2', '1 400 €'],
              [tr(lang, 'Total HT', 'Total (excl. tax)', '不含税总计'), tr(lang, 'Validité du devis : 30 jours', 'Quote valid for 30 days', '报价有效期 30 天'), '13', '10 200 €'],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '3. Calendrier & Conditions', '3. Timeline & Commercial Terms', '3. 交付周期与付款条款'),
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Modalités de règlement', 'Payment Terms', '付款条件'),
            content: tr(
              lang,
              '40 % à la signature · 40 % à la livraison bêta · 20 % à la recette finale (paiement à 30 jours).',
              '40% upon sign-off · 40% at beta delivery · 20% upon final acceptance (Net 30).',
              '签约支付 40% · Beta 交付支付 40% · 终验上线支付 20%（账期 30 天）。'
            ),
          },
        ],
      };

    case 'project-roadmap':
      return {
        title: tr(lang, 'Feuille de route Projet (Roadmap)', 'Project Roadmap', '项目路线图'),
        subtitle: tr(
          lang,
          'Phases, jalons, propriétaires, priorités et gestion des risques',
          'Phases, milestones, owners, priorities & risk register',
          '阶段规划、核心里程碑、优先级与风险管控'
        ),
        settings: makeSettings('executive', {
          accentColor: 'sage',
          tableStyle: 'striped',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, '1. Plan des phases & jalons', '1. Phases & Milestones', '1. 阶段与里程碑总览'),
          },
          {
            id: uid('blk'),
            type: 'table',
            headers: [
              tr(lang, 'Phase', 'Phase', '阶段'),
              tr(lang, 'Jalon clé', 'Key Milestone', '关键里程碑'),
              tr(lang, 'Priorité', 'Priority', '优先级'),
              tr(lang, 'Fenêtre', 'Window', '时间窗口'),
              tr(lang, 'Statut', 'Status', '状态'),
            ],
            rows: [
              [tr(lang, 'P1 · Cadrage', 'P1 · Discovery', '阶段一：立项'), tr(lang, 'Validation cahier des charges', 'PRD sign-off', '需求说明书签批'), 'P0', 'S1–S2', tr(lang, 'Terminé', 'Done', '已完成')],
              [tr(lang, 'P2 · Noyau produit', 'P2 · Core Build', '阶段二：核心开发'), tr(lang, 'Version alpha interne', 'Internal alpha', '内部 Alpha 版本'), 'P0', 'S3–S6', tr(lang, 'En cours', 'In progress', '进行中')],
              [tr(lang, 'P3 · Bêta privée', 'P3 · Private Beta', '阶段三：灰度测试'), tr(lang, 'Tests utilisateurs & correctifs', 'User testing & polish', '用户测试与优化'), 'P1', 'S7–S8', tr(lang, 'Planifié', 'Planned', '计划中')],
              [tr(lang, 'P4 · Lancement', 'P4 · Launch', '阶段四：正式发布'), tr(lang, 'Mise en production générale', 'General availability', '全量上线发布'), 'P0', 'S9', tr(lang, 'À venir', 'Upcoming', '待启动')],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '2. Risques & Dépendances', '2. Risks & Dependencies', '2. 风险与依赖事项'),
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'alert',
            calloutTitle: tr(lang, 'Point de vigilance critique', 'Critical Watchpoint', '关键风险提示'),
            content: tr(
              lang,
              'Verrouiller les API externes avant fin S3 afin d’éviter tout décalage sur le jalon Bêta.',
              'Freeze external API contracts before end of Week 3 to protect the Beta milestone.',
              '务必在第 3 周前冻结外部接口规范，以免影响灰度测试里程碑。'
            ),
          },
        ],
      };

    case 'weekly-planner':
      return {
        title: tr(lang, 'Weekly Planner — Semaine Type', 'Weekly Planner', '周计划与复盘表'),
        subtitle: tr(
          lang,
          'Top 3 objectifs de la semaine, planning quotidien et bilan',
          'Top 3 weekly outcomes, daily blocks & Friday review',
          '本周三大核心目标、每日日程安排与周末复盘'
        ),
        settings: makeSettings('minimal', {
          accentColor: 'sage',
          tableStyle: 'striped',
          calloutStyle: 'sidebar',
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Top 3 priorités de la semaine', 'Top 3 Weekly Goals', '本周 3 项最高优先级目标'),
            content: tr(
              lang,
              '1. Livrer le dossier principal · 2. Clôturer les relances en attente · 3. 3 séances de sport',
              '1. Ship flagship deliverable · 2. Clear pending follow-ups · 3. 3 workouts',
              '1. 交付核心项目 · 2. 清空待跟进沟通 · 3. 完成 3 次体能训练'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Planning journalier', 'Day-by-Day Schedule', '每日时间规划'),
          },
          {
            id: uid('blk'),
            type: 'table',
            headers: [
              tr(lang, 'Jour', 'Day', '星期'),
              tr(lang, 'Matin (Deep Work)', 'Morning (Deep Work)', '上午（深度工作）'),
              tr(lang, 'Après-midi', 'Afternoon', '下午'),
              tr(lang, 'Fait', 'Done', '完成'),
            ],
            rows: [
              [tr(lang, 'Lundi', 'Mon', '周一'), tr(lang, 'Lancement & tâche n°1', 'Kickoff & Priority #1', '启动与一号任务'), tr(lang, 'Réunions d’alignement', 'Alignment syncs', '团队对齐会议'), '☐'],
              [tr(lang, 'Mardi', 'Tue', '周二'), tr(lang, 'Production intense (2h)', 'Deep production block', '专注产出 2 小时'), tr(lang, 'Revues & retours', 'Reviews & feedback', '评审与反馈处理'), '☐'],
              [tr(lang, 'Mercredi', 'Wed', '周三'), tr(lang, 'Avancement projet clé', 'Key project sprint', '核心项目推进'), tr(lang, 'Suivi administratif', 'Admin & follow-ups', '行政与沟通跟进'), '☐'],
              [tr(lang, 'Jeudi', 'Thu', '周四'), tr(lang, 'Finalisation & tests', 'Polish & QA', '完善细节与测试'), tr(lang, 'Préparation semaine S+1', 'Next-week prep', '下周规划准备'), '☐'],
              [tr(lang, 'Vendredi', 'Fri', '周五'), tr(lang, 'Clôture & livraison', 'Wrap-up & shipping', '收尾与交付'), tr(lang, 'Bilan & boîte de réception zéro', 'Weekly review & inbox zero', '周复盘与清零'), '☐'],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 3,
            content: tr(lang, 'Bilan du vendredi', 'Friday Review', '周五复盘笔记'),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Ce qui a bien fonctionné cette semaine et ce qu’il faut ajuster pour la semaine prochaine :',
              'Wins this week & one thing to refine next week:',
              '本周亮点成果与下周需要微调改进的一件事：'
            ),
          },
        ],
      };

    case 'daily-timeblocking':
      return {
        title: tr(lang, 'Daily Time-Blocking', 'Daily Time-Blocking', '每日时间块规划'),
        subtitle: tr(
          lang,
          '3 priorités absolues, blocs horaires dédiés et notes rapides',
          'Top 3 non-negotiables, hourly focus blocks & scratchpad',
          '今日三大核心要务、整点时间块与灵感便签'
        ),
        settings: makeSettings('minimal', {
          accentColor: 'amber',
          tableStyle: 'clean',
          calloutStyle: 'sidebar',
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Top 3 priorités absolues', 'Top 3 Non-Negotiables', '今日必达三件事'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, '☐ Priorité #1 (tâche à plus fort impact)', '☐ Priority #1 (highest leverage task)', '☐ 首要任务（最高价值产出）'),
              tr(lang, '☐ Priorité #2', '☐ Priority #2', '☐ 第二优先任务'),
              tr(lang, '☐ Priorité #3', '☐ Priority #3', '☐ 第三优先任务'),
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Créneaux horaires', 'Time Blocks', '时间块安排'),
          },
          {
            id: uid('blk'),
            type: 'table',
            headers: [
              tr(lang, 'Créneau', 'Time', '时段'),
              tr(lang, 'Bloc prévu', 'Planned Focus', '专注事项'),
              tr(lang, 'Notes / Énergie', 'Notes', '备注'),
            ],
            rows: [
              ['08:30 – 10:30', tr(lang, 'Deep Work · Priorité #1', 'Deep Work · Priority #1', '深度专注：首要任务'), tr(lang, 'Notifications coupées', 'Notifications off', '开启勿扰模式')],
              ['10:45 – 12:00', tr(lang, 'Priorité #2 & messages urgents', 'Priority #2 & urgent replies', '次要任务与紧急回复'), ''],
              ['13:30 – 15:30', tr(lang, 'Réunions / Collaboration', 'Meetings & collaboration', '会议与团队协作'), ''],
              ['16:00 – 17:30', tr(lang, 'Priorité #3 & clôture', 'Priority #3 & daily shutdown', '收尾工作与明日准备'), ''],
            ],
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Notes libres & idées capturées', 'Scratchpad & Captured Ideas', '随手灵感记录'),
            content: tr(
              lang,
              'Notez ici les idées parasites pour rester concentré sur le bloc en cours.',
              'Park stray thoughts here to stay locked on the active block.',
              '将临时想到的杂事暂存于此，保持当前时间块高度专注。'
            ),
          },
        ],
      };

    case 'habit-tracker':
      return {
        title: tr(lang, 'Habit Tracker — Suivi 7 Jours', '7-Day Habit Tracker', '7 天习惯打卡跟踪表'),
        subtitle: tr(
          lang,
          'Routines quotidiennes sur 7 jours avec indicateur de régularité',
          'Daily routines across 7 days with consistency streak',
          '连续 7 天日常习惯打卡与完成率统计'
        ),
        settings: makeSettings('cornell', {
          accentColor: 'sage',
          tableStyle: 'bordered',
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Grille hebdomadaire des habitudes', 'Weekly Habit Grid', '本周习惯打卡表'),
          },
          {
            id: uid('blk'),
            type: 'table',
            tableAlign: ['left', 'center', 'center', 'center', 'center', 'center', 'center', 'center', 'right'],
            headers: [
              tr(lang, 'Habitude', 'Habit', '习惯项目'),
              tr(lang, 'Lun', 'Mon', '一'),
              tr(lang, 'Mar', 'Tue', '二'),
              tr(lang, 'Mer', 'Wed', '三'),
              tr(lang, 'Jeu', 'Thu', '四'),
              tr(lang, 'Ven', 'Fri', '五'),
              tr(lang, 'Sam', 'Sat', '六'),
              tr(lang, 'Dim', 'Sun', '日'),
              tr(lang, 'Score', 'Score', '达成'),
            ],
            rows: [
              [tr(lang, 'Lecture 20 min', 'Read 20 min', '阅读 20 分钟'), '☑', '☑', '☐', '☐', '☐', '☐', '☐', '2/7'],
              [tr(lang, 'Sport / Marche 30 min', 'Workout / Walk 30m', '运动 / 步行 30 分钟'), '☑', '☐', '☐', '☐', '☐', '☐', '☐', '1/7'],
              [tr(lang, 'Zéro écran avant 8h', 'No screens before 8am', '8 点前不刷手机'), '☐', '☐', '☐', '☐', '☐', '☐', '☐', '0/7'],
              [tr(lang, 'Hydratation 2L', 'Hydration 2L', '饮水 2 升'), '☑', '☑', '☐', '☐', '☐', '☐', '☐', '2/7'],
              [tr(lang, 'Planifier le lendemain', 'Plan tomorrow', '睡前规划明日'), '☑', '☐', '☐', '☐', '☐', '☐', '☐', '1/7'],
            ],
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Règle des 2 jours', 'Never Miss Twice', '两天不中断法则'),
            content: tr(
              lang,
              'Ne jamais manquer deux jours consécutifs la même habitude : une mini-session de 5 min suffit pour préserver la chaîne.',
              'Never skip the same habit two days in a row—even a 5-minute micro-session keeps the streak alive.',
              '同一个习惯绝不连续两天中断，哪怕只做 5 分钟也能守住节奏。'
            ),
          },
        ],
      };

    case 'launch-checklist':
      return {
        title: tr(lang, 'Checklist de Lancement / Départ', 'Launch & Readiness Checklist', '上线发布 / 出行准备清单'),
        subtitle: tr(
          lang,
          'Vérifications structurées étape par étape avant mise en route',
          'Stage-by-stage verification before go-live or departure',
          '分阶段逐项核对，确保万无一失'
        ),
        settings: makeSettings('minimal', {
          accentColor: 'indigo',
          calloutStyle: 'sidebar',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Étape 1 · Préparation & Vérifications', 'Stage 1 · Preparation & Checks', '第一阶段：前置准备与核验'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, '☐ Valider le périmètre et la liste des indispensables', '☐ Confirm final scope and essential items', '☐ 确认最终范围与必备清单'),
              tr(lang, '☐ Tester les accès, sauvegardes et plans de secours', '☐ Verify credentials, backups & fallback plan', '☐ 检查权限、备份与应急预案'),
              tr(lang, '☐ Aligner toutes les parties prenantes sur l’heure H', '☐ Align stakeholders on launch window', '☐ 与相关成员同步启动时间窗'),
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Étape 2 · Exécution Jour J', 'Stage 2 · Launch Day Execution', '第二阶段：当日执行'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, '☐ Effectuer le contrôle qualité final en conditions réelles', '☐ Run live smoke test', '☐ 真实环境下完成冒烟测试'),
              tr(lang, '☐ Publier l’annonce officielle et partager le lien', '☐ Publish announcement & share links', '☐ 发布正式公告并分享链接'),
            ],
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'alert',
            calloutTitle: tr(lang, 'Suivi H+24', '24-Hour Post-Launch Check', '发布后 24 小时复核'),
            content: tr(
              lang,
              'Contrôler les retours initiaux et consigner tout ajustement urgent.',
              'Monitor early feedback and log any high-priority adjustments.',
              '持续跟踪首批反馈并记录任何高优先级改进项。'
            ),
          },
        ],
      };

    case 'modern-cv':
      return {
        title: tr(lang, 'Prénom Nom — Titre du Poste', 'First Last — Role Title', '姓名 — 应聘职位'),
        subtitle: tr(
          lang,
          'email@exemple.com · +33 6 00 00 00 00 · Ville · Portfolio / LinkedIn',
          'email@example.com · +1 555 000 0000 · City · Portfolio / LinkedIn',
          'email@example.com · +86 138 0000 0000 · 城市 · 个人主页 / LinkedIn'
        ),
        settings: makeSettings('executive', {
          accentColor: 'graphite',
          pageWidth: 'standard',
          pageMargins: 'compact',
          marginTopPx: 36,
          marginBottomPx: 36,
          marginLeftPx: 44,
          marginRightPx: 44,
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'definition',
            calloutTitle: tr(lang, 'Profil professionnel', 'Executive Profile', '个人简介'),
            content: tr(
              lang,
              '5+ ans d’expérience en [Domaine]. Spécialisé dans [Compétence clé] avec un impact mesurable sur [Résultat].',
              '5+ years of experience in [Domain]. Focused on [Core Skill] delivering measurable gains in [Outcome].',
              '拥有 5 年以上[领域]经验，擅长[核心能力]，曾主导多项产生量化业务成果的关键项目。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Expériences professionnelles', 'Professional Experience', '工作经历'),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 3,
            content: tr(lang, 'Poste Actuel — Entreprise (2023 – Présent)', 'Current Role — Company (2023 – Present)', '现任职位 — 公司名称 (2023 – 至今)'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, 'Piloté [projet clé], générant +32 % de [métrique] en 6 mois', 'Led [flagship initiative], lifting [metric] by +32% in 6 months', '主导[核心项目]，6 个月内推动[核心指标]提升 32%'),
              tr(lang, 'Structuré les processus d’équipe et réduit les délais de 25 %', 'Streamlined team workflows, reducing cycle time by 25%', '重构团队协作流程，将整体交付周期缩短 25%'),
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 3,
            content: tr(lang, 'Poste Précédent — Entreprise (2020 – 2023)', 'Previous Role — Company (2020 – 2023)', '过往职位 — 公司名称 (2020 – 2023)'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, 'Déployé [solution] auprès de 12 000 utilisateurs actifs', 'Launched [solution] reaching 12,000 active users', '推动[产品/方案]上线并覆盖 12,000 名活跃用户'),
            ],
          },
          {
            id: uid('blk'),
            type: 'columns',
            columnRatio: '50-50',
            leftTitle: tr(lang, 'Formation & Diplômes', 'Education', '教育背景'),
            rightTitle: tr(lang, 'Compétences & Langues', 'Skills & Languages', '核心技能与语言'),
            leftContent: tr(
              lang,
              '• Master / École [Nom] (2018 – 2020)\n• Licence / Bachelor [Spécialité] (2015 – 2018)',
              '• M.Sc. / University [Name] (2018 – 2020)\n• B.Sc. [Major] (2015 – 2018)',
              '• 硕士 · [院校名称] [专业] (2018 – 2020)\n• 本科 · [院校名称] [专业] (2015 – 2018)'
            ),
            rightContent: tr(
              lang,
              '• Techniques : [Outil 1, Outil 2, Outil 3]\n• Méthodes : Gestion de projet, Analyse\n• Langues : Français (Natif), Anglais (C1)',
              '• Technical: [Skill 1, Skill 2, Skill 3]\n• Methods: Product Strategy, Analytics\n• Languages: English (Native), French (Fluent)',
              '• 专业技能：[技能 1、技能 2、技能 3]\n• 方法论：项目管理、数据分析\n• 语言能力：中文（母语）、英语（流利）'
            ),
          },
        ],
      };

    case 'cover-letter':
      return {
        title: tr(lang, 'Lettre de Motivation', 'Cover Letter', '求职信'),
        subtitle: tr(
          lang,
          'Objet : Candidature au poste de [Intitulé du poste] · [Entreprise]',
          'Subject: Application for [Role Title] at [Company]',
          '主题：应聘 [目标公司] [职位名称] 一职'
        ),
        settings: makeSettings('academic', {
          accentColor: 'indigo',
          pageWidth: 'narrow',
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Madame, Monsieur,<br><br><strong>Accroche :</strong> Expliquez en 3 lignes pourquoi cette entreprise et ce poste résonnent avec votre parcours et vos réalisations récentes.',
              'Dear Hiring Team,<br><br><strong>Opening Hook:</strong> Explain in 3 crisp lines why this company and role align with your recent impact.',
              '尊敬的招聘负责人：<br><br><strong>开篇切入：</strong>用三句话简要说明您为何关注贵公司与该职位，以及您最匹配的近期成果。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 3,
            content: tr(lang, 'Mon parcours & valeur ajoutée', 'Relevant Track Record', '过往经历与核心价值'),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Détaillez 1 à 2 réussites chiffrées directement transposables aux défis de l’équipe (problème posé, action menée, résultat obtenu).',
              'Highlight 1–2 quantified achievements directly transferable to the team’s priorities (context, action, measurable result).',
              '展开 1 至 2 个与目标岗位高度契合的量化成果（问题背景、采取行动、实际结果）。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 3,
            content: tr(lang, 'Notre projet commun', 'What We Can Build Together', '未来合作展望'),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Montrez comment vous souhaitez contribuer dès les 90 premiers jours et proposez un échange.',
              'Share how you plan to contribute in your first 90 days and invite a conversation.',
              '阐述入职前 90 天内如何快速创造价值，并礼貌表达进一步面谈交流的意愿。'
            ),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Veuillez agréer, Madame, Monsieur, l’expression de mes salutations distinguées.<br><strong>[Prénom Nom]</strong>',
              'Sincerely,<br><strong>[First Last]</strong>',
              '此致<br>敬礼！<br><strong>[您的姓名]</strong>'
            ),
          },
        ],
      };

    case 'interview-prep':
      return {
        title: tr(lang, 'Préparation d’Entretien (Méthode STAR)', 'Interview Prep (STAR Matrix)', '面试准备手册（STAR 法则）'),
        subtitle: tr(
          lang,
          'Questions fréquentes, réponses structurées STAR et questions au recruteur',
          'Common questions, STAR answer matrix & questions for interviewers',
          '高频问题、STAR 结构化应答表与反问面试官清单'
        ),
        settings: makeSettings('minimal', {
          accentColor: 'plum',
          tableStyle: 'striped',
          calloutStyle: 'sidebar',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Pitch 60 secondes (« Parlez-moi de vous »)', '60-Second Elevator Pitch', '60 秒自我介绍框架'),
            content: tr(
              lang,
              'Présent (poste & spécialité) → Passé (1 réussite chiffrée marquante) → Futur (pourquoi ce poste précis aujourd’hui).',
              'Present (current focus) → Past (1 standout quantified win) → Future (why this exact role now).',
              '现在（当前定位与专长）→ 过去（1 个高光量化成果）→ 未来（为什么选择这个岗位）。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Matrice des réponses STAR', 'STAR Story Matrix', 'STAR 案例应答矩阵'),
          },
          {
            id: uid('blk'),
            type: 'table',
            headers: [
              tr(lang, 'Compétence / Question', 'Question / Theme', '考察维度 / 问题'),
              tr(lang, 'Situation & Tâche', 'Situation & Task', '情境与任务 (S/T)'),
              tr(lang, 'Action menée', 'Action Taken', '核心行动 (A)'),
              tr(lang, 'Résultat chiffré', 'Result', '量化结果 (R)'),
            ],
            rows: [
              [
                tr(lang, 'Gestion d’un projet complexe', 'Complex project delivery', '复杂项目推进'),
                tr(lang, 'Délai serré de 4 semaines', 'Tight 4-week deadline', '4 周高压交付周期'),
                tr(lang, 'Découpage jalons & points quotidiens', 'Split milestones & daily syncs', '拆解里程碑并每日对齐'),
                tr(lang, 'Livré à 100 % dans les temps', 'Shipped 100% on schedule', '100% 按期高质量上线'),
              ],
              [
                tr(lang, 'Désaccord ou crise d’équipe', 'Conflict resolution', '跨团队分歧解决'),
                tr(lang, 'Blocage produit vs technique', 'Product vs Eng trade-off', '产品与研发方案分歧'),
                tr(lang, 'Atelier chiffré autour des données clients', 'Data-backed alignment session', '用用户数据驱动共识会'),
                tr(lang, 'Adoption unanime en 48h', 'Aligned within 48h', '48 小时内达成一致'),
              ],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'Questions pertinentes à poser en fin d’entretien', 'Smart Questions to Ask', '反问面试官的加分问题'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'bullet',
            items: [
              tr(lang, 'Qu’est-ce qui ferait d’une personne recrutée sur ce poste une vraie réussite à 6 mois ?', 'What would make someone wildly successful in this role after 6 months?', '在这个岗位上，入职 6 个月后做到什么程度会被认为非常成功？'),
              tr(lang, 'Quel est le principal défi de l’équipe sur le prochain trimestre ?', 'What is the team’s #1 challenge next quarter?', '团队在下个季度面临的最大挑战是什么？'),
            ],
          },
        ],
      };

    case 'essay':
      return {
        title: tr(lang, 'Article / Essai Éditorial', 'Editorial Article / Essay', '专题文章 / 随笔'),
        subtitle: tr(
          lang,
          'Chapeau d’ouverture, lettrine littéraire et rythme typographique',
          'Editorial lead, drop cap & refined typographic pacing',
          '导语开篇、首字下沉与优雅排版节奏'
        ),
        settings: makeSettings('creative', {
          accentColor: 'plum',
          fontFamily: 'serif',
          headingFontFamily: 'display',
          dropCap: true,
          lineHeight: 1.8,
          pageWidth: 'narrow',
          showToc: false,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Les grandes idées gagnent en force lorsqu’elles trouvent une mise en page silencieuse, précise et respirante. Ce premier paragraphe active la lettrine éditoriale pour installer immédiatement votre voix.',
              'Great ideas gain authority when paired with quiet, spacious typography. This opening paragraph enables the editorial drop cap to anchor your narrative voice.',
              '真正打动人心的思想，需要克制而呼吸感十足的版式来承载。本段默认开启首字下沉，为整篇文章奠定沉稳的叙事基调。'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'I. L’émergence du sujet', 'I. Setting the Scene', '一、缘起与观察'),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Développez votre observation initiale avec un rythme alternant phrases courtes et analyses nuancées.',
              'Build out your opening observation with measured cadence and concrete detail.',
              '以细腻具体的观察展开论述，兼顾长短句的阅读节奏。'
            ),
          },
          {
            id: uid('blk'),
            type: 'quote',
            content: tr(
              lang,
              'La clarté est la politesse de l’esprit envers son lecteur.',
              'Clarity is the courtesy a writer extends to the reader’s attention.',
              '清晰与克制，是作者献给读者注意力最好的礼貌。'
            ),
            attribution: tr(lang, 'Carnet éditorial · Orchestra', 'Editorial Notebook · Orchestra', 'Orchestra 编辑手记'),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, 'II. Ce qui demeure essentiel', 'II. What Endures', '二、回归本质'),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Concluez sur une ouverture mémorable qui prolonge la réflexion après la lecture.',
              'Close with a resonant insight that lingers beyond the final line.',
              '以发人深省的余韵收束全文，留给读者继续思考的空间。'
            ),
          },
        ],
      };

    case 'book-notes':
      return {
        title: tr(lang, 'Fiche de Lecture — [Titre du Livre]', 'Book Notes — [Book Title]', '读书笔记 — 《书名》'),
        subtitle: tr(
          lang,
          'Auteur · Année · Thème · Note personnelle : ★★★★☆',
          'Author · Year · Genre · Rating: ★★★★☆',
          '作者 · 出版年份 · 主题 · 个人评分：★★★★☆'
        ),
        settings: makeSettings('creative', {
          accentColor: 'amber',
          calloutStyle: 'sidebar',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'table',
            headers: [
              tr(lang, 'Fiche signalétique', 'Book Metadata', '书籍信息'),
              tr(lang, 'Détail', 'Details', '详情'),
            ],
            rows: [
              [tr(lang, 'Auteur & Édition', 'Author & Publisher', '作者与出版社'), '[Nom, Éditeur]'],
              [tr(lang, 'Thèse en 1 phrase', 'One-Sentence Thesis', '一句话核心主旨'), tr(lang, 'L’idée maîtresse à retenir absolument.', 'The single big idea to remember.', '全书最值得带走的一条核心洞见。')],
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '1. Idées majeures', '1. Core Ideas', '1. 核心观点提炼'),
          },
          {
            id: uid('blk'),
            type: 'list',
            listStyle: 'numbered',
            items: [
              tr(lang, 'Idée clé #1 et son application concrète', 'Key insight #1 and practical takeaway', '核心观点 1 及实践启示'),
              tr(lang, 'Idée clé #2 et contre-exemple notable', 'Key insight #2 and notable counter-example', '核心观点 2 及反面案例'),
              tr(lang, 'Idée clé #3', 'Key insight #3', '核心观点 3'),
            ],
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '2. Citations favorites', '2. Favorite Quotes', '2. 精彩摘录'),
          },
          {
            id: uid('blk'),
            type: 'quote',
            content: tr(
              lang,
              'Recopiez ici le passage le plus marquant de l’ouvrage.',
              'Transcribe the most memorable passage from the book here.',
              '在此摘录全书最触动你的金句或段落。'
            ),
            attribution: tr(lang, 'Chapitre X, p. 42', 'Chapter X, p. 42', '第 X 章，第 42 页'),
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'tip',
            calloutTitle: tr(lang, 'Plan d’action personnel', 'Personal Action Plan', '我的行动清单'),
            content: tr(
              lang,
              '1 habitude ou expérimentation concrète à mettre en œuvre dès cette semaine suite à cette lecture.',
              '1 concrete habit or experiment to apply this week based on what you read.',
              '读完本书后，本周内立即着手尝试的 1 个具体改变。'
            ),
          },
        ],
      };

    case 'creative-brief':
      return {
        title: tr(lang, 'Cahier des Charges / Brief Créatif', 'Creative Brief & Project Spec', '创意简报与需求规格书'),
        subtitle: tr(
          lang,
          'Objectifs, public cible, contraintes et tableau des livrables',
          'Objectives, target audience, constraints & deliverables',
          '项目目标、目标受众、约束条件与交付清单'
        ),
        settings: makeSettings('minimal', {
          accentColor: 'plum',
          tableStyle: 'bordered',
          calloutStyle: 'card',
          showToc: true,
        }),
        blocks: [
          {
            id: uid('blk'),
            type: 'heading',
            level: 1,
            content: tr(lang, '1. Vision & Objectifs', '1. Vision & Objectives', '1. 愿景与核心目标'),
          },
          {
            id: uid('blk'),
            type: 'paragraph',
            content: tr(
              lang,
              'Décrivez le but du projet, le problème résolu et les critères de succès mesurables.',
              'Describe the project purpose, problem solved, and measurable success criteria.',
              '说明项目立意、要解决的核心问题以及可衡量的成功标准。'
            ),
          },
          {
            id: uid('blk'),
            type: 'columns',
            columnRatio: '50-50',
            leftTitle: tr(lang, 'Cible & Positionnement', 'Target Audience', '目标受众与定位'),
            rightTitle: tr(lang, 'Contraintes & Ton', 'Constraints & Tone', '约束条件与调性'),
            leftContent: tr(
              lang,
              '• Utilisateurs principaux : [Profil]\n• Besoin clé : [Attente]\n• Promesse : [Bénéfice]',
              '• Primary users: [Persona]\n• Core need: [Pain point]\n• Promise: [Value]',
              '• 核心用户：[典型画像]\n• 核心诉求：[关键痛点]\n• 价值主张：[核心利益]'
            ),
            rightContent: tr(
              lang,
              '• Direction artistique : [Style]\n• Budget / Délai : [Cadre]\n• À éviter : [Hors-sujet]',
              '• Art direction: [Style]\n• Budget / Timeline: [Cap]\n• Avoid: [Anti-patterns]',
              '• 视觉调性：[设计风格]\n• 预算与周期：[范围]\n• 规避项：[禁忌清单]'
            ),
          },
          {
            id: uid('blk'),
            type: 'heading',
            level: 2,
            content: tr(lang, '2. Livrables attendus', '2. Expected Deliverables', '2. 交付物清单'),
          },
          {
            id: uid('blk'),
            type: 'table',
            headers: [
              tr(lang, 'Livrable', 'Deliverable', '交付物'),
              tr(lang, 'Format', 'Format', '格式要求'),
              tr(lang, 'Échéance', 'Deadline', '截止日期'),
              tr(lang, 'Validation', 'Sign-off', '验收人'),
            ],
            rows: [
              [tr(lang, 'Direction créative & moodboard', 'Creative direction & moodboard', '创意方向与情绪板'), 'PDF / Figma', 'S2', tr(lang, 'Client', 'Client', '客户')],
              [tr(lang, 'Maquettes & prototypes', 'Mockups & prototypes', '高保真设计与原型'), 'Interactive', 'S4', tr(lang, 'Product Lead', 'Product Lead', '产品负责人')],
              [tr(lang, 'Kit final prêt à déployer', 'Production asset kit', '终版上线资产包'), 'SVG / Web', 'S6', tr(lang, 'Direction', 'Stakeholders', '项目总监')],
            ],
          },
          {
            id: uid('blk'),
            type: 'callout',
            calloutVariant: 'definition',
            calloutTitle: tr(lang, 'Critère de validation finale', 'Final Approval Criterion', '最终验收标准'),
            content: tr(
              lang,
              'Cohérence visuelle complète sur desktop/mobile et respect de la charte validée.',
              'Full visual consistency across desktop/mobile and adherence to approved brand guidelines.',
              '桌面端与移动端视觉完全一致，并严格符合既定品牌规范。'
            ),
          },
        ],
      };

    case 'blank':
    default:
      return {
        title: tr(lang, 'Document sans titre', 'Untitled document', '无标题文档'),
        subtitle: '',
        settings: makeSettings('minimal', { accentColor: 'indigo', showToc: false }),
        blocks: [{ id: uid('blk'), type: 'paragraph', content: '' }],
      };
  }
}

export function createDocumentFromTemplate(
  templateId: TemplateId,
  lang: Language,
  folderId: string | null = null
): PartitionDocument {
  const now = new Date().toISOString();
  const payload = buildTemplatePayload(templateId, lang);
  return {
    id: uid('doc'),
    folderId,
    title: payload.title,
    subtitle: payload.subtitle,
    author: '',
    createdAt: now,
    updatedAt: now,
    settings: payload.settings,
    blocks: payload.blocks,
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
