import { useMemo, useState } from 'react';
import { STUDIO_DESIGNS } from '@/templates/studio/catalog';
import { activeTemplates, isPremiumTemplate, templateTitle, type TemplateDefinition } from '@/templates/registry';
import { useI18n } from '@/hooks/useI18n';
import { useBiodataStore } from '@/store/useBiodataStore';
import { readFavorites, toggleFavorite } from '@/services/favorites';
import { buildViewModel } from '@/view/buildViewModel';
import { createDemoBiodata } from '@/data/demoBiodata';
import { SECTION_IDS } from '@/types/biodata';

type Filter = 'all' | 'favorites' | 'popular' | 'recent' | 'recommended';

export function Marketplace() {
  const { t, language } = useI18n();
  const currentId = useBiodataStore((state) => state.templateId);
  const setTemplate = useBiodataStore((state) => state.setTemplate);
  const toast = useBiodataStore((state) => state.toast);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [filter, setFilter] = useState<Filter>('all');
  const [favorites, setFavorites] = useState<string[]>(() => readFavorites());
  const [compare, setCompare] = useState<string[]>([]);
  const [focus, setFocus] = useState<string | null>(null);
  const templates = activeTemplates();
  const current = templates.find((template) => template.id === currentId);
  const categories = ['all', ...new Set(templates.map((template) => template.categoryKey))];
  const popular = new Set(STUDIO_DESIGNS.filter((design) => design.free).map((design) => design.id));
  const recent = new Set(STUDIO_DESIGNS.slice(-12).map((design) => design.id));

  const shown = useMemo(() => {
    const text = query.trim().toLowerCase();
    return templates.filter((template) => {
      const title = templateTitle(template, t).toLowerCase();
      if (text && !title.includes(text) && !t(template.categoryKey).toLowerCase().includes(text)) return false;
      if (category !== 'all' && template.categoryKey !== category) return false;
      if (filter === 'favorites' && !favorites.includes(template.id)) return false;
      if (filter === 'popular' && !popular.has(template.id) && !['traditional', 'classic', 'royal', 'floral'].includes(template.id)) return false;
      if (filter === 'recent' && !recent.has(template.id)) return false;
      if (filter === 'recommended' && current && template.categoryKey !== current.categoryKey) return false;
      return true;
    });
  }, [templates, query, category, filter, favorites, t, current, popular, recent]);

  const previewIds = compare.length === 2 ? compare : focus ? [focus] : [];
  const view = useMemo(() => buildViewModel(createDemoBiodata(), language, [], SECTION_IDS), [language]);

  function apply(id: string) {
    setTemplate(id);
    toast(t('toast.template'), 'success');
  }

  return (
    <div className="space-y-3">
      <input className="w-full border border-[#d1d5db] px-3 py-2 text-sm" value={query} placeholder={t('studio.search')} aria-label={t('studio.search')} onChange={(event) => setQuery(event.target.value)} />
      <div className="flex flex-wrap gap-1">
        {(['all', 'favorites', 'popular', 'recent', 'recommended'] as Filter[]).map((item) => (
          <button key={item} type="button" className={`border px-2 py-1 text-xs ${filter === item ? 'border-[#2563eb] bg-[#2563eb] text-white' : 'border-[#d1d5db] bg-white'}`} onClick={() => setFilter(item)}>
            {t(`studio.${item === 'all' ? 'all' : item}`)}
          </button>
        ))}
      </div>
      <select className="w-full border border-[#d1d5db] px-2 py-2 text-sm" value={category} aria-label={t('studio.templates')} onChange={(event) => setCategory(event.target.value)}>
        {categories.map((key) => (
          <option key={key} value={key}>{key === 'all' ? t('studio.all') : t(key)}</option>
        ))}
      </select>
      {previewIds.length ? (
        <div className={`grid gap-2 ${previewIds.length === 2 ? 'grid-cols-2' : ''}`}>
          {previewIds.map((id) => {
            const template = templates.find((item) => item.id === id);
            if (!template) return null;
            const Preview = template.Component;
            return (
              <button key={id} type="button" className="overflow-hidden border border-[#d1d5db] bg-[#efe8df] text-left" onClick={() => apply(id)}>
                <div className="relative h-48 overflow-hidden">
                  <div className="absolute left-1/2 top-0 origin-top" style={{ width: 794, height: 1123, transform: 'translateX(-50%) scale(0.22)' }}>
                    <Preview view={view} theme={template.defaultTheme} language={language} />
                  </div>
                </div>
                <span className="block px-2 py-1 text-xs">{templateTitle(template, t)}</span>
              </button>
            );
          })}
        </div>
      ) : null}
      <ul className="max-h-[50vh] space-y-2 overflow-auto">
        {shown.map((template) => (
          <TemplateRow
            key={template.id}
            template={template}
            selected={template.id === currentId}
            favorite={favorites.includes(template.id)}
            compared={compare.includes(template.id)}
            onApply={() => apply(template.id)}
            onFocus={() => setFocus(template.id)}
            onFavorite={() => setFavorites(toggleFavorite(template.id))}
            onCompare={() => setCompare((current) => current.includes(template.id) ? current.filter((id) => id !== template.id) : [...current, template.id].slice(-2))}
          />
        ))}
      </ul>
    </div>
  );
}

function TemplateRow({
  template,
  selected,
  favorite,
  compared,
  onApply,
  onFocus,
  onFavorite,
  onCompare,
}: {
  template: TemplateDefinition;
  selected: boolean;
  favorite: boolean;
  compared: boolean;
  onApply: () => void;
  onFocus: () => void;
  onFavorite: () => void;
  onCompare: () => void;
}) {
  const { t } = useI18n();
  const premium = isPremiumTemplate(template.id);
  return (
    <li className={`border bg-white ${selected ? 'border-[#2563eb]' : 'border-[#e5e7eb]'}`}>
      <button type="button" className="flex w-full items-center gap-3 px-2 py-2 text-left" onClick={onApply} onMouseEnter={onFocus}>
        <span className="h-10 w-8 shrink-0 border" style={{ background: template.defaultTheme.backgroundColor, borderColor: template.defaultTheme.primaryColor }} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{templateTitle(template, t)}</span>
          <span className="block text-[11px] text-[#6b7280]">{t(template.categoryKey)} · {premium ? t('pricing.badgePremium') : t('pricing.badgeIncluded')}</span>
        </span>
      </button>
      <div className="flex gap-2 px-2 pb-2">
        <button type="button" className="text-xs text-[#2563eb]" onClick={onFavorite}>{favorite ? '★' : '☆'} {t('studio.favorites')}</button>
        <button type="button" className={`text-xs ${compared ? 'text-[#2563eb]' : 'text-[#6b7280]'}`} onClick={onCompare}>{t('studio.compare')}</button>
      </div>
    </li>
  );
}
