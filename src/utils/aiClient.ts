import {
  AIConfig,
  AIQuickAction,
  BlockType,
  CalloutVariant,
  DocumentSettings,
  Language,
  MozartSelectionAIAction,
  PartitionDocument,
} from '../types/partition';

export const DEFAULT_AI_CONFIG: AIConfig = {
  tier: 1,
  localProvider: 'ollama',
  localEndpoint: 'http://localhost:11434',
  localModel: 'llama3.2',
  cloudProvider: 'gemini',
  cloudBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  cloudModel: 'gemini-2.5-flash',
  cloudApiKey: '',
};

export const CLOUD_PROVIDER_DEFAULTS = {
  gemini: {
    label: 'Google Gemini',
    shortName: 'Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    model: 'gemini-2.5-flash',
    keyHint: 'AIza...',
  },
  groq: {
    label: 'Groq',
    shortName: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.3-70b-versatile',
    keyHint: 'gsk_...',
  },
  openai: {
    label: 'OpenAI',
    shortName: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    keyHint: 'sk-...',
  },
  claude: {
    label: 'Anthropic Claude',
    shortName: 'Claude',
    baseUrl: 'https://api.anthropic.com/v1',
    model: 'claude-3-5-sonnet-latest',
    keyHint: 'sk-ant-...',
  },
  deepseek: {
    label: 'DeepSeek',
    shortName: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    keyHint: 'sk-...',
  },
  custom: {
    label: 'NVIDIA NIM / OpenAI-Compatible',
    shortName: 'NVIDIA NIM / API',
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    model: 'meta/llama-3.1-70b-instruct',
    keyHint: 'nvapi-...',
  },
} as const;

export function normalizeCloudBaseUrl(
  provider: keyof typeof CLOUD_PROVIDER_DEFAULTS,
  rawBaseUrl?: string
): string {
  const defUrl = CLOUD_PROVIDER_DEFAULTS[provider].baseUrl;
  const cleaned = (rawBaseUrl ?? '').trim().replace(/\/+$/, '');
  if (!cleaned) return defUrl;

  if (provider === 'groq') {
    if (
      /api\.groq\.com/i.test(cleaned) ||
      /generativelanguage\.googleapis\.com|api\.openai\.com|api\.anthropic\.com|api\.deepseek\.com/i.test(
        cleaned
      )
    ) {
      if (/\/openai\/v1\/chat\/completions$/i.test(cleaned)) {
        return 'https://api.groq.com/openai/v1';
      }
      if (/\/openai\/v1$/i.test(cleaned)) {
        return cleaned;
      }
      return 'https://api.groq.com/openai/v1';
    }
  }

  return cleaned.replace(/\/chat\/completions$/i, '');
}

export function resolveChatCompletionsUrl(
  provider: keyof typeof CLOUD_PROVIDER_DEFAULTS,
  rawBaseUrl?: string
): string {
  const cleaned = (rawBaseUrl ?? '').trim().replace(/\/+$/, '');
  if (provider === 'groq') {
    const base = normalizeCloudBaseUrl('groq', cleaned);
    return `${base}/chat/completions`;
  }
  if (/\/chat\/completions$/i.test(cleaned)) {
    return cleaned;
  }
  const base = normalizeCloudBaseUrl(provider, cleaned);
  return `${base}/chat/completions`;
}

