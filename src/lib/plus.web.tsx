// The web build is only a preview, so there is no store to buy from.
import type { Key } from '@/i18n/index.ts';
import { createContext, use, useState, type ReactNode } from 'react';

export const YEARLY = 'before_plus_yearly';
export const LIFETIME = 'before_plus_lifetime';
export type Plan = { id: string; price: string };
export type Plus = {
  active: boolean;
  plans: { yearly?: Plan; lifetime?: Plan };
  busy: boolean;
  message: Key | null;
  buy: (id: string) => void;
  restore: () => void;
  devToggle?: () => void;
};

const Ctx = createContext<Plus | null>(null);
export function usePlus(): Plus {
  const p = use(Ctx);
  if (!p) throw new Error('usePlus needs PlusProvider');
  return p;
}

export function PlusProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const value: Plus = {
    active, plans: {}, busy: false, message: null,
    buy: () => {}, restore: () => {},
    devToggle: __DEV__ ? () => setActive(!active) : undefined,
  };
  return <Ctx value={value}>{children}</Ctx>;
}
