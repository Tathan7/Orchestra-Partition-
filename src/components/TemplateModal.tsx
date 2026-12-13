import React, { useMemo, useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpenCheck,
  Briefcase,
  CalendarClock,
  CalendarDays,
  CheckSquare,
  Columns2,
  Compass,
  Feather,
  File,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  FolderCheck,
  GraduationCap,
  Layers,
  ListChecks,
  Mail,
  MessageSquareQuote,
  PenTool,
  PieChart,
  Receipt,
  ScrollText,
  Search,
  Sparkles,
  TrendingUp,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  TEMPLATE_CATALOG,
  TEMPLATE_CATEGORIES,
  TemplateCatalogItem,
  TemplatePreviewKind,
} from '../data/templates';
import { useMagneticGlass } from '../hooks/useMagneticGlass';
import { TranslationSchema } from '../i18n/translations';
import { TemplateCategoryId, TemplateId } from '../types/partition';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (templateId: TemplateId) => void;
  t: TranslationSchema;
}

const ACCENT_HEX: Record<TemplateCatalogItem['accentColor'], string> = {
  sage: '#8FB996',
  indigo: '#7B9CE2',
  amber: '#D8A26A',
  plum: '#B48EC2',
  graphite: '#98A4B8',
  custom: '#8FB996',
};

function getTemplateIcon(id: TemplateId): React.ReactNode {
  const cls = 'w-4 h-4';
  switch (id) {
    case 'study-plan':
      return <ScrollText className={cls} />;
    case 'research-proposal':
      return <FlaskConical className={cls} />;
    case 'statement-of-purpose':
      return <PenTool className={cls} />;
    case 'recommendation-letter':
      return <FileCheck2 className={cls} />;
    case 'academic-cv':
      return <GraduationCap className={cls} />;
    case 'scholarship-dossier':
      return <FolderCheck className={cls} />;
    case 'revision-schedule':
      return <CalendarDays className={cls} />;
    case 'cornell':
      return <Columns2 className={cls} />;
    case 'synthesis-sheet':
      return <GraduationCap className={cls} />;
    case 'thesis-plan':
      return <BookMarked className={cls} />;
    case 'grades-tracker':
      return <Award className={cls} />;
    case 'balance-sheet':
      return <FileSpreadsheet className={cls} />;
    case 'monthly-budget':
      return <Wallet className={cls} />;
    case 'income-statement':
      return <PieChart className={cls} />;
    case 'investment-memo':
      return <TrendingUp className={cls} />;
    case 'executive':
      return <Briefcase className={cls} />;
    case 'meeting':
      return <BookOpenCheck className={cls} />;
    case 'commercial-proposal':
      return <Receipt className={cls} />;
    case 'project-roadmap':
      return <Compass className={cls} />;
    case 'weekly-planner':
      return <CalendarClock className={cls} />;
    case 'daily-timeblocking':
      return <ListChecks className={cls} />;
    case 'habit-tracker':
      return <CheckSquare className={cls} />;
    case 'launch-checklist':
      return <Layers className={cls} />;
    case 'modern-cv':
      return <UserCheck className={cls} />;
    case 'cover-letter':
      return <Mail className={cls} />;
    case 'interview-prep':
      return <MessageSquareQuote className={cls} />;
    case 'blank':
      return <File className={cls} />;
    case 'essay':
      return <Feather className={cls} />;
    case 'book-notes':
      return <FileText className={cls} />;
    case 'creative-brief':
      return <Sparkles className={cls} />;
  }
}

