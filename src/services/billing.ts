import { BILLING_KEY } from '@/constants/storage';
import { isPremiumTemplate } from '@/templates/registry';

export const PLAN_DAYS = 30;
export const PACK_DOWNLOADS = 5;

export const PLAN_PRICES = {
  free: 0,
  single: 49,
  pack: 149,
  all: 199,
} as const;

export type PaidPlanId = 'single' | 'pack' | 'all';

export interface Entitlement {
  unlockedTemplates: string[];
  credits: number;
  allAccessUntil: number | null;
}

export type DownloadAccess = { allowed: true; consumeCredit: boolean } | { allowed: false };

export function blankEntitlement(): Entitlement {
  return { unlockedTemplates: [], credits: 0, allAccessUntil: null };
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function normalize(value: unknown): Entitlement {
  if (!value || typeof value !== 'object') return blankEntitlement();
  const record = value as Partial<Entitlement>;
  const unlocked = Array.isArray(record.unlockedTemplates)
    ? record.unlockedTemplates.filter((id): id is string => typeof id === 'string' && isPremiumTemplate(id))
    : [];
  const credits = typeof record.credits === 'number' && record.credits > 0 ? Math.floor(record.credits) : 0;
  const until = typeof record.allAccessUntil === 'number' && Number.isFinite(record.allAccessUntil) ? record.allAccessUntil : null;
  return { unlockedTemplates: [...new Set(unlocked)], credits, allAccessUntil: until };
}

export function accessFor(entitlement: Entitlement, templateId: string, now = Date.now()): DownloadAccess {
  if (!isPremiumTemplate(templateId)) return { allowed: true, consumeCredit: false };
  if (entitlement.allAccessUntil !== null && entitlement.allAccessUntil > now) return { allowed: true, consumeCredit: false };
  if (entitlement.unlockedTemplates.includes(templateId)) return { allowed: true, consumeCredit: false };
  if (entitlement.credits > 0) return { allowed: true, consumeCredit: true };
  return { allowed: false };
}

export function applyPlan(entitlement: Entitlement, plan: PaidPlanId, templateId: string | null, now = Date.now()): Entitlement | null {
  if (plan === 'single') {
    if (!templateId || !isPremiumTemplate(templateId)) return null;
    if (entitlement.unlockedTemplates.includes(templateId)) return entitlement;
    return { ...entitlement, unlockedTemplates: [...entitlement.unlockedTemplates, templateId] };
  }
  if (plan === 'pack') {
    return { ...entitlement, credits: entitlement.credits + PACK_DOWNLOADS };
  }
  const start = Math.max(now, entitlement.allAccessUntil ?? 0);
  return { ...entitlement, allAccessUntil: start + PLAN_DAYS * 24 * 60 * 60 * 1000 };
}

export function consumeCredit(entitlement: Entitlement): Entitlement {
  if (entitlement.credits <= 0) return entitlement;
  return { ...entitlement, credits: entitlement.credits - 1 };
}

let snapshot: Entitlement = blankEntitlement();
const listeners = new Set<() => void>();

function readStorage(): Entitlement {
  if (typeof localStorage === 'undefined') return blankEntitlement();
  try {
    const raw = localStorage.getItem(BILLING_KEY);
    return raw ? normalize(JSON.parse(raw)) : blankEntitlement();
  } catch {
    return blankEntitlement();
  }
}

snapshot = readStorage();

export function getEntitlement(): Entitlement {
  return snapshot;
}

export function subscribeEntitlement(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function replaceEntitlement(next: Entitlement): void {
  snapshot = next;
  try {
    localStorage.setItem(BILLING_KEY, JSON.stringify(next));
  } catch {
    /* the plan still applies for this session */
  }
  listeners.forEach((listener) => listener());
}

export function activatePlan(plan: PaidPlanId, templateId: string | null, now = Date.now()): Entitlement | null {
  const next = applyPlan(getEntitlement(), plan, templateId, now);
  if (!next) return null;
  replaceEntitlement(next);
  return next;
}
