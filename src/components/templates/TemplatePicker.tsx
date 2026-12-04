import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { SECTION_IDS } from '@/types/biodata';
import { createDemoBiodata } from '@/data/demoBiodata';
import { useI18n } from '@/hooks/useI18n';
import { useBiodataStore } from '@/store/useBiodataStore';
import { activeTemplates, isPremiumTemplate, templateBlurb, templateTitle, type TemplateDefinition } from '@/templates/registry';
import { useEntitlement } from '@/hooks/useEntitlement';
import { buildViewModel } from '@/view/buildViewModel';
import { Button } from '@/components/ui/Button';

function useInView() {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || shown) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setShown(true);
      },
      { rootMargin: '240px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);
  return { ref, shown };
}

function TemplateCard({
  template,
  onUse,
}: {
  template: TemplateDefinition;
  onUse?: (id: string) => void;
}) {
  const { language, t } = useI18n();
  const selected = useBiodataStore((state) => state.templateId === template.id);
  const entitlement = useEntitlement();
  const premium = isPremiumTemplate(template.id);
  const unlocked =
    premium &&
    ((entitlement.allAccessUntil !== null && entitlement.allAccessUntil > Date.now()) ||
      entitlement.unlockedTemplates.includes(template.id));
  const setTemplate = useBiodataStore((state) => state.setTemplate);
  const toast = useBiodataStore((state) => state.toast);
  const { ref, shown } = useInView();
  const view = useMemo(
    () => buildViewModel(createDemoBiodata(), language, [], SECTION_IDS),
    [language],
  );
  const Preview = template.Component;

  return (
    <article
      ref={ref}
      className={`flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border bg-white shadow-card ${selected ? 'border-wine' : 'border-ink/10'}`}
    >
      <div className="relative h-64 shrink-0 overflow-hidden bg-[#efe8df]">
        {template.thumbnail === 'swatch' ? (
          <div className="absolute inset-0" style={{ background: template.defaultTheme.backgroundColor }}>
            <div className="absolute left-4 right-4 top-6 h-2" style={{ background: template.defaultTheme.primaryColor }} />
            <div className="absolute left-4 top-12 h-16 w-12 border" style={{ borderColor: template.defaultTheme.secondaryColor }} />
            <p className="absolute bottom-8 left-4 right-4 text-sm font-medium" style={{ color: template.defaultTheme.textColor }}>{templateTitle(template, t)}</p>
          </div>
        ) : shown ? (
          <div
            className="absolute left-1/2 top-0 origin-top overflow-hidden"
            style={{ width: 794, height: 1123, transform: 'translateX(-50%) scale(0.34)' }}
          >
            <Preview view={view} theme={template.defaultTheme} language={language} />
          </div>
        ) : null}
        <p className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2 py-1 text-[11px] text-ink/70">{t('showcase.sample')}</p>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-wine">
            {premium ? (unlocked ? t('pricing.badgeUnlocked') : t('pricing.badgePremium')) : t('pricing.badgeIncluded')}
          </p>
          <h3 className="font-display text-xl text-ink">{templateTitle(template, t)}</h3>
          <p className="mt-1 text-sm leading-6 text-ink/70">{templateBlurb(template, t)}</p>
        </div>
        <Button
          variant={selected ? 'primary' : 'secondary'}
          className="mt-auto w-full"
          onClick={() => {
            setTemplate(template.id);
            toast(t('toast.template'), 'success');
            onUse?.(template.id);
          }}
        >
          {selected ? <Check size={16} aria-hidden /> : null}
          {selected ? t('templates.selected') : t('templates.select')}
        </Button>
      </div>
    </article>
  );
}

export function TemplatePicker({ onUse, layout = 'gallery' }: { onUse?: (id: string) => void; layout?: 'gallery' | 'stack' }) {
  const templates = activeTemplates();
  return (
    <div className={layout === 'stack' ? 'grid items-stretch gap-5' : 'grid items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3'}>
      {templates.map((template) => (
        <TemplateCard key={template.id} template={template} onUse={onUse} />
      ))}
    </div>
  );
}
