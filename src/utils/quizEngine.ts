import {
  AlignmentType,
  BorderStyle,
  Document as DocxDocument,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import { uid } from '../data/templates';
import {
  AIConfig,
  AppThemeMode,
  Language,
  PartitionDocument,
  QuizDifficulty,
  QuizQuestion,
} from '../types/partition';
import { runRawPromptWithAI } from './aiClient';
import { getTableParts } from './documentImporter';
import { downloadBlob, downloadFile, slugifyFilename } from './exporters';

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function extractQuizQuestionsFromDocument(doc: PartitionDocument | null): {
  title: string;
  difficulty: QuizDifficulty;
  questions: QuizQuestion[];
} {
  if (!doc) {
    return { title: 'QCM', difficulty: 'intermediate', questions: [] };
  }

  const quizBlocks = doc.blocks.filter((b) => b.type === 'quiz');
  if (quizBlocks.length > 0) {
    const merged: QuizQuestion[] = [];
    quizBlocks.forEach((b) => {
      if (Array.isArray(b.quizQuestions)) {
        merged.push(...b.quizQuestions);
      }
    });
    return {
      title: quizBlocks[0].quizTitle || doc.title || 'QCM',
      difficulty: quizBlocks[0].quizDifficulty ?? 'intermediate',
      questions: merged,
    };
  }

  // Try parsing raw text from paragraphs/lists in case the user imported a QCM document
  const textParts: string[] = [];
  doc.blocks.forEach((b) => {
    if (b.content) textParts.push(stripTags(b.content));
    if (b.items?.length) b.items.forEach((it) => textParts.push(stripTags(it)));
  });
  const parsed = parseQuizFromRawText(textParts.join('\n'));
  return {
    title: doc.title || 'QCM',
    difficulty: 'intermediate',
    questions: parsed,
  };
}

/**
 * Parses unstructured or semi-structured QCM text (from PDF, Word, or copy-paste)
 * into clean QuizQuestion objects.
 */
export function parseQuizFromRawText(rawText: string): QuizQuestion[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const questions: QuizQuestion[] = [];
  let current: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    hint: string;
  } | null = null;

  const flushCurrent = () => {
    if (!current || !current.question.trim()) return;
    const opts = current.options.slice(0, 6);
    while (opts.length < 2) {
      opts.push(opts.length === 0 ? 'Option A' : 'Option B');
    }
    const safeIdx = Math.min(Math.max(0, current.correctIndex), opts.length - 1);
    questions.push({
      id: uid('q'),
      question: current.question.trim(),
      options: opts,
      correctIndex: safeIdx,
      explanation: current.explanation.trim() || undefined,
      hint: current.hint.trim() || undefined,
    });
    current = null;
  };

  for (const line of lines) {
    // Explanation line
    const expMatch = line.match(/^(?:explication|explanation|justification|corrigé|corrige|解析|说明)\s*[:：-]\s*(.+)$/i);
    if (expMatch && current) {
      current.explanation = expMatch[1].trim();
      continue;
    }

    // Hint line
    const hintMatch = line.match(/^(?:indice|hint|astuce|提示)\s*[:：-]\s*(.+)$/i);
    if (hintMatch && current) {
      current.hint = hintMatch[1].trim();
      continue;
    }

    // Answer key line (e.g. "Réponse: B" or "Answer: 2" or "Correct: A")
    const ansMatch = line.match(/^(?:r[ée]ponse|answer|correct|bonne r[ée]ponse|答案)\s*[:：-]\s*([A-F1-6])(?:\b|[).])/i);
    if (ansMatch && current) {
      const token = ansMatch[1].toUpperCase();
      const idx = /[1-6]/.test(token) ? parseInt(token, 10) - 1 : token.charCodeAt(0) - 65;
      if (idx >= 0) current.correctIndex = idx;
      continue;
    }

    // Option line: "A) ...", "a. ...", "- [x] ...", "* Option", "[x] ..."
    const letterOpt = line.match(/^([A-Fa-f])\s*[).:\-]\s+(.+)$/);
    const checkOpt = line.match(/^(?:[-*•]\s*)?\[(x|X|\s)\]\s+(.+)$/);
    const bulletOpt = line.match(/^[-*•]\s+(.+)$/);

    if (current && (letterOpt || checkOpt || (bulletOpt && current.options.length < 6))) {
      let optText = letterOpt ? letterOpt[2] : checkOpt ? checkOpt[2] : bulletOpt![1];
      let isCorrect = Boolean(checkOpt && checkOpt[1].toLowerCase() === 'x');
      if (/\(\s*(?:correct|juste|vrai|réponse|✓)\s*\)|✓|\[\s*ok\s*\]/i.test(optText)) {
        isCorrect = true;
        optText = optText.replace(/\(\s*(?:correct|juste|vrai|réponse|✓)\s*\)|✓|\[\s*ok\s*\]/gi, '').trim();
      }
      if (optText.startsWith('*') && optText.length > 2) {
        isCorrect = true;
        optText = optText.slice(1).trim();
      }
      const nextIdx = current.options.length;
      current.options.push(optText.trim());
      if (isCorrect) current.correctIndex = nextIdx;
      continue;
    }

    // Explicit question header: "1. ...", "Q1:", "Question 1:"
    const qHeader = line.match(/^(?:Question\s*\d+|Q\s*\d+|\d+\s*[).:\-])\s*(.+)$/i);
    if (qHeader) {
      flushCurrent();
      current = {
        question: qHeader[1].trim(),
        options: [],
        correctIndex: 0,
        explanation: '',
        hint: '',
      };
      continue;
    }

    // Sentence ending with '?' starts a new question if none active or previous already has >= 2 options
    if (line.endsWith('?') && (!current || current.options.length >= 2)) {
      flushCurrent();
      current = {
        question: line,
        options: [],
        correctIndex: 0,
        explanation: '',
        hint: '',
      };
      continue;
    }

    // Append continuation text or start bare question
    if (!current) {
      current = {
        question: line,
        options: [],
        correctIndex: 0,
        explanation: '',
        hint: '',
      };
    } else if (current.options.length === 0) {
      current.question = `${current.question} ${line}`.trim();
    }
  }

  flushCurrent();

  // If lines looked like a plain list of open questions (no options parsed), give each 4 editable choices
  return questions.map((q) => {
    if (q.options.length === 2 && q.options[0] === 'Option A' && q.options[1] === 'Option B') {
      return {
        ...q,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
      };
    }
    return q;
  });
}