const TemplateMiniPreview: React.FC<{
  kind: TemplatePreviewKind;
  accentHex: string;
}> = ({ kind, accentHex }) => {
  return (
    <div
      aria-hidden="true"
      className="relative h-16 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--sheet-bg)]/70 p-2.5 overflow-hidden flex flex-col justify-between"
    >
      <div
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          background: `radial-gradient(circle at 92% 12%, ${accentHex}28, transparent 58%)`,
        }}
      />

      {kind === 'blank' && (
        <div className="relative z-10 flex flex-col gap-1.5 my-auto opacity-40">
          <div className="h-1.5 w-16 rounded-full" style={{ backgroundColor: accentHex }} />
          <div className="h-1 w-24 rounded-full bg-[var(--text-subtle)]/40" />
        </div>
      )}

      {kind === 'cornell' && (
        <div className="relative z-10 flex flex-col gap-1.5 h-full">
          <div
            className="h-1.5 w-20 rounded-full opacity-80"
            style={{ backgroundColor: accentHex }}
          />
          <div className="flex-1 grid grid-cols-12 gap-1.5">
            <div
              className="col-span-4 rounded border px-1 py-1 space-y-1"
              style={{ borderColor: `${accentHex}55`, backgroundColor: `${accentHex}14` }}
            >
              <div className="h-1 w-full rounded-full bg-[var(--text-subtle)]/55" />
              <div className="h-1 w-3/4 rounded-full bg-[var(--text-subtle)]/45" />
            </div>
            <div className="col-span-8 rounded border border-[var(--border-hairline)] px-1.5 py-1 space-y-1">
              <div className="h-1 w-full rounded-full bg-[var(--text-subtle)]/55" />
              <div className="h-1 w-5/6 rounded-full bg-[var(--text-subtle)]/45" />
              <div className="h-1 w-2/3 rounded-full bg-[var(--text-subtle)]/35" />
            </div>
          </div>
        </div>
      )}

      {kind === 'table' && (
        <div className="relative z-10 flex flex-col gap-1.5 h-full">
          <div className="h-1.5 w-20 rounded-full" style={{ backgroundColor: accentHex }} />
          <div className="flex-1 rounded border border-[var(--border-hairline)] overflow-hidden flex flex-col">
            <div
              className="h-2.5 w-full grid grid-cols-3 gap-1 px-1 items-center"
              style={{ backgroundColor: `${accentHex}26` }}
            >
              <div className="h-1 rounded-full bg-[var(--text-primary)]/45" />
              <div className="h-1 rounded-full bg-[var(--text-primary)]/35" />
              <div className="h-1 rounded-full bg-[var(--text-primary)]/35" />
            </div>
            <div className="flex-1 grid grid-cols-3 gap-1 px-1 items-center border-t border-[var(--border-hairline)]">
              <div className="h-1 rounded-full bg-[var(--text-subtle)]/45" />
              <div className="h-1 rounded-full bg-[var(--text-subtle)]/30" />
              <div className="h-1 rounded-full bg-[var(--text-subtle)]/30" />
            </div>
            <div className="flex-1 grid grid-cols-3 gap-1 px-1 items-center border-t border-[var(--border-hairline)]">
              <div className="h-1 rounded-full bg-[var(--text-subtle)]/45" />
              <div className="h-1 rounded-full bg-[var(--text-subtle)]/30" />
              <div className="h-1 rounded-full bg-[var(--text-subtle)]/30" />
            </div>
          </div>
        </div>
      )}

      {kind === 'report' && (
        <div className="relative z-10 flex flex-col gap-1.5 h-full">
          <div className="flex items-center justify-between">
            <div className="h-1.5 w-24 rounded-full" style={{ backgroundColor: accentHex }} />
            <div
              className="h-1.5 w-6 rounded-full opacity-55"
              style={{ backgroundColor: accentHex }}
            />
          </div>
          <div
            className="rounded px-1.5 py-1 border-l-2 space-y-1"
            style={{ borderColor: accentHex, backgroundColor: `${accentHex}14` }}
          >
            <div className="h-1 w-4/5 rounded-full bg-[var(--text-subtle)]/55" />
          </div>
          <div className="grid grid-cols-4 gap-1 mt-auto">
            <div className="h-2 rounded-sm bg-[var(--surface-hover)]" />
            <div className="h-2 rounded-sm bg-[var(--surface-hover)]" />
            <div className="h-2 rounded-sm bg-[var(--surface-hover)]" />
            <div className="h-2 rounded-sm bg-[var(--surface-hover)]" />
          </div>
        </div>
      )}

      {kind === 'checklist' && (
        <div className="relative z-10 flex flex-col gap-1.5 h-full">
          <div className="h-1.5 w-20 rounded-full" style={{ backgroundColor: accentHex }} />
          <div className="space-y-1 my-auto">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-[2px] border shrink-0"
                  style={{
                    borderColor: accentHex,
                    backgroundColor: row === 0 ? `${accentHex}45` : 'transparent',
                  }}
                />
                <div
                  className="h-1 rounded-full bg-[var(--text-subtle)]/50"
                  style={{ width: row === 1 ? '68%' : row === 2 ? '52%' : '82%' }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {kind === 'editorial' && (
        <div className="relative z-10 flex flex-col gap-1.5 h-full">
          <div className="h-1.5 w-24 rounded-full" style={{ backgroundColor: accentHex }} />
          <div className="flex items-start gap-1.5">
            <div
              className="w-3.5 h-3.5 rounded-sm shrink-0 opacity-75"
              style={{ backgroundColor: `${accentHex}38`, border: `1px solid ${accentHex}66` }}
            />
            <div className="flex-1 space-y-1">
              <div className="h-1 w-full rounded-full bg-[var(--text-subtle)]/55" />
              <div className="h-1 w-5/6 rounded-full bg-[var(--text-subtle)]/40" />
            </div>
          </div>
          <div
            className="h-1 w-3/5 rounded-full ml-2 pl-2 border-l-2 mt-auto"
            style={{ borderColor: accentHex, backgroundColor: `${accentHex}35` }}
          />
        </div>
      )}

      {kind === 'cv' && (
        <div className="relative z-10 flex flex-col gap-1.5 h-full">
          <div className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: `${accentHex}50` }}
            />
            <div className="h-1.5 w-24 rounded-full" style={{ backgroundColor: accentHex }} />
          </div>
          <div className="grid grid-cols-2 gap-1.5 flex-1">
            <div className="space-y-1">
              <div className="h-1 w-full rounded-full bg-[var(--text-subtle)]/55" />
              <div className="h-1 w-4/5 rounded-full bg-[var(--text-subtle)]/40" />
              <div className="h-1 w-3/4 rounded-full bg-[var(--text-subtle)]/35" />
            </div>
            <div className="space-y-1 border-l border-[var(--border-hairline)] pl-1.5">
              <div className="h-1 w-4/5 rounded-full bg-[var(--text-subtle)]/55" />
              <div className="h-1 w-full rounded-full bg-[var(--text-subtle)]/40" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MagneticTemplateCard: React.FC<{
  item: TemplateCatalogItem;
  name: string;
  desc: string;
  popularLabel: string;
  useLabel: string;
  blocksLabel: string;
  tableLabel: string;
  columnsLabel: string;
  onSelect: () => void;
}> = ({
  item,
  name,
  desc,
  popularLabel,
  useLabel,
  blocksLabel,
  tableLabel,
  columnsLabel,
  onSelect,
}) => {
  const { ref, glassHandlers } = useMagneticGlass<HTMLButtonElement>({
    tilt: true,
    maxTilt: 4.5,
  });
  const accentHex = ACCENT_HEX[item.accentColor];

  return (
    <button
      ref={ref}
      type="button"
      onClick={onSelect}
      {...glassHandlers}
      className="group magnetic-glass magnetic-sheen text-left p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/60 hover:bg-[var(--ui-accent-tint)] active:scale-[0.985] flex flex-col justify-between gap-3 h-full"
    >
      <div className="relative z-10 w-full space-y-2.5">
        <TemplateMiniPreview kind={item.previewKind} accentHex={accentHex} />

        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-7 h-7 rounded-lg border border-[var(--border-hairline)] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--ui-accent-tint)',
                color: 'var(--ui-accent)',
              }}
            >
              {getTemplateIcon(item.id)}
            </span>
            <span className="text-[13px] font-semibold text-[var(--text-primary)] leading-snug line-clamp-2">
              {name}
            </span>
          </div>

          {item.popular && (
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap shrink-0 border"
              style={{
                borderColor: 'rgba(143, 185, 150, 0.45)',
                backgroundColor: 'rgba(143, 185, 150, 0.14)',
                color: '#8FB996',
              }}
            >
              {popularLabel}
            </span>
          )}
        </div>

        <p className="text-[11.5px] text-[var(--text-muted)] leading-relaxed line-clamp-2">
          {desc}
        </p>
      </div>

      <div className="relative z-10 pt-2 border-t border-[var(--border-hairline)]/70 flex items-center justify-between gap-2 w-full">
        <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--text-subtle)] tabular-nums truncate">
          <span>
            {item.blockCount} {blocksLabel}
          </span>
          {item.hasTable && (
            <>
              <span aria-hidden="true">·</span>
              <span>{tableLabel}</span>
            </>
          )}
          {item.hasColumns && (
            <>
              <span aria-hidden="true">·</span>
              <span>{columnsLabel}</span>
            </>
          )}
        </div>

        <span
          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 group-hover:brightness-105"
          style={{
            backgroundColor: 'var(--ui-accent-btn-bg)',
            color: 'var(--ui-accent-btn-text)',
          }}
        >
          {useLabel}
        </span>
      </div>
    </button>
  );
};

