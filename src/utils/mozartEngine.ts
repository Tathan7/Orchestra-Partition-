import { STYLE_PRESET_DEFAULTS, uid } from '../data/templates';
import { TranslationSchema } from '../i18n/translations';
import {
  CalloutVariant,
  DocumentSettings,
  DocumentStylePreset,
  Language,
  PartitionBlock,
  PartitionDocument,
} from '../types/partition';
import { MozartDocOperation } from './aiClient';
import { getTableParts, repairDocumentTables, tryParseTextAsTable } from './documentImporter';

export const COLOR_NAME_MAP: Record<string, string> = {
  doré: '#D4AF37',
  dore: '#D4AF37',
  or: '#D4AF37',
  gold: '#D4AF37',
  金色: '#D4AF37',
  bleu: '#3B82F6',
  blue: '#3B82F6',
  蓝: '#3B82F6',
  蓝色: '#3B82F6',
  vert: '#4B8F6B',
  green: '#4B8F6B',
  sauge: '#8FB996',
  sage: '#8FB996',
  绿: '#4B8F6B',
  绿色: '#4B8F6B',
  rouge: '#C84B4B',
  red: '#C84B4B',
  corail: '#E06D53',
  coral: '#E06D53',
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
  rose: '#EC4899',
  pink: '#EC4899',
  turquoise: '#2DD4BF',
  cyan: '#22D3EE',
  indigo: '#6366F1',
  noir: '#181A20',
  black: '#181A20',
  blanc: '#FFFDF9',
  white: '#FFFDF9',
  creme: '#F5F2EB',
  crème: '#F5F2EB',
  cream: '#F5F2EB',
  gris: '#8C96A6',
  gray: '#8C96A6',
  grey: '#8C96A6',
};

export function extractColorFromPrompt(lower: string): string | null {
  const hexMatch = lower.match(/#[0-9a-f]{6}\b/i);
  if (hexMatch) return hexMatch[0].toUpperCase();

  // Sort longer keys first so "bleu" matches cleanly and doesn't collide
  const entries = Object.entries(COLOR_NAME_MAP).sort((a, b) => b[0].length - a[0].length);
  for (const [name, hex] of entries) {
    const regex = /[\u4e00-\u9fa5]/.test(name)
      ? new RegExp(name, 'i')
      : new RegExp(`\\b${name}\\b`, 'i');
    if (regex.test(lower)) return hex;
  }
  return null;
}

export function stripHtmlTags(str: string): string {
  return str.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function countDocumentWords(doc: PartitionDocument): number {
  const chunks: string[] = [doc.title, doc.subtitle];
  for (const b of doc.blocks) {
    if (b.type === 'heading' || b.type === 'paragraph' || b.type === 'callout' || b.type === 'quote') {
      chunks.push(stripHtmlTags(b.content || ''));
    } else if (b.type === 'list') {
      (b.items ?? []).forEach((it) => chunks.push(stripHtmlTags(it)));
    } else if (b.type === 'columns') {
      chunks.push(stripHtmlTags(b.leftContent || ''), stripHtmlTags(b.rightContent || ''));
    } else if (b.type === 'table') {
      const { headers, rows } = getTableParts(b);
      headers.forEach((h) => chunks.push(stripHtmlTags(h)));
      rows.forEach((r) => r.forEach((c) => chunks.push(stripHtmlTags(c))));
    } else if (b.type === 'quiz') {
      chunks.push(b.quizTitle || '');
      (b.quizQuestions ?? []).forEach((q) => {
        chunks.push(q.question, ...q.options);
      });
    } else if (b.type === 'code') {
      chunks.push(b.content || '');
    } else if (b.type === 'image') {
      chunks.push(b.imageCaption || '', b.imageNotes || '');
    }
  }
  const joined = chunks.join(' ').trim();
  return joined ? joined.split(/\s+/).length : 0;
}

export function cleanSelectionText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/([^\n.!?])\n([^\n])/g, '$1 $2')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s+([,.;!?])/g, '$1')
    .trim();
}