function buildDocumentDigest(doc: PartitionDocument): {
  facts: { term: string; detail: string }[];
  bullets: string[];
  headings: string[];
  plainSummary: string;
} {
  const facts: { term: string; detail: string }[] = [];
  const bullets: string[] = [];
  const headings: string[] = [];
  const chunks: string[] = [];

  for (const b of doc.blocks) {
    if (b.type === 'heading' && b.content) {
      const t = stripTags(b.content);
      if (t) headings.push(t);
    } else if (b.type === 'callout' && b.content) {
      const detail = stripTags(b.content);
      const term = b.calloutTitle?.trim() || headings[headings.length - 1] || doc.title;
      if (detail) {
        facts.push({ term, detail });
        chunks.push(`${term}: ${detail}`);
      }
    } else if (b.type === 'list' && b.items?.length) {
      b.items.forEach((it) => {
        const clean = stripTags(it);
        if (clean.length > 8) {
          bullets.push(clean);
          const colonIdx = clean.indexOf(':');
          if (colonIdx > 2 && colonIdx < 48) {
            facts.push({
              term: clean.slice(0, colonIdx).trim(),
              detail: clean.slice(colonIdx + 1).trim(),
            });
          }
        }
      });
    } else if (b.type === 'table') {
      const { headers, rows } = getTableParts(b);
      rows.forEach((r) => {
        if (r[0] && r[1]) {
          facts.push({
            term: `${r[0]} (${headers[1] || 'Détail'})`,
            detail: r.slice(1).filter(Boolean).join(' — '),
          });
        }
      });
    } else if (b.type === 'paragraph' && b.content) {
      const clean = stripTags(b.content);
      if (clean.length > 15) {
        chunks.push(clean);
        const colonMatch = clean.match(/^([^:]{3,42}):\s+(.+)$/);
        if (colonMatch) {
          facts.push({ term: colonMatch[1].trim(), detail: colonMatch[2].trim() });
        }
      }
    }
  }

  return {
    facts,
    bullets,
    headings,
    plainSummary: chunks.join('\n').slice(0, 6000),
  };
}

