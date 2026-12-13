import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronRight,
  Copy,
  FileText,
  Folder,
  FolderPlus,
  MoreHorizontal,
  PanelLeftClose,
  Pencil,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMagneticGlass } from '../hooks/useMagneticGlass';
import { TranslationSchema } from '../i18n/translations';
import { AITier, PartitionDocument, PartitionFolder } from '../types/partition';

interface LibrarySidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  folders: PartitionFolder[];
  documents: PartitionDocument[];
  activeDocumentId: string | null;
  aiTier: AITier;
  t: TranslationSchema;
  onSelectDocument: (id: string) => void;
  onOpenImport: () => void;
  onOpenConverter?: () => void;
  onCreateFolder: (name: string) => void;
  onToggleFolder: (id: string) => void;
  onRenameDocument: (id: string, newTitle: string) => void;
  onDuplicateDocument: (id: string) => void;
  onDeleteDocument: (id: string) => void;
  onMoveDocument: (id: string, folderId: string | null) => void;
  onDeleteFolder: (id: string) => void;
}

export const LibrarySidebar: React.FC<LibrarySidebarProps> = ({
  isOpen,
  onToggle,
  folders,
  documents,
  activeDocumentId,
  aiTier,
  t,
  onSelectDocument,
  onOpenImport,
  onOpenConverter,
  onCreateFolder,
  onToggleFolder,
  onRenameDocument,
  onDuplicateDocument,
  onDeleteDocument,
  onMoveDocument,
  onDeleteFolder,
}) => {
  const [search, setSearch] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [folderNameInput, setFolderNameInput] = useState('');
  const [menuDocId, setMenuDocId] = useState<string | null>(null);
  const [renamingDocId, setRenamingDocId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const { ref: sidebarRef, glassHandlers } = useMagneticGlass<HTMLElement>({
    tilt: false,
  });

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q)
    );
  }, [documents, search]);

  const unfiledDocs = filteredDocs.filter((d) => !d.folderId);

  if (!isOpen) return null;

  const handleFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = folderNameInput.trim();
    if (trimmed) {
      onCreateFolder(trimmed);
      setFolderNameInput('');
      setCreatingFolder(false);
    }
  };

  const startRename = (doc: PartitionDocument) => {
    setRenamingDocId(doc.id);
    setRenameValue(doc.title);
    setMenuDocId(null);
  };

  const commitRename = (id: string) => {
    const trimmed = renameValue.trim();
    if (trimmed) {
      onRenameDocument(id, trimmed);
    }
    setRenamingDocId(null);
  };

  const aiLabel =
    aiTier === 1 ? t.status.aiOff : aiTier === 2 ? t.status.aiLocal : t.status.aiByok;

  const renderDocRow = (doc: PartitionDocument, indented = false) => {
    const isActive = doc.id === activeDocumentId;
    const isRenaming = renamingDocId === doc.id;
    const isMenuOpen = menuDocId === doc.id;

    return (
      <div
        key={doc.id}
        className={`group relative flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs transition-all duration-200 ${
          indented ? 'ml-3.5' : ''
        } ${
          isActive
            ? 'bg-[var(--ui-accent-tint)] text-[var(--text-primary)] font-medium border border-[var(--ui-accent)]/30'
            : 'text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] border border-transparent'
        }`}
      >
        {isRenaming ? (
          <input
            type="text"
            autoFocus
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={() => commitRename(doc.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename(doc.id);
              if (e.key === 'Escape') setRenamingDocId(null);
            }}
            className="w-full bg-[var(--sheet-bg)] border border-[var(--ui-accent)]/40 rounded-lg px-2 py-0.5 text-xs outline-none text-[var(--text-primary)]"
          />
        ) : (
          <button
            type="button"
            onClick={() => onSelectDocument(doc.id)}
            className="flex items-center gap-2 flex-1 min-w-0 text-left"
          >
            <FileText
              className="w-3.5 h-3.5 shrink-0"
              style={isActive ? { color: 'var(--ui-accent)' } : undefined}
            />
            <span className="truncate">{doc.title || t.editor.untitled}</span>
          </button>
        )}

        {!isRenaming && (
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuDocId(isMenuOpen ? null : doc.id);
              }}
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--text-subtle)] hover:text-[var(--text-primary)] transition-opacity"
              aria-label="Document actions"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>

            {isMenuOpen && (
              <div
                className="glass-capsule absolute right-0 mt-1 w-44 z-30 rounded-xl py-1 text-xs"
                onMouseLeave={() => setMenuDocId(null)}
              >
                <button
                  type="button"
                  onClick={() => startRename(doc)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--surface-hover)] text-[var(--text-primary)]"
                >
                  <Pencil className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>{t.library.rename}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDuplicateDocument(doc.id);
                    setMenuDocId(null);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--surface-hover)] text-[var(--text-primary)]"
                >
                  <Copy className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>{t.library.duplicate}</span>
                </button>

                {folders.length > 0 && (
                  <div className="border-t border-[var(--border-hairline)] my-1 pt-1">
                    <div className="px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-[var(--text-subtle)]">
                      {t.library.moveToFolder}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onMoveDocument(doc.id, null);
                        setMenuDocId(null);
                      }}
                      className="w-full text-left px-3 py-1 hover:bg-[var(--surface-hover)] text-[var(--text-muted)] truncate"
                    >
                      {t.library.noFolder}
                    </button>
                    {folders.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          onMoveDocument(doc.id, f.id);
                          setMenuDocId(null);
                        }}
                        className="w-full text-left px-3 py-1 hover:bg-[var(--surface-hover)] text-[var(--text-primary)] truncate"
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="border-t border-[var(--border-hairline)] mt-1 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteDocument(doc.id);
                      setMenuDocId(null);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-[var(--surface-hover)] text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.library.delete}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      ref={sidebarRef}
      {...glassHandlers}
      className="no-print glass-capsule magnetic-glass panel-enter-left w-64 shrink-0 rounded-2xl flex flex-col h-full select-none overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[var(--text-muted)]">
            {t.library.title}
          </span>
          <span className="font-mono text-[11px] text-[var(--text-subtle)] tabular-nums">
            {documents.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title={t.library.newFolder}
            onClick={() => setCreatingFolder((v) => !v)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title={t.library.collapse}
            onClick={onToggle}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Search + Import Action */}
      <div className="p-3 border-b border-[var(--border-hairline)] space-y-2">
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus-within:border-[var(--ui-accent)]/50 transition-colors">
          <Search className="w-3.5 h-3.5 text-[var(--text-subtle)] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.library.searchPlaceholder}
            className="w-full bg-transparent outline-none text-xs text-[var(--text-primary)] placeholder:text-[var(--text-subtle)]"
          />
        </div>

        <div className={onOpenConverter ? 'grid grid-cols-2 gap-1.5' : ''}>
          <button
            type="button"
            onClick={onOpenImport}
            className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--border-hairline)] hover:border-[var(--ui-accent)]/40 hover:bg-[var(--ui-accent-tint)] text-xs font-medium text-[var(--text-primary)] transition-all duration-200"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ui-accent)' }} />
            <span className="truncate">{t.library.importBtn}</span>
          </button>

          {onOpenConverter && (
            <button
              type="button"
              onClick={onOpenConverter}
              className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--border-hairline)] hover:border-[var(--ui-accent)]/40 hover:bg-[var(--ui-accent-tint)] text-xs font-medium text-[var(--text-primary)] transition-all duration-200"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ui-accent)' }} />
              <span className="truncate">{t.library.convertBtn.replace(/^⇄\s*/, '')}</span>
            </button>
          )}
        </div>
      </div>

      {/* New Folder Input */}
      {creatingFolder && (
        <form onSubmit={handleFolderSubmit} className="px-3 py-2 border-b border-[var(--border-hairline)]">
          <input
            type="text"
            autoFocus
            value={folderNameInput}
            onChange={(e) => setFolderNameInput(e.target.value)}
            placeholder={t.library.newFolderPlaceholder}
            onBlur={() => {
              if (!folderNameInput.trim()) setCreatingFolder(false);
            }}
            className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--ui-accent)]/50 bg-[var(--surface-hover)] text-xs outline-none text-[var(--text-primary)]"
          />
        </form>
      )}

      {/* Document Tree */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3">
        {filteredDocs.length === 0 ? (
          <p className="px-3 py-8 text-xs text-[var(--text-subtle)] text-center leading-relaxed">
            {search ? t.library.emptySearch : t.library.emptyLibrary}
          </p>
        ) : (
          <>
            {folders.map((folder) => {
              const folderDocs = filteredDocs.filter((d) => d.folderId === folder.id);
              const expanded = search.trim() ? true : folder.isExpanded !== false;
              return (
                <div key={folder.id} className="space-y-0.5">
                  <div className="group flex items-center justify-between px-2 py-1 rounded-lg hover:bg-[var(--surface-hover)]">
                    <button
                      type="button"
                      onClick={() => onToggleFolder(folder.id)}
                      className="flex items-center gap-1.5 flex-1 min-w-0 text-left text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {expanded ? (
                        <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <Folder className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{folder.name}</span>
                      <span className="font-mono text-[11px] text-[var(--text-subtle)] tabular-nums ml-auto pr-1">
                        {folderDocs.length}
                      </span>
                    </button>
                    <button
                      type="button"
                      title={t.library.delete}
                      onClick={() => onDeleteFolder(folder.id)}
                      className="opacity-0 group-hover:opacity-100 p-0.5 text-[var(--text-subtle)] hover:text-rose-400"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                  {expanded && (
                    <div className="space-y-0.5">
                      {folderDocs.map((d) => renderDocRow(d, true))}
                    </div>
                  )}
                </div>
              );
            })}

            {unfiledDocs.length > 0 && (
              <div className="space-y-0.5">
                {folders.length > 0 && (
                  <div className="px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-medium text-[var(--text-subtle)]">
                    {t.library.unfiled}
                  </div>
                )}
                {unfiledDocs.map((d) => renderDocRow(d, false))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Quiet Local & AI State Footer (Maestro OS DNA) */}
      <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="w-1.5 h-1.5 rounded-full"
            style={{
              backgroundColor: 'var(--ui-accent)',
              boxShadow: '0 0 8px var(--ui-accent)',
            }}
          />
          <span>{t.status.localAuto}</span>
        </span>
        <span className="text-[var(--text-subtle)]">{aiLabel}</span>
      </div>
    </aside>
  );
};