export function transformSelectionCase(
  text: string,
  mode: 'upper' | 'lower' | 'sentence'
): string {
  if (mode === 'upper') return text.toLocaleUpperCase();
  if (mode === 'lower') return text.toLocaleLowerCase();
  const lower = text.toLocaleLowerCase();
  return lower.replace(/(^\s*|[.!?]\s+)([a-zà-öø-ÿ])/gi, (_, prefix: string, ch: string) => {
    return `${prefix}${ch.toLocaleUpperCase()}`;
  });
}

export function convertTextToBlock(
  text: string,
  targetType: 'table' | 'callout' | 'list' | 'quote' | 'heading',
  calloutVariant: CalloutVariant = 'definition',
  lang: Language = 'fr'
): PartitionBlock {
  const clean = text.replace(/<[^>]+>/g, '').trim();

  if (targetType === 'table') {
    const smartTable = tryParseTextAsTable(clean);
    if (smartTable) return smartTable;

    const lines = clean
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
    const rows =
      lines.length > 1
        ? lines.slice(1).map((line) => {
            const split = line.split(/\t|\s*\|\s*|;\s*|,\s*/).map((s) => s.trim());
            return split.length >= 2 ? split : [line, '—'];
          })
        : lines.length === 1
        ? [[lines[0], '—']]
        : [['—', '—']];
    const firstParts = lines[0]?.split(/\t|\s*\|\s*|;\s*|,\s*/).map((s) => s.trim()) ?? [];
    const headers =
      firstParts.length >= 2
        ? firstParts
        : [
            lang === 'fr' ? 'Élément' : lang === 'zh' ? '项目' : 'Item',
            lang === 'fr' ? 'Détail' : lang === 'zh' ? '说明' : 'Detail',
          ];

    return {
      id: uid('blk'),
      type: 'table',
      headers,
      rows: rows.map((r) => headers.map((_, idx) => r[idx] ?? '—')),
    };
  }

  if (targetType === 'callout') {
    const variantLabel =
      calloutVariant === 'formula'
        ? lang === 'fr'
          ? 'Formule'
          : lang === 'zh'
          ? '公式'
          : 'Formula'
        : calloutVariant === 'tip'
        ? lang === 'fr'
          ? 'Astuce'
          : lang === 'zh'
          ? '技巧'
          : 'Tip'
        : lang === 'fr'
        ? 'Définition'
        : lang === 'zh'
        ? '定义'
        : 'Definition';
    return {
      id: uid('blk'),
      type: 'callout',
      calloutVariant,
      calloutTitle: variantLabel,
      content: clean,
    };
  }

  if (targetType === 'list') {
    const items = clean
      .split(/\n+|(?<=[.!?])\s+/)
      .map((item) => item.replace(/^[-*•\d.]+\s*/, '').trim())
      .filter(Boolean);
    return {
      id: uid('blk'),
      type: 'list',
      listStyle: 'bullet',
      items: items.length > 0 ? items : [clean || ''],
    };
  }

  if (targetType === 'quote') {
    return {
      id: uid('blk'),
      type: 'quote',
      content: clean,
      attribution: '',
    };
  }

  return {
    id: uid('blk'),
    type: 'heading',
    level: 2,
    content: clean,
  };
}

export function transformExistingBlock(
  block: PartitionBlock,
  targetType: 'heading' | 'paragraph' | 'callout' | 'quote' | 'list' | 'table',
  lang: Language = 'fr'
): PartitionBlock {
  const sourceText =
    block.type === 'list'
      ? (block.items ?? []).join('\n')
      : block.type === 'table'
      ? [
          (block.headers ?? []).join(' | '),
          ...(block.rows ?? []).map((r) => r.join(' | ')),
        ].join('\n')
      : block.type === 'columns'
      ? `${block.leftContent ?? ''}\n${block.rightContent ?? ''}`
      : (block.content ?? '');

  if (targetType === 'paragraph') {
    return {
      id: block.id,
      type: 'paragraph',
      content: sourceText.replace(/<[^>]+>/g, '').trim(),
    };
  }

  const converted = convertTextToBlock(sourceText, targetType, 'definition', lang);
  return { ...converted, id: block.id };
}