export function generateQuizLocallyFromDocument(
  doc: PartitionDocument | null,
  count: number,
  difficulty: QuizDifficulty,
  lang: Language,
  topicOverride?: string
): QuizQuestion[] {
  const targetCount = Math.min(15, Math.max(2, count));
  const topic = topicOverride?.trim() || doc?.title || (lang === 'fr' ? 'Culture & Méthodologie' : lang === 'zh' ? '核心知识测验' : 'Core Concepts');

  if (doc) {
    const digest = buildDocumentDigest(doc);
    const pool: QuizQuestion[] = [];

    // 1. Questions from extracted term -> detail facts
    const detailsPool = digest.facts.map((f) => f.detail);
    digest.facts.forEach((fact, idx) => {
      if (pool.length >= targetCount) return;
      const wrongCandidates = detailsPool.filter((_, dIdx) => dIdx !== idx && detailsPool[dIdx] !== fact.detail);
      const fallbacks =
        lang === 'fr'
          ? [
              'Aucune de ces propositions ne correspond au document.',
              'Élément secondaire non mentionné comme règle principale.',
              'Hypothèse inverse à la définition étudiée.',
            ]
          : lang === 'zh'
          ? [
              '文档中未提及此核心定义。',
              '属于次要补充信息而非核心结论。',
              '与原文核心论点相反的表述。',
            ]
          : [
              'None of the stated definitions match the document.',
              'Secondary detail outside the primary principle.',
              'Inverse statement not supported by the text.',
            ];

      const distractors = [...wrongCandidates, ...fallbacks]
        .map((d) => (d.length > 110 ? `${d.slice(0, 107)}…` : d))
        .filter((d, pos, arr) => d && d !== fact.detail && arr.indexOf(d) === pos)
        .slice(0, 3);

      const correctText = fact.detail.length > 110 ? `${fact.detail.slice(0, 107)}…` : fact.detail;
      const insertAt = idx % 4;
      const options = [...distractors];
      options.splice(insertAt, 0, correctText);

      const stem =
        lang === 'fr'
          ? `D’après le document « ${doc.title} », quelle proposition définit ou décrit le mieux « ${fact.term} » ?`
          : lang === 'zh'
          ? `根据文档《${doc.title}》，以下哪项最准确地描述了“${fact.term}”？`
          : `According to "${doc.title}", which statement best describes "${fact.term}"?`;

      pool.push({
        id: uid('q'),
        question: stem,
        options,
        correctIndex: insertAt,
        hint:
          lang === 'fr'
            ? `Indice : repérez la section consacrée à « ${fact.term} ».`
            : lang === 'zh'
            ? `提示：回顾关于“${fact.term}”的段落或要点。`
            : `Hint: look back at the section covering "${fact.term}".`,
        explanation:
          lang === 'fr'
            ? `Dans le document, « ${fact.term} » correspond précisément à : ${correctText}`
            : lang === 'zh'
            ? `文档中对“${fact.term}”的准确说明为：${correctText}`
            : `In the document, "${fact.term}" directly corresponds to: ${correctText}`,
      });
    });

    // 2. Questions from bullet points or headings if we still need more
    if (pool.length < targetCount && digest.headings.length > 0) {
      const h = digest.headings[0];
      const stem =
        lang === 'fr'
          ? `Quel axe structurel figure parmi les sections principales de « ${doc.title} » ?`
          : lang === 'zh'
          ? `《${doc.title}》的核心章节结构包含以下哪项主题？`
          : `Which structural theme appears as a core section in "${doc.title}"?`;
      const wrongOpts =
        lang === 'fr'
          ? [
              'Annexe juridique hors sujet',
              'Journal de compilation système',
              'Catalogue publicitaire externe',
            ]
          : lang === 'zh'
          ? ['无关法律免责声明', '底层系统调试日志', '外部商业广告清单']
          : ['Unrelated legal appendix', 'System kernel trace log', 'External promotional catalog'];
      pool.push({
        id: uid('q'),
        question: stem,
        options: [h, ...wrongOpts],
        correctIndex: 0,
        explanation:
          lang === 'fr'
            ? `« ${h} » est explicitement structuré comme titre de section dans ce document.`
            : `“${h}” is explicitly structured as a section heading in this document.`,
      });
    }

    if (pool.length >= 2) {
      return pool.slice(0, targetCount);
    }
  }

  // Fallback clean editable template questions tailored to topic & difficulty
  const levelLabel =
    difficulty === 'easy'
      ? lang === 'fr' ? 'Fondamentaux' : lang === 'zh' ? '基础' : 'Foundations'
      : difficulty === 'exam'
      ? lang === 'fr' ? 'Niveau Examen' : lang === 'zh' ? '高阶考核' : 'Exam Level'
      : lang === 'fr' ? 'Intermédiaire' : lang === 'zh' ? '进阶' : 'Intermediate';

  const generated: QuizQuestion[] = [];
  for (let i = 0; i < Math.min(targetCount, 6); i++) {
    generated.push({
      id: uid('q'),
      question:
        lang === 'fr'
          ? `[${levelLabel}] Question ${i + 1} sur « ${topic} » : quel est le principe clé à retenir ?`
          : lang === 'zh'
          ? `[${levelLabel}] 关于“${topic}”的第 ${i + 1} 题：最核心的原则是什么？`
          : `[${levelLabel}] Question ${i + 1} on "${topic}": which core principle applies?`,
      options:
        lang === 'fr'
          ? [
              `Principe exact validé pour ${topic} (à personnaliser)`,
              'Interprétation approximative hors contexte',
              'Contre-exemple classique à éviter',
              'Affirmation partielle insuffisante',
            ]
          : lang === 'zh'
          ? [
              `适用于“${topic}”的核心正确原则（可点击编辑）`,
              '脱离上下文的片面理解',
              '常见混淆误区',
              '条件不足的推论',
            ]
          : [
              `Verified core principle for ${topic} (editable)`,
              'Approximate interpretation out of context',
              'Common misconception to avoid',
              'Incomplete premise',
            ],
      correctIndex: 0,
      hint:
        lang === 'fr'
          ? `Concentrez-vous sur la définition principale de ${topic}.`
          : lang === 'zh'
          ? `提示：聚焦于“${topic}”的核心机制。`
          : `Focus on the primary definition of ${topic}.`,
      explanation:
        lang === 'fr'
          ? `Modèle généré localement (Étage 1). Activez Mozart Étage 2/3 pour générer des questions 100 % sur mesure sur « ${topic} ».`
          : lang === 'zh'
          ? `已在第 1 阶生成可编辑题目框架。开启第 2/3 阶 AI 可针对“${topic}”自动出题。`
          : `Editable starter question generated locally (Tier 1). Enable Mozart Tier 2/3 for full AI generation on "${topic}".`,
    });
  }
  return generated;
}

