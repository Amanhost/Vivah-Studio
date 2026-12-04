import { useSyncExternalStore } from 'react';
import { getEntitlement, subscribeEntitlement, type Entitlement } from '@/services/billing';

export function useEntitlement(): Entitlement {
  return useSyncExternalStore(subscribeEntitlement, getEntitlement, getEntitlement);
}
