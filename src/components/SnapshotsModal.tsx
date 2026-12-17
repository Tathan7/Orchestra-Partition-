import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  GitCompare,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { TranslationSchema } from '../i18n/translations';
import { DocumentSnapshot, PartitionBlock, PartitionDocument } from '../types/partition';
import { stripHtmlTags } from '../utils/mozartEngine';

interface SnapshotsModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDoc: PartitionDocument | null;
  snapshots: DocumentSnapshot[];
  t: TranslationSchema;
  onCreateSnapshot: (name: string) => void;
  onRestoreFullDocument: (snapshot: DocumentSnapshot) => void;
  onRestoreSingleBlock: (block: PartitionBlock, targetIndex: number) => void;
  onDeleteSnapshot: (snapshotId: string) => void;
}

function summarizeBlock(block: PartitionBlock): string {
  if (block.type === 'list') return (block.items ?? []).join(' • ');
  if (block.type === 'table') {
    const cols = block.headers?.join(' | ') ?? '';
    const rows = (block.rows ?? []).map((r) => r.join(' | ')).join(' / ');
    return `${cols} — ${rows}`;
  }
  if (block.type === 'columns') {
    return `${block.leftTitle || ''}: ${block.leftContent || ''} | ${block.rightTitle || ''}: ${
      block.rightContent || ''
    }`;
  }
  if (block.type === 'divider') return '———';
  if (block.type === 'quiz') {
    return `${block.quizTitle || 'QCM'} (${block.quizQuestions?.length ?? 0} Q)`;
  }
  if (block.type === 'code') {
    return `[${block.codeLanguage || 'code'}] ${block.codeFilename || ''}\n${(block.content ?? '').slice(0, 140)}`;
  }
  if (block.type === 'image') {
    return `[Image] ${block.imageCaption || block.imageAlt || ''}${block.imageNotes ? ` — ${block.imageNotes}` : ''}`;
  }
  return stripHtmlTags(block.content ?? '');
}

type DiffKind = 'same' | 'modified' | 'added' | 'removed';

interface DiffRow {
  key: string;
  status: DiffKind;
  snapBlock: PartitionBlock | null;
  currBlock: PartitionBlock | null;
  snapIndex: number;
}