export function cleanAndEnhanceQuizLocally(
  questions: QuizQuestion[],
  difficulty: QuizDifficulty,
  lang: Language
): QuizQuestion[] {
  const genericDistractors =
    lang === 'fr'
      ? [
          'Hypothèse secondaire non validée par le cours',
          'Cas limite valable uniquement par exception',
          'Formulation inverse fréquemment confondue',
          'Aucune des réponses précédentes',
        ]
      : lang === 'zh'
      ? [
          '未被核心理论支持的次要假设',
          '仅在特殊边界条件下成立的例外情况',
          '容易与核心概念混淆的反向表述',
          '以上选项均不正确',
        ]
      : [
          'Secondary hypothesis not supported by the core rule',
          'Boundary edge case valid only as an exception',
          'Inverse phrasing commonly confused with the concept',
          'None of the above',
        ];

  return questions.map((q, qIdx) => {
    const cleanStem = q.question
      .replace(/^\s*(?:Q\d+|Question\s*\d+|\d+[.)])\s*[:\-]?\s*/i, '')
      .trim();
    const formattedStem = cleanStem.endsWith('?') || cleanStem.endsWith(':')
      ? cleanStem
      : `${cleanStem} ?`;

    const normalizedOpts = q.options
      .map((o) => o.replace(/^[A-Fa-f][).]\s*/, '').trim())
      .filter(Boolean);

    let dCursor = qIdx;
    while (normalizedOpts.length < 4) {
      normalizedOpts.push(genericDistractors[dCursor % genericDistractors.length]);
      dCursor++;
    }

    const safeCorrect = Math.min(Math.max(0, q.correctIndex), normalizedOpts.length - 1);
    const correctLabel = normalizedOpts[safeCorrect];

    const explanation =
      q.explanation?.trim() ||
      (lang === 'fr'
        ? `La bonne réponse est « ${correctLabel} » (niveau ${
            difficulty === 'exam' ? 'Examen' : difficulty === 'easy' ? 'Facile' : 'Intermédiaire'
          }).`
        : lang === 'zh'
        ? `正确答案为“${correctLabel}”。`
        : `The correct answer is “${correctLabel}”.`);

    const hint =
      q.hint?.trim() ||
      (lang === 'fr'
        ? 'Éliminez d’abord les formulations trop absolues ou contradictoires.'
        : lang === 'zh'
        ? '提示：先排除与核心原理直接矛盾的选项。'
        : 'Hint: eliminate overly absolute or contradictory choices first.');

    return {
      ...q,
      question: formattedStem,
      options: normalizedOpts.slice(0, 5),
      correctIndex: safeCorrect,
      explanation,
      hint,
    };
  });
}