function extractJsonErrorMessage(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed) return '';
  try {
    const parsed = JSON.parse(trimmed);
    const msg =
      parsed?.error?.message ||
      parsed?.message ||
      parsed?.detail ||
      (typeof parsed?.error === 'string' ? parsed.error : '');
    if (typeof msg === 'string' && msg.trim()) {
      return msg.trim();
    }
  } catch {
    // Not JSON
  }
  return trimmed.replace(/[{}\[\]"]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
}

export function formatHumanAIError(
  status: number | null,
  rawText: string,
  provider: keyof typeof CLOUD_PROVIDER_DEFAULTS | 'local',
  lang: Language
): string {
  const cleanDetail = extractJsonErrorMessage(rawText);
  const lower = `${rawText} ${cleanDetail}`.toLowerCase();

  if (provider === 'local') {
    if (lang === 'fr') {
      return `Serveur IA local inaccessible${status ? ` (HTTP ${status})` : ''}. Vérifiez qu’Ollama ou LM Studio est bien lancé.`;
    }
    if (lang === 'zh') {
      return `无法连接本地 AI 服务${status ? ` (HTTP ${status})` : ''}，请确认 Ollama 或 LM Studio 正在运行。`;
    }
    return `Local AI server unreachable${status ? ` (HTTP ${status})` : ''}. Make sure Ollama or LM Studio is running.`;
  }

  const info = CLOUD_PROVIDER_DEFAULTS[provider] ?? CLOUD_PROVIDER_DEFAULTS.custom;
  const providerName = info.shortName;
  const prefixHint = info.keyHint;

  const isAuthError =
    status === 401 ||
    status === 403 ||
    lower.includes('invalid api key') ||
    lower.includes('invalid_api_key') ||
    lower.includes('incorrect api key') ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('unauthorized');

  if (isAuthError) {
    if (lang === 'fr') {
      return `Clé API ${providerName} invalide (${status ?? 401}) : vérifiez qu’elle commence par ${prefixHint} et qu’elle ne contient pas d’espace.`;
    }
    if (lang === 'zh') {
      return `${providerName} API 密钥无效 (${status ?? 401})：请检查密钥是否以 ${prefixHint} 开头且不含空格。`;
    }
    return `Invalid ${providerName} API key (${status ?? 401}): check that it starts with ${prefixHint} and contains no spaces.`;
  }

  if (status === 404 || lower.includes('model_not_found') || lower.includes('does not exist')) {
    const detailSuffix = cleanDetail ? ` (${cleanDetail})` : '';
    if (lang === 'fr') {
      return `Modèle ou adresse introuvable sur ${providerName} (404). Vérifiez le nom du modèle et l’URL de l’endpoint.${detailSuffix}`;
    }
    if (lang === 'zh') {
      return `在 ${providerName} 未找到模型或接口 (404)，请检查模型名称与接口地址。${detailSuffix}`;
    }
    return `Model or endpoint not found on ${providerName} (404). Check the model ID and endpoint URL.${detailSuffix}`;
  }

  if (status === 429 || lower.includes('rate limit') || lower.includes('quota')) {
    if (lang === 'fr') {
      return `Limite de requêtes atteinte sur ${providerName} (429). Patientez quelques secondes avant de réessayer.`;
    }
    if (lang === 'zh') {
      return `${providerName} 请求频率或配额已达上限 (429)，请稍后再试。`;
    }
    return `Rate limit or quota reached on ${providerName} (429). Please wait a moment and try again.`;
  }

  if (status === null && (lower.includes('failed to fetch') || lower.includes('networkerror'))) {
    if (lang === 'fr') {
      return `Impossible de joindre ${providerName}. Vérifiez votre connexion Internet ou l’URL de l’endpoint.`;
    }
    if (lang === 'zh') {
      return `无法连接到 ${providerName}，请检查网络连接或接口地址。`;
    }
    return `Could not reach ${providerName}. Check your internet connection or endpoint URL.`;
  }

  if (lang === 'fr') {
    return `${providerName}${status ? ` (${status})` : ''} : ${cleanDetail || 'Erreur de connexion.'}`;
  }
  if (lang === 'zh') {
    return `${providerName}${status ? ` (${status})` : ''}：${cleanDetail || '连接失败。'}`;
  }
  return `${providerName}${status ? ` (${status})` : ''}: ${cleanDetail || 'Connection error.'}`;
}

export async function detectLocalModels(
  provider: 'ollama' | 'lmstudio',
  endpoint: string
): Promise<{ ok: boolean; models: string[]; error?: string }> {
  const cleanUrl = endpoint.replace(/\/+$/, '');
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);

    if (provider === 'ollama') {
      const res = await fetch(`${cleanUrl}/api/tags`, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const models = Array.isArray(data?.models)
        ? data.models.map((m: { name?: string }) => m.name).filter(Boolean)
        : [];
      return { ok: true, models };
    } else {
      const res = await fetch(`${cleanUrl}/v1/models`, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const models = Array.isArray(data?.data)
        ? data.data.map((m: { id?: string }) => m.id).filter(Boolean)
        : [];
      return { ok: true, models };
    }
  } catch (err) {
    return {
      ok: false,
      models: [],
      error: err instanceof Error ? err.message : 'Unreachable',
    };
  }
}

function buildInstruction(action: AIQuickAction, lang: Language, text: string): string {
  const langName = lang === 'fr' ? 'français' : lang === 'zh' ? '中文' : 'English';
  switch (action) {
    case 'rephrase':
      return `Rephrase the following text in ${langName} with clearer, more elegant editorial phrasing. Preserve the exact meaning. Return ONLY the improved text, without quotes or preamble.\n\nText:\n${text}`;
    case 'summarize':
      return `Summarize the following text concisely in ${langName} in 2 to 4 clear sentences. Return ONLY the summary.\n\nText:\n${text}`;
    case 'cornell':
      return `Convert the following text into a structured Cornell study note in ${langName}. Respond strictly as a JSON object with keys "leftTitle", "leftContent", "rightTitle", "rightContent". "leftContent" should hold 3-5 concise cue questions or keywords separated by newlines; "rightContent" should hold clear structured notes.\n\nText:\n${text}`;
    case 'proofread':
      return `Correct all spelling, grammar, and punctuation errors in the following text in ${langName}, keeping the author's tone intact. Return ONLY the corrected text.\n\nText:\n${text}`;
  }
}

export async function runRawPromptWithAI(
  config: AIConfig,
  systemPrompt: string,
  userPrompt: string,
  lang: Language = 'fr',
  maxTokens?: number
): Promise<string> {
  if (config.tier === 1) {
    throw new Error(
      lang === 'fr'
        ? 'L’Étage 1 (Code Local sans IA) est actif.'
        : lang === 'zh'
        ? '当前处于第 1 阶（本地代码模式）。'
        : 'Tier 1 (Local Code) is active.'
    );
  }

  if (config.tier === 2) {
    const cleanUrl = config.localEndpoint.trim().replace(/\/+$/, '');
    try {
      if (config.localProvider === 'ollama') {
        const res = await fetch(`${cleanUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: config.localModel.trim() || 'llama3.2',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            stream: false,
          }),
        });
        if (!res.ok) {
          throw new Error(formatHumanAIError(res.status, await res.text(), 'local', lang));
        }
        const data = await res.json();
        return (data.message?.content || data.response || '').trim();
      } else {
        const res = await fetch(`${cleanUrl}/v1/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: config.localModel.trim() || 'local-model',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.4,
          }),
        });
        if (!res.ok) {
          throw new Error(formatHumanAIError(res.status, await res.text(), 'local', lang));
        }
        const data = await res.json();
        return (data.choices?.[0]?.message?.content || '').trim();
      }
    } catch (err) {
      if (err instanceof Error && !err.message.includes('Failed to fetch')) {
        throw err;
      }
      throw new Error(
        formatHumanAIError(null, err instanceof Error ? err.message : '', 'local', lang)
      );
    }
  }

  const apiKey = config.cloudApiKey.trim();
  const provider = config.cloudProvider;
  const hint = CLOUD_PROVIDER_DEFAULTS[provider]?.keyHint ?? 'sk-...';

  if (!apiKey) {
    throw new Error(
      lang === 'fr'
        ? `Clé API manquante. Collez une clé valide (${hint}).`
        : lang === 'zh'
        ? `缺少 API 密钥，请粘贴有效密钥 (${hint})。`
        : `API key is missing. Paste a valid key (${hint}).`
    );
  }

  const baseUrl = normalizeCloudBaseUrl(provider, config.cloudBaseUrl);
  const model = config.cloudModel.trim() || CLOUD_PROVIDER_DEFAULTS[provider].model;

  try {
    if (provider === 'gemini') {
      const res = await fetch(
        `${baseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ parts: [{ text: userPrompt }] }],
            ...(maxTokens ? { generationConfig: { maxOutputTokens: maxTokens } } : {}),
          }),
        }
      );
      if (!res.ok) {
        const errText = await res.text();
        const err = new Error(formatHumanAIError(res.status, errText, provider, lang));
        (err as Error & { status?: number }).status = res.status;
        throw err;
      }
      const data = await res.json();
      const out = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return out.trim();
    }

    if (provider === 'claude') {
      const res = await fetch(`${baseUrl}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens ?? 1400,
          system: systemPrompt,
          messages: [{ role: 'user', content: userPrompt }],
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        const err = new Error(formatHumanAIError(res.status, errText, provider, lang));
        (err as Error & { status?: number }).status = res.status;
        throw err;
      }
      const data = await res.json();
      const out = data?.content?.[0]?.text || '';
      return out.trim();
    }

    const endpointUrl = resolveChatCompletionsUrl(provider, config.cloudBaseUrl);
    const res = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.4,
        ...(maxTokens ? { max_tokens: maxTokens } : {}),
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      const err = new Error(formatHumanAIError(res.status, errText, provider, lang));
      (err as Error & { status?: number }).status = res.status;
      throw err;
    }
    const data = await res.json();
    return (data?.choices?.[0]?.message?.content || '').trim();
  } catch (err) {
    if (err instanceof Error && (err as Error & { status?: number }).status) {
      throw err;
    }
    const msg = err instanceof Error ? err.message : '';
    if (msg.toLowerCase().includes('failed to fetch') || msg.toLowerCase().includes('network')) {
      throw new Error(formatHumanAIError(null, msg, provider, lang));
    }
    throw err;
  }
}