export function applyMozartOperations(
  doc: PartitionDocument,
  operations: MozartDocOperation[],
  lang: Language = 'fr'
): PartitionDocument {
  let next: PartitionDocument = {
    ...doc,
    updatedAt: new Date().toISOString(),
    settings: { ...doc.settings },
    blocks: [...doc.blocks],
  };

  for (const op of operations) {
    switch (op.type) {
      case 'updateSettings':
        next.settings = { ...next.settings, ...op.patch };
        break;
      case 'replaceTitle':
        if (typeof op.title === 'string') next.title = op.title;
        if (typeof op.subtitle === 'string') next.subtitle = op.subtitle;
        break;
      case 'addBlock': {
        const newBlk: PartitionBlock =
          op.blockType === 'table'
            ? {
                id: uid('blk'),
                type: 'table',
                headers: op.headers?.length ? op.headers : ['Col 1', 'Col 2', 'Col 3'],
                rows: op.rows?.length
                  ? op.rows
                  : [
                      ['—', '—', '—'],
                      ['—', '—', '—'],
                    ],
              }
            : op.blockType === 'list'
            ? {
                id: uid('blk'),
                type: 'list',
                listStyle: 'bullet',
                items: op.items?.length ? op.items : [op.content || '—'],
              }
            : op.blockType === 'callout'
            ? {
                id: uid('blk'),
                type: 'callout',
                calloutVariant: op.calloutVariant ?? 'definition',
                calloutTitle: op.calloutTitle || 'Note',
                content: op.content || '',
              }
            : op.blockType === 'quote'
            ? { id: uid('blk'), type: 'quote', content: op.content || '', attribution: '' }
            : op.blockType === 'heading'
            ? { id: uid('blk'), type: 'heading', level: op.level ?? 2, content: op.content || '' }
            : op.blockType === 'divider'
            ? { id: uid('blk'), type: 'divider' }
            : { id: uid('blk'), type: 'paragraph', content: op.content || '' };

        if (
          typeof op.afterIndex === 'number' &&
          op.afterIndex >= 0 &&
          op.afterIndex < next.blocks.length
        ) {
          next.blocks.splice(op.afterIndex + 1, 0, newBlk);
        } else {
          next.blocks.push(newBlk);
        }
        break;
      }
      case 'updateBlock': {
        if (op.index >= 0 && op.index < next.blocks.length) {
          const prev = next.blocks[op.index];
          next.blocks[op.index] = {
            ...prev,
            ...(op.content !== undefined ? { content: op.content } : {}),
            ...(op.items !== undefined ? { items: op.items } : {}),
            ...(op.calloutTitle !== undefined ? { calloutTitle: op.calloutTitle } : {}),
            ...(op.attribution !== undefined ? { attribution: op.attribution } : {}),
          };
        }
        break;
      }
      case 'transformBlock': {
        if (op.index >= 0 && op.index < next.blocks.length) {
          next.blocks[op.index] = transformExistingBlock(
            next.blocks[op.index],
            op.targetType,
            lang
          );
        }
        break;
      }
      case 'deleteBlock': {
        if (op.index >= 0 && op.index < next.blocks.length) {
          next.blocks.splice(op.index, 1);
          if (next.blocks.length === 0) {
            next.blocks.push({ id: uid('blk'), type: 'paragraph', content: '' });
          }
        }
        break;
      }
    }
  }

  return next;
}

export interface LocalCommandResult {
  handled: boolean;
  reply: string;
  mutatedDoc?: PartitionDocument;
  editLabel?: string;
}