function parseJsonQuestionsResponse(raw: string): QuizQuestion[] | null {
  const cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```/g, '')
    .trim();

  const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
  const objMatch = cleaned.match(/\{[\s\S]*\}/);
  const candidate = arrayMatch?.[0] ?? objMatch?.[0];
  if (!candidate) return null;

  try {
    const parsed = JSON.parse(candidate);
    const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : null;
    if (!arr || arr.length === 0) return null;

    const normalized: QuizQuestion[] = arr
      .filter((item: any) => item && typeof item.question === 'string' && Array.isArray(item.options))
      .map((item: any) => {
        const opts = item.options.map((o: any) => String(o).trim()).filter(Boolean).slice(0, 5);
        while (opts.length < 4) opts.push(`Option ${opts.length + 1}`);
        const rawIdx = typeof item.correctIndex === 'number' ? item.correctIndex : 0;
        const safeIdx = Math.min(Math.max(0, rawIdx), opts.length - 1);
        return {
          id: uid('q'),
          question: String(item.question).trim(),
          options: opts,
          correctIndex: safeIdx,
          explanation: typeof item.explanation === 'string' ? item.explanation.trim() : undefined,
          hint: typeof item.hint === 'string' ? item.hint.trim() : undefined,
        };
      });

    return normalized.length > 0 ? normalized : null;
  } catch {
    return null;
  }
}

export async function generateQuizWithMozartAI(
  aiConfig: AIConfig,
  promptText: string,
  activeDoc: PartitionDocument | null,
  count: number,
  difficulty: QuizDifficulty,
  lang: Language
): Promise<{ questions: QuizQuestion[]; usedFallback: boolean; notice?: string }> {
  if (aiConfig.tier === 1) {
    const localQs = generateQuizLocallyFromDocument(activeDoc, count, difficulty, lang, promptText);
    return { questions: localQs, usedFallback: true };
  }

  const targetLang = lang === 'fr' ? 'French' : lang === 'zh' ? 'Simplified Chinese' : 'English';
  const diffLabel =
    difficulty === 'easy'
      ? 'Easy / Foundational'
      : difficulty === 'exam'
      ? 'Rigorous Exam / University'
      : 'Intermediate / Applied';
  const docSnippet = activeDoc
    ? buildDocumentDigest(activeDoc).plainSummary.slice(0, 3500)
    : '';

  const systemPrompt = `You are Mozart, an expert pedagogical assessment designer in Orchestra / Partition.
Respond strictly with a valid JSON array of ${count} multiple-choice questions in ${targetLang}.
Each object MUST follow this exact schema:
{
  "question": "Clear, unambiguous question stem",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctIndex": 0,
  "hint": "Short non-spoiling clue",
  "explanation": "Detailed pedagogical explanation why the answer is right and why distractors fail"
}
Difficulty level: ${diffLabel}. Return ONLY the JSON array, no markdown fences or extra prose.`;

  const userPrompt = docSnippet
    ? `Request: ${promptText || `Generate a ${count}-question quiz based on the active document.`}\n\nDocument excerpt:\n${docSnippet}`
    : `Topic / Instruction: ${promptText}`;

  const raw = await runRawPromptWithAI(aiConfig, systemPrompt, userPrompt, lang, 2600);
  const parsed = parseJsonQuestionsResponse(raw);
  if (parsed && parsed.length > 0) {
    return { questions: parsed, usedFallback: false };
  }

  return {
    questions: generateQuizLocallyFromDocument(activeDoc, count, difficulty, lang, promptText),
    usedFallback: true,
  };
}

export async function enhanceQuizWithMozartAI(
  aiConfig: AIConfig,
  questions: QuizQuestion[],
  options: {
    difficulty: QuizDifficulty;
    addBonusCount?: number;
    themeHint?: string;
  },
  lang: Language
): Promise<{ questions: QuizQuestion[]; usedFallback: boolean }> {
  const bonus = options.addBonusCount ?? 0;

  if (aiConfig.tier === 1) {
    let enhanced = cleanAndEnhanceQuizLocally(questions, options.difficulty, lang);
    if (bonus > 0) {
      const extra = generateQuizLocallyFromDocument(
        null,
        bonus,
        options.difficulty,
        lang,
        options.themeHint || questions[0]?.question || 'QCM'
      );
      enhanced = [...enhanced, ...extra];
    }
    return { questions: enhanced, usedFallback: true };
  }

  const targetLang = lang === 'fr' ? 'French' : lang === 'zh' ? 'Simplified Chinese' : 'English';
  const diffLabel =
    options.difficulty === 'easy'
      ? 'Easy (clear, approachable)'
      : options.difficulty === 'exam'
      ? 'Exam (nuanced distractors, analytical stems)'
      : 'Intermediate (applied comprehension)';

  const systemPrompt = `You are Mozart inside Orchestra / Partition.
Improve the provided multiple-choice quiz in ${targetLang} at difficulty "${diffLabel}":
1. Rephrase every stem so it is crisp, unambiguous, and grammatically spotless.
2. Ensure every question has 4 plausible, well-balanced distractors (avoid obvious jokes or "all of the above").
3. Provide a concise "hint" and a clear pedagogical "explanation" for every question.
${bonus > 0 ? `4. Append ${bonus} brand-new bonus questions on the exact same theme.` : ''}
Return STRICTLY a valid JSON array of objects with keys: "question", "options" (4 strings), "correctIndex" (0..3), "hint", "explanation".`;

  const inputPayload = JSON.stringify(
    questions.map((q) => ({
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation ?? '',
    }))
  );

  const raw = await runRawPromptWithAI(aiConfig, systemPrompt, inputPayload, lang, 3000);
  const parsed = parseJsonQuestionsResponse(raw);
  if (parsed && parsed.length > 0) {
    return { questions: parsed, usedFallback: false };
  }

  return {
    questions: cleanAndEnhanceQuizLocally(questions, options.difficulty, lang),
    usedFallback: true,
  };
}

function escapeHtmlSafe(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function exportQuizDocument(
  title: string,
  questions: QuizQuestion[],
  includeAnswers: boolean,
  format: 'pdf' | 'docx' | 'md',
  _themeMode: AppThemeMode,
  lang: Language
): Promise<void> {
  const safeTitle = title.trim() || 'QCM';
  const modeSuffix = includeAnswers
    ? lang === 'fr' ? 'corrigé' : lang === 'zh' ? '答案解析版' : 'answer-key'
    : lang === 'fr' ? 'élève' : lang === 'zh' ? '学生测试卷' : 'student';

  if (format === 'md') {
    const lines: string[] = [
      `# ${safeTitle} (${includeAnswers ? (lang === 'fr' ? 'Corrigé' : lang === 'zh' ? '答案与解析' : 'Answer Key') : (lang === 'fr' ? 'Version Élève' : lang === 'zh' ? '学生版' : 'Student Edition')})`,
      '',
    ];
    questions.forEach((q, idx) => {
      lines.push(`### ${idx + 1}. ${q.question}`);
      q.options.forEach((opt, oIdx) => {
        const letter = String.fromCharCode(65 + oIdx);
        const mark = includeAnswers && oIdx === q.correctIndex ? ' ✅' : '';
        lines.push(`- **${letter})** ${opt}${mark}`);
      });
      if (includeAnswers) {
        const correctLetter = String.fromCharCode(65 + q.correctIndex);
        lines.push('');
        lines.push(`> **${lang === 'fr' ? 'Réponse' : lang === 'zh' ? '正确答案' : 'Answer'} :** ${correctLetter}`);
        if (q.explanation) lines.push(`> ${q.explanation}`);
      }
      lines.push('');
    });
    downloadFile(
      `${slugifyFilename(safeTitle)}-${slugifyFilename(modeSuffix)}.md`,
      lines.join('\n'),
      'text/markdown;charset=utf-8'
    );
    return;
  }

  if (format === 'docx') {
    const children: Paragraph[] = [
      new Paragraph({
        text: `${safeTitle} — ${includeAnswers ? (lang === 'fr' ? 'Corrigé Officiel' : lang === 'zh' ? '参考答案与解析' : 'Answer Key') : (lang === 'fr' ? 'Épreuve Élève' : lang === 'zh' ? '学生测试卷' : 'Student Quiz')}`,
        heading: HeadingLevel.TITLE,
        spacing: { after: 200 },
      }),
    ];

    questions.forEach((q, idx) => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${idx + 1}. ${q.question}`, bold: true, size: 24 }),
          ],
          spacing: { before: 180, after: 100 },
        })
      );
      q.options.forEach((opt, oIdx) => {
        const letter = String.fromCharCode(65 + oIdx);
        const isCorrect = includeAnswers && oIdx === q.correctIndex;
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `   ${isCorrect ? '✓ ' : '☐ '}${letter}) ${opt}`,
                bold: isCorrect,
                color: isCorrect ? '2F6B48' : '222222',
                size: 22,
              }),
            ],
            spacing: { after: 60 },
          })
        );
      });

      if (includeAnswers && q.explanation) {
        children.push(
          new Paragraph({
            border: {
              left: { color: '8FB996', size: 14, space: 8, style: BorderStyle.SINGLE },
            },
            children: [
              new TextRun({
                text: `${lang === 'fr' ? 'Explication : ' : lang === 'zh' ? '解析：' : 'Explanation: '}${q.explanation}`,
                italics: true,
                color: '4A5568',
                size: 20,
              }),
            ],
            spacing: { before: 60, after: 140 },
          })
        );
      }
    });

    const doc = new DocxDocument({
      sections: [
        {
          properties: {
            page: { margin: { top: 1000, bottom: 1000, left: 1050, right: 1050 } },
          },
          children,
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    downloadBlob(`${slugifyFilename(safeTitle)}-${slugifyFilename(modeSuffix)}.docx`, blob);
    return;
  }

  // Clean Vector PDF print via hidden iframe
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>${escapeHtmlSafe(safeTitle)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #181a20; margin: 36px 42px; line-height: 1.55; }
  header { border-bottom: 2px solid #8FB996; padding-bottom: 12px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: baseline; }
  h1 { margin: 0; font-size: 22px; }
  .badge { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; padding: 4px 10px; border-radius: 999px; background: #edf4ef; color: #2d5a3b; font-weight: 600; }
  .q-card { break-inside: avoid; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px solid #eceff3; }
  .q-stem { font-weight: 600; margin-bottom: 8px; font-size: 14.5px; }
  .opts { list-style: none; padding: 0; margin: 0; }
  .opt { padding: 4px 8px; margin: 3px 0; border-radius: 6px; font-size: 13.5px; }
  .opt.correct { background: #e8f5eb; color: #1d4d2c; font-weight: 600; border: 1px solid #8FB996; }
  .exp { margin-top: 8px; padding: 8px 12px; border-left: 3px solid #8FB996; background: #f8faf9; font-size: 12.5px; color: #3a4552; }
  @media print { body { margin: 18px 24px; } }
</style>
</head>
<body>
  <header>
    <div>
      <h1>${escapeHtmlSafe(safeTitle)}</h1>
      ${!includeAnswers ? `<div style="margin-top:8px;font-size:12px;color:#555;">${lang === 'fr' ? 'Nom / Prénom : __________________________   Date : ____________' : lang === 'zh' ? '姓名：______________________   日期：____________' : 'Name: __________________________   Date: ____________'}</div>` : ''}
    </div>
    <span class="badge">${includeAnswers ? (lang === 'fr' ? 'Corrigé' : lang === 'zh' ? '解析版' : 'Answer Key') : (lang === 'fr' ? 'Version Élève' : lang === 'zh' ? '学生版' : 'Student Edition')}</span>
  </header>
  ${questions
    .map(
      (q, idx) => `<div class="q-card">
      <div class="q-stem">${idx + 1}. ${escapeHtmlSafe(q.question)}</div>
      <ul class="opts">
        ${q.options
          .map((opt, oIdx) => {
            const letter = String.fromCharCode(65 + oIdx);
            const isCorrect = includeAnswers && oIdx === q.correctIndex;
            return `<li class="opt ${isCorrect ? 'correct' : ''}">${isCorrect ? '✓ ' : '☐ '}<strong>${letter})</strong> ${escapeHtmlSafe(opt)}</li>`;
          })
          .join('')}
      </ul>
      ${includeAnswers && q.explanation ? `<div class="exp"><strong>${lang === 'fr' ? 'Explication :' : lang === 'zh' ? '解析：' : 'Explanation:'}</strong> ${escapeHtmlSafe(q.explanation)}</div>` : ''}
    </div>`
    )
    .join('\n')}
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const docRef = iframe.contentWindow?.document;
  if (docRef) {
    docRef.open();
    docRef.write(html);
    docRef.close();
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (iframe.parentNode) document.body.removeChild(iframe);
      }, 1500);
    }, 150);
  }
}

export function buildQuizSummaryAlignmentLabel(score: number, total: number, lang: Language): string {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  if (pct >= 85) {
    return lang === 'fr' ? 'Maîtrise excellente' : lang === 'zh' ? '掌握出色' : 'Excellent mastery';
  }
  if (pct >= 60) {
    return lang === 'fr' ? 'Bonne compréhension' : lang === 'zh' ? '理解良好' : 'Solid understanding';
  }
  return lang === 'fr' ? 'À consolider' : lang === 'zh' ? '建议继续巩固' : 'Needs review';
}

export const QUIZ_ALIGNMENT = AlignmentType.LEFT;
