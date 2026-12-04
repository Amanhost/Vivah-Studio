import { Link } from 'react-router-dom';
import { useState } from 'react';
import { CheckCircle2, Download, Eye, Palette, Smartphone, LayoutTemplate, PenLine } from 'lucide-react';
import { A4_HEIGHT, A4_WIDTH } from '@/constants/a4';
import { SECTION_IDS } from '@/types/biodata';
import { createDemoBiodata } from '@/data/demoBiodata';
import { useI18n } from '@/hooks/useI18n';
import { getTemplate } from '@/templates/registry';
import { buildViewModel } from '@/view/buildViewModel';
import { TemplatePicker } from '@/components/templates/TemplatePicker';
import { PricingPlans } from '@/components/pricing/PricingPlans';
import { usePageTitle } from '@/hooks/usePageTitle';


const FEATURES = [
  ['feature.templates.title', 'feature.templates.body', LayoutTemplate],
  ['feature.easy.title', 'feature.easy.body', PenLine],
  ['feature.preview.title', 'feature.preview.body', Eye],
  ['feature.pdf.title', 'feature.pdf.body', Download],
  ['feature.custom.title', 'feature.custom.body', Palette],
  ['feature.mobile.title', 'feature.mobile.body', Smartphone],
] as const;

export function HomePage() {
  const { t, language } = useI18n();
  usePageTitle(t('nav.home'));
  const [openFaq, setOpenFaq] = useState(0);
  const sample = getTemplate('traditional');
  const Sample = sample.Component;
  const view = buildViewModel(createDemoBiodata(), language, [], SECTION_IDS);

  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-wine">{t('app.tagline')}</p>
          <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-6xl">{t('hero.title')}</h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-ink/75">{t('hero.subtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/create" className="rounded-full bg-wine px-5 py-3 text-sm font-medium text-white">
              {t('hero.primary')}
            </Link>
            <Link to="/templates" className="rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-medium">
              {t('hero.secondary')}
            </Link>
          </div>
          <ul className="mt-8 flex flex-wrap gap-4 text-sm text-ink/70">
            <li className="flex items-center gap-2"><CheckCircle2 size={16} /> {t('hero.private')}</li>
            <li className="flex items-center gap-2"><CheckCircle2 size={16} /> {t('hero.templates')}</li>
            <li className="flex items-center gap-2"><CheckCircle2 size={16} /> {t('hero.print')}</li>
          </ul>
        </div>
        <div className="mx-auto w-full max-w-[381px]">
          <p className="mb-2 inline-block border border-ink/15 bg-white px-2.5 py-1 text-xs text-ink/80">{t('hero.sampleLabel')}</p>
          <div
            className="relative w-full overflow-hidden border border-ink/10 bg-white shadow-card"
            style={{ aspectRatio: `${A4_WIDTH} / ${A4_HEIGHT}`, containerType: 'inline-size' }}
          >
            <div
              className="absolute left-0 top-0"
              style={{ width: A4_WIDTH, transformOrigin: 'top left', transform: 'scale(calc(100cqw / 794px))' }}
            >
              <Sample view={view} theme={sample.defaultTheme} language={language} />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="font-display text-4xl">{t('features.title')}</h2>
        <p className="mt-2 max-w-2xl text-ink/70">{t('features.subtitle')}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([title, body, Icon]) => (
            <article key={title} className="rounded-3xl bg-white p-5 shadow-card">
              <Icon className="text-wine" />
              <h3 className="mt-4 font-display text-2xl">{t(title)}</h3>
              <p className="mt-2 text-sm leading-6 text-ink/70">{t(body)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-4xl">{t('how.title')}</h2>
        <p className="mt-2 text-ink/70">{t('how.subtitle')}</p>
        <ol className="mt-8 grid gap-4 md:grid-cols-5">
          {([1, 2, 3, 4, 5] as const).map((step) => (
            <li key={step} className="rounded-3xl bg-white p-4">
              <p className="font-display text-3xl text-wine">{step}</p>
              <h3 className="mt-2 font-medium">{t(`how.${step}.title`)}</h3>
              <p className="mt-2 text-sm leading-6 text-ink/70">{t(`how.${step}.body`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-4xl">{t('showcase.title')}</h2>
            <p className="mt-2 max-w-2xl text-ink/70">{t('showcase.subtitle')}</p>
          </div>
          <Link to="/templates" className="text-sm text-wine">{t('showcase.viewAll')}</Link>
        </div>
        <TemplatePicker />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-4xl">{t('pricing.title')}</h2>
        <p className="mt-2 max-w-2xl text-ink/70">{t('pricing.subtitle')}</p>
        <div className="mt-8">
          <PricingPlans />
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12">
        <h2 className="font-display text-4xl">{t('faq.title')}</h2>
        <p className="mt-2 text-ink/70">{t('faq.subtitle')}</p>
        <div className="mt-6 divide-y divide-ink/10 rounded-3xl bg-white px-4">
          {([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).map((item) => (
            <div key={item}>
              <button type="button" className="flex w-full items-center justify-between py-4 text-left" onClick={() => setOpenFaq(item)} aria-expanded={openFaq === item}>
                {t(`faq.q${item}`)}
              </button>
              {openFaq === item ? <p className="pb-4 text-sm leading-6 text-ink/70">{t(`faq.a${item}`)}</p> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-[2rem] bg-wine px-6 py-10 text-white sm:px-10">
          <h2 className="font-display text-4xl">{t('cta.title')}</h2>
          <p className="mt-3 max-w-xl text-white/80">{t('cta.subtitle')}</p>
          <Link to="/create" className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-medium text-wine">
            {t('cta.button')}
          </Link>
        </div>
      </section>
    </div>
  );
}
