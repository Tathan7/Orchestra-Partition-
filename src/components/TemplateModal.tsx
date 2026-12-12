import React from 'react';
import { BookOpenCheck, Briefcase, Columns2, File, Feather, X } from 'lucide-react';
import { useMagneticGlass } from '../hooks/useMagneticGlass';
import { TranslationSchema } from '../i18n/translations';
import { TemplateId } from '../types/partition';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (templateId: TemplateId) => void;
  t: TranslationSchema;
}

const MagneticTemplateCard: React.FC<{
  icon: React.ReactNode;
  name: string;
  desc: string;
  onSelect: () => void;
}> = ({ icon, name, desc, onSelect }) => {
  const { ref, glassHandlers } = useMagneticGlass<HTMLButtonElement>({
    tilt: true,
    maxTilt: 5,
  });

  return (
    <button
      ref={ref}
      type="button"
      onClick={onSelect}
      {...glassHandlers}
      className="magnetic-glass magnetic-sheen text-left p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-hover)] hover:border-[var(--ui-accent)]/55 hover:bg-[var(--ui-accent-tint)] active:scale-[0.98] flex flex-col gap-2"
    >
      <div className="relative z-10 flex items-center gap-2.5 text-[var(--text-primary)] font-medium text-sm">
        <span style={{ color: 'var(--ui-accent)' }}>{icon}</span>
        <span>{name}</span>
      </div>
      <p className="relative z-10 text-xs text-[var(--text-muted)] leading-relaxed">
        {desc}
      </p>
    </button>
  );
};

export const TemplateModal: React.FC<TemplateModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
  t,
}) => {
  if (!isOpen) return null;

  const items: { id: TemplateId; icon: React.ReactNode }[] = [
    { id: 'cornell', icon: <Columns2 className="w-5 h-5" /> },
    { id: 'executive', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'meeting', icon: <BookOpenCheck className="w-5 h-5" /> },
    { id: 'essay', icon: <Feather className="w-5 h-5" /> },
    { id: 'blank', icon: <File className="w-5 h-5" /> },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[3px] p-4"
      onClick={onClose}
    >
      <div
        className="glass-capsule view-cinematic-enter w-full max-w-xl rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {t.templates.modalTitle}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {t.templates.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((item) => (
            <MagneticTemplateCard
              key={item.id}
              icon={item.icon}
              name={t.templates[item.id].name}
              desc={t.templates[item.id].desc}
              onSelect={() => {
                onSelectTemplate(item.id);
                onClose();
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
