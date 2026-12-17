import { Language } from '../types/partition';

export interface TranslationSchema {
  brand: {
    suite: string;
    app: string;
  };
  topbar: {
    maestroOs: string;
    newDocument: string;
    styleLabel: string;
    conductorBtn: string;
    sheetBtn: string;
    exportBtn: string;
    nightMode: string;
    paperMode: string;
    guideBtn: string;
    tools: string;
    macTerminal: string;
    aiConnector: string;
    importExport: string;
    snapshots: string;
    settings: string;
    pageSettings: string;
    convertBtn: string;
    mergePdfBtn: string;
    pdfImagesBtn: string;
    ocrBtn: string;
    quizBtn: string;
    codeViewerBtn: string;
  };
  welcome: {
    kicker: string;
    title: string;
    subtitle: string;
    newDocBtn: string;
    newDocDesc: string;
    importBtn: string;
    importDesc: string;
    dropHint: string;
    supportedFormats: string;
    importing: string;
    importError: string;
  };
  status: {
    localAuto: string;
    aiOff: string;
    aiLocal: string;
    aiByok: string;
  };
  styles: {
    minimal: string;
    academic: string;
    executive: string;
    creative: string;
    cornell: string;
  };
  templates: {
    modalTitle: string;
    modalSubtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    essentialsTitle: string;
    popularBadge: string;
    useBtn: string;
    blocksLabel: string;
    hasTableLabel: string;
    hasColumnsLabel: string;
    emptySearch: string;
    resetSearch: string;
    categories: {
      admissions: string;
      studies: string;
      finance: string;
      business: string;
      productivity: string;
      career: string;
      writing: string;
    };
    items: Record<
      import('../types/partition').TemplateId,
      { name: string; desc: string }
    >;
  };
  library: {
    title: string;
    importBtn: string;
    convertBtn: string;
    searchPlaceholder: string;
    newFolder: string;
    newFolderPlaceholder: string;
    unfiled: string;
    rename: string;
    duplicate: string;
    delete: string;
    moveToFolder: string;
    noFolder: string;
    emptySearch: string;
    emptyLibrary: string;
    docsCount: string;
    collapse: string;
    expand: string;
  };
  editor: {
    untitled: string;
    subtitlePlaceholder: string;
    authorPlaceholder: string;
    words: string;
    minRead: string;
    tocTitle: string;
    tocEmpty: string;
    addBlock: string;
    pageLabel: string;
    blockTypes: {
      heading: string;
      paragraph: string;
      callout: string;
      quote: string;
      list: string;
      table: string;
      divider: string;
      columns: string;
      quiz: string;
      code: string;
      image: string;
    };
    calloutVariants: {
      definition: string;
      tip: string;
      alert: string;
      formula: string;
    };
    headings: {
      h1: string;
      h2: string;
      h3: string;
    };
    listModes: {
      bullet: string;
      numbered: string;
      addItem: string;
    };
    tableControls: {
      addRow: string;
      removeRow: string;
      addCol: string;
      removeCol: string;
      striped: string;
      compact: string;
      alignCols: string;
    };
    columnsControls: {
      cuesPlaceholder: string;
      notesPlaceholder: string;
      ratio3070: string;
      ratio4060: string;
      ratio5050: string;
    };
    placeholders: {
      heading: string;
      paragraph: string;
      calloutTitle: string;
      calloutBody: string;
      quote: string;
      attribution: string;
      listItem: string;
    };
    blockActions: {
      moveUp: string;
      moveDown: string;
      duplicate: string;
      delete: string;
      toTable: string;
    };
    formatting: {
      bold: string;
      italic: string;
      code: string;
      highlight: string;
    };
    aiActions: {
      label: string;
      rephrase: string;
      summarize: string;
      cornell: string;
      proofread: string;
      processing: string;
      errorPrefix: string;
    };
  };
  inspector: {
    title: string;
    noDocument: string;
    tabs: {
      colors: string;
      typography: string;
      page: string;
      headerFooter: string;
      blocksTables: string;
    };
    fontFamily: string;
    headingFontFamily: string;
    bodyFontFamily: string;
    fonts: {
      sans: string;
      serif: string;
      mono: string;
      display: string;
      handwriting: string;
    };
    fontSize: string;
    lineHeight: string;
    letterSpacing: string;
    paragraphSpacing: string;
    textAlign: string;
    alignments: {
      left: string;
      justify: string;
      center: string;
    };
    dropCap: string;
    pageFormat: string;
    formats: {
      fluid: string;
      a4: string;
      letter: string;
      a5: string;
      slide169: string;
    };
    orientation: string;
    orientations: {
      portrait: string;
      landscape: string;
    };
    pageWidth: string;
    widths: {
      narrow: string;
      standard: string;
      wide: string;
    };
    margins: string;
    marginSizes: {
      compact: string;
      normal: string;
      generous: string;
    };
    marginsPrecise: string;
    marginTop: string;
    marginBottom: string;
    marginLeft: string;
    marginRight: string;
    sheetRadius: string;
    sheetShadow: string;
    shadows: {
      none: string;
      soft: string;
      levitating: string;
      dramatic: string;
    };
    pageBorder: string;
    borders: {
      none: string;
      thin: string;
      double: string;
      ornate: string;
    };
    layoutColumns: string;
    headerText: string;
    headerPlaceholder: string;
    footerText: string;
    footerPlaceholder: string;
    showPageNumber: string;
    showAutoDate: string;
    watermarkText: string;
    watermarkPlaceholder: string;
    watermarkOpacity: string;
    calloutStyle: string;
    calloutStyles: {
      minimal: string;
      card: string;
      sidebar: string;
      neon: string;
    };
    tableStyle: string;
    tableStyles: {
      clean: string;
      striped: string;
      bordered: string;
      modern: string;
    };
    tableDensity: string;
    tableDensities: {
      compact: string;
      normal: string;
      spacious: string;
    };
    tableHeaderColor: string;
    accentColor: string;
    sheetBgColor: string;
    sheetBgGradient: string;
    sheetTextColor: string;
    headingColor: string;
    calloutBorderColor: string;
    freeColorLabel: string;
    resetColor: string;
    accents: {
      indigo: string;
      sage: string;
      amber: string;
      plum: string;
      graphite: string;
    };
    showToc: string;
    customCssActive: string;
    resetCss: string;
    saveThemeBtn: string;
    themeNamePlaceholder: string;
    savedThemesTitle: string;
    resetAllStyle: string;
  };
  terminal: {
    title: string;
    welcome: string;
    hint: string;
    prompt: string;
    unknownCommand: string;
    cleared: string;
    exported: string;
    noActiveDoc: string;
    resetDone: string;
  };
  aiModal: {
    title: string;
    subtitle: string;
    tier1Title: string;
    tier1Desc: string;
    tier1Badge: string;
    tier2Title: string;
    tier2Desc: string;
    tier3Title: string;
    tier3Desc: string;
    detectLocal: string;
    detecting: string;
    localConnected: string;
    localNotFound: string;
    provider: string;
    endpoint: string;
    model: string;
    apiKey: string;
    apiKeyNote: string;
    testConnection: string;
    validateKeyBtn: string;
    testing: string;
    testSuccess: string;
    testFailed: string;
    validBadge: string;
    invalidBadge401: string;
    showKey: string;
    hideKey: string;
    expectedPrefix: string;
    save: string;
    activeTier: string;
  };
  ioModal: {
    title: string;
    subtitle: string;
    exportSection: string;
    noActiveDocExport: string;
    importSection: string;
    exportPartition: string;
    exportPartitionDesc: string;
    exportMarkdown: string;
    exportMarkdownDesc: string;
    exportHtml: string;
    exportHtmlDesc: string;
    exportPdf: string;
    exportPdfDesc: string;
    importDrop: string;
    importFormats: string;
    importing: string;
    importSuccess: string;
    importError: string;
    close: string;
    openFullExport: string;
  };
  exportModal: {
    title: string;
    subtitle: string;
    noActiveDoc: string;
    exportingImg: string;
    noTablesForCsv: string;
    formats: {
      pdf: { name: string; desc: string };
      docx: { name: string; desc: string };
      md: { name: string; desc: string };
      html: { name: string; desc: string };
      txt: { name: string; desc: string };
      partition: { name: string; desc: string };
      tex: { name: string; desc: string };
      csv: { name: string; desc: string };
      png: { name: string; desc: string };
      jpg: { name: string; desc: string };
    };
  };
  settingsModal: {
    title: string;
    subtitle: string;
    maestroUrlLabel: string;
    maestroUrlHint: string;
    resetUrl: string;
    save: string;
    close: string;
  };
  tutorialModal: {
    title: string;
    subtitle: string;
    tabs: {
      basics: string;
      tables: string;
      localAi: string;
      cloudApi: string;
    };
    goToAiConfig: string;
    openLink: string;
    basicsTitle: string;
    basicsSteps: string[];
    tablesTitle: string;
    tablesSteps: string[];
    localAiTitle: string;
    localAiSteps: string[];
    cloudApiTitle: string;
    cloudApiSteps: string[];
    apiExplainerTitle: string;
    apiExplainerItems: { q: string; a: string }[];
  };
  mozart: {
    name: string;
    badgeLocal: string;
    badgeFreeAi: string;
    stage1Tab: string;
    stage2Tab: string;
    stage3Tab: string;
    repairTablesBtn: string;
    tutorialBtn: string;
    welcomeMsg: string;
    inputPlaceholder: string;
    send: string;
    configureStage: string;
    hideConfig: string;
    noDocOpen: string;
    repairedCount: string;
    noMalformedTables: string;
    quickPrompts: string[];
    oneClickLabel: string;
    oneClickTypoSerif: string;
    oneClickTypoSans: string;
    oneClickCornell: string;
    oneClickMarginsWide: string;
    undoBanner: string;
    undoBtn: string;
    actionAddedTable: string;
  };
  selectionToolbar: {
    badge: string;
    toTable: string;
    toCallout: string;
    toList: string;
    toQuote: string;
    toHeading: string;
    color: string;
    bold: string;
    highlight: string;
    cleanSpaces: string;
    upper: string;
    lower: string;
    sentence: string;
    rephrase: string;
    shorten: string;
    expand: string;
    proofread: string;
    translate: string;
    customPlaceholder: string;
    apply: string;
    working: string;
    aiLockedHint: string;
  };
  conductor: {
    title: string;
    subtitle: string;
    introTitle: string;
    emptyDoc: string;
    blocksCount: string;
    words: string;
    tables: string;
    callouts: string;
    jumpToBlock: string;
    duplicateSection: string;
    addSection: string;
    dragHint: string;
    moveUp: string;
    moveDown: string;
    newSectionTitle: string;
  };
  snapshots: {
    title: string;
    subtitle: string;
    namePlaceholder: string;
    createBtn: string;
    empty: string;
    autoBadge: string;
    words: string;
    compareTitle: string;
    snapshotCol: string;
    currentCol: string;
    restoreAll: string;
    restoreBlock: string;
    delete: string;
    diffSame: string;
    diffModified: string;
    diffAdded: string;
    diffRemoved: string;
    createdToast: string;
    restoredToast: string;
    close: string;
  };
  landing: {
    badge: string;
    title: string;
    tagline: string;
    enterBtn: string;
    importShortcut: string;
    pdfImagesShortcut: string;
    importingShortcut: string;
    tutorialShortcut: string;
    maestroShortcut: string;
    dontShowAgain: string;
    importError: string;
  };
  converterModal: {
    title: string;
    studioTitle: string;
    subtitle: string;
    tabConvert: string;
    tabMergePdf: string;
    tabOcr: string;
    mergeSubtitle: string;
    useActiveDoc: string;
    dropPrompt: string;
    replaceFile: string;
    parsing: string;
    supportedInput: string;
    detectedBadge: string;
    blocksLabel: string;
    tablesPreserved: string;
    targetLabel: string;
    beforeTitle: string;
    afterTitle: string;
    clientOnlyNote: string;
    openInStudio: string;
    downloadBtn: string;
    downloaded: string;
    genericError: string;
    mergeDropPrompt: string;
    mergeAddMore: string;
    mergeAddActiveDoc: string;
    mergeClearAll: string;
    mergeOrderHint: string;
    mergePagesUnit: string;
    mergeImageBadge: string;
    mergeDocBadge: string;
    mergeRangeLabel: string;
    mergeRangePlaceholder: string;
    mergeRangeAll: string;
    mergeRangeSelected: string;
    mergeRangeInvalid: string;
    mergeMoveUp: string;
    mergeMoveDown: string;
    mergeRemove: string;
    mergeInspecting: string;
    mergeTotalFiles: string;
    mergeTotalPages: string;
    mergeMinHint: string;
    mergeActionBtn: string;
    mergingBtn: string;
    mergeReadyTitle: string;
    mergeOutputNameLabel: string;
    mergeDefaultFilename: string;
    mergeDownloadBtn: string;
    mergeOpenStudioBtn: string;
    mergeExtractingStudio: string;
    ocrSubtitle: string;
    ocrDropPrompt: string;
    ocrSupportedHint: string;
    ocrLangLabel: string;
    ocrRunBtn: string;
    ocrVisualPdfBtn: string;
    ocrRunning: string;
    ocrResultTitle: string;
    ocrConfidence: string;
    ocrDigitalUsed: string;
    ocrOpenStructuredBtn: string;
    ocrOpenIllustratedBtn: string;
    ocrInsertToActiveTextBtn: string;
    ocrInsertToActiveImageBtn: string;
    ocrEmptyNotice: string;
    imageReplaceBtn: string;
    imageUploadBtn: string;
    imageBlockOcrBtn: string;
    imageBlockEmpty: string;
    imageCaptionPlaceholder: string;
    imageNotesPlaceholder: string;
  };
  quizModal: {
    title: string;
    questionsUnit: string;
    tabPractice: string;
    tabCreate: string;
    emptyTitle: string;
    emptySubtitle: string;
    goToCreator: string;
    singleView: string;
    allView: string;
    improveWithMozart: string;
    progressLabel: string;
    restartAll: string;
    finalScore: string;
    retryWrong: string;
    prevBtn: string;
    nextBtn: string;
    hintBtn: string;
    mozartExplanation: string;
    quizTitleLabel: string;
    difficultyLabel: string;
    difficulties: { easy: string; intermediate: string; exam: string };
    generatorTitle: string;
    generatorPlaceholder: string;
    generateBtn: string;
    generating: string;
    generatedAiNotice: string;
    generatedLocalNotice: string;
    pasteTitle: string;
    extractFromDoc: string;
    pastePlaceholder: string;
    parseBtn: string;
    parsedSuccess: string;
    parseEmpty: string;
    noQuestionsInDoc: string;
    enhanceBannerTitle: string;
    enhanceBannerDesc: string;
    addBonusCheck: string;
    enhancing: string;
    enhancedAiNotice: string;
    enhancedLocalNotice: string;
    aiError: string;
    editorListTitle: string;
    addQuestionBtn: string;
    newQuestionPlaceholder: string;
    markCorrectTip: string;
    hintPlaceholder: string;
    explanationPlaceholder: string;
    exportStudent: string;
    exportAnswerKey: string;
    saveToDocBtn: string;
    savedToDocNotice: string;
    launchInteractive: string;
  };
  codeViewerModal: {
    title: string;
    untitledSnippet: string;
    linesUnit: string;
    openFileBtn: string;
    editBtn: string;
    viewBtn: string;
    wrapBtn: string;
    copyBtn: string;
    copiedBtn: string;
    downloadBtn: string;
    fullscreenBtn: string;
    mozartExplain: string;
    mozartBugs: string;
    mozartComment: string;
    commentsReadyNotice: string;
    savedToDoc: string;
    updateDocBlock: string;
    insertDocBlock: string;
    mozartPanelTitle: string;
    applyCommentsBtn: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationSchema> = {
  fr: {
    brand: {
      suite: 'Orchestra',
      app: 'Partition',
    },
    topbar: {
      maestroOs: 'Maestro OS',
      newDocument: '+ Nouveau Document',
      styleLabel: 'Style',
      conductorBtn: 'Conducteur',
      sheetBtn: 'Feuille',
      exportBtn: 'Exporter',
      nightMode: 'Nuit',
      paperMode: 'Papier',
      guideBtn: 'Guide',
      tools: 'Outils',
      macTerminal: '>_ Terminal Mac',
      aiConnector: 'Connecteur IA',
      importExport: 'Importer / Exporter',
      snapshots: 'Instantanés',
      settings: 'Paramètres Maestro OS',
      pageSettings: 'Studio PAO',
      convertBtn: 'Convertir',
      mergePdfBtn: 'Fusionner PDF & Images',
      pdfImagesBtn: 'PDF & Images',
      ocrBtn: 'Lire / OCR Image & PDF',
      quizBtn: 'Mode QCM Interactif',
      codeViewerBtn: 'Lecteur de code',
    },
    welcome: {
      kicker: 'Orchestra · Maestro OS Spatial Suite',
      title: 'Composez ou importez votre Partition',
      subtitle:
        'Feuille blanche, modèles structurés ou import direct de vos documents PDF, Word, Markdown et Images.',
      newDocBtn: '+ Nouveau Document',
      newDocDesc: 'Feuille blanche ou choix de modèles Cornell, Exécutif, Réunion et Essai.',
      importBtn: 'Importer / Modifier un fichier',
      importDesc: 'Zone de glisser-déposer pour éditer librement vos PDF, DOCX, Markdown, HTML et Images.',
      dropHint: 'Glisser-déposer actif',
      supportedFormats: 'PDF · DOCX · MD · TXT · HTML · JPG/PNG/WEBP/SVG · .partition',
      importing: 'Extraction et structuration...',
      importError: 'Impossible de lire ce fichier. Vérifiez qu’il n’est pas protégé ou corrompu.',
    },
    status: {
      localAuto: 'Local · Auto',
      aiOff: 'IA 0',
      aiLocal: 'IA Locale',
      aiByok: 'IA BYOK',
    },
    styles: {
      minimal: 'Minimal',
      academic: 'Académique',
      executive: 'Exécutif',
      creative: 'Créatif',
      cornell: 'Cornell',
    },
    templates: {
      modalTitle: 'Galerie de modèles',
      modalSubtitle: 'Choisissez une structure prête à l’emploi ou partez d’une feuille vierge.',
      searchPlaceholder: 'Rechercher un modèle (ex: Study Plan, thèse, bourse, cornell, bilan)...',
      allCategories: 'Tous',
      essentialsTitle: '★ Essentiels & Plus utilisés',
      popularBadge: 'Populaire',
      useBtn: 'Utiliser',
      blocksLabel: 'blocs',
      hasTableLabel: 'Tableau',
      hasColumnsLabel: 'Colonnes',
      emptySearch: 'Aucun modèle ne correspond à votre recherche.',
      resetSearch: 'Réinitialiser le filtre',
      categories: {
        admissions: 'Candidatures Master, Bourses & Recherche',
        studies: 'Études & Cours',
        finance: 'Finance, Comptabilité & Analyse',
        business: 'Business & Travail',
        productivity: 'Productivité & Organisation',
        career: 'Carrière & Candidatures',
        writing: 'Écriture, Création & Basiques',
      },
      items: {
        'study-plan': {
          name: 'Study Plan — Candidature Master',
          desc: 'En-tête officiel, parcours académique, motivation, tableau des cours ciblés et projet pro.',
        },
        'research-proposal': {
          name: 'Proposition de Thèse / Research Proposal',
          desc: 'Résumé, problématique, revue de littérature en tableau, méthodologie et calendrier.',
        },
        'statement-of-purpose': {
          name: 'Statement of Purpose (SoP)',
          desc: 'Lettre de motivation académique : accroche intellectuelle, projets, adéquation & vision.',
        },
        'recommendation-letter': {
          name: 'Lettre de Recommandation (Professeur)',
          desc: 'En-tête institutionnel, contexte académique et grille structurée d’évaluation.',
        },
        'academic-cv': {
          name: 'CV Académique International',
          desc: 'Formation, publications, mémoires, recherche, compétences techniques & distinctions.',
        },
        'scholarship-dossier': {
          name: 'Dossier de Bourse — Synthèse',
          desc: 'Tableau de suivi officiel des pièces, certificats de langue, échéances et statuts.',
        },
        'revision-schedule': {
          name: 'Planning de révision',
          desc: 'Tableau hebdomadaire jour/matière/objectifs, encadré stratégie et checklist examens.',
        },
        cornell: {
          name: 'Fiche de révision Cornell',
          desc: 'Disposition 2 colonnes indices & notes détaillées avec encadré formule et synthèse.',
        },
        'synthesis-sheet': {
          name: 'Fiche de Synthèse / Cours',
          desc: 'Objectifs du chapitre, définitions clés, formules encadrées et exemples résolus.',
        },
        'thesis-plan': {
          name: 'Plan de Mémoire / Dissertation',
          desc: 'Problématique centrale, plan détaillé I / II / III, citations et bibliographie.',
        },
        'grades-tracker': {
          name: 'Suivi des notes & coefficients',
          desc: 'Tableau structuré par matière, coefficient, note obtenue et moyenne pondérée.',
        },
        'balance-sheet': {
          name: 'Bilan / Suivi Comptable',
          desc: 'Tableau structuré Actif / Passif / Soldes de trésorerie et notes de clôture.',
        },
        'monthly-budget': {
          name: 'Budget Mensuel & Trésorerie',
          desc: 'Revenus, dépenses fixes, variables et épargne en tableau avec alerte de seuil.',
        },
        'income-statement': {
          name: 'Compte de Résultat Simplifié',
          desc: 'Tableau Produits, Charges d’exploitation, EBIT et résultat net détaillé.',
        },
        'investment-memo': {
          name: 'Note d’Investissement / Marché',
          desc: 'Thèse centrale, indicateurs clés en tableau, analyse des risques et verdict.',
        },
        executive: {
          name: 'Rapport Exécutif',
          desc: 'Synthèse stratégique, tableau d’indicateurs clés (KPI) et recommandations.',
        },
        meeting: {
          name: 'Compte-rendu de Réunion',
          desc: 'Participants, ordre du jour, décisions actées et tableau d’actions assignées.',
        },
        'commercial-proposal': {
          name: 'Proposition Commerciale / Devis',
          desc: 'Contexte client, tableau des livrables & tarifs, calendrier et conditions.',
        },
        'project-roadmap': {
          name: 'Feuille de route Projet (Roadmap)',
          desc: 'Tableau par phases, jalons critiques, priorités et points de vigilance.',
        },
        'weekly-planner': {
          name: 'Weekly Planner (Semaine type)',
          desc: 'Top 3 priorités de la semaine, planning quotidien en tableau et bilan.',
        },
        'daily-timeblocking': {
          name: 'Daily Time-Blocking',
          desc: 'Créneaux horaires dédiés, 3 priorités absolues et zone de notes rapides.',
        },
        'habit-tracker': {
          name: 'Habit Tracker / Suivi d’habitudes',
          desc: 'Grille 7 jours du lundi au dimanche avec cases à cocher et score hebdo.',
        },
        'launch-checklist': {
          name: 'Checklist de Lancement / Départ',
          desc: 'Listes structurées par étapes pour vérifier chaque point avant le jour J.',
        },
        'modern-cv': {
          name: 'CV Moderne & Épuré',
          desc: 'En-tête structuré, expériences chiffrées, formation et compétences en colonnes.',
        },
        'cover-letter': {
          name: 'Lettre de Motivation',
          desc: 'Mise en page éditoriale soignée : Accroche, Parcours chiffré et Projet commun.',
        },
        'interview-prep': {
          name: 'Préparation d’Entretien (STAR)',
          desc: 'Pitch 60s, matrice de réponses STAR en tableau et questions au recruteur.',
        },
        blank: {
          name: 'Document Vierge',
          desc: 'Feuille minimaliste épurée prête pour votre mise en page libre.',
        },
        essay: {
          name: 'Article / Essai Éditorial',
          desc: 'Chapeau littéraire, lettrine activée, sous-titres élégants et citations.',
        },
        'book-notes': {
          name: 'Fiche de Lecture / Résumé',
          desc: 'Métadonnées en tableau, idées majeures, citations favorites et plan d’action.',
        },
        'creative-brief': {
          name: 'Cahier des Charges / Brief Créatif',
          desc: 'Vision, cible & contraintes en colonnes et tableau des livrables attendus.',
        },
      },
    },
    library: {
      title: 'Bibliothèque',
      importBtn: 'Importer',
      convertBtn: '⇄ Convertir',
      searchPlaceholder: 'Rechercher un document...',
      newFolder: 'Nouveau dossier',
      newFolderPlaceholder: 'Nom du dossier',
      unfiled: 'Documents libres',
      rename: 'Renommer',
      duplicate: 'Dupliquer',
      delete: 'Supprimer',
      moveToFolder: 'Déplacer vers',
      noFolder: 'Aucun dossier',
      emptySearch: 'Aucun document ne correspond à votre recherche.',
      emptyLibrary: 'Aucun document pour le moment. Créez-en un ou importez un fichier.',
      docsCount: 'doc(s)',
      collapse: 'Masquer la bibliothèque',
      expand: 'Afficher la bibliothèque',
    },
    editor: {
      untitled: 'Document sans titre',
      subtitlePlaceholder: 'Ajouter un sous-titre ou un contexte...',
      authorPlaceholder: 'Auteur',
      words: 'mots',
      minRead: 'min de lecture',
      tocTitle: 'Sommaire',
      tocEmpty: 'Ajoutez des titres (H1–H3) pour générer le sommaire automatique.',
      addBlock: 'Ajouter un bloc',
      pageLabel: 'Page',
      blockTypes: {
        heading: 'Titre',
        paragraph: 'Paragraphe',
        callout: 'Encadré',
        quote: 'Citation',
        list: 'Liste',
        table: 'Tableau',
        divider: 'Séparateur',
        columns: '2 Colonnes / Cornell',
        quiz: 'QCM Interactif',
        code: 'Bloc de code',
        image: 'Image / Illustration',
      },
      calloutVariants: {
        definition: 'Définition',
        tip: 'Astuce',
        alert: 'Alerte',
        formula: 'Formule',
      },
      headings: {
        h1: 'Titre 1',
        h2: 'Titre 2',
        h3: 'Titre 3',
      },
      listModes: {
        bullet: 'Puces',
        numbered: 'Numéros',
        addItem: 'Ajouter une ligne',
      },
      tableControls: {
        addRow: '+ Ligne',
        removeRow: '- Ligne',
        addCol: '+ Colonne',
        removeCol: '- Colonne',
        striped: 'Zébré',
        compact: 'Compact',
        alignCols: 'Aligner',
      },
      columnsControls: {
        cuesPlaceholder: 'Indices, questions clés, mots-repères...',
        notesPlaceholder: 'Développement, exemples, démonstrations...',
        ratio3070: 'Cornell (30 / 70)',
        ratio4060: 'Éditorial (40 / 60)',
        ratio5050: 'Symétrique (50 / 50)',
      },
      placeholders: {
        heading: 'Titre de section...',
        paragraph: 'Rédigez votre paragraphe ici...',
        calloutTitle: 'Intitulé de l’encadré',
        calloutBody: 'Contenu mis en valeur...',
        quote: 'Citation ou extrait marquant...',
        attribution: 'Source ou auteur',
        listItem: 'Élément de liste...',
      },
      blockActions: {
        moveUp: 'Monter',
        moveDown: 'Descendre',
        duplicate: 'Dupliquer le bloc',
        delete: 'Supprimer le bloc',
        toTable: 'Convertir en tableau',
      },
      formatting: {
        bold: 'Gras',
        italic: 'Italique',
        code: 'Code',
        highlight: 'Surligner',
      },
      aiActions: {
        label: 'Assistant IA',
        rephrase: 'Reformuler',
        summarize: 'Résumer',
        cornell: 'Structurer en fiche Cornell',
        proofread: 'Corriger',
        processing: 'Traitement IA en cours...',
        errorPrefix: 'Erreur IA :',
      },
    },
    inspector: {
      title: 'Studio PAO',
      noDocument: 'Ouvrez ou créez un document pour accéder au studio de mise en page avancé.',
      tabs: {
        colors: 'Couleurs',
        typography: 'Typo',
        page: 'Page',
        headerFooter: 'En-tête',
        blocksTables: 'Blocs',
      },
      fontFamily: 'Typographie',
      headingFontFamily: 'Police des titres',
      bodyFontFamily: 'Police du corps',
      fonts: {
        sans: 'Sans moderne',
        serif: 'Serif éditorial',
        mono: 'Mono technique',
        display: 'Display',
        handwriting: 'Manuscrite',
      },
      fontSize: 'Taille du texte',
      lineHeight: 'Interlignage',
      letterSpacing: 'Espacement lettres',
      paragraphSpacing: 'Espace paragraphes',
      textAlign: 'Alignement',
      alignments: {
        left: 'Gauche',
        justify: 'Justifié',
        center: 'Centré',
      },
      dropCap: 'Lettrine (1er paragraphe)',
      pageFormat: 'Format de page',
      formats: {
        fluid: 'Fluide',
        a4: 'A4',
        letter: 'Letter',
        a5: 'A5',
        slide169: '16:9 Diapo',
      },
      orientation: 'Orientation',
      orientations: {
        portrait: 'Portrait',
        landscape: 'Paysage',
      },
      pageWidth: 'Largeur fluide',
      widths: {
        narrow: 'Étroit',
        standard: 'Standard',
        wide: 'Large',
      },
      margins: 'Marges rapides',
      marginSizes: {
        compact: 'Compactes',
        normal: 'Normales',
        generous: 'Généreuses',
      },
      marginsPrecise: 'Marges précises (px)',
      marginTop: 'Haut',
      marginBottom: 'Bas',
      marginLeft: 'Gauche',
      marginRight: 'Droite',
      sheetRadius: 'Coins arrondis',
      sheetShadow: 'Ombre / Élévation',
      shadows: {
        none: 'Aucune',
        soft: 'Douce',
        levitating: 'Lévitation',
        dramatic: 'Profonde',
      },
      pageBorder: 'Bordure de page',
      borders: {
        none: 'Aucune',
        thin: 'Fine',
        double: 'Double',
        ornate: 'Cadre déco',
      },
      layoutColumns: 'Colonnes du document',
      headerText: 'En-tête personnalisé',
      headerPlaceholder: 'Ex: Cours de Physique · Chapitre 3',
      footerText: 'Pied de page personnalisé',
      footerPlaceholder: 'Ex: Confidentiel · Orchestra Suite',
      showPageNumber: 'Numérotation automatique',
      showAutoDate: 'Date automatique',
      watermarkText: 'Filigrane diagonal',
      watermarkPlaceholder: 'Ex: BROUILLON, CONFIDENTIEL...',
      watermarkOpacity: 'Opacité du filigrane',
      calloutStyle: 'Style des encadrés',
      calloutStyles: {
        minimal: 'Minimal',
        card: 'Carte ombre',
        sidebar: 'Ligne latérale',
        neon: 'Néon discret',
      },
      tableStyle: 'Style des tableaux',
      tableStyles: {
        clean: 'Épuré',
        striped: 'Zébré',
        bordered: 'Bordures',
        modern: 'Moderne',
      },
      tableDensity: 'Taille des cellules',
      tableDensities: {
        compact: 'Compacte',
        normal: 'Normale',
        spacious: 'Aérée',
      },
      tableHeaderColor: 'Couleur d’en-tête tableau',
      accentColor: 'Couleur d’accent du document',
      sheetBgColor: 'Fond de la feuille',
      sheetBgGradient: 'Dégradé doux (2e couleur)',
      sheetTextColor: 'Couleur du texte principal',
      headingColor: 'Couleur des titres',
      calloutBorderColor: 'Couleur encadrés / bordures',
      freeColorLabel: 'Libre',
      resetColor: 'Défaut',
      accents: {
        indigo: 'Ardoise',
        sage: 'Sauge',
        amber: 'Ambre',
        plum: 'Prune',
        graphite: 'Graphite',
      },
      showToc: 'Sommaire automatique',
      customCssActive: 'CSS personnalisé actif (Terminal)',
      resetCss: 'Réinitialiser CSS',
      saveThemeBtn: 'Enregistrer comme thème perso',
      themeNamePlaceholder: 'Nom du thème...',
      savedThemesTitle: 'Thèmes personnels',
      resetAllStyle: 'Réinitialiser le style',
    },
    terminal: {
      title: 'Terminal Mac — PartitionSDK',
      welcome: 'Orchestra / Partition Shell — Environnement JavaScript local sécurisé.',
      hint: 'Tapez "help" pour voir les commandes ou utilisez window.PartitionSDK directement.',
      prompt: 'partition@local ~ %',
      unknownCommand: 'Résultat :',
      cleared: 'Terminal effacé.',
      exported: '.partition téléchargé.',
      noActiveDoc: 'Aucun document actif à exporter.',
      resetDone: 'Styles CSS personnalisés réinitialisés.',
    },
    aiModal: {
      title: 'Connecteur IA Modulaire',
      subtitle: 'Choisissez votre niveau d’autonomie. Vos clés et données restent strictement locales.',
      tier1Title: 'Palier 1 — Autonome (0 IA)',
      tier1Desc: 'Mode par défaut. Édition, modèles, mise en page et exports 100 % hors-ligne sans aucune requête externe.',
      tier1Badge: 'Souverain',
      tier2Title: 'Palier 2 — IA Locale Gratuite',
      tier2Desc: 'Connexion directe à Ollama (localhost:11434) ou LM Studio (localhost:1234) sur votre machine.',
      tier3Title: 'Palier 3 — Clé API libre (BYOK)',
      tier3Desc: 'Branchez votre propre clé Gemini, Groq, OpenAI, Claude, DeepSeek ou NVIDIA NIM.',
      detectLocal: 'Détecter les modèles locaux',
      detecting: 'Détection...',
      localConnected: 'Serveur local détecté',
      localNotFound: 'Aucun serveur local joignable sur ce port.',
      provider: 'Fournisseur',
      endpoint: 'URL de l’endpoint',
      model: 'Modèle',
      apiKey: 'Clé API (stockée localement)',
      apiKeyNote: 'Enregistrée uniquement dans le localStorage de votre navigateur.',
      testConnection: 'Tester la connexion',
      validateKeyBtn: 'Tester & Valider',
      testing: 'Test en cours...',
      testSuccess: 'Connexion opérationnelle',
      testFailed: 'Échec de connexion',
      validBadge: '✓ Clé valide et connectée',
      invalidBadge401: '✕ Clé invalide (401)',
      showKey: 'Afficher la clé',
      hideKey: 'Masquer la clé',
      expectedPrefix: 'Format attendu',
      save: 'Appliquer ce palier',
      activeTier: 'Actif',
    },
    ioModal: {
      title: 'Importer / Exporter Orchestra',
      subtitle: 'Importez et modifiez PDF, Word, Markdown, HTML ou .partition.',
      exportSection: 'Exporter le document actif',
      noActiveDocExport: 'Ouvrez un document pour pouvoir l’exporter.',
      importSection: 'Importer / Modifier un fichier',
      exportPartition: 'Format .partition (JSON)',
      exportPartitionDesc: 'Format natif Orchestra conservant blocs, styles PAO et couleurs.',
      exportMarkdown: 'Markdown (.md)',
      exportMarkdownDesc: 'Texte structuré universel compatible Obsidian, Git et éditeurs Markdown.',
      exportHtml: 'HTML autonome (.html)',
      exportHtmlDesc: 'Page web complète avec mise en forme et couleurs personnalisées.',
      exportPdf: 'PDF haute fidélité',
      exportPdfDesc: 'Impression native respectant marges, colonnes et couleurs.',
      importDrop: 'Cliquez ou déposez un fichier ici',
      importFormats: 'Formats acceptés : .pdf, .docx, .md, .txt, .html, .partition, .json',
      importing: 'Conversion en blocs éditables...',
      importSuccess: 'Document importé et prêt à être modifié.',
      importError: 'Impossible de lire ce fichier. Vérifiez le format.',
      close: 'Fermer',
      openFullExport: 'Voir tous les exports (DOCX, LaTeX, PNG, CSV...)',
    },
    exportModal: {
      title: 'Exportation Universelle',
      subtitle: 'Téléchargez votre document dans le format adapté à votre usage.',
      noActiveDoc: 'Ouvrez ou créez un document pour accéder aux exports.',
      exportingImg: 'Rendu haute résolution...',
      noTablesForCsv: 'Aucun tableau détecté dans ce document pour l’export CSV.',
      formats: {
        pdf: { name: 'PDF haute fidélité', desc: 'Respecte marges, colonnes, en-tête, pied de page et couleurs.' },
        docx: { name: 'Word (.docx)', desc: 'Document Microsoft Word structuré avec titres et tableaux.' },
        md: { name: 'Markdown (.md)', desc: 'Texte structuré universel compatible Obsidian et Git.' },
        html: { name: 'HTML autonome (.html)', desc: 'Page web complète avec CSS embarqué hors-ligne.' },
        txt: { name: 'Texte brut (.txt)', desc: 'Contenu textuel propre et universel sans balisage.' },
        partition: { name: 'Format .partition (JSON)', desc: 'Archive native Orchestra ré-importable à 100 % avec styles.' },
        tex: { name: 'LaTeX (.tex)', desc: 'Source article prête pour compilation académique.' },
        csv: { name: 'Tableaux CSV (.csv)', desc: 'Extrait tous les tableaux du document pour Excel / Sheets.' },
        png: { name: 'Image PNG (.png)', desc: 'Capture haute définition transparente de la feuille.' },
        jpg: { name: 'Image JPG (.jpg)', desc: 'Export visuel léger prêt pour le partage.' },
      },
    },
    settingsModal: {
      title: 'Paramètres Orchestra / Maestro OS',
      subtitle: 'Configurez la passerelle vers votre espace Maestro OS.',
      maestroUrlLabel: 'URL de Maestro OS (MAESTRO_APP_URL)',
      maestroUrlHint: 'Lien utilisé par le bouton « ↗ Maestro OS » dans la barre supérieure.',
      resetUrl: 'URL par défaut',
      save: 'Enregistrer',
      close: 'Fermer',
    },
    tutorialModal: {
      title: 'Guide Interactif Orchestra / Partition',
      subtitle: 'Tout maîtriser en 2 minutes : édition spatiale, tableaux et IA souveraine.',
      tabs: {
        basics: '1. Prise en main',
        tables: '2. Tableaux & Import',
        localAi: '3. IA Locale Gratuite',
        cloudApi: '4. Clés API',
      },
      goToAiConfig: 'Aller configurer dans l’onglet IA →',
      openLink: 'Ouvrir le site officiel',
      basicsTitle: 'Créer et personnaliser sans limites',
      basicsSteps: [
        'Démarrez depuis l’accueil avec « + Nouveau Document » (feuille vierge ou modèles Cornell / Exécutif / Essai) ou déposez un fichier existant.',
        'Le Studio PAO à droite vous offre 5 onglets (Couleurs, Typo, Page, En-tête, Blocs) sauvegardés par document, tandis que l’interface reste en Vert Pâle Sauge.',
        'Exportez à tout moment en PDF, Word (.docx), LaTeX, PNG/JPG, Markdown, HTML autonome ou .partition.',
      ],
      tablesTitle: 'Importer et réparer des tableaux',
      tablesSteps: [
        'Glissez un PDF, DOCX, Markdown ou HTML : Partition détecte les colonnes alignées (X/Y) et les balises <table> pour créer de vrais tableaux éditables.',
        'Sur n’importe quel paragraphe ou liste, cliquez sur l’icône Tableau au survol pour le convertir à la volée.',
        'Dans Mozart (en bas à droite), utilisez « 🔧 Réparer / Convertir en tableau » ou collez directement du texte tabulé.',
      ],
      localAiTitle: 'Installer une IA 100 % gratuite sur votre ordinateur',
      localAiSteps: [
        'Téléchargez et installez Ollama ou LM Studio gratuitement sur votre Mac, PC Windows ou Linux.',
        'Lancez un modèle en local (ex: `ollama run llama3.2` dans votre terminal ou démarrez le serveur local dans LM Studio).',
        'Cliquez sur le bouton ci-dessous pour détecter automatiquement votre modèle local sans aucune clé API.',
      ],
      cloudApiTitle: 'Obtenir une clé API gratuite en 2 minutes (BYOK)',
      cloudApiSteps: [
        'Google AI Studio : créez une clé Gemini gratuite en un clic (modèles rapides et généreux).',
        'Groq Cloud ou NVIDIA NIM : créez un compte gratuit pour accéder à Llama 3.3 ou DeepSeek à ultra-haute vitesse.',
        'Copiez votre clé puis cliquez ci-dessous pour la coller dans le Palier 3 (stockée uniquement dans votre navigateur).',
      ],
      apiExplainerTitle: 'Comprendre les clés API simplement',
      apiExplainerItems: [
        {
          q: 'C’est quoi une clé API ?',
          a: 'C’est un code secret personnel (comme un mot de passe unique) qui permet à Partition / Mozart de se connecter directement à un cerveau d’intelligence artificielle (Groq, Google Gemini, OpenAI, etc.) depuis votre navigateur.',
        },
        {
          q: 'À quoi ça sert ?',
          a: 'Sans clé API, Mozart fonctionne déjà en mode local gratuit. Avec une clé API (souvent gratuite sur Groq, Google AI Studio ou NVIDIA), vous débloquez des modèles beaucoup plus puissants et rapides directement dans vos documents.',
        },
        {
          q: 'Est-ce sécurisé ?',
          a: 'Votre clé reste stockée uniquement dans votre ordinateur (localStorage), elle n’est jamais envoyée ni partagée avec un serveur tiers de Partition.',
        },
      ],
    },
    mozart: {
      name: 'Mozart',
      badgeLocal: 'Mozart · Code Local',
      badgeFreeAi: 'Mozart · IA Gratuite',
      stage1Tab: '1. Code Local',
      stage2Tab: '2. IA Gratuite',
      stage3Tab: '3. Clés API',
      repairTablesBtn: '🔧 Réparer / Convertir en tableau',
      tutorialBtn: '🎓 Tuto & Configurer mon IA',
      welcomeMsg:
        'Bonjour, je suis Mozart. En Étage 1 (0 IA), j’exécute instantanément vos commandes de mise en page, je répare les tableaux et je réponds sur Partition.',
      inputPlaceholder: 'Ex: « mets en mode Cornell », « typo serif », ou collez un tableau...',
      send: 'Envoyer',
      configureStage: 'Régler l’étage IA',
      hideConfig: 'Masquer les réglages',
      noDocOpen: 'Ouvrez ou créez un document pour que j’y applique des modifications directes.',
      repairedCount: 'tableau(x) structuré(s) et réparé(s) dans votre document.',
      noMalformedTables: 'Aucun texte tabulaire mal formaté détecté dans ce document.',
      quickPrompts: [
        'Typo Serif',
        'Mets en mode Cornell',
        'Passe la marge en large',
        'Vérifie les tableaux',
      ],
      oneClickLabel: 'Actions 1 clic :',
      oneClickTypoSerif: 'Typo Serif',
      oneClickTypoSans: 'Typo Sans',
      oneClickCornell: 'Style Cornell',
      oneClickMarginsWide: 'Marges larges',
      undoBanner: 'Mozart a modifié le document',
      undoBtn: 'Annuler',
      actionAddedTable: 'Tableau ajouté',
    },
    selectionToolbar: {
      badge: 'Mozart',
      toTable: 'Tableau',
      toCallout: 'Encadré',
      toList: 'Liste',
      toQuote: 'Citation',
      toHeading: 'Titre',
      color: 'Couleur',
      bold: 'Gras',
      highlight: 'Surligner',
      cleanSpaces: 'Nettoyer',
      upper: 'MAJ',
      lower: 'min',
      sentence: 'Phrase',
      rephrase: 'Reformuler',
      shorten: 'Raccourcir',
      expand: 'Développer',
      proofread: 'Corriger',
      translate: 'Traduire',
      customPlaceholder: 'Demander à Mozart de modifier cette sélection...',
      apply: 'Appliquer',
      working: 'Mozart travaille...',
      aiLockedHint: 'Activez l’Étage 2 ou 3 pour l’IA',
    },
    conductor: {
      title: 'Mode Conducteur — Plan d’Orchestre',
      subtitle: 'Visualisez le rythme du document, réorganisez les sections par glisser-déposer et sautez à tout bloc.',
      introTitle: 'Ouverture / Introduction',
      emptyDoc: 'Ajoutez des blocs dans la feuille pour visualiser l’architecture du document.',
      blocksCount: 'blocs',
      words: 'mots',
      tables: 'tableaux',
      callouts: 'encadrés',
      jumpToBlock: 'Ouvrir dans la feuille',
      duplicateSection: 'Dupliquer la section',
      addSection: '+ Nouvelle section',
      dragHint: 'Glisser-déposer pour réordonner',
      moveUp: 'Monter la section',
      moveDown: 'Descendre la section',
      newSectionTitle: 'Nouvelle section',
    },
    snapshots: {
      title: 'Instantanés & Time-Machine Locale',
      subtitle: 'Points de restauration locaux enregistrés dans votre navigateur, comparables bloc par bloc.',
      namePlaceholder: 'Nom (ex: Avant import, Version finale)...',
      createBtn: 'Créer un instantané',
      empty: 'Aucun instantané pour ce document. Créez-en un ou modifiez via Mozart.',
      autoBadge: 'Auto · Mozart',
      words: 'mots',
      compareTitle: 'Comparaison côte à côte',
      snapshotCol: 'Instantané sélectionné',
      currentCol: 'Version actuelle',
      restoreAll: 'Restaurer tout le document',
      restoreBlock: 'Restaurer ce bloc',
      delete: 'Supprimer',
      diffSame: 'Identique',
      diffModified: 'Modifié',
      diffAdded: 'Ajouté dans l’actuel',
      diffRemoved: 'Absent de l’actuel',
      createdToast: 'Instantané enregistré.',
      restoredToast: 'Restauration effectuée.',
      close: 'Fermer',
    },
    landing: {
      badge: 'ORCHESTRA SUITE',
      title: 'Partition',
      tagline: 'Composez, structurez et sublimez vos documents dans un studio spatial sans limites.',
      enterBtn: 'Ouvrir le studio',
      importShortcut: 'Importer un fichier',
      pdfImagesShortcut: 'Fusionner PDF & Images',
      importingShortcut: 'Importation...',
      tutorialShortcut: 'Découvrir le tutoriel',
      maestroShortcut: 'Maestro OS',
      dontShowAgain: 'Ne plus afficher au démarrage',
      importError: 'Impossible de lire ce fichier. Vérifiez qu’il n’est pas protégé ou corrompu.',
    },
    converterModal: {
      title: 'Studio PDF & Images Universel',
      studioTitle: 'Studio PDF & Images Universel',
      subtitle: 'Conversion instantanée 100 % côté client avec préservation maximale des tableaux.',
      tabConvert: 'Convertir (PDF ↔ Images / Word / MD)',
      tabMergePdf: 'Fusionner PDF, Images & Docs',
      tabOcr: 'Lire / OCR Image & PDF',
      mergeSubtitle: 'Assemblez des PDF, documents (DOCX, MD, HTML, TXT, .partition) et images en un PDF unique 100 % côté client.',
      useActiveDoc: 'Document actif',
      dropPrompt: 'Glissez-déposez un fichier (PDF, Image, DOCX, MD...) ici ou cliquez pour parcourir',
      replaceFile: 'Remplacer le fichier',
      parsing: 'Analyse et détection du format...',
      supportedInput: 'PDF · JPG · PNG · WEBP · GIF · BMP · SVG · DOCX · MD · HTML · TXT · JSON · CSV · XML · Code',
      detectedBadge: 'Détecté',
      blocksLabel: 'bloc(s)',
      tablesPreserved: 'tableau(x) préservé(s)',
      targetLabel: 'Format de sortie souhaité',
      beforeTitle: 'Aperçu Avant',
      afterTitle: 'Aperçu Après',
      clientOnlyNote: '100 % navigateur — aucun fichier envoyé sur un serveur tiers.',
      openInStudio: 'Ouvrir dans Partition Studio',
      downloadBtn: 'Télécharger le fichier converti',
      downloaded: 'Fichier téléchargé',
      genericError: 'Impossible de traiter ce fichier.',
      mergeDropPrompt: 'Glissez-déposez des PDF, documents (DOCX, MD, TXT, HTML, .partition) et/ou images ici',
      mergeAddMore: '+ Ajouter fichiers',
      mergeAddActiveDoc: '+ Document actif',
      mergeClearAll: 'Tout vider',
      mergeOrderHint: 'Glissez les lignes ou utilisez les flèches pour définir l’ordre exact d’assemblage.',
      mergePagesUnit: 'page(s)',
      mergeImageBadge: 'Image → Page A4',
      mergeDocBadge: 'Doc → PDF A4',
      mergeRangeLabel: 'Plages de pages',
      mergeRangePlaceholder: 'Toutes (ex: 1-3, 5)',
      mergeRangeAll: 'Toutes les pages',
      mergeRangeSelected: 'sélectionnée(s)',
      mergeRangeInvalid: 'Plage invalide',
      mergeMoveUp: 'Monter',
      mergeMoveDown: 'Descendre',
      mergeRemove: 'Supprimer',
      mergeInspecting: 'Lecture et pagination des fichiers...',
      mergeTotalFiles: 'élément(s)',
      mergeTotalPages: 'pages au total',
      mergeMinHint: 'Ajoutez au moins 2 fichiers (ou indiquez une plage de pages sur un PDF).',
      mergeActionBtn: 'Assembler le PDF unifié',
      mergingBtn: 'Assemblage vectoriel en cours...',
      mergeReadyTitle: 'PDF unifié prêt',
      mergeOutputNameLabel: 'Nom du fichier final',
      mergeDefaultFilename: 'Dossier_Complet_Fusionne',
      mergeDownloadBtn: 'Télécharger le PDF unifié',
      mergeOpenStudioBtn: 'Ouvrir dans Partition Studio',
      mergeExtractingStudio: 'Extraction et structuration...',
      ocrSubtitle: 'Importez n’importe quelle image ou PDF pour en extraire le texte éditable (OCR local) ou l’insérer en haute définition.',
      ocrDropPrompt: 'Glissez-déposez une image (JPG, PNG, WEBP, GIF, BMP, SVG) ou un PDF ici',
      ocrSupportedHint: 'JPG · JPEG · PNG · WEBP · GIF · BMP · SVG · PDF (100 % côté client)',
      ocrLangLabel: 'Langue OCR',
      ocrRunBtn: 'Extraire le texte (OCR)',
      ocrVisualPdfBtn: 'OCR visuel (PDF scanné)',
      ocrRunning: 'Reconnaissance OCR en cours...',
      ocrResultTitle: 'Texte extrait (modifiable avant insertion)',
      ocrConfidence: 'Confiance',
      ocrDigitalUsed: 'Texte PDF natif extrait',
      ocrOpenStructuredBtn: 'Ouvrir en texte structuré',
      ocrOpenIllustratedBtn: 'Ouvrir en document illustré HD',
      ocrInsertToActiveTextBtn: 'Insérer le texte dans le doc actif',
      ocrInsertToActiveImageBtn: 'Insérer l’image HD dans le doc actif',
      ocrEmptyNotice: 'Aucun texte lisible détecté dans cette image.',
      imageReplaceBtn: 'Remplacer',
      imageUploadBtn: 'Choisir une image',
      imageBlockOcrBtn: 'OCR → Texte',
      imageBlockEmpty: 'Glissez une image (JPG, PNG, WEBP, GIF, BMP, SVG) ou cliquez ici',
      imageCaptionPlaceholder: 'Légende de l’image (optionnelle)...',
      imageNotesPlaceholder: 'Annotation ou commentaire libre sous l’image...',
    },
    quizModal: {
      title: 'Quiz Studio & QCM Interactif',
      questionsUnit: 'question(s)',
      tabPractice: 'Révision / Entraînement',
      tabCreate: 'Création & Mozart',
      emptyTitle: 'Aucune question dans ce QCM pour l’instant',
      emptySubtitle: 'Générez un QCM avec Mozart, collez un QCM existant ou ajoutez des questions manuellement.',
      goToCreator: 'Créer ou importer un QCM',
      singleView: 'Question par question',
      allView: 'Vue complète',
      improveWithMozart: '✨ Améliorer le QCM avec Mozart',
      progressLabel: 'Progression',
      restartAll: 'Tout recommencer',
      finalScore: 'Score final',
      retryWrong: 'Réessayer les erreurs',
      prevBtn: 'Précédent',
      nextBtn: 'Suivant',
      hintBtn: 'Indice',
      mozartExplanation: 'Explication de Mozart',
      quizTitleLabel: 'Titre du QCM',
      difficultyLabel: 'Niveau',
      difficulties: { easy: 'Facile', intermediate: 'Intermédiaire', exam: 'Examen' },
      generatorTitle: 'Création IA / Locale par Mozart',
      generatorPlaceholder: 'Ex : Génère un QCM de 5 questions sur l’économie internationale...',
      generateBtn: '✨ Générer le QCM',
      generating: 'Génération du QCM...',
      generatedAiNotice: '✓ QCM généré sur mesure par Mozart.',
      generatedLocalNotice: '✓ QCM synthétisé en local (Étage 1). Activez l’Étage 2/3 pour une génération IA complète.',
      pasteTitle: 'Importer / Coller un QCM existant',
      extractFromDoc: 'Extraire du document actif',
      pastePlaceholder: 'Collez vos questions (ex: 1. Question ? / A) Choix 1 / B) Choix 2 / Réponse: A)...',
      parseBtn: 'Structurer ce QCM',
      parsedSuccess: 'question(s) détectée(s) et structurée(s).',
      parseEmpty: 'Aucune question reconnue. Numérotez vos questions (1., Q1:) ou ajoutez « ? ».',
      noQuestionsInDoc: 'Aucune question structurée trouvée dans le document actif.',
      enhanceBannerTitle: 'Amélioration intelligente par Mozart',
      enhanceBannerDesc: 'Reformule les intitulés, crée des distracteurs crédibles et rédige les explications pédagogiques.',
      addBonusCheck: '+ 3 questions bonus',
      enhancing: 'Amélioration en cours...',
      enhancedAiNotice: '✓ QCM enrichi et corrigé par Mozart.',
      enhancedLocalNotice: '✓ QCM nettoyé et enrichi localement (Étage 1).',
      aiError: 'Erreur lors de la génération Mozart.',
      editorListTitle: 'Questions du QCM',
      addQuestionBtn: 'Ajouter une question',
      newQuestionPlaceholder: 'Nouvelle question...',
      markCorrectTip: 'Définir comme bonne réponse',
      hintPlaceholder: 'Indice optionnel...',
      explanationPlaceholder: 'Explication pédagogique...',
      exportStudent: 'Version Élève (sans réponses)',
      exportAnswerKey: 'Version Corrigé (avec réponses)',
      saveToDocBtn: 'Insérer / Mettre à jour dans le document',
      savedToDocNotice: '✓ QCM enregistré dans le document.',
      launchInteractive: 'Mode Interactif',
    },
    codeViewerModal: {
      title: 'Lecteur de Code Universel',
      untitledSnippet: 'extrait-code',
      linesUnit: 'lignes',
      openFileBtn: 'Ouvrir un fichier',
      editBtn: 'Éditer',
      viewBtn: 'Coloration',
      wrapBtn: 'Retour à la ligne',
      copyBtn: 'Copier',
      copiedBtn: 'Copié',
      downloadBtn: 'Télécharger le fichier',
      fullscreenBtn: 'Plein écran',
      mozartExplain: 'Expliquer ligne par ligne',
      mozartBugs: 'Détecter bugs / améliorations',
      mozartComment: 'Insérer des commentaires',
      commentsReadyNotice: '✓ Code commenté prêt ci-dessous. Cliquez sur « Appliquer » pour remplacer le code.',
      savedToDoc: 'Enregistré ✓',
      updateDocBlock: 'Mettre à jour le bloc',
      insertDocBlock: 'Insérer dans le document',
      mozartPanelTitle: 'Analyse Mozart Code',
      applyCommentsBtn: 'Appliquer le code commenté',
    },
  },
  en: {
    brand: {
      suite: 'Orchestra',
      app: 'Partition',
    },
    topbar: {
      maestroOs: 'Maestro OS',
      newDocument: '+ New Document',
      styleLabel: 'Style',
      conductorBtn: 'Conductor',
      sheetBtn: 'Sheet',
      exportBtn: 'Export',
      nightMode: 'Night',
      paperMode: 'Paper',
      guideBtn: 'Guide',
      tools: 'Tools',
      macTerminal: '>_ Mac Terminal',
      aiConnector: 'AI Connector',
      importExport: 'Import / Export',
      snapshots: 'Snapshots',
      settings: 'Maestro OS Settings',
      pageSettings: 'Layout Studio',
      convertBtn: 'Convert',
      mergePdfBtn: 'Merge PDF & Images',
      pdfImagesBtn: 'PDF & Images',
      ocrBtn: 'Read / OCR Image & PDF',
      quizBtn: 'Interactive Quiz Mode',
      codeViewerBtn: 'Code Reader',
    },
    welcome: {
      kicker: 'Orchestra · Maestro OS Spatial Suite',
      title: 'Compose or import your Partition',
      subtitle:
        'Start from a blank sheet, structured templates, or directly import PDF, Word, Markdown, and Image files.',
      newDocBtn: '+ New Document',
      newDocDesc: 'Blank sheet or Cornell, Executive, Meeting, and Essay templates.',
      importBtn: 'Import / Edit a file',
      importDesc: 'Drag and drop PDF, DOCX, Markdown, HTML, Images, or .partition files.',
      dropHint: 'Drop zone active',
      supportedFormats: 'PDF · DOCX · MD · TXT · HTML · JPG/PNG/WEBP/SVG · .partition',
      importing: 'Extracting and structuring...',
      importError: 'Could not read this file. Please ensure it is not encrypted or corrupted.',
    },
    status: {
      localAuto: 'Local · Auto',
      aiOff: 'AI Off',
      aiLocal: 'Local AI',
      aiByok: 'AI BYOK',
    },
    styles: {
      minimal: 'Minimal',
      academic: 'Academic',
      executive: 'Executive',
      creative: 'Creative',
      cornell: 'Cornell',
    },
    templates: {
      modalTitle: 'Template Gallery',
      modalSubtitle: 'Pick a ready-to-use structure or start from a clean sheet.',
      searchPlaceholder: 'Search templates (e.g. Study Plan, Research Proposal, Cornell, Balance)...',
      allCategories: 'All',
      essentialsTitle: '★ Essentials & Most Used',
      popularBadge: 'Popular',
      useBtn: 'Use',
      blocksLabel: 'blocks',
      hasTableLabel: 'Table',
      hasColumnsLabel: 'Columns',
      emptySearch: 'No templates match your search.',
      resetSearch: 'Reset filter',
      categories: {
        admissions: 'Master’s Applications, Scholarships & Research',
        studies: 'Study & Courses',
        finance: 'Finance, Accounting & Analysis',
        business: 'Business & Work',
        productivity: 'Productivity & Planning',
        career: 'Career & Applications',
        writing: 'Writing, Creative & Basics',
      },
      items: {
        'study-plan': {
          name: 'Study Plan — Master’s Application',
          desc: 'Official admission header, background, motivation, target curriculum table & career goals.',
        },
        'research-proposal': {
          name: 'Research Proposal / Thesis Project',
          desc: 'Abstract, research question, literature review table, methodology & semester timeline.',
        },
        'statement-of-purpose': {
          name: 'Statement of Purpose (SoP)',
          desc: 'Academic admissions essay: intellectual hook, key projects, program fit & vision.',
        },
        'recommendation-letter': {
          name: 'Recommendation Letter (Faculty)',
          desc: 'Institutional header, mentorship context, and structured competency evaluation table.',
        },
        'academic-cv': {
          name: 'International Academic CV',
          desc: 'Education, theses & publications, research assistantships, skills & distinctions.',
        },
        'scholarship-dossier': {
          name: 'Scholarship Dossier Tracker',
          desc: 'Master checklist table for transcripts, language scores, Study Plan, references & status.',
        },
        'revision-schedule': {
          name: 'Weekly Revision Schedule',
          desc: 'Day/subject/goals table, active recall strategy callout, and exam checklist.',
        },
        cornell: {
          name: 'Cornell Study Sheet',
          desc: '2-column cues & detailed notes layout with formula callout and summary.',
        },
        'synthesis-sheet': {
          name: 'Course Synthesis Sheet',
          desc: 'Chapter objectives, key definitions, boxed formulas, and worked examples.',
        },
        'thesis-plan': {
          name: 'Thesis / Essay Outline',
          desc: 'Central research question, structured I / II / III outline & bibliography.',
        },
        'grades-tracker': {
          name: 'Grades & Weighted GPA Tracker',
          desc: 'Structured table with subjects, weights, scores, and weighted average.',
        },
        'balance-sheet': {
          name: 'Balance Sheet & Accounting Log',
          desc: 'Structured Assets / Liabilities / Cash balances table and closing notes.',
        },
        'monthly-budget': {
          name: 'Monthly Budget & Cashflow',
          desc: 'Income, fixed & variable expenses, savings table, and threshold alert.',
        },
        'income-statement': {
          name: 'Simplified Income Statement',
          desc: 'Revenue, operating expenses, EBIT, and net income summary table.',
        },
        'investment-memo': {
          name: 'Investment Memo / Market Brief',
          desc: 'Core thesis, unit economics KPI table, risk mitigants, and verdict.',
        },
        executive: {
          name: 'Executive Report',
          desc: 'Strategic summary, key metrics KPI table, and priority recommendations.',
        },
        meeting: {
          name: 'Meeting Minutes',
          desc: 'Attendees, agenda, agreed decisions, and assigned action-items table.',
        },
        'commercial-proposal': {
          name: 'Commercial Proposal / Quote',
          desc: 'Client context, priced deliverables table, timeline, and payment terms.',
        },
        'project-roadmap': {
          name: 'Project Roadmap',
          desc: 'Phased schedule table with milestones, priorities, and risk watchpoints.',
        },
        'weekly-planner': {
          name: 'Weekly Planner',
          desc: 'Top 3 weekly outcomes, day-by-day focus table, and Friday review.',
        },
        'daily-timeblocking': {
          name: 'Daily Time-Blocking',
          desc: 'Hourly deep-work schedule table, top 3 priorities, and scratchpad.',
        },
        'habit-tracker': {
          name: '7-Day Habit Tracker',
          desc: 'Monday-to-Sunday habit matrix with checkboxes and weekly streak score.',
        },
        'launch-checklist': {
          name: 'Launch / Departure Checklist',
          desc: 'Stage-by-stage verification checklists before release or travel.',
        },
        'modern-cv': {
          name: 'Modern Clean Resume / CV',
          desc: 'Structured profile header, quantified experience, and 2-column skills.',
        },
        'cover-letter': {
          name: 'Cover Letter',
          desc: 'Polished editorial layout covering Opening Hook, Track Record, and Fit.',
        },
        'interview-prep': {
          name: 'Interview Prep (STAR Matrix)',
          desc: '60s pitch framework, STAR answer table, and smart questions to ask.',
        },
        blank: {
          name: 'Blank Document',
          desc: 'Clean minimalist sheet ready for freeform modular layout.',
        },
        essay: {
          name: 'Editorial Article / Essay',
          desc: 'Opening lead with drop cap, refined Serif headings, and pull quotes.',
        },
        'book-notes': {
          name: 'Book Notes / Summary',
          desc: 'Book metadata table, core ideas, favorite quotes, and action plan.',
        },
        'creative-brief': {
          name: 'Project Spec / Creative Brief',
          desc: 'Objectives, audience & constraints in columns, and deliverables table.',
        },
      },
    },
    library: {
      title: 'Library',
      importBtn: 'Import',
      convertBtn: '⇄ Convert',
      searchPlaceholder: 'Search documents...',
      newFolder: 'New folder',
      newFolderPlaceholder: 'Folder name',
      unfiled: 'Unfiled documents',
      rename: 'Rename',
      duplicate: 'Duplicate',
      delete: 'Delete',
      moveToFolder: 'Move to folder',
      noFolder: 'No folder',
      emptySearch: 'No documents match your search.',
      emptyLibrary: 'No documents yet. Create one or import a file.',
      docsCount: 'doc(s)',
      collapse: 'Hide library',
      expand: 'Show library',
    },
    editor: {
      untitled: 'Untitled document',
      subtitlePlaceholder: 'Add a subtitle or brief context...',
      authorPlaceholder: 'Author',
      words: 'words',
      minRead: 'min read',
      tocTitle: 'Contents',
      tocEmpty: 'Add headings (H1–H3) to generate an automatic table of contents.',
      addBlock: 'Add block',
      pageLabel: 'Page',
      blockTypes: {
        heading: 'Heading',
        paragraph: 'Paragraph',
        callout: 'Callout',
        quote: 'Quote',
        list: 'List',
        table: 'Table',
        divider: 'Divider',
        columns: '2 Columns / Cornell',
        quiz: 'Interactive Quiz',
        code: 'Code Block',
        image: 'Image / Illustration',
      },
      calloutVariants: {
        definition: 'Definition',
        tip: 'Tip',
        alert: 'Alert',
        formula: 'Formula',
      },
      headings: {
        h1: 'Heading 1',
        h2: 'Heading 2',
        h3: 'Heading 3',
      },
      listModes: {
        bullet: 'Bulleted',
        numbered: 'Numbered',
        addItem: 'Add item',
      },
      tableControls: {
        addRow: '+ Row',
        removeRow: '- Row',
        addCol: '+ Col',
        removeCol: '- Col',
        striped: 'Striped',
        compact: 'Compact',
        alignCols: 'Align',
      },
      columnsControls: {
        cuesPlaceholder: 'Cues, key questions, keywords...',
        notesPlaceholder: 'Main notes, examples, derivations...',
        ratio3070: 'Cornell (30 / 70)',
        ratio4060: 'Editorial (40 / 60)',
        ratio5050: 'Symmetric (50 / 50)',
      },
      placeholders: {
        heading: 'Section heading...',
        paragraph: 'Write your paragraph here...',
        calloutTitle: 'Callout title',
        calloutBody: 'Highlighted explanation or formula...',
        quote: 'Notable quote or excerpt...',
        attribution: 'Source or author',
        listItem: 'List item...',
      },
      blockActions: {
        moveUp: 'Move up',
        moveDown: 'Move down',
        duplicate: 'Duplicate block',
        delete: 'Delete block',
        toTable: 'Convert to table',
      },
      formatting: {
        bold: 'Bold',
        italic: 'Italic',
        code: 'Code',
        highlight: 'Highlight',
      },
      aiActions: {
        label: 'AI Assistant',
        rephrase: 'Rephrase',
        summarize: 'Summarize',
        cornell: 'Structure as Cornell',
        proofread: 'Proofread',
        processing: 'Running AI action...',
        errorPrefix: 'AI Error:',
      },
    },
    inspector: {
      title: 'Layout Studio',
      noDocument: 'Open or create a document to unlock the 5-tab publishing studio.',
      tabs: {
        colors: 'Colors',
        typography: 'Type',
        page: 'Page',
        headerFooter: 'Header',
        blocksTables: 'Blocks',
      },
      fontFamily: 'Typography',
      headingFontFamily: 'Heading font',
      bodyFontFamily: 'Body font',
      fonts: {
        sans: 'Modern Sans',
        serif: 'Editorial Serif',
        mono: 'Technical Mono',
        display: 'Display',
        handwriting: 'Handwritten',
      },
      fontSize: 'Text size',
      lineHeight: 'Line height',
      letterSpacing: 'Letter spacing',
      paragraphSpacing: 'Paragraph spacing',
      textAlign: 'Alignment',
      alignments: {
        left: 'Left',
        justify: 'Justify',
        center: 'Center',
      },
      dropCap: 'Drop cap (1st paragraph)',
      pageFormat: 'Page format',
      formats: {
        fluid: 'Fluid',
        a4: 'A4',
        letter: 'Letter',
        a5: 'A5',
        slide169: '16:9 Slide',
      },
      orientation: 'Orientation',
      orientations: {
        portrait: 'Portrait',
        landscape: 'Landscape',
      },
      pageWidth: 'Fluid width',
      widths: {
        narrow: 'Narrow',
        standard: 'Standard',
        wide: 'Wide',
      },
      margins: 'Margin presets',
      marginSizes: {
        compact: 'Compact',
        normal: 'Normal',
        generous: 'Generous',
      },
      marginsPrecise: 'Precise margins (px)',
      marginTop: 'Top',
      marginBottom: 'Bottom',
      marginLeft: 'Left',
      marginRight: 'Right',
      sheetRadius: 'Corner radius',
      sheetShadow: 'Shadow / Elevation',
      shadows: {
        none: 'None',
        soft: 'Soft',
        levitating: 'Levitating',
        dramatic: 'Deep',
      },
      pageBorder: 'Page border',
      borders: {
        none: 'None',
        thin: 'Thin',
        double: 'Double',
        ornate: 'Framed',
      },
      layoutColumns: 'Document columns',
      headerText: 'Custom header',
      headerPlaceholder: 'e.g. Physics Lecture · Chapter 3',
      footerText: 'Custom footer',
      footerPlaceholder: 'e.g. Confidential · Orchestra Suite',
      showPageNumber: 'Auto page number',
      showAutoDate: 'Auto date',
      watermarkText: 'Diagonal watermark',
      watermarkPlaceholder: 'e.g. DRAFT, CONFIDENTIAL...',
      watermarkOpacity: 'Watermark opacity',
      calloutStyle: 'Callout style',
      calloutStyles: {
        minimal: 'Minimal',
        card: 'Elevated card',
        sidebar: 'Side accent',
        neon: 'Subtle glow',
      },
      tableStyle: 'Table style',
      tableStyles: {
        clean: 'Clean',
        striped: 'Striped',
        bordered: 'Full borders',
        modern: 'Modern',
      },
      tableDensity: 'Cell density',
      tableDensities: {
        compact: 'Compact',
        normal: 'Normal',
        spacious: 'Spacious',
      },
      tableHeaderColor: 'Table header color',
      accentColor: 'Document accent color',
      sheetBgColor: 'Sheet background',
      sheetBgGradient: 'Soft gradient (2nd color)',
      sheetTextColor: 'Body text color',
      headingColor: 'Heading color',
      calloutBorderColor: 'Callout / border color',
      freeColorLabel: 'Custom',
      resetColor: 'Reset',
      accents: {
        indigo: 'Slate',
        sage: 'Sage',
        amber: 'Amber',
        plum: 'Plum',
        graphite: 'Graphite',
      },
      showToc: 'Automatic Table of Contents',
      customCssActive: 'Custom CSS active (Terminal)',
      resetCss: 'Reset CSS',
      saveThemeBtn: 'Save as custom theme',
      themeNamePlaceholder: 'Theme name...',
      savedThemesTitle: 'Saved themes',
      resetAllStyle: 'Reset style',
    },
    terminal: {
      title: 'Mac Terminal — PartitionSDK',
      welcome: 'Orchestra / Partition Shell — Sandboxed local JavaScript environment.',
      hint: 'Type "help" for built-in commands or call window.PartitionSDK directly.',
      prompt: 'partition@local ~ %',
      unknownCommand: 'Output:',
      cleared: 'Terminal cleared.',
      exported: '.partition export downloaded.',
      noActiveDoc: 'No active document to export.',
      resetDone: 'Custom CSS styles reset.',
    },
    aiModal: {
      title: 'Modular AI Connector',
      subtitle: 'Choose your autonomy level. Keys and documents never leave your browser except for your chosen endpoint.',
      tier1Title: 'Tier 1 — Autonomous (0 AI)',
      tier1Desc: 'Default mode. Editing, templates, styling, and exports run 100% locally with zero network calls.',
      tier1Badge: 'Local-only',
      tier2Title: 'Tier 2 — Free Local AI',
      tier2Desc: 'Connect directly to Ollama (localhost:11434) or LM Studio (localhost:1234) running on your computer.',
      tier3Title: 'Tier 3 — Bring Your Own Key (BYOK)',
      tier3Desc: 'Connect Gemini, Groq, OpenAI, Claude, DeepSeek, or NVIDIA NIM.',
      detectLocal: 'Detect local models',
      detecting: 'Detecting...',
      localConnected: 'Local server reachable',
      localNotFound: 'No local server detected on this port.',
      provider: 'Provider',
      endpoint: 'Endpoint URL',
      model: 'Model',
      apiKey: 'API Key (stored locally)',
      apiKeyNote: 'Saved exclusively in your browser localStorage.',
      testConnection: 'Test connection',
      validateKeyBtn: 'Test & Validate',
      testing: 'Testing...',
      testSuccess: 'Connection verified',
      testFailed: 'Connection failed',
      validBadge: '✓ Valid key & connected',
      invalidBadge401: '✕ Invalid key (401)',
      showKey: 'Show key',
      hideKey: 'Hide key',
      expectedPrefix: 'Expected format',
      save: 'Apply this tier',
      activeTier: 'Active',
    },
    ioModal: {
      title: 'Orchestra Import / Export',
      subtitle: 'Import and edit PDF, Word, Markdown, HTML, or .partition files.',
      exportSection: 'Export active document',
      noActiveDocExport: 'Open a document to export it.',
      importSection: 'Import / Edit a file',
      exportPartition: '.partition Format (JSON)',
      exportPartitionDesc: 'Native Orchestra format preserving blocks, studio styles, and colors.',
      exportMarkdown: 'Markdown (.md)',
      exportMarkdownDesc: 'Universal structured text compatible with Obsidian, Git, and Markdown tools.',
      exportHtml: 'Standalone HTML (.html)',
      exportHtmlDesc: 'Self-contained web page with embedded layout and custom colors.',
      exportPdf: 'High-Fidelity PDF',
      exportPdfDesc: 'Dedicated print stylesheet preserving margins, columns, and colors.',
      importDrop: 'Click or drop a file here',
      importFormats: 'Supported: .pdf, .docx, .md, .txt, .html, .partition, .json',
      importing: 'Converting into editable blocks...',
      importSuccess: 'Document imported and ready for editing.',
      importError: 'Could not parse file. Please check its format.',
      close: 'Close',
      openFullExport: 'All export formats (DOCX, LaTeX, PNG, CSV...)',
    },
    exportModal: {
      title: 'Universal Export',
      subtitle: 'Download your active document in any publishing format.',
      noActiveDoc: 'Open or create a document to export it.',
      exportingImg: 'Rendering high-res image...',
      noTablesForCsv: 'No tables found in this document for CSV export.',
      formats: {
        pdf: { name: 'High-Fidelity PDF', desc: 'Preserves margins, columns, header, footer, and colors.' },
        docx: { name: 'Word (.docx)', desc: 'Structured Microsoft Word document with headings and tables.' },
        md: { name: 'Markdown (.md)', desc: 'Universal structured text for Obsidian and Git.' },
        html: { name: 'Standalone HTML (.html)', desc: 'Offline-ready web page with full embedded CSS.' },
        txt: { name: 'Plain Text (.txt)', desc: 'Clean universal text content without markup.' },
        partition: { name: '.partition (JSON)', desc: 'Native Orchestra format preserving 100% of styles.' },
        tex: { name: 'LaTeX (.tex)', desc: 'Clean academic article source ready to compile.' },
        csv: { name: 'Tables CSV (.csv)', desc: 'Exports all document tables for Excel / Sheets.' },
        png: { name: 'PNG Image (.png)', desc: 'High-resolution visual capture of the sheet.' },
        jpg: { name: 'JPG Image (.jpg)', desc: 'Lightweight visual export ready for sharing.' },
      },
    },
    settingsModal: {
      title: 'Orchestra / Maestro OS Settings',
      subtitle: 'Configure the direct link to your Maestro OS workspace.',
      maestroUrlLabel: 'Maestro OS URL (MAESTRO_APP_URL)',
      maestroUrlHint: 'Destination opened by the "↗ Maestro OS" link in the top bar.',
      resetUrl: 'Reset default',
      save: 'Save',
      close: 'Close',
    },
    tutorialModal: {
      title: 'Interactive Guide — Orchestra / Partition',
      subtitle: 'Master spatial editing, structured tables, and sovereign AI in 2 minutes.',
      tabs: {
        basics: '1. Getting Started',
        tables: '2. Tables & Import',
        localAi: '3. Free Local AI',
        cloudApi: '4. API Keys',
      },
      goToAiConfig: 'Configure in AI tab →',
      openLink: 'Open official website',
      basicsTitle: 'Create and customize without limits',
      basicsSteps: [
        'Start from the welcome screen with "+ New Document" (blank sheet or Cornell / Executive / Essay templates) or drop an existing file.',
        'The 5-tab Layout Studio on the right (Colors, Type, Page, Header, Blocks) saves styles per document while keeping the UI pale sage.',
        'Export anytime to PDF, Word (.docx), LaTeX, PNG/JPG, Markdown, standalone HTML, or .partition.',
      ],
      tablesTitle: 'Import and repair structured tables',
      tablesSteps: [
        'Drop a PDF, DOCX, Markdown, or HTML file: Partition clusters Y/X coordinates and <table> tags into true editable tables.',
        'On any paragraph or list block, click the Table icon on hover to convert it on the fly.',
        'Inside Mozart (bottom right), click "🔧 Repair / Convert to table" or paste tabbed/pipe text directly.',
      ],
      localAiTitle: 'Run 100% free local AI on your computer',
      localAiSteps: [
        'Download and install Ollama or LM Studio for free on Mac, Windows, or Linux.',
        'Start a local model (e.g. `ollama run llama3.2` in terminal or start the local server in LM Studio).',
        'Click the button below to auto-detect your local models with zero API keys.',
      ],
      cloudApiTitle: 'Get a free API key in 2 minutes (BYOK)',
      cloudApiSteps: [
        'Google AI Studio: generate a free Gemini API key in one click.',
        'Groq Cloud or NVIDIA NIM: create a free account for ultra-fast Llama 3.3 or DeepSeek inference.',
        'Copy your key and click below to paste it into Tier 3 (stored strictly in your browser).',
      ],
      apiExplainerTitle: 'Understanding API Keys in 30 seconds',
      apiExplainerItems: [
        {
          q: 'What is an API key?',
          a: 'It is a personal secret code (like a unique password) that lets Partition / Mozart connect directly from your browser to an AI brain (Groq, Google Gemini, OpenAI, etc.).',
        },
        {
          q: 'What is it used for?',
          a: 'Without an API key, Mozart already works locally for free. With an API key (often free on Groq, Google AI Studio, or NVIDIA), you unlock much faster and smarter AI models directly inside your documents.',
        },
        {
          q: 'Is it safe?',
          a: 'Your key stays stored strictly on your computer (localStorage)—it is never sent to or shared with any Partition server.',
        },
      ],
    },
    mozart: {
      name: 'Mozart',
      badgeLocal: 'Mozart · Local Code',
      badgeFreeAi: 'Mozart · Free AI',
      stage1Tab: '1. Local Code',
      stage2Tab: '2. Free AI',
      stage3Tab: '3. API Keys',
      repairTablesBtn: '🔧 Repair / Convert to table',
      tutorialBtn: '🎓 Guide & Configure AI',
      welcomeMsg:
        'Hello, I am Mozart. In Stage 1 (0 AI), I run layout commands directly on your document, repair tables, and answer questions about Partition.',
      inputPlaceholder: 'e.g. "switch to Cornell", "font serif", or paste a table...',
      send: 'Send',
      configureStage: 'Configure AI Stage',
      hideConfig: 'Hide settings',
      noDocOpen: 'Open or create a document so I can apply direct edits.',
      repairedCount: 'table(s) structured and repaired in your document.',
      noMalformedTables: 'No malformed tabular text detected in this document.',
      quickPrompts: [
        'Font Serif',
        'Switch to Cornell',
        'Set margins generous',
        'Check tables',
      ],
      oneClickLabel: '1-Click Actions:',
      oneClickTypoSerif: 'Serif Font',
      oneClickTypoSans: 'Sans Font',
      oneClickCornell: 'Cornell Style',
      oneClickMarginsWide: 'Wide Margins',
      undoBanner: 'Mozart updated the document',
      undoBtn: 'Undo',
      actionAddedTable: 'Table added',
    },
    selectionToolbar: {
      badge: 'Mozart',
      toTable: 'Table',
      toCallout: 'Callout',
      toList: 'List',
      toQuote: 'Quote',
      toHeading: 'Heading',
      color: 'Color',
      bold: 'Bold',
      highlight: 'Highlight',
      cleanSpaces: 'Clean',
      upper: 'UPPER',
      lower: 'lower',
      sentence: 'Sentence',
      rephrase: 'Rephrase',
      shorten: 'Shorten',
      expand: 'Expand',
      proofread: 'Proofread',
      translate: 'Translate',
      customPlaceholder: 'Ask Mozart to modify this selection...',
      apply: 'Apply',
      working: 'Mozart working...',
      aiLockedHint: 'Enable Stage 2 or 3 for AI',
    },
    conductor: {
      title: 'Conductor Mode — Orchestra Score',
      subtitle: 'Inspect pacing at a glance, drag-and-drop entire sections, and jump directly to any block.',
      introTitle: 'Opening / Introduction',
      emptyDoc: 'Add blocks in the sheet to visualize your document architecture.',
      blocksCount: 'blocks',
      words: 'words',
      tables: 'tables',
      callouts: 'callouts',
      jumpToBlock: 'Jump to editor',
      duplicateSection: 'Duplicate section',
      addSection: '+ New section',
      dragHint: 'Drag and drop to reorder',
      moveUp: 'Move section up',
      moveDown: 'Move section down',
      newSectionTitle: 'New section',
    },
    snapshots: {
      title: 'Snapshots & Local Time-Machine',
      subtitle: 'Local restore points saved in your browser with block-by-block comparison.',
      namePlaceholder: 'Name (e.g. Before import, Final draft)...',
      createBtn: 'Create snapshot',
      empty: 'No snapshots for this document yet. Create one or run a Mozart edit.',
      autoBadge: 'Auto · Mozart',
      words: 'words',
      compareTitle: 'Side-by-side comparison',
      snapshotCol: 'Selected snapshot',
      currentCol: 'Current version',
      restoreAll: 'Restore full document',
      restoreBlock: 'Restore this block',
      delete: 'Delete',
      diffSame: 'Unchanged',
      diffModified: 'Modified',
      diffAdded: 'Added in current',
      diffRemoved: 'Removed in current',
      createdToast: 'Snapshot saved.',
      restoredToast: 'Restored successfully.',
      close: 'Close',
    },
    landing: {
      badge: 'ORCHESTRA SUITE',
      title: 'Partition',
      tagline: 'Compose, structure, and elevate your documents inside a boundless spatial studio.',
      enterBtn: 'Open Studio',
      importShortcut: 'Import a file',
      pdfImagesShortcut: 'Merge PDF & Images',
      importingShortcut: 'Importing...',
      tutorialShortcut: 'Explore tutorial',
      maestroShortcut: 'Maestro OS',
      dontShowAgain: 'Don’t show again on startup',
      importError: 'Could not read this file. Please ensure it is not encrypted or corrupted.',
    },
    converterModal: {
      title: 'Universal PDF & Images Studio',
      studioTitle: 'Universal PDF & Images Studio',
      subtitle: '100% client-side instant conversion with maximum table preservation.',
      tabConvert: 'Convert (PDF ↔ Images / Word / MD)',
      tabMergePdf: 'Merge PDF, Images & Docs',
      tabOcr: 'Read / OCR Image & PDF',
      mergeSubtitle: 'Assemble PDFs, documents (DOCX, MD, HTML, TXT, .partition), and images into one PDF 100% client-side.',
      useActiveDoc: 'Active document',
      dropPrompt: 'Drag & drop any file (PDF, Image, DOCX, MD...) here or click to browse',
      replaceFile: 'Replace file',
      parsing: 'Detecting format & parsing...',
      supportedInput: 'PDF · JPG · PNG · WEBP · GIF · BMP · SVG · DOCX · MD · HTML · TXT · JSON · CSV · XML · Code',
      detectedBadge: 'Detected',
      blocksLabel: 'block(s)',
      tablesPreserved: 'table(s) preserved',
      targetLabel: 'Output Format',
      beforeTitle: 'Before Preview',
      afterTitle: 'After Preview',
      clientOnlyNote: '100% browser-side — zero server upload.',
      openInStudio: 'Open in Partition Studio',
      downloadBtn: 'Download converted file',
      downloaded: 'Downloaded',
      genericError: 'Could not process this file.',
      mergeDropPrompt: 'Drag & drop PDFs, documents (DOCX, MD, TXT, HTML, .partition) and/or images here',
      mergeAddMore: '+ Add files',
      mergeAddActiveDoc: '+ Active doc',
      mergeClearAll: 'Clear all',
      mergeOrderHint: 'Drag rows or use arrows to set the exact assembly order.',
      mergePagesUnit: 'page(s)',
      mergeImageBadge: 'Image → A4 Page',
      mergeDocBadge: 'Doc → A4 PDF',
      mergeRangeLabel: 'Page range',
      mergeRangePlaceholder: 'All (e.g. 1-3, 5)',
      mergeRangeAll: 'All pages',
      mergeRangeSelected: 'selected',
      mergeRangeInvalid: 'Invalid range',
      mergeMoveUp: 'Move up',
      mergeMoveDown: 'Move down',
      mergeRemove: 'Remove',
      mergeInspecting: 'Reading and paginating files...',
      mergeTotalFiles: 'item(s)',
      mergeTotalPages: 'total pages',
      mergeMinHint: 'Add at least 2 items (or specify a page range on a PDF).',
      mergeActionBtn: 'Merge Unified PDF',
      mergingBtn: 'Merging PDF & images...',
      mergeReadyTitle: 'Unified PDF Ready',
      mergeOutputNameLabel: 'Final filename',
      mergeDefaultFilename: 'Merged_Document',
      mergeDownloadBtn: 'Download Unified PDF',
      mergeOpenStudioBtn: 'Open in Partition Studio',
      mergeExtractingStudio: 'Extracting & structuring...',
      ocrSubtitle: 'Import any image or PDF to extract editable text via local OCR or insert it in high definition.',
      ocrDropPrompt: 'Drag & drop any image (JPG, PNG, WEBP, GIF, BMP, SVG) or PDF here',
      ocrSupportedHint: 'JPG · JPEG · PNG · WEBP · GIF · BMP · SVG · PDF (100% client-side)',
      ocrLangLabel: 'OCR Language',
      ocrRunBtn: 'Extract Text (OCR)',
      ocrVisualPdfBtn: 'Visual OCR (scanned PDF)',
      ocrRunning: 'Running local OCR...',
      ocrResultTitle: 'Extracted text (editable before inserting)',
      ocrConfidence: 'Confidence',
      ocrDigitalUsed: 'Native PDF text extracted',
      ocrOpenStructuredBtn: 'Open as Structured Document',
      ocrOpenIllustratedBtn: 'Open as HD Illustrated Document',
      ocrInsertToActiveTextBtn: 'Insert Text into Active Doc',
      ocrInsertToActiveImageBtn: 'Insert HD Image into Active Doc',
      ocrEmptyNotice: 'No readable text detected in this image.',
      imageReplaceBtn: 'Replace',
      imageUploadBtn: 'Choose image',
      imageBlockOcrBtn: 'OCR → Text',
      imageBlockEmpty: 'Drag an image (JPG, PNG, WEBP, GIF, BMP, SVG) or click here',
      imageCaptionPlaceholder: 'Image caption (optional)...',
      imageNotesPlaceholder: 'Annotation or note below image...',
    },
    quizModal: {
      title: 'Quiz Studio & Interactive QCM',
      questionsUnit: 'question(s)',
      tabPractice: 'Review / Practice',
      tabCreate: 'Create & Mozart AI',
      emptyTitle: 'No questions in this quiz yet',
      emptySubtitle: 'Generate a quiz with Mozart, paste an existing QCM, or add questions manually.',
      goToCreator: 'Create or import a quiz',
      singleView: 'One by one',
      allView: 'Full list',
      improveWithMozart: '✨ Improve Quiz with Mozart',
      progressLabel: 'Progress',
      restartAll: 'Restart all',
      finalScore: 'Final Score',
      retryWrong: 'Retry mistakes',
      prevBtn: 'Previous',
      nextBtn: 'Next',
      hintBtn: 'Hint',
      mozartExplanation: 'Mozart Explanation',
      quizTitleLabel: 'Quiz Title',
      difficultyLabel: 'Difficulty',
      difficulties: { easy: 'Easy', intermediate: 'Intermediate', exam: 'Exam' },
      generatorTitle: 'Mozart Generator (AI / Local)',
      generatorPlaceholder: 'e.g. Generate a 10-question quiz on macroeconomics...',
      generateBtn: '✨ Generate Quiz',
      generating: 'Generating quiz...',
      generatedAiNotice: '✓ Quiz tailored by Mozart AI.',
      generatedLocalNotice: '✓ Quiz synthesized locally (Tier 1). Enable Tier 2/3 for full AI generation.',
      pasteTitle: 'Paste / Import Existing Quiz',
      extractFromDoc: 'Extract from active doc',
      pastePlaceholder: 'Paste questions (e.g. 1. Question? / A) Choice 1 / B) Choice 2 / Answer: A)...',
      parseBtn: 'Structure Quiz',
      parsedSuccess: 'question(s) parsed cleanly.',
      parseEmpty: 'No questions detected. Number questions (1., Q1:) or end stems with "?".',
      noQuestionsInDoc: 'No structured questions found in the active document.',
      enhanceBannerTitle: 'Smart Quiz Enhancement by Mozart',
      enhanceBannerDesc: 'Polishes stems, builds plausible distractors, and writes detailed explanations.',
      addBonusCheck: '+ 3 bonus questions',
      enhancing: 'Enhancing quiz...',
      enhancedAiNotice: '✓ Quiz polished and enriched by Mozart.',
      enhancedLocalNotice: '✓ Quiz cleaned and enhanced locally (Tier 1).',
      aiError: 'Mozart generation error.',
      editorListTitle: 'Quiz Questions',
      addQuestionBtn: 'Add question',
      newQuestionPlaceholder: 'New question...',
      markCorrectTip: 'Mark as correct answer',
      hintPlaceholder: 'Optional hint...',
      explanationPlaceholder: 'Pedagogical explanation...',
      exportStudent: 'Student Edition (no answers)',
      exportAnswerKey: 'Answer Key (with explanations)',
      saveToDocBtn: 'Insert / Update in Document',
      savedToDocNotice: '✓ Quiz saved to document.',
      launchInteractive: 'Interactive Mode',
    },
    codeViewerModal: {
      title: 'Universal Code Reader',
      untitledSnippet: 'code-snippet',
      linesUnit: 'lines',
      openFileBtn: 'Open file',
      editBtn: 'Edit',
      viewBtn: 'Highlight',
      wrapBtn: 'Word wrap',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      downloadBtn: 'Download file',
      fullscreenBtn: 'Fullscreen',
      mozartExplain: 'Explain line by line',
      mozartBugs: 'Detect bugs & improvements',
      mozartComment: 'Insert inline comments',
      commentsReadyNotice: '✓ Commented code ready below. Click "Apply" to update.',
      savedToDoc: 'Saved ✓',
      updateDocBlock: 'Update block',
      insertDocBlock: 'Insert into document',
      mozartPanelTitle: 'Mozart Code Analysis',
      applyCommentsBtn: 'Apply commented code',
    },
  },
  zh: {
    brand: {
      suite: 'Orchestra',
      app: 'Partition',
    },
    topbar: {
      maestroOs: 'Maestro OS',
      newDocument: '+ 新建文档',
      styleLabel: '风格',
      conductorBtn: '指挥模式',
      sheetBtn: '编辑页',
      exportBtn: '导出',
      nightMode: '夜间',
      paperMode: '纸张',
      guideBtn: '指南',
      tools: '工具',
      macTerminal: '>_ Mac 终端',
      aiConnector: 'AI 连接器',
      importExport: '导入 / 导出',
      snapshots: '历史快照',
      settings: 'Maestro OS 设置',
      pageSettings: '排版工作室',
      convertBtn: '格式转换',
      mergePdfBtn: '合并 PDF 与图片',
      pdfImagesBtn: 'PDF 与图片',
      ocrBtn: 'OCR 图文识别',
      quizBtn: '互动测验 QCM',
      codeViewerBtn: '代码阅读器',
    },
    welcome: {
      kicker: 'Orchestra · Maestro OS 空间套件',
      title: '创作或导入您的 Partition',
      subtitle:
        '从空白页面或预设排版模板出发，也可直接导入 PDF、Word、Markdown 和各类图片。',
      newDocBtn: '+ 新建文档',
      newDocDesc: '空白页面，或选择康奈尔笔记、高管汇报、会议纪要、随笔模板。',
      importBtn: '导入 / 编辑文件',
      importDesc: '拖拽 PDF、DOCX、Markdown、HTML、图片或 .partition 文件至此。',
      dropHint: '支持拖拽导入',
      supportedFormats: 'PDF · DOCX · MD · TXT · HTML · JPG/PNG/WEBP/SVG · .partition',
      importing: '正在解析并结构化...',
      importError: '无法读取该文件，请确认文件未加密或损坏。',
    },
    status: {
      localAuto: '本地 · 自动保存',
      aiOff: 'AI 关闭',
      aiLocal: '本地 AI',
      aiByok: 'AI BYOK',
    },
    styles: {
      minimal: '极简',
      academic: '学术',
      executive: '商务',
      creative: '创意',
      cornell: '康奈尔',
    },
    templates: {
      modalTitle: '模板画廊',
      modalSubtitle: '选择结构化专业模板，或从空白页面自由创作。',
      searchPlaceholder: '搜索模板（如：Study Plan、研究计划、奖学金、康奈尔、预算）...',
      allCategories: '全部',
      essentialsTitle: '★ 精选与高频推荐',
      popularBadge: '热门',
      useBtn: '使用模板',
      blocksLabel: '个区块',
      hasTableLabel: '含表格',
      hasColumnsLabel: '双栏',
      emptySearch: '没有找到匹配的模板。',
      resetSearch: '重置筛选',
      categories: {
        admissions: '硕士申请、奖学金与研究计划',
        studies: '课程学习与复习',
        finance: '财务、会计与分析',
        business: '商务与办公',
        productivity: '效率与日程管理',
        career: '求职与个人发展',
        writing: '写作、创意与基础',
      },
      items: {
        'study-plan': {
          name: 'Study Plan — 硕士申请学习计划',
          desc: '含官方抬头表、学术背景、修课规划表、职业目标与学术写作提示。',
        },
        'research-proposal': {
          name: '研究计划书 (Research Proposal)',
          desc: '含摘要、科学问题、文献综述表、研究方法、分期进度表与参考文献。',
        },
        'statement-of-purpose': {
          name: '学术目的陈述 (Statement of Purpose)',
          desc: '标准研究生申请文书：学术切入点、科研项目、项目契合度与未来展望。',
        },
        'recommendation-letter': {
          name: '学术推荐信（教授 / 导师版）',
          desc: '规范院校抬头、结识背景说明与多维度学术能力评估矩阵表。',
        },
        'academic-cv': {
          name: '国际学术简历 (Academic CV)',
          desc: '教育背景、发表与学位论文、科研助教经历、技术工具与奖学金荣誉。',
        },
        'scholarship-dossier': {
          name: '奖学金申请材料核对总表',
          desc: '成绩单、学位证明、语言成绩、学习计划、推荐信截止日与状态总表。',
        },
        'revision-schedule': {
          name: '每周复习计划',
          desc: '含每日科目日程表、复习策略提示框与考前核对清单。',
        },
        cornell: {
          name: '康奈尔复习笔记',
          desc: '经典双栏线索与详细笔记布局，配公式框与底部总结。',
        },
        'synthesis-sheet': {
          name: '课程知识精要卡',
          desc: '学习目标、核心定义、公式定理框与典型例题解析。',
        },
        'thesis-plan': {
          name: '学位论文 / 专题大纲',
          desc: '核心研究问题、三段式论证结构与参考文献清单。',
        },
        'grades-tracker': {
          name: '成绩与学分绩点跟踪表',
          desc: '内置科目、权重、单科成绩与加权平均核算表格。',
        },
        'balance-sheet': {
          name: '资产负债表与财务核算',
          desc: '结构化资产、负债、资金净额对比表与结账附注。',
        },
        'monthly-budget': {
          name: '月度预算与现金流规划',
          desc: '收入、固定与弹性支出、储蓄对比表及警戒线提示框。',
        },
        'income-statement': {
          name: '简易损益表（利润表）',
          desc: '营业收入、直接成本、营业利润 EBIT 与净利润汇总表。',
        },
        'investment-memo': {
          name: '投资备忘录 / 市场研报',
          desc: '核心投资论点、单位经济指标表、风险缓释与投委结论。',
        },
        executive: {
          name: '高管决策汇报',
          desc: '战略摘要、关键绩效 KPI 指标表与可执行优先建议。',
        },
        meeting: {
          name: '会议纪要',
          desc: '参会人员、会议议程、核心决议与可编辑行动跟踪表。',
        },
        'commercial-proposal': {
          name: '商业提案 / 报价单',
          desc: '客户背景目标、交付清单与报价明细表、交付周期与条款。',
        },
        'project-roadmap': {
          name: '项目路线图 (Roadmap)',
          desc: '分阶段计划表、核心里程碑、优先级排序与风险提示。',
        },
        'weekly-planner': {
          name: '周计划与复盘表',
          desc: '本周三大核心目标、每日时间安排表与周末复盘。',
        },
        'daily-timeblocking': {
          name: '每日时间块规划',
          desc: '整点专注时段表、今日三大要务与随手灵感便签区。',
        },
        'habit-tracker': {
          name: '7 天习惯打卡跟踪表',
          desc: '周一至周日打卡矩阵，含勾选框与每周完成率统计。',
        },
        'launch-checklist': {
          name: '上线发布 / 出行准备清单',
          desc: '分阶段逐项核对清单，确保上线或出行万无一失。',
        },
        'modern-cv': {
          name: '现代极简简历',
          desc: '结构化个人简介、量化工作经历与双栏教育及技能展示。',
        },
        'cover-letter': {
          name: '求职信',
          desc: '优雅编辑版式：开篇切入、过往量化成果与未来合作展望。',
        },
        'interview-prep': {
          name: '面试准备手册 (STAR)',
          desc: '60 秒自我介绍框架、STAR 案例矩阵表与反问面试官问题。',
        },
        blank: {
          name: '空白文档',
          desc: '纯净极简页面，自由组合模块化内容区块。',
        },
        essay: {
          name: '专题文章 / 随笔',
          desc: '开篇首字下沉、衬线标题层级与优雅引言区块。',
        },
        'book-notes': {
          name: '读书笔记 / 书籍精要',
          desc: '书籍元数据表、核心观点提炼、精彩摘录与个人行动计划。',
        },
        'creative-brief': {
          name: '需求规格书 / 创意简报',
          desc: '愿景目标、双栏受众与约束条件及期望交付物清单表。',
        },
      },
    },
    library: {
      title: '文档库',
      importBtn: '导入',
      convertBtn: '⇄ 转换',
      searchPlaceholder: '搜索文档...',
      newFolder: '新建文件夹',
      newFolderPlaceholder: '文件夹名称',
      unfiled: '未归档文档',
      rename: '重命名',
      duplicate: '复制',
      delete: '删除',
      moveToFolder: '移动到文件夹',
      noFolder: '无文件夹',
      emptySearch: '没有找到匹配的文档。',
      emptyLibrary: '暂无文档，请新建文档或导入文件。',
      docsCount: '篇',
      collapse: '收起文档库',
      expand: '展开文档库',
    },
    editor: {
      untitled: '无标题文档',
      subtitlePlaceholder: '添加副标题或背景说明...',
      authorPlaceholder: '作者',
      words: '字/词',
      minRead: '分钟阅读',
      tocTitle: '目录',
      tocEmpty: '添加标题（H1–H3）即可自动生成目录。',
      addBlock: '添加区块',
      pageLabel: '第',
      blockTypes: {
        heading: '标题',
        paragraph: '段落',
        callout: '提示框',
        quote: '引用',
        list: '列表',
        table: '表格',
        divider: '分隔线',
        columns: '双栏 / 康奈尔',
        quiz: '互动测验 QCM',
        code: '代码块',
        image: '图片 / 插图',
      },
      calloutVariants: {
        definition: '定义',
        tip: '技巧',
        alert: '注意',
        formula: '公式',
      },
      headings: {
        h1: '一级标题',
        h2: '二级标题',
        h3: '三级标题',
      },
      listModes: {
        bullet: '无序列表',
        numbered: '有序列表',
        addItem: '添加一行',
      },
      tableControls: {
        addRow: '+ 加行',
        removeRow: '- 减行',
        addCol: '+ 加列',
        removeCol: '- 减列',
        striped: '斑马纹',
        compact: '紧凑',
        alignCols: '对齐',
      },
      columnsControls: {
        cuesPlaceholder: '线索、关键问题、关键词...',
        notesPlaceholder: '详细笔记、示例、推导过程...',
        ratio3070: '康奈尔 (30 / 70)',
        ratio4060: '编辑排版 (40 / 60)',
        ratio5050: '对称双栏 (50 / 50)',
      },
      placeholders: {
        heading: '输入章节标题...',
        paragraph: '在此输入正文内容...',
        calloutTitle: '提示框标题',
        calloutBody: '重点说明或公式内容...',
        quote: '输入引用语或摘录...',
        attribution: '出处或作者',
        listItem: '列表项...',
      },
      blockActions: {
        moveUp: '上移',
        moveDown: '下移',
        duplicate: '复制区块',
        delete: '删除区块',
        toTable: '转为表格',
      },
      formatting: {
        bold: '加粗',
        italic: '斜体',
        code: '代码',
        highlight: '高亮',
      },
      aiActions: {
        label: 'AI 助手',
        rephrase: '润色改写',
        summarize: '提炼摘要',
        cornell: '转为康奈尔笔记',
        proofread: '纠错校对',
        processing: 'AI 处理中...',
        errorPrefix: 'AI 错误：',
      },
    },
    inspector: {
      title: '排版工作室',
      noDocument: '打开或新建文档即可开启 5 大专业排版面板。',
      tabs: {
        colors: '配色',
        typography: '字体',
        page: '页面',
        headerFooter: '页眉',
        blocksTables: '区块',
      },
      fontFamily: '字体风格',
      headingFontFamily: '标题字体',
      bodyFontFamily: '正文字体',
      fonts: {
        sans: '现代无衬线',
        serif: '编辑衬线体',
        mono: '技术等宽体',
        display: '展示标题体',
        handwriting: '手写体',
      },
      fontSize: '正文字号',
      lineHeight: '行距',
      letterSpacing: '字间距',
      paragraphSpacing: '段间距',
      textAlign: '段落对齐',
      alignments: {
        left: '左对齐',
        justify: '两端对齐',
        center: '居中',
      },
      dropCap: '首段首字下沉',
      pageFormat: '页面版式',
      formats: {
        fluid: '自适应',
        a4: 'A4',
        letter: 'Letter',
        a5: 'A5',
        slide169: '16:9 演示',
      },
      orientation: '纸张方向',
      orientations: {
        portrait: '纵向',
        landscape: '横向',
      },
      pageWidth: '流式宽度',
      widths: {
        narrow: '窄版',
        standard: '标准',
        wide: '宽版',
      },
      margins: '预设页边距',
      marginSizes: {
        compact: '紧凑',
        normal: '适中',
        generous: '宽松',
      },
      marginsPrecise: '精确页边距 (px)',
      marginTop: '上',
      marginBottom: '下',
      marginLeft: '左',
      marginRight: '右',
      sheetRadius: '纸张圆角',
      sheetShadow: '阴影立体度',
      shadows: {
        none: '无',
        soft: '柔和',
        levitating: '悬浮',
        dramatic: '深邃',
      },
      pageBorder: '页面边框',
      borders: {
        none: '无',
        thin: '细线',
        double: '双线',
        ornate: '装饰框',
      },
      layoutColumns: '分栏布局',
      headerText: '自定义页眉',
      headerPlaceholder: '例如：高等数学讲义 · 第三章',
      footerText: '自定义页脚',
      footerPlaceholder: '例如：内部资料 · Orchestra Suite',
      showPageNumber: '自动页码',
      showAutoDate: '自动日期',
      watermarkText: '斜向水印文字',
      watermarkPlaceholder: '例如：草稿、机密...',
      watermarkOpacity: '水印透明度',
      calloutStyle: '提示框风格',
      calloutStyles: {
        minimal: '极简',
        card: '阴影卡片',
        sidebar: '侧边线',
        neon: '微光霓虹',
      },
      tableStyle: '表格风格',
      tableStyles: {
        clean: '极简',
        striped: '斑马纹',
        bordered: '全边框',
        modern: '现代无竖线',
      },
      tableDensity: '单元格密度',
      tableDensities: {
        compact: '紧凑',
        normal: '适中',
        spacious: '宽松',
      },
      tableHeaderColor: '表头背景色',
      accentColor: '文档强调色',
      sheetBgColor: '页面背景色',
      sheetBgGradient: '柔和渐变尾色',
      sheetTextColor: '正文文字颜色',
      headingColor: '标题文字颜色',
      calloutBorderColor: '提示框与边框色',
      freeColorLabel: '自由色',
      resetColor: '重置',
      accents: {
        indigo: '石板蓝',
        sage: '鼠尾草绿',
        amber: '暖琥珀',
        plum: '静谧紫',
        graphite: '石墨灰',
      },
      showToc: '自动目录',
      customCssActive: '自定义 CSS 已启用（终端）',
      resetCss: '重置 CSS',
      saveThemeBtn: '保存为个人主题',
      themeNamePlaceholder: '主题名称...',
      savedThemesTitle: '个人主题库',
      resetAllStyle: '重置全部样式',
    },
    terminal: {
      title: 'Mac 终端 — PartitionSDK',
      welcome: 'Orchestra / Partition Shell — 本地沙盒 JavaScript 环境。',
      hint: '输入 "help" 查看内置命令，或直接调用 window.PartitionSDK。',
      prompt: 'partition@local ~ %',
      unknownCommand: '输出：',
      cleared: '终端已清空。',
      exported: '.partition 文件已下载。',
      noActiveDoc: '当前没有可导出的活动文档。',
      resetDone: '自定义 CSS 样式已重置。',
    },
    aiModal: {
      title: '三阶模块化 AI 连接器',
      subtitle: '自由选择隐私与智能级别。密钥与文档均仅存储在本地浏览器中。',
      tier1Title: '第 1 阶 — 完全离线（0 AI）',
      tier1Desc: '默认模式。所有编辑、模板、样式定制与导出均 100% 本地运行，无任何外部请求。',
      tier1Badge: '完全本地',
      tier2Title: '第 2 阶 — 免费本地 AI',
      tier2Desc: '自动检测本机运行的 Ollama (localhost:11434) 或 LM Studio (localhost:1234)。',
      tier3Title: '第 3 阶 — 自带 API 密钥 (BYOK)',
      tier3Desc: '自由接入 Gemini、Groq、OpenAI、Claude、DeepSeek 或 NVIDIA NIM。',
      detectLocal: '检测本地模型',
      detecting: '检测中...',
      localConnected: '本地服务已连接',
      localNotFound: '未在该端口检测到本地模型服务。',
      provider: '服务商',
      endpoint: '接口地址 (Endpoint)',
      model: '模型名称',
      apiKey: 'API 密钥（仅本地存储）',
      apiKeyNote: '仅保存在浏览器 localStorage 中。',
      testConnection: '测试连接',
      validateKeyBtn: '测试并验证',
      testing: '测试中...',
      testSuccess: '连接正常',
      testFailed: '连接失败',
      validBadge: '✓ 密钥有效并已连接',
      invalidBadge401: '✕ 密钥无效 (401)',
      showKey: '显示密钥',
      hideKey: '隐藏密钥',
      expectedPrefix: '预期格式',
      save: '应用此配置',
      activeTier: '当前启用',
    },
    ioModal: {
      title: 'Orchestra 导入 / 导出',
      subtitle: '支持导入并编辑 PDF、Word、Markdown、HTML 或 .partition 文件。',
      exportSection: '导出当前文档',
      noActiveDocExport: '请先打开或新建一篇文档再进行导出。',
      importSection: '导入 / 编辑文件',
      exportPartition: '.partition 格式 (JSON)',
      exportPartitionDesc: 'Orchestra 原生结构化格式，完整保留区块、配色与排版参数。',
      exportMarkdown: 'Markdown (.md)',
      exportMarkdownDesc: '通用纯文本格式，兼容 Obsidian、Git 及各类 Markdown 工具。',
      exportHtml: '独立网页 (.html)',
      exportHtmlDesc: '内嵌完整排版样式与自定义配色的单文件 HTML 文档。',
      exportPdf: '高保真 PDF（打印导出）',
      exportPdfDesc: '专用 @media print 样式，完整保留页边距、分栏与配色。',
      importDrop: '点击选择或将文件拖拽至此处',
      importFormats: '支持格式：.pdf、.docx、.md、.txt、.html、.partition、.json',
      importing: '正在转换为可编辑区块...',
      importSuccess: '文档已导入，可立即编辑。',
      importError: '无法解析该文件，请检查格式。',
      close: '关闭',
      openFullExport: '查看全部导出格式 (DOCX, LaTeX, PNG, CSV...)',
    },
    exportModal: {
      title: '全格式专业导出',
      subtitle: '选择最适合发布、分享或存档的文件格式。',
      noActiveDoc: '请先打开或新建一篇文档。',
      exportingImg: '正在生成高分辨率图像...',
      noTablesForCsv: '当前文档未包含可导出的表格。',
      formats: {
        pdf: { name: '高保真 PDF', desc: '保留页边距、分栏、页眉页脚与配色。' },
        docx: { name: 'Word (.docx)', desc: '原生 Word 文档，保留标题与表格结构。' },
        md: { name: 'Markdown (.md)', desc: '兼容 Obsidian 与 Git 的结构化纯文本。' },
        html: { name: '独立网页 (.html)', desc: '完整内嵌 CSS 样式的单文件网页。' },
        txt: { name: '纯文本 (.txt)', desc: '纯净无标记文本内容。' },
        partition: { name: '.partition (JSON)', desc: 'Orchestra 原生存档，100% 保留样式。' },
        tex: { name: 'LaTeX (.tex)', desc: '适合学术论文与课程讲义的 TeX 源码。' },
        csv: { name: '表格 CSV (.csv)', desc: '提取文档中的所有表格用于 Excel。' },
        png: { name: 'PNG 高清图 (.png)', desc: '文档页面高分辨率图像捕获。' },
        jpg: { name: 'JPG 图片 (.jpg)', desc: '轻量级图片导出，方便直接分享。' },
      },
    },
    settingsModal: {
      title: 'Orchestra / Maestro OS 设置',
      subtitle: '自定义前往 Maestro OS 空间工作台的直达地址。',
      maestroUrlLabel: 'Maestro OS 链接 (MAESTRO_APP_URL)',
      maestroUrlHint: '点击顶部栏“↗ Maestro OS”时打开的目标地址。',
      resetUrl: '恢复默认',
      save: '保存设置',
      close: '关闭',
    },
    tutorialModal: {
      title: 'Orchestra / Partition 交互指南',
      subtitle: '两分钟掌握空间排版、表格修复与本地 / 云端 AI 配置。',
      tabs: {
        basics: '1. 快速上手',
        tables: '2. 导入与表格',
        localAi: '3. 免费本地 AI',
        cloudApi: '4. API 密钥',
      },
      goToAiConfig: '前往 AI 设置面板 →',
      openLink: '访问官方网站',
      basicsTitle: '零门槛创作与精细排版',
      basicsSteps: [
        '在空白主页点击“+ 新建文档”（空白纸张或康奈尔/高管/随笔模板），或直接拖入已有文件。',
        '右侧 5 选项卡排版工作室（配色、字体、页面、页眉、区块）按文档独立保存，界面始终保持鼠尾草绿空间美学。',
        '随时导出为 PDF、Word (.docx)、LaTeX、PNG/JPG、Markdown、独立 HTML 或 .partition。',
      ],
      tablesTitle: '高保真导入并修复表格',
      tablesSteps: [
        '拖入 PDF、DOCX、Markdown 或 HTML：系统基于 X/Y 坐标与 <table> 标签自动重建可编辑表格。',
        '悬停任意段落或列表区块，点击表格图标即可即时转换为表格。',
        '在右下角 Mozart 中点击“🔧 修复 / 转换为表格”，或直接粘贴制表符文本即可转表。',
      ],
      localAiTitle: '在本地免费运行开源大模型',
      localAiSteps: [
        '在电脑上免费下载安装 Ollama 或 LM Studio。',
        '本地启动模型（例如运行 `ollama run llama3.2`，或在 LM Studio 中开启本地服务器）。',
        '点击下方按钮即可自动检测本地模型，无需任何 API 密钥。',
      ],
      cloudApiTitle: '两分钟获取免费云端 API 密钥 (BYOK)',
      cloudApiSteps: [
        'Google AI Studio：一键免费申请 Gemini API 密钥。',
        'Groq Cloud 或 NVIDIA NIM：免费注册即可高速调用 Llama 3.3 或 DeepSeek。',
        '复制密钥后点击下方按钮，粘贴至第 3 阶配置中（仅保存在浏览器本地）。',
      ],
      apiExplainerTitle: '30 秒看懂什么是 API 密钥',
      apiExplainerItems: [
        {
          q: '什么是 API 密钥？',
          a: '它是一串您的个人专属密钥（类似唯一通行密码），让 Partition / Mozart 能从浏览器直接连接 Groq、Google Gemini、OpenAI 等 AI 大脑。',
        },
        {
          q: '它有什么用？',
          a: '没有密钥时，Mozart 已可在本地免费运行；添加密钥（Groq、Google AI Studio、NVIDIA 均提供免费额度）后，您就能在文档中直接使用更强大、更高速的云端模型。',
        },
        {
          q: '安全吗？',
          a: '您的密钥仅保存在本地电脑浏览器的 localStorage 中，绝不会上传或分享给任何 Partition 第三方服务器。',
        },
      ],
    },
    mozart: {
      name: 'Mozart',
      badgeLocal: 'Mozart · 本地代码引擎',
      badgeFreeAi: 'Mozart · 免费本地 AI',
      stage1Tab: '1. 本地代码',
      stage2Tab: '2. 免费 AI',
      stage3Tab: '3. API 密钥',
      repairTablesBtn: '🔧 修复 / 转换为表格',
      tutorialBtn: '🎓 教程与 AI 配置',
      welcomeMsg:
        '你好，我是 Mozart。在第一阶（0 AI）模式下，我可以直接在本地执行排版指令、修复导入表格，并解答关于 Partition 的问题。',
      inputPlaceholder: '例如：“切换康奈尔模式”、“衬线字体”或直接粘贴表格文本...',
      send: '发送',
      configureStage: '配置 AI 阶层',
      hideConfig: '收起设置',
      noDocOpen: '请先打开或新建文档，以便我直接为您修改排版。',
      repairedCount: '个表格已在当前文档中成功修复与结构化。',
      noMalformedTables: '当前文档中未检测到格式异常的文本表格。',
      quickPrompts: [
        '衬线字体',
        '切换康奈尔模式',
        '设为宽松页边距',
        '检查表格',
      ],
      oneClickLabel: '一键操作：',
      oneClickTypoSerif: '衬线体',
      oneClickTypoSans: '无衬线体',
      oneClickCornell: '康奈尔风格',
      oneClickMarginsWide: '宽松页边距',
      undoBanner: 'Mozart 已修改文档',
      undoBtn: '撤销',
      actionAddedTable: '已添加表格',
    },
    selectionToolbar: {
      badge: 'Mozart',
      toTable: '转表格',
      toCallout: '提示框',
      toList: '列表',
      toQuote: '引用',
      toHeading: '标题',
      color: '颜色',
      bold: '加粗',
      highlight: '高亮',
      cleanSpaces: '清理排版',
      upper: '全大写',
      lower: '全小写',
      sentence: '句首大写',
      rephrase: '润色',
      shorten: '精简',
      expand: '扩写',
      proofread: '校对',
      translate: '翻译',
      customPlaceholder: '让 Mozart 修改选中内容...',
      apply: '执行',
      working: 'Mozart 处理中...',
      aiLockedHint: '开启第 2 或第 3 阶即可使用 AI',
    },
    conductor: {
      title: '指挥模式 — 文档总谱视图',
      subtitle: '全景俯瞰文档节奏、拖拽重组整章结构，并一键跳转至对应区块。',
      introTitle: '开篇 / 引言',
      emptyDoc: '在编辑页添加区块后即可在此查看全篇结构。',
      blocksCount: '个区块',
      words: '字/词',
      tables: '表格',
      callouts: '提示框',
      jumpToBlock: '在编辑页打开',
      duplicateSection: '复制章节',
      addSection: '+ 新增章节',
      dragHint: '拖拽卡片调整章节顺序',
      moveUp: '上移章节',
      moveDown: '下移章节',
      newSectionTitle: '新章节',
    },
    snapshots: {
      title: '本地历史快照 (Time-Machine)',
      subtitle: '纯本地保存的文档还原点，支持逐区块对比差异并单独恢复。',
      namePlaceholder: '快照名称（例如：导入前、定稿）...',
      createBtn: '创建快照',
      empty: '当前文档暂无快照，可手动创建或通过 Mozart 修改自动生成。',
      autoBadge: '自动 · Mozart',
      words: '字/词',
      compareTitle: '并排差异对比',
      snapshotCol: '所选历史快照',
      currentCol: '当前文档版本',
      restoreAll: '恢复整篇文档',
      restoreBlock: '仅恢复此区块',
      delete: '删除',
      diffSame: '未变更',
      diffModified: '已修改',
      diffAdded: '当前新增',
      diffRemoved: '当前已移除',
      createdToast: '快照已保存。',
      restoredToast: '已成功恢复。',
      close: '关闭',
    },
    landing: {
      badge: 'ORCHESTRA SUITE',
      title: 'Partition',
      tagline: '在无垠的空间排版工作室中创作、构建并雕琢您的每一份文档。',
      enterBtn: '进入工作室',
      importShortcut: '导入文件',
      pdfImagesShortcut: '合并 PDF 与图片',
      importingShortcut: '正在导入...',
      tutorialShortcut: '查看教程',
      maestroShortcut: 'Maestro OS',
      dontShowAgain: '启动时不再显示',
      importError: '无法读取该文件，请确认文件未加密或损坏。',
    },
    converterModal: {
      title: '全能 PDF 与图片工作室',
      studioTitle: '全能 PDF 与图片工作室',
      subtitle: '100% 浏览器本地实时转换，最大限度保留表格结构。',
      tabConvert: '转换 (PDF ↔ 图片 / Word / MD)',
      tabMergePdf: '合并 PDF、图片与文档',
      tabOcr: '读取 / OCR 图文识别',
      mergeSubtitle: '100% 浏览器本地将 PDF、文档（DOCX、MD、HTML、TXT、.partition）与图片合并为单个 PDF。',
      useActiveDoc: '使用当前文档',
      dropPrompt: '将任意支持的文件（PDF、图片、DOCX、MD...）拖拽至此或点击选择',
      replaceFile: '更换文件',
      parsing: '正在识别格式并解析...',
      supportedInput: 'PDF · JPG · PNG · WEBP · GIF · BMP · SVG · DOCX · MD · HTML · TXT · JSON · CSV · XML · 代码',
      detectedBadge: '识别格式',
      blocksLabel: '个区块',
      tablesPreserved: '个表格已保留',
      targetLabel: '选择目标导出格式',
      beforeTitle: '转换前预览',
      afterTitle: '转换后预览',
      clientOnlyNote: '100% 浏览器本地运行，绝不上传至任何服务器。',
      openInStudio: '在 Partition Studio 中打开',
      downloadBtn: '下载转换后的文件',
      downloaded: '下载完成',
      genericError: '无法处理该文件。',
      mergeDropPrompt: '将多个 PDF、文档（DOCX、MD、TXT、HTML、.partition）和/或图片拖拽至此',
      mergeAddMore: '+ 继续添加文件',
      mergeAddActiveDoc: '+ 添加当前文档',
      mergeClearAll: '清空列表',
      mergeOrderHint: '拖拽文件行或使用上下箭头精确调整最终合并顺序。',
      mergePagesUnit: '页',
      mergeImageBadge: '图片 → A4 页面',
      mergeDocBadge: '文档 → A4 PDF',
      mergeRangeLabel: '页码范围',
      mergeRangePlaceholder: '全部（例如：1-3, 5）',
      mergeRangeAll: '全部页面',
      mergeRangeSelected: '已选',
      mergeRangeInvalid: '页码无效',
      mergeMoveUp: '上移',
      mergeMoveDown: '下移',
      mergeRemove: '移除',
      mergeInspecting: '正在读取与分页...',
      mergeTotalFiles: '个文件',
      mergeTotalPages: '页合计',
      mergeMinHint: '请至少添加 2 个文件（或为 PDF 指定页码范围）。',
      mergeActionBtn: '开始合并 PDF',
      mergingBtn: '正在合并 PDF 与图片...',
      mergeReadyTitle: '合并后的 PDF 已就绪',
      mergeOutputNameLabel: '最终文件名',
      mergeDefaultFilename: '合并完整文档',
      mergeDownloadBtn: '下载合并后的 PDF',
      mergeOpenStudioBtn: '在 Partition Studio 中打开',
      mergeExtractingStudio: '正在提取并结构化...',
      ocrSubtitle: '导入任意图片或 PDF，通过本地 OCR 提取可编辑文本，或以高清插图形式插入文档。',
      ocrDropPrompt: '将任意图片 (JPG/PNG/WEBP/GIF/BMP/SVG) 或 PDF 拖拽至此',
      ocrSupportedHint: 'JPG · JPEG · PNG · WEBP · GIF · BMP · SVG · PDF（100% 纯本地运行）',
      ocrLangLabel: 'OCR 识别语言',
      ocrRunBtn: '开始 OCR 提取文字',
      ocrVisualPdfBtn: '强制视觉 OCR（扫描件）',
      ocrRunning: '正在本地识别文字...',
      ocrResultTitle: '提取的文本（插入前可自由编辑）',
      ocrConfidence: '识别置信度',
      ocrDigitalUsed: '已提取原生 PDF 文本',
      ocrOpenStructuredBtn: '以结构化文本打开',
      ocrOpenIllustratedBtn: '以高清图文文档打开',
      ocrInsertToActiveTextBtn: '将文本插入当前文档',
      ocrInsertToActiveImageBtn: '将高清图片插入当前文档',
      ocrEmptyNotice: '未在该图片中识别到可读文本。',
      imageReplaceBtn: '更换图片',
      imageUploadBtn: '选择图片',
      imageBlockOcrBtn: 'OCR → 转文本',
      imageBlockEmpty: '拖拽图片 (JPG/PNG/WEBP/GIF/BMP/SVG) 至此或点击上传',
      imageCaptionPlaceholder: '图片说明（可选）...',
      imageNotesPlaceholder: '图片下方批注或补充说明...',
    },
    quizModal: {
      title: 'Quiz Studio 互动测验与 QCM',
      questionsUnit: '道题',
      tabPractice: '刷题 / 互动练习',
      tabCreate: 'Mozart 出题与优化',
      emptyTitle: '当前暂无测验题目',
      emptySubtitle: '使用 Mozart 一键生成题库、粘贴现有试题，或手动添加题目。',
      goToCreator: '创建或导入 QCM',
      singleView: '逐题模式',
      allView: '全部题目',
      improveWithMozart: '✨ 使用 Mozart 优化题库',
      progressLabel: '作答进度',
      restartAll: '重新作答',
      finalScore: '最终得分',
      retryWrong: '重做错题',
      prevBtn: '上一题',
      nextBtn: '下一题',
      hintBtn: '提示',
      mozartExplanation: 'Mozart 解析',
      quizTitleLabel: '测验标题',
      difficultyLabel: '难度等级',
      difficulties: { easy: '基础', intermediate: '进阶', exam: '考级' },
      generatorTitle: 'Mozart 智能出题 (AI / 本地)',
      generatorPlaceholder: '例如：围绕第 3 章生成 10 道宏观经济学选择题...',
      generateBtn: '✨ 一键生成 QCM',
      generating: '正在生成题库...',
      generatedAiNotice: '✓ Mozart AI 已完成定制出题。',
      generatedLocalNotice: '✓ 已在本地合成题库（第 1 阶）。开启第 2/3 阶可使用完整 AI 出题。',
      pasteTitle: '粘贴 / 导入已有试题',
      extractFromDoc: '从当前文档提取',
      pastePlaceholder: '粘贴文本题目（例如 1. 问题？ / A) 选项1 / B) 选项2 / 答案: A）...',
      parseBtn: '结构化识别试题',
      parsedSuccess: '道题目已成功结构化。',
      parseEmpty: '未识别到题目，请使用数字编号（1.、Q1:）或以问号结尾。',
      noQuestionsInDoc: '当前文档中未检测到结构化试题。',
      enhanceBannerTitle: 'Mozart 题库智能增强',
      enhanceBannerDesc: '自动润色题干表达、完善高质量干扰项并补充详尽解析。',
      addBonusCheck: '+ 额外补充 3 题',
      enhancing: '正在优化题库...',
      enhancedAiNotice: '✓ Mozart AI 已完成题库润色与解析补充。',
      enhancedLocalNotice: '✓ 已在本地完成题库整理与增强（第 1 阶）。',
      aiError: 'Mozart 生成失败。',
      editorListTitle: '题目列表编辑',
      addQuestionBtn: '添加题目',
      newQuestionPlaceholder: '输入新题目...',
      markCorrectTip: '设为正确答案',
      hintPlaceholder: '可选提示...',
      explanationPlaceholder: '教学解析...',
      exportStudent: '学生版（隐藏答案）',
      exportAnswerKey: '解析版（含答案与详解）',
      saveToDocBtn: '插入 / 更新到当前文档',
      savedToDocNotice: '✓ 已保存到当前文档。',
      launchInteractive: '互动测验',
    },
    codeViewerModal: {
      title: '全能代码阅读器',
      untitledSnippet: '代码片段',
      linesUnit: '行',
      openFileBtn: '打开代码文件',
      editBtn: '编辑',
      viewBtn: '高亮视图',
      wrapBtn: '自动换行',
      copyBtn: '复制',
      copiedBtn: '已复制',
      downloadBtn: '下载文件',
      fullscreenBtn: '全屏',
      mozartExplain: '逐行讲解代码',
      mozartBugs: '排查 Bug 与优化建议',
      mozartComment: '自动插入教学注释',
      commentsReadyNotice: '✓ 已生成带注释代码，点击下方“应用”即可更新。',
      savedToDoc: '已保存 ✓',
      updateDocBlock: '更新文档代码块',
      insertDocBlock: '插入当前文档',
      mozartPanelTitle: 'Mozart 代码解析',
      applyCommentsBtn: '应用带注释代码',
    },
  },
};