export const SnapshotsModal: React.FC<SnapshotsModalProps> = ({
  isOpen,
  onClose,
  activeDoc,
  snapshots,
  t,
  onCreateSnapshot,
  onRestoreFullDocument,
  onRestoreSingleBlock,
  onDeleteSnapshot,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const docSnapshots = useMemo(
    () =>
      activeDoc
        ? snapshots.filter((s) => s.documentId === activeDoc.id)
        : [],
    [activeDoc, snapshots]
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedId((prev) =>
        prev && docSnapshots.some((s) => s.id === prev)
          ? prev
          : docSnapshots[0]?.id ?? null
      );
      setToast(null);
    }
  }, [isOpen, docSnapshots]);

  const selectedSnapshot = useMemo(
    () => docSnapshots.find((s) => s.id === selectedId) ?? docSnapshots[0] ?? null,
    [docSnapshots, selectedId]
  );

  const diffRows = useMemo<DiffRow[]>(() => {
    if (!activeDoc || !selectedSnapshot) return [];
    const snapBlocks = selectedSnapshot.document.blocks;
    const currBlocks = activeDoc.blocks;
    const currById = new Map<string, PartitionBlock>();
    currBlocks.forEach((b) => currById.set(b.id, b));
    const seenCurrIds = new Set<string>();

    const rows: DiffRow[] = snapBlocks.map((sb, idx) => {
      const match = currById.get(sb.id) ?? null;
      if (match) {
        seenCurrIds.add(match.id);
        const same = JSON.stringify(sb) === JSON.stringify(match);
        return {
          key: `snap-${sb.id}-${idx}`,
          status: same ? 'same' : 'modified',
          snapBlock: sb,
          currBlock: match,
          snapIndex: idx,
        };
      }
      return {
        key: `snap-${sb.id}-${idx}`,
        status: 'removed',
        snapBlock: sb,
        currBlock: null,
        snapIndex: idx,
      };
    });

    currBlocks.forEach((cb, idx) => {
      if (!seenCurrIds.has(cb.id)) {
        rows.push({
          key: `curr-${cb.id}-${idx}`,
          status: 'added',
          snapBlock: null,
          currBlock: cb,
          snapIndex: idx,
        });
      }
    });

    return rows;
  }, [activeDoc, selectedSnapshot]);

  if (!isOpen) return null;

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc) return;
    onCreateSnapshot(nameInput.trim());
    setNameInput('');
    showNotice(t.snapshots.createdToast);
  };

  const statusBadge = (status: DiffKind) => {
    switch (status) {
      case 'same':
        return (
          <span className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--surface-hover)] text-[var(--text-subtle)]">
            {t.snapshots.diffSame}
          </span>
        );
      case 'modified':
        return (
          <span className="text-[10px] px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30">
            {t.snapshots.diffModified}
          </span>
        );
      case 'added':
        return (
          <span className="text-[10px] px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            {t.snapshots.diffAdded}
          </span>
        );
      case 'removed':
        return (
          <span className="text-[10px] px-2 py-0.5 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30">
            {t.snapshots.diffRemoved}
          </span>
        );
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[3px] p-4"
      onClick={onClose}
    >
      <div
        className="glass-capsule w-full max-w-5xl h-[min(86vh,760px)] rounded-2xl flex flex-col overflow-hidden transition-all duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl border border-[var(--ui-accent)]/40 flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--ui-accent-tint)' }}
            >
              <Clock className="w-4 h-4 text-[var(--ui-accent)]" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {t.snapshots.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t.snapshots.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {toast && (
              <span className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!activeDoc ? (
          <div className="flex-1 flex items-center justify-center p-8 text-xs text-[var(--text-muted)]">
            {t.exportModal.noActiveDoc}
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Quick Create Bar */}
            <form
              onSubmit={handleCreate}
              className="px-6 py-3 border-b border-[var(--border-hairline)] flex flex-wrap items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={t.snapshots.namePlaceholder}
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus:border-[var(--ui-accent)]/50 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--ui-accent-btn-bg)',
                  color: 'var(--ui-accent-btn-text)',
                }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.snapshots.createBtn}</span>
              </button>
            </form>

            {/* Body Split: Snapshot Timeline List + Side-by-Side Comparison */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0">
              {/* Timeline List */}
              <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[var(--border-hairline)] overflow-y-auto p-4 space-y-2 max-h-56 md:max-h-none">
                {docSnapshots.length === 0 ? (
                  <p className="text-xs text-[var(--text-subtle)] p-2 leading-relaxed">
                    {t.snapshots.empty}
                  </p>
                ) : (
                  docSnapshots.map((snap) => {
                    const active = selectedSnapshot?.id === snap.id;
                    return (
                      <div
                        key={snap.id}
                        className={`group rounded-xl border p-3 transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)]'
                            : 'border-[var(--border-hairline)] bg-[var(--panel-bg)] hover:bg-[var(--surface-hover)]'
                        }`}
                        onClick={() => setSelectedId(snap.id)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                              {snap.name}
                            </div>
                            <div className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                              {new Date(snap.createdAt).toLocaleString()} · {snap.wordCount}{' '}
                              {t.snapshots.words}
                            </div>
                          </div>
                          <button
                            type="button"
                            title={t.snapshots.delete}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteSnapshot(snap.id);
                            }}
                            className="opacity-60 hover:opacity-100 p-1 rounded text-[var(--text-muted)] hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {snap.isAuto && (
                          <div className="mt-1.5 inline-block text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-hover)] text-[var(--ui-accent)]">
                            {t.snapshots.autoBadge}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Side-by-Side Diff Viewer */}
              <div className="md:col-span-8 overflow-y-auto p-5 space-y-4">
                {selectedSnapshot ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                        <GitCompare className="w-4 h-4 text-[var(--ui-accent)]" />
                        <span>{t.snapshots.compareTitle}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onRestoreFullDocument(selectedSnapshot);
                          showNotice(t.snapshots.restoredToast);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
                        style={{
                          backgroundColor: 'var(--ui-accent-btn-bg)',
                          color: 'var(--ui-accent-btn-text)',
                        }}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{t.snapshots.restoreAll}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--text-subtle)] px-1">
                      <div>
                        {t.snapshots.snapshotCol}: {selectedSnapshot.document.title}
                      </div>
                      <div>
                        {t.snapshots.currentCol}: {activeDoc.title}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      {diffRows.map((row) => (
                        <div
                          key={row.key}
                          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--panel-bg)] p-3 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono uppercase text-[var(--ui-accent)]">
                                {row.snapBlock?.type ?? row.currBlock?.type}
                              </span>
                              {statusBadge(row.status)}
                            </div>

                            {row.snapBlock && (row.status === 'modified' || row.status === 'removed') && (
                              <button
                                type="button"
                                onClick={() => {
                                  onRestoreSingleBlock(row.snapBlock!, row.snapIndex);
                                  showNotice(t.snapshots.restoredToast);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--ui-accent)]/40 bg-[var(--ui-accent-tint)] hover:border-[var(--ui-accent)] text-[11px] font-medium text-[var(--text-primary)] transition-colors"
                              >
                                <RotateCcw className="w-3 h-3 text-[var(--ui-accent)]" />
                                <span>{t.snapshots.restoreBlock}</span>
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div
                              className={`p-2.5 rounded-lg border border-[var(--border-hairline)] ${
                                row.status === 'removed'
                                  ? 'bg-rose-500/5 text-[var(--text-primary)]'
                                  : row.status === 'modified'
                                  ? 'bg-amber-500/5 text-[var(--text-primary)]'
                                  : 'bg-[var(--surface-hover)] text-[var(--text-muted)]'
                              }`}
                            >
                              {row.snapBlock ? (
                                <p className="leading-relaxed break-words">
                                  {summarizeBlock(row.snapBlock) || '—'}
                                </p>
                              ) : (
                                <span className="italic text-[var(--text-subtle)]">—</span>
                              )}
                            </div>

                            <div
                              className={`p-2.5 rounded-lg border border-[var(--border-hairline)] ${
                                row.status === 'added'
                                  ? 'bg-emerald-500/5 text-[var(--text-primary)]'
                                  : row.status === 'modified'
                                  ? 'bg-amber-500/5 text-[var(--text-primary)]'
                                  : 'bg-[var(--surface-hover)] text-[var(--text-muted)]'
                              }`}
                            >
                              {row.currBlock ? (
                                <p className="leading-relaxed break-words">
                                  {summarizeBlock(row.currBlock) || '—'}
                                </p>
                              ) : (
                                <span className="italic text-[var(--text-subtle)]">—</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-[var(--text-subtle)]">
                    {t.snapshots.empty}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