export async function validateCloudApiKey(
  config: AIConfig,
  lang: Language
): Promise<{ ok: boolean; status?: number; message: string }> {
  const provider = config.cloudProvider;
  const apiKey = config.cloudApiKey.trim();
  const hint = CLOUD_PROVIDER_DEFAULTS[provider]?.keyHint ?? 'sk-...';

  if (!apiKey) {
    return {
      ok: false,
      message:
        lang === 'fr'
          ? `Clé API manquante. Collez une clé valide (${hint}).`
          : lang === 'zh'
          ? `缺少 API 密钥，请粘贴有效密钥 (${hint})。`
          : `API key is missing. Paste a valid key (${hint}).`,
    };
  }

  const baseUrl = normalizeCloudBaseUrl(provider, config.cloudBaseUrl);
  const model = config.cloudModel.trim() || CLOUD_PROVIDER_DEFAULTS[provider].model;

  try {
    if (provider === 'gemini') {
      const res = await fetch(
        `${baseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'hi' }] }],
            generationConfig: { maxOutputTokens: 5 },
          }),
        }
      );
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          message: formatHumanAIError(res.status, await res.text(), provider, lang),
        };
      }
    } else if (provider === 'claude') {
      const res = await fetch(`${baseUrl}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model,
          max_tokens: 5,
          messages: [{ role: 'user', content: 'hi' }],
        }),
      });
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          message: formatHumanAIError(res.status, await res.text(), provider, lang),
        };
      }
    } else {
      const endpointUrl = resolveChatCompletionsUrl(provider, config.cloudBaseUrl);
      const res = await fetch(endpointUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: 'hi' }],
          max_tokens: 5,
        }),
      });
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          message: formatHumanAIError(res.status, await res.text(), provider, lang),
        };
      }
    }

    return {
      ok: true,
      status: 200,
      message:
        lang === 'fr'
          ? 'Clé valide et connectée'
          : lang === 'zh'
          ? '密钥有效并已连接'
          : 'Valid key & connected',
    };
  } catch (err) {
    const status = (err as Error & { status?: number })?.status;
    return {
      ok: false,
      status,
      message:
        err instanceof Error && !err.message.toLowerCase().includes('failed to fetch')
          ? err.message
          : formatHumanAIError(null, err instanceof Error ? err.message : '', provider, lang),
    };
  }
}

