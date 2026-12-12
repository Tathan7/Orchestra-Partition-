import React, { useEffect, useRef, useState } from 'react';
import { TranslationSchema } from '../i18n/translations';
import { PartitionDocument } from '../types/partition';

export interface PartitionSDKInterface {
  listDocs: () => { id: string; title: string; blocks: number }[];
  getActiveDoc: () => PartitionDocument | null;
  createDoc: (title: string, preset?: PartitionDocument['settings']['stylePreset']) => string;
  addBlock: (
    type: PartitionDocument['blocks'][number]['type'],
    content?: string
  ) => string;
  updateBlock: (
    indexOrId: number | string,
    patch: Partial<PartitionDocument['blocks'][number]>
  ) => boolean;
  setTheme: (mode: 'night' | 'paper') => void;
  setStyle: (patch: Partial<PartitionDocument['settings']>) => void;
  injectCSS: (css: string) => void;
  clearCSS: () => void;
  exportActive: () => boolean;
}

declare global {
  interface Window {
    PartitionSDK?: PartitionSDKInterface;
  }
}

interface TerminalEntry {
  id: number;
  kind: 'cmd' | 'out' | 'err';
  text: string;
}

interface MacTerminalProps {
  isOpen: boolean;
  onClose: () => void;
  sdk: PartitionSDKInterface;
  t: TranslationSchema;
}

export const MacTerminal: React.FC<MacTerminalProps> = ({ isOpen, onClose, sdk, t }) => {
  const [entries, setEntries] = useState<TerminalEntry[]>([
    { id: 1, kind: 'out', text: t.terminal.welcome },
    { id: 2, kind: 'out', text: t.terminal.hint },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [minimized, setMinimized] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && !minimized) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen, minimized]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [entries]);

  if (!isOpen) return null;

  const pushEntry = (kind: TerminalEntry['kind'], text: string) => {
    setEntries((prev) => [...prev, { id: Date.now() + Math.random(), kind, text }]);
  };

  const executeLine = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    pushEntry('cmd', `${t.terminal.prompt} ${trimmed}`);
    setHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    setHistIdx(-1);

    const lower = trimmed.toLowerCase();

    if (lower === 'clear') {
      setEntries([{ id: Date.now(), kind: 'out', text: t.terminal.cleared }]);
      return;
    }

    if (lower === 'help') {
      pushEntry(
        'out',
        [
          'Built-in commands:',
          '  help     Show available commands and PartitionSDK examples',
          '  ls       List local documents in your library',
          '  export   Download active document as .partition JSON',
          '  reset    Clear custom CSS injected via PartitionSDK',
          '  clear    Clear terminal buffer',
          '',
          'JavaScript SDK (PartitionSDK):',
          '  PartitionSDK.listDocs()',
          '  PartitionSDK.setTheme("paper" | "night")',
          '  PartitionSDK.setStyle({ fontFamily: "serif", fontSize: 18 })',
          '  PartitionSDK.addBlock("callout", "Note via terminal")',
          '  PartitionSDK.injectCSS("#partition-document-sheet { letter-spacing: 0.01em; }")',
        ].join('\n')
      );
      return;
    }

    if (lower === 'ls') {
      const list = sdk.listDocs();
      const lines = list.map(
        (d, i) => `  ${String(i + 1).padStart(2, '0')}  ${d.title}  (${d.blocks} blocks)  [${d.id}]`
      );
      pushEntry('out', lines.join('\n') || '  (empty)');
      return;
    }

    if (lower === 'export') {
      const ok = sdk.exportActive();
      pushEntry('out', ok ? t.terminal.exported : t.terminal.noActiveDoc);
      return;
    }

    if (lower === 'reset') {
      sdk.clearCSS();
      pushEntry('out', t.terminal.resetDone);
      return;
    }

    // Evaluate local JS expression with PartitionSDK
    try {
      const fn = new Function('PartitionSDK', 'sdk', `"use strict"; return (${trimmed});`);
      let result: unknown;
      try {
        result = fn(sdk, sdk);
      } catch {
        // Fallback for multi-statement JS blocks without return
        const stmtFn = new Function('PartitionSDK', 'sdk', `"use strict"; ${trimmed}`);
        result = stmtFn(sdk, sdk);
      }
      if (result !== undefined) {
        const formatted =
          typeof result === 'string' ? result : JSON.stringify(result, null, 2);
        pushEntry('out', formatted);
      } else {
        pushEntry('out', '✓');
      }
    } catch (err) {
      pushEntry('err', err instanceof Error ? err.message : String(err));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = input;
      setInput('');
      executeLine(cmd);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <div
      className={`no-print fixed z-50 transition-all duration-150 ${
        expanded
          ? 'inset-6'
          : 'bottom-5 left-5 w-[min(640px,calc(100vw-2.5rem))]'
      }`}
    >
      <div
        className="rounded-xl overflow-hidden border border-white/10 shadow-2xl flex flex-col"
        style={{
          backgroundColor: '#0D0E12',
          height: minimized ? 'auto' : expanded ? '100%' : '360px',
          fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
        }}
      >
        {/* Pure macOS Title Bar — 3 traffic lights, zero gimmick buttons */}
        <div className="px-4 py-2.5 flex items-center justify-between border-b border-white/8 select-none bg-[#12141A]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close terminal"
              className="w-3 h-3 rounded-full bg-[#FF5F56] hover:brightness-110 transition-all"
            />
            <button
              type="button"
              onClick={() => setMinimized((m) => !m)}
              aria-label="Minimize terminal"
              className="w-3 h-3 rounded-full bg-[#FFBD2E] hover:brightness-110 transition-all"
            />
            <button
              type="button"
              onClick={() => {
                setMinimized(false);
                setExpanded((x) => !x);
              }}
              aria-label="Expand terminal"
              className="w-3 h-3 rounded-full bg-[#27C93F] hover:brightness-110 transition-all"
            />
          </div>
          <span className="text-[11px] text-[#8E96A6] truncate">{t.terminal.title}</span>
          <div className="w-12" />
        </div>

        {/* Console Body */}
        {!minimized && (
          <div
            ref={scrollRef}
            onClick={() => inputRef.current?.focus()}
            className="flex-1 overflow-y-auto p-4 text-xs leading-relaxed text-[#D8DEE9] cursor-text space-y-1.5"
          >
            {entries.map((entry) => (
              <pre
                key={entry.id}
                className={`whitespace-pre-wrap break-words font-mono ${
                  entry.kind === 'cmd'
                    ? 'text-[#E8ECF4]'
                    : entry.kind === 'err'
                    ? 'text-[#F87171]'
                    : 'text-[#94A3B8]'
                }`}
              >
                {entry.text}
              </pre>
            ))}

            <div className="flex items-center gap-2 pt-1">
              <span className="text-[#7AA2F7] shrink-0 select-none">
                {t.terminal.prompt}
              </span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                autoComplete="off"
                className="flex-1 bg-transparent outline-none text-[#E8ECF4] caret-[#7AA2F7]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
