// Before Plus: a yearly plan or a one-time unlock, sold through Google Play / the App Store.
// Create both products in Play Console with exactly these IDs.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAvailablePurchases, useIAP, type ProductSubscription, type Purchase } from 'expo-iap';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

export const YEARLY = 'before_plus_yearly';
export const LIFETIME = 'before_plus_lifetime';
const CACHE = 'before/plus';

export type Plan = { id: string; price: string };
export type Plus = {
  active: boolean;
  plans: { yearly?: Plan; lifetime?: Plan };
  busy: boolean;
  message: string | null;
  buy: (id: string) => void;
  restore: () => void;
  /** Development builds only. */
  devToggle?: () => void;
};

const Ctx = createContext<Plus | null>(null);
export function usePlus(): Plus {
  const p = use(Ctx);
  if (!p) throw new Error('usePlus needs PlusProvider');
  return p;
}

// A pending purchase (cash or slow card) has not been paid for yet.
const owned = (p: Purchase) => (p.productId === YEARLY || p.productId === LIFETIME) && p.purchaseState === 'purchased';

/** The plain yearly offer: one pricing phase, no introductory price to explain. */
function baseOffer(p?: ProductSubscription) {
  const offers = p?.subscriptionOffers ?? [];
  return offers.find((o) => o.pricingPhasesAndroid?.pricingPhaseList.length === 1) ?? offers[0];
}

export function PlusProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const grant = useCallback((on: boolean) => {
    setActive(on);
    AsyncStorage.setItem(CACHE, on ? '1' : '0').catch(() => {});
  }, []);

  const { connected, products, subscriptions, fetchProducts, requestPurchase, finishTransaction } = useIAP({
    onPurchaseSuccess: async (purchase) => {
      setBusy(false);
      if (!owned(purchase)) {
        setMessage('Your payment is still pending. Plus turns on once it clears.');
        return;
      }
      grant(true);
      setMessage(null);
      // Google refunds a purchase that is not acknowledged. If this fails, the check on next start retries it.
      try { await finishTransaction({ purchase, isConsumable: false }); } catch (e) { console.warn('finishTransaction', e); }
    },
    onPurchaseError: (e) => {
      setBusy(false);
      setMessage(/cancel/i.test(`${e.code} ${e.message}`) ? null : 'The purchase did not go through. You were not charged. Try again.');
    },
  });

  // Works offline from the last known answer.
  useEffect(() => {
    AsyncStorage.getItem(CACHE).then((v) => { if (v === '1') setActive(true); }).catch(() => {});
  }, []);

  /** Asks the store what is owned. Throws when the store cannot answer, so an outage never removes Plus. */
  const check = useCallback(async () => {
    const mine = (await getAvailablePurchases()).filter(owned);
    grant(mine.length > 0);
    for (const purchase of mine) {
      if ('isAcknowledgedAndroid' in purchase && purchase.isAcknowledgedAndroid) continue;
      await finishTransaction({ purchase, isConsumable: false }).catch(() => {});
    }
    return mine.length > 0;
  }, [grant, finishTransaction]);

  useEffect(() => {
    if (!connected) return;
    fetchProducts({ skus: [YEARLY], type: 'subs' }).catch(() => {});
    fetchProducts({ skus: [LIFETIME], type: 'in-app' }).catch(() => {});
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state changes only after the store answers
    check().catch(() => {});
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') check().catch(() => {}); });
    return () => sub.remove();
    // The hook returns new function identities on each render; connecting is the only trigger wanted here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected]);

  const value = useMemo<Plus>(() => {
    const yearly = subscriptions.find((p) => p.id === YEARLY);
    const lifetime = products.find((p) => p.id === LIFETIME);
    const offer = baseOffer(yearly);
    return {
      active, busy, message,
      plans: {
        yearly: yearly && { id: YEARLY, price: offer?.displayPrice || yearly.displayPrice },
        lifetime: lifetime && { id: LIFETIME, price: lifetime.displayPrice },
      },
      buy: (id) => {
        setBusy(true);
        setMessage(null);
        const token = offer?.offerTokenAndroid;
        const ask = id === YEARLY
          ? requestPurchase({
            type: 'subs',
            request: {
              apple: { sku: YEARLY },
              google: { skus: [YEARLY], subscriptionOffers: token ? [{ sku: YEARLY, offerToken: token }] : [] },
            },
          })
          : requestPurchase({ type: 'in-app', request: { apple: { sku: LIFETIME }, google: { skus: [LIFETIME] } } });
        // Success and failure both arrive through the listeners above; this covers a store that never opened.
        Promise.resolve(ask).catch(() => {
          setBusy(false);
          setMessage((m) => m ?? 'The store did not open. Check your connection and try again.');
        });
      },
      restore: () => {
        setBusy(true);
        setMessage(null);
        check()
          .then((found) => setMessage(found ? 'Plus is on.' : 'No Plus purchase was found on this store account.'))
          .catch(() => setMessage('The store could not be reached. Check your connection and try again.'))
          .finally(() => setBusy(false));
      },
      devToggle: __DEV__ ? () => grant(!active) : undefined,
    };
  }, [active, busy, message, products, subscriptions, requestPurchase, check, grant]);

  return <Ctx value={value}>{children}</Ctx>;
}