export async function runAIQuickAction(
  config: AIConfig,
  action: AIQuickAction,
  inputText: string,
  lang: Language
): Promise<string> {
  const prompt = buildInstruction(action, lang, inputText);
  return runRawPromptWithAI(
    config,
    'You are Mozart, an intelligent editorial assistant inside Orchestra / Partition.',
    prompt,
    lang
  );
}

export async function runSelectionAIAction(
  config: AIConfig,
  action: MozartSelectionAIAction,
  selectedText: string,
  lang: Language,
  options?: { targetLang?: Language; customInstruction?: string }
): Promise<string> {
  const sourceLangName = lang === 'fr' ? 'French' : lang === 'zh' ? 'Chinese (Simplified)' : 'English';
  const targetLangCode = options?.targetLang ?? (lang === 'fr' ? 'en' : 'fr');
  const targetLangName =
    targetLangCode === 'fr' ? 'French' : targetLangCode === 'zh' ? 'Chinese (Simplified)' : 'English';

  let taskPrompt = '';
  switch (action) {
    case 'rephrase':
      taskPrompt = `Rephrase the selected excerpt in ${sourceLangName} with cleaner, sharper editorial prose while keeping the exact meaning. Return ONLY the rewritten text, with no quotes or commentary.`;
      break;
    case 'shorten':
      taskPrompt = `Shorten and condense the selected excerpt in ${sourceLangName} by ~40% while keeping every key fact. Return ONLY the shortened text.`;
      break;
    case 'expand':
      taskPrompt = `Develop and enrich the selected excerpt in ${sourceLangName} with clear detail and smooth transitions (~2x length). Return ONLY the expanded text.`;
      break;
    case 'proofread':
      taskPrompt = `Fix all spelling, grammar, and punctuation errors in the selected excerpt in ${sourceLangName} without altering the voice. Return ONLY the corrected text.`;
      break;
    case 'translate':
      taskPrompt = `Translate the selected excerpt accurately into ${targetLangName}. Return ONLY the translated text.`;
      break;
    case 'custom':
      taskPrompt = `Follow this exact instruction from the user for the selected excerpt (respond in ${sourceLangName} unless instructed otherwise). Return ONLY the resulting replacement text, without preamble.\nInstruction: ${
        options?.customInstruction || 'Improve clarity'
      }`;
      break;
  }

  return runRawPromptWithAI(
    config,
    'You are Mozart inside Orchestra / Partition. Always output strictly the replacement text with no markdown fences or introductory chatter.',
    `${taskPrompt}\n\nSelected text:\n${selectedText}`,
    lang
  );
}

