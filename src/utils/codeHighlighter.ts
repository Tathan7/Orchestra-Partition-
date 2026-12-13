import { Language } from '../types/partition';

export interface CodeLanguageOption {
  id: string;
  label: string;
  ext: string;
  extensions: string[];
}

export const CODE_LANGUAGES: CodeLanguageOption[] = [
  { id: 'typescript', label: 'TypeScript', ext: 'ts', extensions: ['ts', 'tsx', 'mts', 'cts'] },
  { id: 'javascript', label: 'JavaScript', ext: 'js', extensions: ['js', 'jsx', 'mjs', 'cjs'] },
  { id: 'python', label: 'Python', ext: 'py', extensions: ['py', 'pyw'] },
  { id: 'html', label: 'HTML', ext: 'html', extensions: ['html', 'htm', 'vue', 'svelte'] },
  { id: 'css', label: 'CSS / SCSS', ext: 'css', extensions: ['css', 'scss', 'less'] },
  { id: 'json', label: 'JSON', ext: 'json', extensions: ['json', 'jsonc'] },
  { id: 'sql', label: 'SQL', ext: 'sql', extensions: ['sql'] },
  { id: 'cpp', label: 'C / C++', ext: 'cpp', extensions: ['cpp', 'cc', 'cxx', 'hpp', 'c', 'h'] },
  { id: 'java', label: 'Java', ext: 'java', extensions: ['java'] },
  { id: 'rust', label: 'Rust', ext: 'rs', extensions: ['rs'] },
  { id: 'go', label: 'Go', ext: 'go', extensions: ['go'] },
  { id: 'bash', label: 'Shell / Bash', ext: 'sh', extensions: ['sh', 'bash', 'zsh'] },
  { id: 'yaml', label: 'YAML', ext: 'yaml', extensions: ['yaml', 'yml'] },
  { id: 'xml', label: 'XML', ext: 'xml', extensions: ['xml', 'svg'] },
  { id: 'markdown', label: 'Markdown', ext: 'md', extensions: ['md', 'markdown'] },
  { id: 'php', label: 'PHP', ext: 'php', extensions: ['php'] },
  { id: 'ruby', label: 'Ruby', ext: 'rb', extensions: ['rb'] },
  { id: 'swift', label: 'Swift', ext: 'swift', extensions: ['swift'] },
  { id: 'kotlin', label: 'Kotlin', ext: 'kt', extensions: ['kt', 'kts'] },
  { id: 'plaintext', label: 'Plain Text', ext: 'txt', extensions: ['txt', 'log', 'env', 'ini', 'toml'] },
];

const STRICT_CODE_EXTENSIONS = new Set([
  'js', 'jsx', 'mjs', 'cjs',
  'ts', 'tsx', 'mts', 'cts',
  'py', 'pyw',
  'sql', 'css', 'scss', 'less',
  'c', 'h', 'cpp', 'cc', 'cxx', 'hpp',
  'java', 'rs', 'go', 'sh', 'bash', 'zsh',
  'rb', 'php', 'swift', 'kt', 'kts', 'vue', 'svelte',
  'yaml', 'yml', 'xml',
]);

export function isCodeFilename(filename: string): boolean {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  return STRICT_CODE_EXTENSIONS.has(ext);
}

export function getExtensionForLanguage(langId?: string): string {
  const found = CODE_LANGUAGES.find((l) => l.id === langId);
  return found?.ext ?? 'txt';
}

export function getLanguageLabel(langId?: string): string {
  const found = CODE_LANGUAGES.find((l) => l.id === langId);
  return found?.label ?? (langId ? langId.toUpperCase() : 'Code');
}