export const TemplateModal: React.FC<TemplateModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
  t,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | TemplateCategoryId>('all');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const essentialItems = useMemo(
    () => TEMPLATE_CATALOG.filter((item) => item.essential),
    []
  );

  const filteredItems = useMemo(() => {
    return TEMPLATE_CATALOG.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      const meta = t.templates.items[item.id];
      const catLabel = t.templates.categories[item.category];
      const haystack = `${meta.name} ${meta.desc} ${catLabel} ${item.id}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [activeCategory, normalizedQuery, t.templates]);

  if (!isOpen) return null;

  const handleChoose = (id: TemplateId) => {
    onSelectTemplate(id);
    setSearchQuery('');
    setActiveCategory('all');
    onClose();
  };

  const showEssentials = activeCategory === 'all' && normalizedQuery === '';

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[4px] p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="glass-capsule view-cinematic-enter w-full max-w-5xl max-h-[88vh] rounded-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header + Instant Search + Category Filter Pills */}
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-[var(--border-hairline)] space-y-3.5 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                  {t.templates.modalTitle}
                </h2>
                <span className="text-xs font-mono text-[var(--text-subtle)] tabular-nums">
                  · {TEMPLATE_CATALOG.length}
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t.templates.modalSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.snapshots.close}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.templates.searchPlaceholder}
              className="w-full pl-10 pr-9 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] focus:border-[var(--ui-accent)]/55 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Fluid Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === 'all'
                  ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--ui-accent)]/40'
              }`}
            >
              {t.templates.allCategories}
            </button>
            {TEMPLATE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[var(--ui-accent)] bg-[var(--ui-accent-tint)] text-[var(--text-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-hover)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--ui-accent)]/40'
                  }`}
                >
                  {t.templates.categories[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Template Gallery Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-7">
          {showEssentials && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3
                  className="text-xs font-semibold uppercase tracking-[0.14em]"
                  style={{ color: 'var(--ui-accent)' }}
                >
                  {t.templates.essentialsTitle}
                </h3>
                <span className="text-[11px] font-mono text-[var(--text-subtle)] tabular-nums">
                  {essentialItems.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 items-stretch">
                {essentialItems.map((item) => (
                  <MagneticTemplateCard
                    key={`essential-${item.id}`}
                    item={item}
                    name={t.templates.items[item.id].name}
                    desc={t.templates.items[item.id].desc}
                    popularLabel={t.templates.popularBadge}
                    useLabel={t.templates.useBtn}
                    blocksLabel={t.templates.blocksLabel}
                    tableLabel={t.templates.hasTableLabel}
                    columnsLabel={t.templates.hasColumnsLabel}
                    onSelect={() => handleChoose(item.id)}
                  />
                ))}
              </div>
            </section>
          )}

          {filteredItems.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center text-center gap-3">
              <p className="text-sm text-[var(--text-muted)]">{t.templates.emptySearch}</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="px-3.5 py-1.5 rounded-xl border border-[var(--ui-accent)]/45 bg-[var(--ui-accent-tint)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--ui-accent)] transition-colors"
              >
                {t.templates.resetSearch}
              </button>
            </div>
          ) : activeCategory === 'all' && normalizedQuery === '' ? (
            <div className="space-y-7">
              {TEMPLATE_CATEGORIES.map((cat) => {
                const catItems = TEMPLATE_CATALOG.filter((item) => item.category === cat);
                return (
                  <section key={cat} className="space-y-3">
                    <div className="flex items-center justify-between border-b border-[var(--border-hairline)]/60 pb-2">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {t.templates.categories[cat]}
                      </h3>
                      <span className="text-[11px] font-mono text-[var(--text-subtle)] tabular-nums">
                        {catItems.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 items-stretch">
                      {catItems.map((item) => (
                        <MagneticTemplateCard
                          key={item.id}
                          item={item}
                          name={t.templates.items[item.id].name}
                          desc={t.templates.items[item.id].desc}
                          popularLabel={t.templates.popularBadge}
                          useLabel={t.templates.useBtn}
                          blocksLabel={t.templates.blocksLabel}
                          tableLabel={t.templates.hasTableLabel}
                          columnsLabel={t.templates.hasColumnsLabel}
                          onSelect={() => handleChoose(item.id)}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 items-stretch">
              {filteredItems.map((item) => (
                <MagneticTemplateCard
                  key={item.id}
                  item={item}
                  name={t.templates.items[item.id].name}
                  desc={t.templates.items[item.id].desc}
                  popularLabel={t.templates.popularBadge}
                  useLabel={t.templates.useBtn}
                  blocksLabel={t.templates.blocksLabel}
                  tableLabel={t.templates.hasTableLabel}
                  columnsLabel={t.templates.hasColumnsLabel}
                  onSelect={() => handleChoose(item.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