export type MozartDocOperation =
  | { type: 'updateSettings'; patch: Partial<DocumentSettings> }
  | { type: 'replaceTitle'; title?: string; subtitle?: string }
  | {
      type: 'addBlock';
      blockType: BlockType;
      content?: string;
      level?: 1 | 2 | 3;
      calloutVariant?: CalloutVariant;
      calloutTitle?: string;
      items?: string[];
      headers?: string[];
      rows?: string[][];
      afterIndex?: number;
    }
  | {
      type: 'updateBlock';
      index: number;
      content?: string;
      items?: string[];
      calloutTitle?: string;
      attribution?: string;
    }
  | {
      type: 'transformBlock';
      index: number;
      targetType: 'heading' | 'paragraph' | 'callout' | 'quote' | 'list' | 'table';
    }
  | { type: 'deleteBlock'; index: number };

export async function runMozartDocumentAI(
  config: AIConfig,
  doc: PartitionDocument | null,
  userPrompt: string,
  lang: Language
): Promise<{ reply: string; operations?: MozartDocOperation[] }> {
  const responseLang = lang === 'fr' ? 'French' : lang === 'zh' ? 'Chinese' : 'English';

  const docContext = doc
    ? JSON.stringify({
        title: doc.title,
        subtitle: doc.subtitle,
        settings: {
          stylePreset: doc.settings.stylePreset,
          fontFamily: doc.settings.fontFamily,
          layoutColumns: doc.settings.layoutColumns ?? 1,
          customHeadingHex: doc.settings.customHeadingHex ?? null,
          customAccentHex: doc.settings.customAccentHex ?? null,
        },
        blocks: doc.blocks.slice(0, 25).map((b, index) => ({
          index,
          type: b.type,
          text:
            b.type === 'list'
              ? (b.items ?? []).join(' | ')
              : b.type === 'table'
              ? `${(b.headers ?? []).join(', ')} (${(b.rows ?? []).length} rows)`
              : (b.content || b.rightContent || '').replace(/<[^>]+>/g, '').slice(0, 200),
        })),
      })
    : 'null';

  const systemPrompt = `You are Mozart, the active document agent inside Orchestra / Partition.
Respond in ${responseLang}.
If the user asks to modify the active document (change colors, columns, fonts, margins, rewrite/transform/delete a block, or insert a new heading/paragraph/table/callout/list/quote), respond STRICTLY with a JSON object of shape:
{
  "reply": "Short confirmation in ${responseLang}",
  "operations": [
    // Allowed operation objects:
    // {"type":"updateSettings","patch":{"customHeadingHex":"#D4AF37","layoutColumns":2,"fontFamily":"serif"}}
    // {"type":"replaceTitle","title":"...","subtitle":"..."}
    // {"type":"addBlock","blockType":"table","headers":["Col 1","Col 2","Col 3"],"rows":[["...","...","..."]]}
    // {"type":"addBlock","blockType":"callout","calloutVariant":"definition|tip|alert|formula","calloutTitle":"...","content":"..."}
    // {"type":"addBlock","blockType":"heading|paragraph|quote|list","content":"...","items":["..."],"level":2}
    // {"type":"updateBlock","index":0,"content":"..."}
    // {"type":"transformBlock","index":1,"targetType":"list|callout|quote|heading|table|paragraph"}
    // {"type":"deleteBlock","index":2}
  ]
}
If the user is only asking a question, you may reply concisely in plain text or JSON with empty operations.
Active document context:
${docContext}`;

  const raw = await runRawPromptWithAI(config, systemPrompt, userPrompt, lang);

  // Try extracting structured JSON operations if present
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      if (parsed && typeof parsed.reply === 'string') {
        return {
          reply: parsed.reply,
          operations: Array.isArray(parsed.operations) ? parsed.operations : undefined,
        };
      }
    } catch {
      // Fallback to raw reply
    }
  }

  return { reply: raw || '…' };
}

