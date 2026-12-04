import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useBiodataStore } from '@/store/useBiodataStore';
import { useI18n } from '@/hooks/useI18n';
import { useEntitlement } from '@/hooks/useEntitlement';
import { fill } from '@/i18n';
import {
  PACK_DOWNLOADS,
  PLAN_DAYS,
  PLAN_PRICES,
  activatePlan,
  formatRupees,
  type PaidPlanId,
} from '@/services/billing';
import { isPremiumTemplate, premiumTemplates, templateTitle } from '@/templates/registry';

type ConfirmState = { plan: PaidPlanId; templateId: string | null };

export function PricingPlans({
  initialTemplateId,
  onActivated,
}: {
  initialTemplateId?: string;
  onActivated?: () => void;
}) {
  const { t } = useI18n();
  const entitlement = useEntitlement();
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [notice, setNotice] = useState('');
  const presetTemplate = initialTemplateId && isPremiumTemplate(initialTemplateId) ? initialTemplateId : null;

  function activate(plan: PaidPlanId, templateId: string | null) {
    if (plan === 'single' && templateId && entitlement.unlockedTemplates.includes(templateId)) {
      setNotice(t('pricing.already'));
      return;
    }
    const next = activatePlan(plan, templateId);
    if (!next) {
      setNotice(t('pricing.pick'));
      return;
    }
    setNotice('');
    setConfirm(null);
    useBiodataStore.getState().toast(t('toast.plan'), 'success');
    onActivated?.();
  }

  if (confirm?.plan === 'single' && !confirm.templateId) {
    return (
      <div>
        <p className="text-sm leading-6 text-ink/75">{t('pricing.pick')}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {premiumTemplates().map((template) => {
            const unlocked = entitlement.unlockedTemplates.includes(template.id);
            return (
              <li key={template.id}>
                <button
                  type="button"
                  disabled={unlocked}
                  className="w-full rounded-2xl border border-ink/10 bg-white px-4 py-3 text-left text-sm disabled:opacity-60"
                  onClick={() => setConfirm({ plan: 'single', templateId: template.id })}
                >
                  <span className="font-medium">{templateTitle(template, t)}</span>
                  <span className="mt-1 block text-xs text-ink/60">{unlocked ? t('pricing.already') : formatRupees(PLAN_PRICES.single)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <Button className="mt-4" variant="ghost" onClick={() => setConfirm(null)}>
          {t('common.cancel')}
        </Button>
      </div>
    );
  }

  if (confirm) {
    const template = premiumTemplates().find((item) => item.id === confirm.templateId);
    const name = confirm.plan === 'single' && template ? templateTitle(template, t) : t(`pricing.${confirm.plan}.name`);
    const price = formatRupees(PLAN_PRICES[confirm.plan]);
    return (
      <div className="rounded-3xl bg-white p-5">
        <h3 className="font-display text-2xl">{name}</h3>
        <p className="mt-2 text-2xl text-wine">{price}</p>
        <p className="mt-3 text-sm leading-6 text-ink/75">{t('pricing.confirmBody')}</p>
        {notice ? <p className="mt-3 text-sm text-red-700">{notice}</p> : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={() => activate(confirm.plan, confirm.templateId)}>{fill(t('pricing.confirm'), { price })}</Button>
          <Button variant="secondary" onClick={() => setConfirm(null)}>
            {t('common.cancel')}
          </Button>
        </div>
      </div>
    );
  }

  const cards: Array<{ id: 'free' | PaidPlanId; points: string[] }> = [
    { id: 'free', points: ['pricing.free.1', 'pricing.free.2', 'pricing.free.3'] },
    { id: 'single', points: ['pricing.single.1', 'pricing.single.2'] },
    { id: 'pack', points: ['pricing.pack.1', 'pricing.pack.2'] },
    { id: 'all', points: ['pricing.all.1', 'pricing.all.2'] },
  ];

  return (
    <div>
      {notice ? <p className="mb-4 text-sm text-ink/70">{notice}</p> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const price = PLAN_PRICES[card.id];
          const recommended = card.id === 'all';
          return (
            <article
              key={card.id}
              className={`flex flex-col rounded-3xl bg-white p-5 shadow-card ${recommended ? 'ring-2 ring-wine' : ''}`}
            >
              {recommended ? <p className="text-xs font-semibold uppercase tracking-wide text-wine">{t('pricing.recommended')}</p> : null}
              <h3 className="mt-1 font-display text-2xl">{t(`pricing.${card.id}.name`)}</h3>
              <p className="mt-3 font-display text-4xl text-ink">{formatRupees(price)}</p>
              <ul className="mt-4 flex-1 space-y-2 text-sm leading-6 text-ink/75">
                {card.points.map((key) => (
                  <li key={key} className="flex gap-2">
                    <Check size={16} className="mt-1 shrink-0 text-wine" aria-hidden />
                    <span>{fill(t(key), { days: PLAN_DAYS, count: PACK_DOWNLOADS })}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5">
                {card.id === 'free' ? (
                  <Link to="/create" className="inline-flex rounded-full border border-ink/15 px-4 py-2 text-sm font-medium">
                    {t('pricing.action.free')}
                  </Link>
                ) : (
                  <Button
                    variant={recommended ? 'primary' : 'secondary'}
                    onClick={() =>
                      setConfirm({
                        plan: card.id as PaidPlanId,
                        templateId: card.id === 'single' ? presetTemplate : null,
                      })
                    }
                  >
                    {t(`pricing.action.${card.id}`)}
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-sm leading-6 text-ink/60">{t('pricing.note')}</p>
    </div>
  );
}
