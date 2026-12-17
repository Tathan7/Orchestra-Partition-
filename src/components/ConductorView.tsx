import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Copy,
  GripVertical,
  Lightbulb,
  Music2,
  Plus,
  Table2,
} from 'lucide-react';
import { useMagneticGlass } from '../hooks/useMagneticGlass';
import { uid } from '../data/templates';
import { TranslationSchema } from '../i18n/translations';
import { AppThemeMode, PartitionBlock, PartitionDocument } from '../types/partition';
import { stripHtmlTags } from '../utils/mozartEngine';
import { getDocumentAccentHex } from '../utils/theme';

interface ConductorViewProps {
  doc: PartitionDocument;
  themeMode: AppThemeMode;
  t: TranslationSchema;
  onChangeDocument: (updater: (prev: PartitionDocument) => PartitionDocument) => void;
  onJumpToBlock: (blockId: string) => void;
}

interface ConductorSection {
  id: string;
  title: string;
  level: 1 | 2 | 0;
  headerBlock: PartitionBlock | null;
  children: PartitionBlock[];
  allBlocks: PartitionBlock[];
  wordCount: number;
  tableCount: number;
  calloutCount: number;
}

function countBlockWords(block: PartitionBlock): number {
  let raw = '';
  if (block.type === 'list') {
    raw = (block.items ?? []).join(' ');
  } else if (block.type === 'table') {
    raw = [...(block.headers ?? []), ...(block.rows ?? []).flat()].join(' ');
  } else if (block.type === 'columns') {
    raw = `${block.leftContent ?? ''} ${block.rightContent ?? ''}`;
  } else if (block.type === 'quiz') {
    raw = [block.quizTitle ?? '', ...(block.quizQuestions ?? []).map((q) => q.question)].join(' ');
  } else {
    raw = stripHtmlTags(block.content ?? '');
  }
  const clean = raw.trim();
  return clean ? clean.split(/\s+/).length : 0;
}

function getBlockSnippet(block: PartitionBlock, t: TranslationSchema): string {
  if (block.type === 'heading') return stripHtmlTags(block.content || '') || t.editor.blockTypes.heading;
  if (block.type === 'table') {
    const cols = block.headers?.length ?? 0;
    const rows = block.rows?.length ?? 0;
    return `${t.editor.blockTypes.table} (${cols}×${rows + 1})`;
  }
  if (block.type === 'list') {
    return (block.items ?? []).slice(0, 2).join(' · ') || t.editor.blockTypes.list;
  }
  if (block.type === 'callout') {
    return `${block.calloutTitle || t.editor.blockTypes.callout}: ${stripHtmlTags(block.content || '')}`.slice(0, 72);
  }
  if (block.type === 'divider') return '———';
  if (block.type === 'columns') {
    return `${block.leftTitle || 'Cues'} / ${block.rightTitle || 'Notes'}`;
  }
  if (block.type === 'quiz') {
    return `${block.quizTitle || 'QCM'} (${block.quizQuestions?.length ?? 0} Q)`;
  }
  if (block.type === 'code') {
    return `${block.codeFilename || block.codeLanguage || 'Code'} · ${(block.content ?? '').split('\n').length}L`;
  }
  if (block.type === 'image') {
    return block.imageCaption || block.imageAlt || t.editor.blockTypes.image;
  }
  return stripHtmlTags(block.content || '').slice(0, 78) || '…';
}

interface MagneticSectionCardProps {
  isDragging: boolean;
  isDropTarget: boolean;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  children: React.ReactNode;
}

