import { FONT_OPTIONS, type ThemeSettings } from '@/types/theme';
import { useI18n } from '@/hooks/useI18n';
import { useBiodataStore } from '@/store/useBiodataStore';
import { getTemplate } from '@/templates/registry';
import { resolveTheme } from '@/utils/theme';
import { Button } from '@/components/ui/Button';

const COLOR_KEYS = ['primaryColor', 'secondaryColor', 'backgroundColor', 'textColor', 'borderColor'] as const;

export function DesignPanel() {
  const { t, language } = useI18n();
  const templateId = useBiodataStore((state) => state.templateId);
  const overrides = useBiodataStore((state) => state.themeOverrides);
  const setTheme = useBiodataStore((state) => state.setTheme);
  const resetTheme = useBiodataStore((state) => state.resetTheme);
  const hidden = useBiodataStore((state) => state.hiddenSections);
  const order = useBiodataStore((state) => state.sectionOrder);
  const toggleSection = useBiodataStore((state) => state.toggleSection);
  const moveSection = useBiodataStore((state) => state.moveSection);
  const template = getTemplate(templateId);
  const theme = resolveTheme(template.defaultTheme, overrides);

  const colorLabel: Record<(typeof COLOR_KEYS)[number], string> = {
    primaryColor: t('design.primary'),
    secondaryColor: t('design.secondary'),
    backgroundColor: t('design.background'),
    textColor: t('design.text'),
    borderColor: t('design.border'),
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-ink/70">{t('hint.emptySections')}</p>
      {(language === 'hi' || language === 'mr') && <p className="text-sm text-ink/70">{t('hint.devanagariFont')}</p>}
      <section>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink/50">{t('design.colors')}</h3>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {COLOR_KEYS.map((key) => (
            <label key={key} className="text-sm">
              {colorLabel[key]}
              <input
                className="mt-1 h-10 w-full cursor-pointer rounded-xl border border-ink/10 bg-white"
                type="color"
                value={theme[key]}
                aria-label={colorLabel[key]}
                onChange={(event) => setTheme({ [key]: event.target.value })}
              />
            </label>
          ))}
        </div>
      </section>
      <section className="grid gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink/50">{t('design.typography')}</h3>
        <FontSelect label={t('design.font')} value={theme.fontFamily} onChange={(fontFamily) => setTheme({ fontFamily })} />
        <FontSelect label={t('design.headingFont')} value={theme.headingFont} onChange={(headingFont) => setTheme({ headingFont })} />
        <Range label={t('design.bodySize')} min={11} max={16} value={theme.bodySize} onChange={(bodySize) => setTheme({ bodySize })} />
        <Range label={t('design.headingSize')} min={22} max={42} value={theme.headingSize} onChange={(headingSize) => setTheme({ headingSize })} />
      </section>
      <section className="grid gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink/50">{t('design.layout')}</h3>
        <Choice
          label={t('design.photoPosition')}
          value={theme.photoPosition}
          options={[
            ['left', t('design.pos.left')],
            ['center', t('design.pos.center')],
            ['right', t('design.pos.right')],
            ['header', t('design.pos.header')],
            ['sidebar', t('design.pos.sidebar')],
          ]}
          onChange={(photoPosition) => setTheme({ photoPosition: photoPosition as ThemeSettings['photoPosition'] })}
        />
        <Choice
          label={t('photo.shape')}
          value={theme.photoShape ?? ''}
          options={[
            ['', t('photo.shape.template')],
            ['square', t('photo.shape.square')],
            ['rectangle', t('photo.shape.rectangle')],
            ['circle', t('photo.shape.circle')],
            ['rounded', t('photo.shape.rounded')],
          ]}
          onChange={(photoShape) => setTheme({ photoShape: (photoShape || undefined) as ThemeSettings['photoShape'] })}
        />
        <Choice
          label={t('photo.frame')}
          value={theme.photoFrame ?? ''}
          options={[
            ['', t('photo.shape.template')],
            ['none', t('photo.frame.none')],
            ['thin', t('photo.frame.thin')],
            ['decorative', t('photo.frame.decorative')],
          ]}
          onChange={(photoFrame) => setTheme({ photoFrame: (photoFrame || undefined) as ThemeSettings['photoFrame'] })}
        />
        <Choice
          label={t('design.photoSize')}
          value={theme.photoSize}
          options={[
            ['sm', t('design.size.sm')],
            ['md', t('design.size.md')],
            ['lg', t('design.size.lg')],
          ]}
          onChange={(photoSize) => setTheme({ photoSize: photoSize as ThemeSettings['photoSize'] })}
        />
        <Choice
          label={t('design.spacing')}
          value={theme.sectionSpacing}
          options={[
            ['compact', t('design.space.compact')],
            ['normal', t('design.space.normal')],
            ['relaxed', t('design.space.relaxed')],
          ]}
          onChange={(sectionSpacing) => setTheme({ sectionSpacing: sectionSpacing as ThemeSettings['sectionSpacing'] })}
        />
        <Choice
          label={t('design.borderStyle')}
          value={theme.borderStyle}
          options={[
            ['none', t('design.border.none')],
            ['solid', t('design.border.solid')],
            ['double', t('design.border.double')],
            ['ornate', t('design.border.ornate')],
          ]}
          onChange={(borderStyle) => setTheme({ borderStyle: borderStyle as ThemeSettings['borderStyle'] })}
        />
        <Choice
          label={t('design.divider')}
          value={theme.dividerStyle}
          options={[
            ['none', t('design.divider.none')],
            ['line', t('design.divider.line')],
            ['double', t('design.divider.double')],
            ['dots', t('design.divider.dots')],
          ]}
          onChange={(dividerStyle) => setTheme({ dividerStyle: dividerStyle as ThemeSettings['dividerStyle'] })}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(theme.photoShadow)} onChange={(event) => setTheme({ photoShadow: event.target.checked })} />
          {t('photo.shadow')}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={theme.showPhoto} onChange={(event) => setTheme({ showPhoto: event.target.checked })} />
          {t('design.showPhoto')}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={theme.showDecorations}
            onChange={(event) => setTheme({ showDecorations: event.target.checked })}
          />
          {t('design.decorations')}
        </label>
      </section>
      <section>
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink/50">{t('design.sections')}</h3>
        <ul className="mt-3 space-y-2">
          {order.map((sectionId, index) => (
            <li key={sectionId} className="flex items-center justify-between gap-2 rounded-2xl bg-white px-3 py-2 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={!hidden.includes(sectionId)}
                  onChange={(event) => toggleSection(sectionId, !event.target.checked)}
                />
                {t(`section.${sectionId}`)}
              </label>
              <span className="flex gap-1">
                <Button variant="ghost" className="px-2 py-1" disabled={index === 0} onClick={() => moveSection(sectionId, -1)}>
                  {t('design.moveUp')}
                </Button>
                <Button
                  variant="ghost"
                  className="px-2 py-1"
                  disabled={index === order.length - 1}
                  onClick={() => moveSection(sectionId, 1)}
                >
                  {t('design.moveDown')}
                </Button>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <Button variant="secondary" onClick={() => resetTheme()}>
        {t('design.reset')}
      </Button>
    </div>
  );
}

function FontSelect({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-sm">
      {label}
      <select
        className="mt-1 w-full rounded-2xl border border-ink/15 bg-white px-3 py-2"
        value={value}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
      >
        {FONT_OPTIONS.map((font) => (
          <option key={font} value={font}>
            {font}
          </option>
        ))}
      </select>
    </label>
  );
}

function Range({
  label,
  min,
  max,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="text-sm">
      <span className="flex justify-between">
        {label}
        <span>{value}</span>
      </span>
      <input
        className="mt-1 w-full"
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function Choice({
  label,
  value,
  options,
  onChange,
  disabled,
  hint,
}: {
  label: string;
  value: string;
  options: Array<[string, string]>;
  onChange: (value: string) => void;
  disabled?: boolean;
  hint?: string;
}) {
  return (
    <label className="text-sm">
      {label}
      <select
        className="mt-1 w-full rounded-2xl border border-ink/15 bg-white px-3 py-2 disabled:bg-canvas"
        value={value}
        disabled={disabled}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
      {hint ? <span className="mt-1 block text-xs text-ink/55">{hint}</span> : null}
    </label>
  );
}
