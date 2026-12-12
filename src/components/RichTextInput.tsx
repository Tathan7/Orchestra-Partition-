import React, { useEffect, useRef, useState } from 'react';
import { Bold, Code, Highlighter, Italic } from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';

interface RichTextInputProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  accentHex: string;
  t: TranslationSchema;
}

export const RichTextInput: React.FC<RichTextInputProps> = ({
  value,
  onChange,
  placeholder,
  className = '',
  style,
  accentHex,
  t,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);

  // Sync external value changes only when not actively typing inside this element
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (document.activeElement !== el && el.innerHTML !== value) {
      el.innerHTML = value || '';
    }
  }, [value]);

  const applyFormat = (cmd: 'bold' | 'italic' | 'code' | 'highlight') => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();

    if (cmd === 'bold') {
      document.execCommand('bold', false);
    } else if (cmd === 'italic') {
      document.execCommand('italic', false);
    } else if (cmd === 'code') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
        const text = sel.toString();
        document.execCommand(
          'insertHTML',
          false,
          `<code class="px-1.5 py-0.5 rounded text-[0.88em] font-mono bg-black/10 dark:bg-white/10">${text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')}</code>`
        );
      }
    } else if (cmd === 'highlight') {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
        const text = sel.toString();
        document.execCommand(
          'insertHTML',
          false,
          `<mark style="background-color:${accentHex}28;color:inherit;padding:0 3px;border-radius:3px;">${text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')}</mark>`
        );
      }
    }
    onChange(el.innerHTML);
  };

  return (
    <div className="relative group/rich">
      {focused && (
        <div
          className="no-print flex items-center gap-0.5 mb-1.5 w-fit px-1.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--panel-bg)]"
          onMouseDown={(e) => e.preventDefault()}
        >
          <button
            type="button"
            title={t.editor.formatting.bold}
            onClick={() => applyFormat('bold')}
            className="p-1.5 rounded hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title={t.editor.formatting.italic}
            onClick={() => applyFormat('italic')}
            className="p-1.5 rounded hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title={t.editor.formatting.code}
            onClick={() => applyFormat('code')}
            className="p-1.5 rounded hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Code className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title={t.editor.formatting.highlight}
            onClick={() => applyFormat('highlight')}
            className="p-1.5 rounded hover:bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Highlighter className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          setFocused(false);
          onChange(e.currentTarget.innerHTML);
        }}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        style={style}
        className={`outline-none whitespace-pre-wrap break-words ${className}`}
      />
    </div>
  );
};