const MagneticSectionCard: React.FC<MagneticSectionCardProps> = ({
  isDragging,
  isDropTarget,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  children,
}) => {
  const { ref, glassHandlers } = useMagneticGlass<HTMLDivElement>({
    tilt: true,
    maxTilt: 4.5,
    disabled: isDragging,
  });

  return (
    <div
      ref={ref}
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      {...glassHandlers}
      className={`glass-capsule magnetic-glass magnetic-sheen relative rounded-2xl p-4 flex flex-col gap-3 cursor-grab active:cursor-grabbing ${
        isDropTarget
          ? 'border-[var(--ui-accent)] shadow-[0_0_28px_rgba(143,185,150,0.28)] scale-[1.01]'
          : 'hover:border-[var(--ui-accent)]/45 hover:shadow-[0_18px_46px_rgba(143,185,150,0.14)]'
      } ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="relative z-10 flex flex-col gap-3 h-full">{children}</div>
    </div>
  );
};

export const ConductorView: React.FC<ConductorViewProps> = ({
  doc,
  themeMode,
  t,
  onChangeDocument,
  onJumpToBlock,
}) => {
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const accentHex = getDocumentAccentHex(doc.settings, themeMode);

  const sections = useMemo<ConductorSection[]>(() => {
    const result: ConductorSection[] = [];
    let current: ConductorSection | null = null;

    const finalizeSection = (sec: ConductorSection) => {
      const all = sec.headerBlock ? [sec.headerBlock, ...sec.children] : [...sec.children];
      sec.allBlocks = all;
      sec.wordCount = all.reduce((sum, b) => sum + countBlockWords(b), 0);
      sec.tableCount = all.filter((b) => b.type === 'table').length;
      sec.calloutCount = all.filter((b) => b.type === 'callout').length;
      result.push(sec);
    };

    for (const block of doc.blocks) {
      const isSectionHeader = block.type === 'heading' && ((block.level ?? 2) <= 2);
      if (isSectionHeader) {
        if (current) finalizeSection(current);
        current = {
          id: block.id,
          title: stripHtmlTags(block.content || '') || t.editor.placeholders.heading,
          level: (block.level ?? 2) === 1 ? 1 : 2,
          headerBlock: block,
          children: [],
          allBlocks: [],
          wordCount: 0,
          tableCount: 0,
          calloutCount: 0,
        };
      } else {
        if (!current) {
          current = {
            id: '__intro__',
            title: t.conductor.introTitle,
            level: 0,
            headerBlock: null,
            children: [],
            allBlocks: [],
            wordCount: 0,
            tableCount: 0,
            calloutCount: 0,
          };
        }
        current.children.push(block);
      }
    }

    if (current) finalizeSection(current);
    return result;
  }, [doc.blocks, t.conductor.introTitle, t.editor.placeholders.heading]);

  const maxSectionWords = Math.max(1, ...sections.map((s) => s.wordCount));

  const reorderSections = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= sections.length || toIdx >= sections.length) {
      return;
    }
    const nextSections = [...sections];
    const [moved] = nextSections.splice(fromIdx, 1);
    nextSections.splice(toIdx, 0, moved);
    const rebuiltBlocks = nextSections.flatMap((s) => s.allBlocks);
    onChangeDocument((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      blocks: rebuiltBlocks,
    }));
  };

  const duplicateSection = (secIdx: number) => {
    const target = sections[secIdx];
    if (!target) return;
    const clonedBlocks = target.allBlocks.map((b) => ({
      ...(JSON.parse(JSON.stringify(b)) as PartitionBlock),
      id: uid('blk'),
    }));
    const nextSections = [...sections];
    nextSections.splice(secIdx + 1, 0, {
      ...target,
      id: clonedBlocks[0]?.id ?? uid('sec'),
      allBlocks: clonedBlocks,
    });
    const rebuiltBlocks = nextSections.flatMap((s) => s.allBlocks);
    onChangeDocument((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      blocks: rebuiltBlocks,
    }));
  };

  const handleAddSection = () => {
    const newHeading: PartitionBlock = {
      id: uid('blk'),
      type: 'heading',
      level: 2,
      content: `${t.conductor.newSectionTitle} ${sections.length + 1}`,
    };
    const newPara: PartitionBlock = {
      id: uid('blk'),
      type: 'paragraph',
      content: '',
    };
    onChangeDocument((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      blocks: [...prev.blocks, newHeading, newPara],
    }));
  };

  return (
    <div
      className="view-cinematic-enter relative z-10 flex-1 overflow-y-auto px-5 sm:px-8 py-6"
      style={{
        backgroundImage:
          'radial-gradient(circle at 1px 1px, rgba(143, 185, 150, 0.14) 1px, transparent 0)',
        backgroundSize: '26px 26px',
      }}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Conductor Header Banner */}
        <div className="glass-capsule rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl border border-[var(--ui-accent)]/40 flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--ui-accent-tint)' }}
            >
              <Music2 className="w-5 h-5 text-[var(--ui-accent)]" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-[var(--text-primary)] tracking-tight">
                {t.conductor.title}
              </h1>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t.conductor.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-mono text-[var(--text-subtle)] hidden sm:inline">
              {t.conductor.dragHint}
            </span>
            <button
              type="button"
              onClick={handleAddSection}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--ui-accent-btn-bg)',
                color: 'var(--ui-accent-btn-text)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.conductor.addSection.replace(/^\+\s*/, '')}</span>
            </button>
          </div>
        </div>

        {/* Spatial Section Cards Grid with Connecting Flow */}
        {sections.length === 0 ? (
          <div className="glass-capsule rounded-2xl p-10 text-center text-xs text-[var(--text-muted)]">
            {t.conductor.emptyDoc}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
            {sections.map((section, idx) => {
              const rhythmPct = Math.max(8, Math.round((section.wordCount / maxSectionWords) * 100));
              const isDropTarget = dragOverIdx === idx && draggedIdx !== idx;
              const jumpId = section.headerBlock?.id ?? section.allBlocks[0]?.id;

              return (
                <MagneticSectionCard
                  key={section.id}
                  isDragging={draggedIdx === idx}
                  isDropTarget={isDropTarget}
                  onDragStart={() => setDraggedIdx(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverIdx !== idx) setDragOverIdx(idx);
                  }}
                  onDragLeave={() => {
                    if (dragOverIdx === idx) setDragOverIdx(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedIdx !== null) {
                      reorderSections(draggedIdx, idx);
                    }
                    setDraggedIdx(null);
                    setDragOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDraggedIdx(null);
                    setDragOverIdx(null);
                  }}
                >
                  {/* Card Top Bar */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <GripVertical className="w-4 h-4 text-[var(--text-subtle)] shrink-0" />
                      <span
                        className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-semibold shrink-0"
                        style={{
                          backgroundColor: 'var(--ui-accent-tint)',
                          color: 'var(--ui-accent)',
                        }}
                      >
                        {String(idx + 1).padStart(2, '0')} ·{' '}
                        {section.level === 0 ? 'INTRO' : `H${section.level}`}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/20"
                        style={{ backgroundColor: accentHex }}
                        title="Document accent"
                      />
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        title={t.conductor.moveUp}
                        onClick={() => reorderSections(idx, idx - 1)}
                        className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sections.length - 1}
                        title={t.conductor.moveDown}
                        onClick={() => reorderSections(idx, idx + 1)}
                        className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title={t.conductor.duplicateSection}
                        onClick={() => duplicateSection(idx)}
                        className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Section Title */}
                  <h2 className="text-sm font-semibold text-[var(--text-primary)] leading-snug line-clamp-2">
                    {section.title}
                  </h2>

                  {/* Rhythm Meter & Counts */}
                  <div className="space-y-1.5">
                    <div className="h-1.5 rounded-full bg-[var(--surface-hover)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${rhythmPct}%`,
                          backgroundColor: accentHex,
                        }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)] tabular-nums">
                      <span>
                        {section.allBlocks.length} {t.conductor.blocksCount}
                      </span>
                      <span>·</span>
                      <span>
                        {section.wordCount} {t.conductor.words}
                      </span>
                      {section.tableCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[var(--ui-accent)] font-medium">
                          <Table2 className="w-3 h-3" />
                          {section.tableCount}
                        </span>
                      )}
                      {section.calloutCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[var(--ui-accent)] font-medium">
                          <Lightbulb className="w-3 h-3" />
                          {section.calloutCount}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Child Block Preview List (Click any block to jump directly) */}
                  <div className="space-y-1 max-h-44 overflow-y-auto pr-0.5">
                    {section.children.slice(0, 6).map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => onJumpToBlock(child.id)}
                        className="w-full text-left px-2.5 py-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/45 transition-colors flex items-center gap-2 text-[11px]"
                      >
                        <span className="text-[9px] font-mono uppercase text-[var(--ui-accent)] shrink-0">
                          {child.type}
                        </span>
                        <span className="truncate text-[var(--text-muted)]">
                          {getBlockSnippet(child, t)}
                        </span>
                      </button>
                    ))}
                    {section.children.length > 6 && (
                      <div className="text-[10px] text-[var(--text-subtle)] px-2">
                        +{section.children.length - 6} {t.conductor.blocksCount}
                      </div>
                    )}
                  </div>

                  {/* Jump to Section in Sheet */}
                  {jumpId && (
                    <button
                      type="button"
                      onClick={() => onJumpToBlock(jumpId)}
                      className="mt-auto pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs font-medium text-[var(--ui-accent)] hover:opacity-80 transition-opacity"
                    >
                      <span>{t.conductor.jumpToBlock}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </MagneticSectionCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