export function detectCodeLanguage(filename?: string, code = ''): string {
  const ext = filename?.split('.').pop()?.toLowerCase() ?? '';
  if (ext) {
    const byExt = CODE_LANGUAGES.find((l) => l.extensions.includes(ext));
    if (byExt) return byExt.id;
  }

  const trimmed = code.trim();
  if (!trimmed) return 'typescript';

  if (/^#!\/.*(bash|sh|zsh)/i.test(trimmed)) return 'bash';
  if (/^\s*<\?xml/i.test(trimmed)) return 'xml';
  if (/^\s*<!DOCTYPE html|<html[\s>]/i.test(trimmed)) return 'html';
  if (/^\s*[\[{][\s\S]*[\]}]\s*$/.test(trimmed)) {
    try {
      JSON.parse(trimmed);
      return 'json';
    } catch {
      // Not valid JSON
    }
  }
  if (/\b(SELECT|INSERT\s+INTO|CREATE\s+TABLE|UPDATE\s+\w+\s+SET|DELETE\s+FROM)\b/i.test(trimmed)) {
    return 'sql';
  }
  if (/^\s*(def\s+\w+\(|class\s+\w+.*:|from\s+\w+\s+import|import\s+\w+)/m.test(trimmed) && !trimmed.includes(';')) {
    return 'python';
  }
  if (/\b(fn\s+\w+\s*\(|let\s+mut\s+|impl\s+\w+|println!\()/.test(trimmed)) return 'rust';
  if (/\b(package\s+main|func\s+\w+\(|fmt\.\w+)/.test(trimmed)) return 'go';
  if (/\b(public\s+class|System\.out\.println|private\s+static\s+void)\b/.test(trimmed)) return 'java';
  if (/#include\s*<|std::|int\s+main\s*\(/.test(trimmed)) return 'cpp';
  if (/\b(interface\s+\w+|type\s+\w+\s*=|:\s*(string|number|boolean|Promise<))/.test(trimmed)) {
    return 'typescript';
  }
  if (/\b(const|let|var|function|export\s+default|=>)\b/.test(trimmed)) return 'javascript';
  if (/^[a-zA-Z0-9_-]+:\s+[^\n]+(\n[ \t]+-[^\n]+|\n[a-zA-Z0-9_-]+:)/m.test(trimmed)) return 'yaml';
  if (/^(\.|#|@media|@keyframes)[a-zA-Z0-9_-]*\s*\{/m.test(trimmed)) return 'css';
  if (/^#{1,3}\s+/m.test(trimmed)) return 'markdown';

  return 'plaintext';
}

export type CodeTokenKind =
  | 'comment'
  | 'string'
  | 'keyword'
  | 'type'
  | 'number'
  | 'function'
  | 'tag'
  | 'operator'
  | 'plain';

export interface CodeToken {
  kind: CodeTokenKind;
  value: string;
}

const KEYWORDS = new Set([
  'abstract', 'as', 'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
  'debugger', 'default', 'def', 'defer', 'delete', 'do', 'elif', 'else', 'enum', 'except',
  'export', 'extends', 'false', 'finally', 'fn', 'for', 'from', 'fun', 'func', 'go', 'if',
  'impl', 'implements', 'import', 'in', 'in', 'include', 'interface', 'is', 'lambda', 'let',
  'loop', 'match', 'mod', 'mut', 'namespace', 'new', 'nil', 'None', 'not', 'null', 'or',
  'package', 'pass', 'private', 'protected', 'pub', 'public', 'raise', 'range', 'return',
  'self', 'static', 'struct', 'super', 'switch', 'this', 'throw', 'throws', 'trait', 'true',
  'True', 'False', 'try', 'type', 'typedef', 'typeof', 'undefined', 'use', 'using', 'val',
  'var', 'void', 'while', 'with', 'yield',
  // SQL keywords
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON', 'GROUP', 'BY',
  'ORDER', 'HAVING', 'LIMIT', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE',
  'TABLE', 'ALTER', 'DROP', 'INDEX', 'PRIMARY', 'KEY', 'AS', 'AND', 'OR', 'NOT', 'NULL',
  'select', 'from', 'where', 'join', 'on', 'group', 'by', 'order', 'limit', 'insert', 'into',
  'values', 'update', 'set', 'delete', 'create', 'table', 'and', 'or', 'not', 'null',
]);

const TYPES_AND_BUILTINS = new Set([
  'string', 'number', 'boolean', 'any', 'unknown', 'never', 'object', 'Promise', 'Array', 'Map',
  'Set', 'Record', 'Partial', 'React', 'FC', 'useState', 'useEffect', 'useMemo', 'useRef',
  'console', 'Math', 'JSON', 'Date', 'Error', 'Window', 'Document',
  'int', 'float', 'str', 'list', 'dict', 'tuple', 'bool', 'print', 'len', 'enumerate',
  'String', 'Integer', 'Double', 'Boolean', 'List', 'Vec', 'Option', 'Result', 'println', 'fmt',
  'VARCHAR', 'INT', 'BIGINT', 'TEXT', 'BOOLEAN', 'TIMESTAMP', 'COUNT', 'SUM', 'AVG',
]);

export function tokenizeCodeLine(line: string, lang: string): CodeToken[] {
  if (!line) return [{ kind: 'plain', value: '' }];

  const tokens: CodeToken[] = [];
  let i = 0;
  const n = line.length;

  const isHashComment =
    lang === 'python' || lang === 'bash' || lang === 'yaml' || lang === 'ruby';
  const isDashComment = lang === 'sql';

  const pushPlain = (text: string) => {
    const last = tokens[tokens.length - 1];
    if (last && last.kind === 'plain') {
      last.value += text;
    } else {
      tokens.push({ kind: 'plain', value: text });
    }
  };

  while (i < n) {
    const ch = line[i];
    const next2 = line.slice(i, i + 2);

    // Line comments
    if (
      next2 === '//' ||
      (isHashComment && ch === '#') ||
      (isDashComment && next2 === '--')
    ) {
      tokens.push({ kind: 'comment', value: line.slice(i) });
      break;
    }

    // Block comment slice on same line
    if (next2 === '/*') {
      const end = line.indexOf('*/', i + 2);
      if (end !== -1) {
        tokens.push({ kind: 'comment', value: line.slice(i, end + 2) });
        i = end + 2;
        continue;
      }
      tokens.push({ kind: 'comment', value: line.slice(i) });
      break;
    }

    // HTML/XML comment
    if (line.slice(i, i + 4) === '<!--') {
      const end = line.indexOf('-->', i + 4);
      if (end !== -1) {
        tokens.push({ kind: 'comment', value: line.slice(i, end + 3) });
        i = end + 3;
        continue;
      }
      tokens.push({ kind: 'comment', value: line.slice(i) });
      break;
    }

    // Strings: ', ", `
    if (ch === '"' || ch === "'" || ch === '`') {
      let j = i + 1;
      while (j < n) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ kind: 'string', value: line.slice(i, j) });
      i = j;
      continue;
    }

    // HTML/XML Tags
    if ((lang === 'html' || lang === 'xml') && ch === '<') {
      const match = line.slice(i).match(/^<\/?[A-Za-z0-9:_-]+/);
      if (match) {
        tokens.push({ kind: 'tag', value: match[0] });
        i += match[0].length;
        continue;
      }
    }

    // Numbers (hex / float / int)
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_$]/.test(line[i - 1]))) {
      const numMatch = line.slice(i).match(/^(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)/);
      if (numMatch) {
        tokens.push({ kind: 'number', value: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }
    }

    // Identifiers / Keywords
    if (/[A-Za-z_$]/.test(ch)) {
      const idMatch = line.slice(i).match(/^[A-Za-z0-9_$]+/);
      if (idMatch) {
        const word = idMatch[0];
        const after = line[i + word.length];
        if (KEYWORDS.has(word)) {
          tokens.push({ kind: 'keyword', value: word });
        } else if (TYPES_AND_BUILTINS.has(word)) {
          tokens.push({ kind: 'type', value: word });
        } else if (after === '(') {
          tokens.push({ kind: 'function', value: word });
        } else {
          pushPlain(word);
        }
        i += word.length;
        continue;
      }
    }

    // Operators & punctuation
    if (/[=+\-*/%<>!&|^~?:;{}()[\],.]/.test(ch)) {
      tokens.push({ kind: 'operator', value: ch });
      i++;
      continue;
    }

    pushPlain(ch);
    i++;
  }

  return tokens;
}

export const TOKEN_COLOR_MAP: Record<CodeTokenKind, string> = {
  comment: '#6C7A8E',
  string: '#A3C9A8',
  keyword: '#8FB996',
  type: '#7CC6FE',
  number: '#E5B567',
  function: '#B4D4FF',
  tag: '#E28B9C',
  operator: '#93A2B7',
  plain: '#E6EDF5',
};

export function explainCodeLocally(
  code: string,
  codeLang: string,
  uiLang: Language,
  mode: 'explain' | 'bugs' | 'comment'
): { analysis: string; commentedCode?: string } {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  const nonEmpty = lines.filter((l) => l.trim().length > 0);
  const imports = lines.filter((l) => /^\s*(import|from\s+\w+\s+import|#include|use\s+)/.test(l));
  const funcs = lines
    .map((l, idx) => {
      const m = l.match(/(?:function|def|fn|func|async\s+function|const\s+(\w+)\s*=\s*(?:async\s*)?\()\s*([A-Za-z0-9_]+)?/);
      if (!m) return null;
      const name = m[1] || m[2];
      return name ? `L${idx + 1}: ${name}()` : null;
    })
    .filter(Boolean) as string[];
  const loops = lines.filter((l) => /\b(for|while|map|forEach|filter|reduce)\b/.test(l)).length;
  const conditionals = lines.filter((l) => /\b(if|else|switch|match|try|catch|except)\b/.test(l)).length;

  if (mode === 'comment') {
    const commentPrefix =
      codeLang === 'python' || codeLang === 'bash' || codeLang === 'yaml'
        ? '# '
        : codeLang === 'sql'
        ? '-- '
        : '// ';

    const outLines: string[] = [];
    lines.forEach((raw, idx) => {
      const t = raw.trim();
      const indent = raw.match(/^\s*/)?.[0] ?? '';
      if (idx === 0 && !t.startsWith('//') && !t.startsWith('#') && !t.startsWith('--')) {
        outLines.push(
          `${commentPrefix}${
            uiLang === 'fr'
              ? `Fichier (${getLanguageLabel(codeLang)}) — ${lines.length} lignes`
              : uiLang === 'zh'
              ? `文件 (${getLanguageLabel(codeLang)}) — 共 ${lines.length} 行`
              : `File (${getLanguageLabel(codeLang)}) — ${lines.length} lines`
          }`
        );
      }
      if (/^(export\s+)?(async\s+)?(function|def|class|interface|type)\s+/.test(t)) {
        outLines.push(
          `${indent}${commentPrefix}${
            uiLang === 'fr'
              ? 'Déclaration structurelle / fonction'
              : uiLang === 'zh'
              ? '核心结构 / 函数定义'
              : 'Structural declaration / function'
          }`
        );
      } else if (/^\s*(return|SELECT|CREATE|INSERT)\b/.test(t)) {
        outLines.push(
          `${indent}${commentPrefix}${
            uiLang === 'fr'
              ? 'Sortie / requête principale'
              : uiLang === 'zh'
              ? '返回值 / 核心查询语句'
              : 'Return value / primary query'
          }`
        );
      }
      outLines.push(raw);
    });

    const commentedCode = outLines.join('\n');
    const summary =
      uiLang === 'fr'
        ? `✓ Commentaires pédagogiques générés localement (${lines.length} → ${outLines.length} lignes). Cliquez sur « Appliquer » pour mettre à jour le bloc.`
        : uiLang === 'zh'
        ? `✓ 已在本地生成教学注释（${lines.length} → ${outLines.length} 行），可点击“应用到代码块”更新。`
        : `✓ Generated inline explanatory comments locally (${lines.length} → ${outLines.length} lines). Click "Apply" to update the block.`;
    return { analysis: summary, commentedCode };
  }

  if (mode === 'bugs') {
    const warnings: string[] = [];
    lines.forEach((l, idx) => {
      const lineNo = idx + 1;
      if (/\bconsole\.log\(/.test(l)) {
        warnings.push(`• L${lineNo}: console.log() ${uiLang === 'fr' ? 'détecté (à nettoyer en production)' : uiLang === 'zh' ? '调试输出（生产环境建议移除）' : 'debug output (consider removing in production)'}`);
      }
      if (/\bvar\s+/.test(l) && (codeLang === 'javascript' || codeLang === 'typescript')) {
        warnings.push(`• L${lineNo}: 'var' → ${uiLang === 'fr' ? 'préférez const ou let' : uiLang === 'zh' ? '建议使用 const 或 let' : 'prefer const or let'}`);
      }
      if (/[^=!]==[^=]/.test(l) && (codeLang === 'javascript' || codeLang === 'typescript')) {
        warnings.push(`• L${lineNo}: '==' → ${uiLang === 'fr' ? 'utilisez === pour une égalité stricte' : uiLang === 'zh' ? '建议使用严格相等 ===' : 'use === for strict equality'}`);
      }
      if (/TODO|FIXME/i.test(l)) {
        warnings.push(`• L${lineNo}: TODO/FIXME ${uiLang === 'fr' ? 'en attente' : uiLang === 'zh' ? '待办标记' : 'pending marker'}`);
      }
      if (/\bexcept:\s*$/.test(l.trim()) && codeLang === 'python') {
        warnings.push(`• L${lineNo}: bare 'except:' → ${uiLang === 'fr' ? 'capturez une exception précise (ex. Exception)' : uiLang === 'zh' ? '建议指定具体异常类型' : 'catch a specific Exception class'}`);
      }
    });

    // Check brace/paren balance
    let parens = 0;
    let braces = 0;
    for (const ch of code) {
      if (ch === '(') parens++;
      if (ch === ')') parens--;
      if (ch === '{') braces++;
      if (ch === '}') braces--;
    }
    if (parens !== 0) {
      warnings.push(
        uiLang === 'fr'
          ? `• Déséquilibre de parenthèses détecté (différence : ${parens}).`
          : uiLang === 'zh'
          ? `• 检测到括号数量不匹配（差值：${parens}）。`
          : `• Unbalanced parentheses detected (delta: ${parens}).`
      );
    }
    if (braces !== 0) {
      warnings.push(
        uiLang === 'fr'
          ? `• Déséquilibre d’accolades {} détecté (différence : ${braces}).`
          : uiLang === 'zh'
          ? `• 检测到花括号 {} 数量不匹配（差值：${braces}）。`
          : `• Unbalanced curly braces {} detected (delta: ${braces}).`
      );
    }

    if (warnings.length === 0) {
      return {
        analysis:
          uiLang === 'fr'
            ? `✓ Analyse statique (${getLanguageLabel(codeLang)}) : aucune anomalie syntaxique critique ou mauvaise pratique évidente détectée sur ${nonEmpty.length} lignes actives.`
            : uiLang === 'zh'
            ? `✓ 静态检测完成（${getLanguageLabel(codeLang)}）：在 ${nonEmpty.length} 行有效代码中未发现明显语法失衡或常见隐患。`
            : `✓ Static check (${getLanguageLabel(codeLang)}): no unbalanced delimiters or common anti-patterns found across ${nonEmpty.length} active lines.`,
      };
    }

    return {
      analysis: `${
        uiLang === 'fr'
          ? 'Points d’attention détectés :'
          : uiLang === 'zh'
          ? '检测到以下潜在问题：'
          : 'Potential issues detected:'
      }\n${warnings.join('\n')}`,
    };
  }

  // 'explain' mode
  const lineSummaries = nonEmpty.slice(0, 8).map((l, idx) => {
    const trimmed = l.trim();
    const preview = trimmed.length > 52 ? `${trimmed.slice(0, 52)}…` : trimmed;
    return `  ${idx + 1}. \`${preview}\``;
  });

  if (uiLang === 'fr') {
    return {
      analysis: [
        `• Langage détecté : ${getLanguageLabel(codeLang)} (${lines.length} lignes, ${nonEmpty.length} actives)`,
        `• Structure : ${imports.length} import(s), ${funcs.length} fonction(s) (${funcs.slice(0, 4).join(', ') || 'aucune'}), ${loops} boucle(s)/itération(s), ${conditionals} branche(s) conditionnelle(s).`,
        '• Aperçu du flux :',
        ...lineSummaries,
        'Astuce : activez Mozart Étage 2/3 (Local ou Clé API) pour une explication IA détaillée ligne par ligne.',
      ].join('\n'),
    };
  }
  if (uiLang === 'zh') {
    return {
      analysis: [
        `• 检测语言：${getLanguageLabel(codeLang)}（共 ${lines.length} 行，有效代码 ${nonEmpty.length} 行）`,
        `• 代码结构：${imports.length} 处导入，${funcs.length} 个函数定义（${funcs.slice(0, 4).join(', ') || '无'}），${loops} 处循环/迭代，${conditionals} 处条件/异常分支。`,
        '• 关键行概览：',
        ...lineSummaries,
        '提示：开启 Mozart 第 2/3 阶 AI 可获得逐行深度解析与重构建议。',
      ].join('\n'),
    };
  }
  return {
    analysis: [
      `• Detected language: ${getLanguageLabel(codeLang)} (${lines.length} lines, ${nonEmpty.length} active)`,
      `• Structure: ${imports.length} import(s), ${funcs.length} function(s) (${funcs.slice(0, 4).join(', ') || 'none'}), ${loops} loop/iteration(s), ${conditionals} branch(es).`,
      '• Execution flow preview:',
      ...lineSummaries,
      'Tip: enable Mozart Tier 2/3 (Local or API key) for a deep line-by-line AI walkthrough.',
    ].join('\n'),
  };
}
