import { DESIGN_PRESETS, FONT_PAIRS } from '@/templates/studio/catalog';
import type { BackgroundMotif } from '@/types/theme';
import { useI18n } from '@/hooks/useI18n';
import { useBiodataStore } from '@/store/useBiodataStore';
import { getTemplate } from '@/templates/registry';
import { resolveTheme } from '@/utils/theme';

const MOTIFS: BackgroundMotif[] = ['solid', 'gradient', 'paper', 'floral', 'geometric', 'heritage'];

export function PresetList() {
  const { t } = useI18n();
  const setTheme = useBiodataStore((state) => state.setTheme);
  return (
    <div className="grid gap-2">
      {DESIGN_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          className="flex items-center gap-3 border border-[#e5e7eb] bg-white px-3 py-2 text-left text-sm"
          onClick={() => setTheme(preset.patch)}
        >
          <span className="h-8 w-8 border" style={{ background: preset.patch.backgroundColor, borderColor: preset.patch.primaryColor }} />
          {t(preset.labelKey)}
        </button>
      ))}
    </div>
  );
}

export function BackgroundTools() {
  const { t } = useI18n();
  const templateId = useBiodataStore((state) => state.templateId);
  const overrides = useBiodataStore((state) => state.themeOverrides);
  const setTheme = useBiodataStore((state) => state.setTheme);
  const theme = resolveTheme(getTemplate(templateId).defaultTheme, overrides);
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{t('studio.motif')}</p>
      <div className="grid grid-cols-2 gap-2">
        {MOTIFS.map((motif) => (
          <button key={motif} type="button" className={`border px-2 py-2 text-xs capitalize ${(theme.backgroundMotif ?? 'solid') === motif ? 'border-[#2563eb]' : 'border-[#e5e7eb]'}`} onClick={() => setTheme({ backgroundMotif: motif })}>
            {motif}
          </button>
        ))}
      </div>
      <label className="block text-sm">
        {t('studio.margin')}
        <input className="mt-1 w-full" type="range" min={24} max={64} value={theme.pageMargin ?? 40} aria-label={t('studio.margin')} onChange={(event) => setTheme({ pageMargin: Number(event.target.value) })} />
      </label>
    </div>
  );
}

export function TypeTools() {
  const { t } = useI18n();
  const setTheme = useBiodataStore((state) => state.setTheme);
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{t('studio.pair')}</p>
      {FONT_PAIRS.map((pair) => (
        <button key={pair.id} type="button" className="block w-full border border-[#e5e7eb] bg-white px-3 py-2 text-left" onClick={() => setTheme({ headingFont: pair.heading, fontFamily: pair.body })}>
          <span className="block text-sm" style={{ fontFamily: pair.heading }}>{pair.label}</span>
          <span className="text-xs text-[#6b7280]" style={{ fontFamily: pair.body }}>{pair.heading} / {pair.body}</span>
        </button>
      ))}
    </div>
  );
}