export function executeLocalMozartCommand(
  query: string,
  activeDoc: PartitionDocument | null,
  lang: Language,
  t: TranslationSchema
): LocalCommandResult {
  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();

  // Help / Knowledge
  if (
    (lower.includes('comment') || lower.includes('how') || lower.includes('怎么')) &&
    (lower.includes('pdf') || lower.includes('import') || lower.includes('docx') || lower.includes('导入'))
  ) {
    return {
      handled: true,
      reply:
        lang === 'fr'
          ? 'Cliquez sur « Importer / Modifier un fichier » à l’accueil ou glissez votre PDF/DOCX/MD/HTML directement dans la fenêtre. Les tableaux sont automatiquement conservés en blocs éditables.'
          : lang === 'zh'
          ? '点击首页“导入 / 编辑文件”或直接拖入 PDF/DOCX/MD/HTML，系统会自动保留表格为可编辑区块。'
          : 'Click "Import / Edit a file" on the welcome screen or drop your PDF/DOCX/MD/HTML file directly. Tables are preserved as editable blocks.',
    };
  }

  if (lower.includes('terminal') || lower.includes('sdk') || lower.includes('终端')) {
    return {
      handled: true,
      reply:
        lang === 'fr'
          ? 'Ouvrez « Outils → Terminal Mac » puis utilisez PartitionSDK (ex: PartitionSDK.listDocs(), PartitionSDK.addBlock("callout", "..."), PartitionSDK.injectCSS("...")).'
          : lang === 'zh'
          ? '在“工具 → Mac 终端”中可直接使用 PartitionSDK，例如 PartitionSDK.listDocs() 或 PartitionSDK.injectCSS("...")。'
          : 'Open "Tools → Mac Terminal" and run PartitionSDK commands such as PartitionSDK.listDocs() or PartitionSDK.injectCSS("...").',
    };
  }

  // Pasted tabular text in chat -> insert table directly
  const pastedTable = tryParseTextAsTable(query);
  if (pastedTable) {
    if (!activeDoc) return { handled: true, reply: t.mozart.noDocOpen };
    const cols = pastedTable.headers?.length ?? 2;
    const rowsCount = pastedTable.rows?.length ?? 1;
    return {
      handled: true,
      mutatedDoc: {
        ...activeDoc,
        updatedAt: new Date().toISOString(),
        blocks: [...activeDoc.blocks, pastedTable],
      },
      editLabel: t.mozart.actionAddedTable,
      reply:
        lang === 'fr'
          ? `✓ Tableau structuré (${cols} colonnes × ${rowsCount + 1} lignes) ajouté à votre document.`
          : lang === 'zh'
          ? `✓ 已将文本转换为结构化表格（${cols} 列 × ${rowsCount + 1} 行）并插入文档。`
          : `✓ Structured table (${cols} cols × ${rowsCount + 1} rows) added to your document.`,
    };
  }

  if (!activeDoc) {
    return { handled: false, reply: t.mozart.noDocOpen };
  }

  // 1. Add comparative / NxM table (e.g. "ajoute un tableau comparatif 3x3", "tableau 4x3")
  const dimMatch = lower.match(/(\d+)\s*[x×*]\s*(\d+)/);
  if (
    (lower.includes('ajoute') || lower.includes('crée') || lower.includes('cree') || lower.includes('add') || lower.includes('create') || lower.includes('添加')) &&
    (lower.includes('tableau') || lower.includes('table') || lower.includes('表格'))
  ) {
    const cols = Math.min(8, Math.max(2, dimMatch ? parseInt(dimMatch[1], 10) : 3));
    const rowsTotal = Math.min(12, Math.max(2, dimMatch ? parseInt(dimMatch[2], 10) : 3));
    const isComparative = lower.includes('comparatif') || lower.includes('compar') || lower.includes('对比');
    const headers = Array.from({ length: cols }, (_, ci) => {
      if (isComparative && ci === 0) {
        return lang === 'fr' ? 'Critère' : lang === 'zh' ? '对比维度' : 'Criteria';
      }
      return isComparative
        ? `${lang === 'fr' ? 'Option' : lang === 'zh' ? '方案' : 'Option'} ${String.fromCharCode(64 + ci)}`
        : `${lang === 'fr' ? 'Colonne' : lang === 'zh' ? '列' : 'Column'} ${ci + 1}`;
    });
    const rows = Array.from({ length: Math.max(1, rowsTotal - 1) }, (_, ri) =>
      Array.from({ length: cols }, (_, ci) =>
        isComparative && ci === 0
          ? `${lang === 'fr' ? 'Point' : lang === 'zh' ? '要点' : 'Point'} ${ri + 1}`
          : '—'
      )
    );
    const tbl: PartitionBlock = { id: uid('blk'), type: 'table', headers, rows };
    return {
      handled: true,
      mutatedDoc: {
        ...activeDoc,
        updatedAt: new Date().toISOString(),
        blocks: [...activeDoc.blocks, tbl],
      },
      editLabel: `${cols}×${rowsTotal}`,
      reply:
        lang === 'fr'
          ? `✓ Tableau ${isComparative ? 'comparatif ' : ''}${cols}×${rowsTotal} ajouté au document.`
          : lang === 'zh'
          ? `✓ 已添加 ${cols}×${rowsTotal} 表格。`
          : `✓ Added ${isComparative ? 'comparison ' : ''}${cols}×${rowsTotal} table to your document.`,
    };
  }

  // 2. Transform paragraph/block N into list/callout/quote/heading/table
  const transformMatch = lower.match(
    /(?:transforme|convertis|convert|passe|change|将)\s+(?:le\s+|the\s+)?(?:(paragraphe|paragraph|bloc|block|段落|区块)\s*#?\s*(\d+))\s+(?:en|to|into|为)\s+(liste|list|encadré|encadre|callout|citation|quote|titre|heading|tableau|table|列表|提示框|引用|标题|表格)/i
  );
  if (transformMatch) {
    const kindWord = transformMatch[1].toLowerCase();
    const num = Math.max(1, parseInt(transformMatch[2], 10));
    const targetWord = transformMatch[3].toLowerCase();

    let targetIndex = -1;
    if (kindWord.includes('para') || kindWord.includes('段落')) {
      const paraIndices = activeDoc.blocks
        .map((b, i) => (b.type === 'paragraph' ? i : -1))
        .filter((i) => i !== -1);
      targetIndex = paraIndices[num - 1] ?? -1;
    } else {
      targetIndex = num - 1;
    }

    if (targetIndex < 0 || targetIndex >= activeDoc.blocks.length) {
      return {
        handled: true,
        reply:
          lang === 'fr'
            ? `Je n’ai pas trouvé cet élément (#${num}) dans le document.`
            : lang === 'zh'
            ? `未在当前文档中找到第 ${num} 个对应区块。`
            : `Could not find item #${num} in the document.`,
      };
    }

    const targetType =
      targetWord.includes('list') || targetWord.includes('列表')
        ? 'list'
        : targetWord.includes('encadr') || targetWord.includes('callout') || targetWord.includes('提示')
        ? 'callout'
        : targetWord.includes('cit') || targetWord.includes('quote') || targetWord.includes('引用')
        ? 'quote'
        : targetWord.includes('titr') || targetWord.includes('head') || targetWord.includes('标题')
        ? 'heading'
        : 'table';

    const nextBlocks = activeDoc.blocks.map((b, idx) =>
      idx === targetIndex ? transformExistingBlock(b, targetType, lang) : b
    );
    return {
      handled: true,
      mutatedDoc: { ...activeDoc, updatedAt: new Date().toISOString(), blocks: nextBlocks },
      editLabel: `${kindWord} ${num} → ${targetType}`,
      reply:
        lang === 'fr'
          ? `✓ Bloc transformé en ${targetType}.`
          : lang === 'zh'
          ? `✓ 已将该区块转换为 ${targetType}。`
          : `✓ Transformed block into ${targetType}.`,
    };
  }

  // 3. Layout columns (1, 2, 3 columns)
  if (
    lower.includes('colonne') ||
    lower.includes('column') ||
    lower.includes('分栏')
  ) {
    const colNum = lower.includes('3') || lower.includes('trois') || lower.includes('three')
      ? 3
      : lower.includes('2') || lower.includes('deux') || lower.includes('two') || lower.includes('双')
      ? 2
      : lower.includes('1') || lower.includes('une') || lower.includes('single') || lower.includes('单')
      ? 1
      : null;
    if (colNum) {
      return {
        handled: true,
        mutatedDoc: {
          ...activeDoc,
          updatedAt: new Date().toISOString(),
          settings: { ...activeDoc.settings, layoutColumns: colNum },
        },
        editLabel: `${colNum} col`,
        reply:
          lang === 'fr'
            ? `✓ Document passé en ${colNum} colonne(s).`
            : lang === 'zh'
            ? `✓ 已将文档设为 ${colNum} 栏排版。`
            : `✓ Document layout set to ${colNum} column(s).`,
      };
    }
  }

  // 4. Table repair
  if (
    lower.includes('tableau') ||
    lower.includes('table') ||
    lower.includes('répare') ||
    lower.includes('repare') ||
    lower.includes('repair') ||
    lower.includes('表格')
  ) {
    const checkOnly =
      (lower.includes('vérifie') || lower.includes('verifie') || lower.includes('check') || lower.includes('检查')) &&
      !lower.includes('répare') &&
      !lower.includes('repair') &&
      !lower.includes('convert');

    const scan = repairDocumentTables(activeDoc.blocks);
    if (scan.repairedCount === 0) {
      return { handled: true, reply: t.mozart.noMalformedTables };
    }
    if (checkOnly) {
      return {
        handled: true,
        reply:
          lang === 'fr'
            ? `J’ai repéré ${scan.repairedCount} bloc(s) de texte tabulaire convertible(s). Cliquez sur « Réparer / Convertir en tableau ».`
            : lang === 'zh'
            ? `检测到 ${scan.repairedCount} 处可转换表格文本，请点击“修复 / 转换为表格”。`
            : `Found ${scan.repairedCount} tabular block(s). Click "Repair / Convert to table".`,
      };
    }
    return {
      handled: true,
      mutatedDoc: { ...activeDoc, updatedAt: new Date().toISOString(), blocks: scan.blocks },
      editLabel: 'Table repair',
      reply: `✓ ${scan.repairedCount} ${t.mozart.repairedCount}`,
    };
  }

  // 5. Typography changes
  if (
    lower.includes('typo') ||
    lower.includes('police') ||
    lower.includes('font') ||
    lower.includes('serif') ||
    lower.includes('mono') ||
    lower.includes('sans') ||
    lower.includes('display') ||
    lower.includes('manuscrite') ||
    lower.includes('handwriting') ||
    lower.includes('字体')
  ) {
    const font = lower.includes('serif') || lower.includes('衬线')
      ? 'serif'
      : lower.includes('mono') || lower.includes('等宽')
      ? 'mono'
      : lower.includes('display')
      ? 'display'
      : lower.includes('manuscrit') || lower.includes('handwrit') || lower.includes('手写')
      ? 'handwriting'
      : lower.includes('sans') || lower.includes('无衬线')
      ? 'sans'
      : null;
    if (font) {
      return {
        handled: true,
        mutatedDoc: {
          ...activeDoc,
          updatedAt: new Date().toISOString(),
          settings: { ...activeDoc.settings, fontFamily: font },
        },
        editLabel: `Font ${font}`,
        reply:
          lang === 'fr'
            ? `✓ Typographie passée en « ${t.inspector.fonts[font]} ».`
            : lang === 'zh'
            ? `✓ 已切换字体为“${t.inspector.fonts[font]}”。`
            : `✓ Typography set to "${t.inspector.fonts[font]}".`,
      };
    }
  }

  // 6. Style preset changes
  const presetMap: { keys: string[]; preset: DocumentStylePreset }[] = [
    { keys: ['cornell', '康奈尔'], preset: 'cornell' },
    { keys: ['exécutif', 'executif', 'executive', '商务'], preset: 'executive' },
    { keys: ['académique', 'academique', 'academic', '学术'], preset: 'academic' },
    { keys: ['créatif', 'creatif', 'creative', '创意'], preset: 'creative' },
    { keys: ['minimal', '极简'], preset: 'minimal' },
  ];
  for (const entry of presetMap) {
    if (entry.keys.some((k) => lower.includes(k))) {
      return {
        handled: true,
        mutatedDoc: {
          ...activeDoc,
          updatedAt: new Date().toISOString(),
          settings: { ...activeDoc.settings, ...STYLE_PRESET_DEFAULTS[entry.preset] },
        },
        editLabel: t.styles[entry.preset],
        reply:
          lang === 'fr'
            ? `✓ Mode « ${t.styles[entry.preset]} » appliqué au document.`
            : lang === 'zh'
            ? `✓ 已应用“${t.styles[entry.preset]}”风格。`
            : `✓ Applied "${t.styles[entry.preset]}" preset.`,
      };
    }
  }

  // 7. Margins & Width & TOC
  if (lower.includes('marge') || lower.includes('margin') || lower.includes('边距')) {
    const mode =
      lower.includes('large') || lower.includes('généreuse') || lower.includes('generous') || lower.includes('宽松')
        ? 'generous'
        : lower.includes('compact') || lower.includes('petit') || lower.includes('紧凑')
        ? 'compact'
        : 'normal';
    const px = mode === 'generous' ? { x: 76, y: 68 } : mode === 'compact' ? { x: 32, y: 32 } : { x: 52, y: 48 };
    return {
      handled: true,
      mutatedDoc: {
        ...activeDoc,
        updatedAt: new Date().toISOString(),
        settings: {
          ...activeDoc.settings,
          pageMargins: mode,
          marginTopPx: px.y,
          marginBottomPx: px.y,
          marginLeftPx: px.x,
          marginRightPx: px.x,
        },
      },
      editLabel: `Margins ${mode}`,
      reply:
        lang === 'fr'
          ? `✓ Marges réglées sur « ${t.inspector.marginSizes[mode]} ».`
          : `✓ Document margins set to ${mode}.`,
    };
  }

  if (lower.includes('sommaire') || lower.includes('toc') || lower.includes('目录')) {
    const hide = lower.includes('masque') || lower.includes('cache') || lower.includes('hide') || lower.includes('关闭');
    return {
      handled: true,
      mutatedDoc: {
        ...activeDoc,
        updatedAt: new Date().toISOString(),
        settings: { ...activeDoc.settings, showToc: !hide },
      },
      editLabel: 'TOC',
      reply: !hide
        ? lang === 'fr'
          ? '✓ Sommaire automatique activé.'
          : '✓ Automatic table of contents enabled.'
        : lang === 'fr'
        ? '✓ Sommaire automatique masqué.'
        : '✓ Automatic table of contents hidden.',
    };
  }

  // 8. Colors (Heading, Sheet Bg, Text, Border/Callout, Accent)
  const pickedColor = extractColorFromPrompt(lower);
  if (pickedColor) {
    if (
      lower.includes('titre') ||
      lower.includes('heading') ||
      lower.includes('title') ||
      lower.includes('标题')
    ) {
      return {
        handled: true,
        mutatedDoc: {
          ...activeDoc,
          updatedAt: new Date().toISOString(),
          settings: { ...activeDoc.settings, customHeadingHex: pickedColor },
        },
        editLabel: `Heading ${pickedColor}`,
        reply:
          lang === 'fr'
            ? `✓ Couleur des titres passée en ${pickedColor}.`
            : lang === 'zh'
            ? `✓ 标题颜色已修改为 ${pickedColor}。`
            : `✓ Heading color set to ${pickedColor}.`,
      };
    }

    if (
      lower.includes('fond') ||
      lower.includes('feuille') ||
      lower.includes('papier') ||
      lower.includes('background') ||
      lower.includes('背景')
    ) {
      return {
        handled: true,
        mutatedDoc: {
          ...activeDoc,
          updatedAt: new Date().toISOString(),
          settings: { ...activeDoc.settings, customSheetBgHex: pickedColor },
        },
        editLabel: `Sheet ${pickedColor}`,
        reply:
          lang === 'fr'
            ? `✓ Fond de la feuille modifié en ${pickedColor}.`
            : `✓ Sheet background updated to ${pickedColor}.`,
      };
    }

    if (
      lower.includes('texte') ||
      lower.includes('text') ||
      lower.includes('encre') ||
      lower.includes('文字')
    ) {
      return {
        handled: true,
        mutatedDoc: {
          ...activeDoc,
          updatedAt: new Date().toISOString(),
          settings: { ...activeDoc.settings, customSheetTextHex: pickedColor },
        },
        editLabel: `Text ${pickedColor}`,
        reply:
          lang === 'fr'
            ? `✓ Couleur du texte modifiée en ${pickedColor}.`
            : `✓ Document text color updated to ${pickedColor}.`,
      };
    }

    if (lower.includes('encadré') || lower.includes('bordure') || lower.includes('border') || lower.includes('边框')) {
      return {
        handled: true,
        mutatedDoc: {
          ...activeDoc,
          updatedAt: new Date().toISOString(),
          settings: { ...activeDoc.settings, customCalloutBorderHex: pickedColor },
        },
        editLabel: `Border ${pickedColor}`,
        reply:
          lang === 'fr'
            ? `✓ Couleur des bordures et encadrés modifiée en ${pickedColor}.`
            : `✓ Border/callout color updated to ${pickedColor}.`,
      };
    }

    return {
      handled: true,
      mutatedDoc: {
        ...activeDoc,
        updatedAt: new Date().toISOString(),
        settings: { ...activeDoc.settings, accentColor: 'custom', customAccentHex: pickedColor },
      },
      editLabel: `Accent ${pickedColor}`,
      reply:
        lang === 'fr'
          ? `✓ Couleur d’accent du document modifiée en ${pickedColor} (l’interface reste vert pâle).`
          : `✓ Document accent updated to ${pickedColor} (UI stays pale sage).`,
    };
  }

  // 9. Add basic blocks
  if (lower.includes('ajoute') || lower.includes('add') || lower.includes('添加')) {
    if (lower.includes('encadré') || lower.includes('encadre') || lower.includes('callout') || lower.includes('提示')) {
      const blk: PartitionBlock = {
        id: uid('blk'),
        type: 'callout',
        calloutVariant: 'tip',
        calloutTitle: t.editor.calloutVariants.tip,
        content: '',
      };
      return {
        handled: true,
        mutatedDoc: { ...activeDoc, updatedAt: new Date().toISOString(), blocks: [...activeDoc.blocks, blk] },
        editLabel: '+ Callout',
        reply: lang === 'fr' ? '✓ Encadré ajouté au document.' : '✓ Added callout block.',
      };
    }
    if (lower.includes('citation') || lower.includes('quote') || lower.includes('引用')) {
      const blk: PartitionBlock = { id: uid('blk'), type: 'quote', content: '', attribution: '' };
      return {
        handled: true,
        mutatedDoc: { ...activeDoc, updatedAt: new Date().toISOString(), blocks: [...activeDoc.blocks, blk] },
        editLabel: '+ Quote',
        reply: lang === 'fr' ? '✓ Bloc citation ajouté.' : '✓ Added quote block.',
      };
    }
  }

  return {
    handled: false,
    reply:
      lang === 'fr'
        ? 'En Étage 1 (Code Local), essayez : « mets le titre en doré », « passe le document en 2 colonnes », « ajoute un tableau comparatif 3x3 », « transforme le paragraphe 1 en liste » ou « mets en mode Cornell ». Activez l’Étage 2 ou 3 pour des réécritures IA complètes.'
        : lang === 'zh'
        ? '在第一阶（本地代码）下，可直接输入：“把标题改成金色”、“设为双栏排版”、“添加一个 3x3 对比表格”、“把第 1 段转为列表”或“切换康奈尔模式”。开启第 2 或第 3 阶可使用完整 AI 改写。'
        : 'In Stage 1 (Local Code), try: "heading gold", "switch to 2 columns", "add a 3x3 comparison table", "convert paragraph 1 to list", or "switch to Cornell". Enable Stage 2 or 3 for full AI rewriting.',
  };
}
