import { PricingPlans } from '@/components/pricing/PricingPlans';
import { useI18n } from '@/hooks/useI18n';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useEntitlement } from '@/hooks/useEntitlement';
import { fill } from '@/i18n';

export function PricingPage() {
  const { t } = useI18n();
  usePageTitle(t('nav.pricing'));
  const entitlement = useEntitlement();
  const until = entitlement.allAccessUntil && entitlement.allAccessUntil > Date.now()
    ? new Date(entitlement.allAccessUntil).toLocaleDateString()
    : '';

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-4xl">{t('pricing.title')}</h1>
      <p className="mt-3 max-w-2xl text-ink/75">{t('pricing.subtitle')}</p>
      {until || entitlement.credits > 0 || entitlement.unlockedTemplates.length > 0 ? (
        <p className="mt-4 text-sm text-ink/70">
          {until ? fill(t('pricing.until'), { date: until }) : null}
          {until && (entitlement.credits > 0 || entitlement.unlockedTemplates.length > 0) ? ' · ' : null}
          {entitlement.credits > 0 ? fill(t('pricing.credits'), { count: entitlement.credits }) : null}
          {entitlement.unlockedTemplates.length > 0
            ? `${entitlement.credits > 0 || until ? ' · ' : ''}${fill(t('pricing.owned'), { count: entitlement.unlockedTemplates.length })}`
            : null}
        </p>
      ) : null}
      <div className="mt-8">
        <PricingPlans />
      </div>
    </div>
  );
}
