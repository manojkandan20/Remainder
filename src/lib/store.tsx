import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCalendars, getLocales } from 'expo-localization';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';
import { localDay, type Day } from './dates.ts';
import { complete, emptyState, readState, OUTCOMES, rollSubscriptions, type Action, type Item, type Settings, type State } from './model.ts';
import { askPermission, getPermission, syncReminders, type Permission } from './notify';

const KEY = 'before/state';
const DAMAGED = 'before/state-damaged';

const locale = getLocales()[0];
/** 3/14 or 14/3, following the phone's region. */
export const MONTH_FIRST = locale?.regionCode === 'US';

/** 0 = Sunday, 1 = Monday, following the phone's region. */
export const WEEK_START = (getCalendars()[0]?.firstWeekday ?? 1) - 1;

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

type Toast = { text: string; undo?: State };
type Store = {
  state: State;
  today: Day;
  toast: Toast | null;
  permission: Permission;
  saveItem: (item: Item) => void;
  removeItem: (id: string) => void;
  act: (id: string, action: Action) => void;
  setSettings: (s: Partial<Settings>) => void;
  restore: (json: string) => void;
  undo: () => void;
  dismiss: () => void;
  say: (text: string) => void;
  askForReminders: () => Promise<Permission>;
};

const Ctx = createContext<Store | null>(null);
export function useStore(): Store {
  const s = use(Ctx);
  if (!s) throw new Error('useStore needs StoreProvider');
  return s;
}

async function load(): Promise<{ state: State; problem?: string }> {
  const fresh = emptyState(locale?.currencySymbol ?? '$');
  const raw = await AsyncStorage.getItem(KEY);
  if (raw === null) return { state: fresh };
  try {
    return { state: readState(raw) };
  } catch {
    // Never overwrite data we could not read.
    await AsyncStorage.setItem(DAMAGED, raw);
    return { state: fresh, problem: 'Your saved list could not be read. A copy was kept on this phone.' };
  }
}

export function StoreProvider({ children, onReady }: { children: ReactNode; onReady: () => void }) {
  const [state, setState] = useState<State | null>(null);
  const [today, setToday] = useState<Day>(() => localDay(new Date()));
  const [toast, setToast] = useState<Toast | null>(null);
  const [permission, setPermission] = useState<Permission>('granted');
  const current = useRef<State | null>(null);
  // Set when storage could not be read: saving then would overwrite a list that may still be there.
  const locked = useRef(false);

  const put = useCallback((next: State) => {
    current.current = next;
    setState(next);
    if (!locked.current) AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => setToast({ text: 'Could not save. Free up some space on this phone.' }));
    syncReminders(next.items, next.settings.digestHour);
  }, []);

  useEffect(() => {
    let alive = true;
    load()
      .catch(() => {
        locked.current = true;
        return { state: emptyState(), problem: 'Your list could not be opened. Close the app and open it again. Changes made now will not be saved.' };
      })
      .then(({ state: loaded, problem }: { state: State; problem?: string }) => {
        if (!alive) return;
        const rolled = rollSubscriptions(loaded, localDay(new Date()));
        if (rolled !== loaded) put(rolled);
        else {
          current.current = loaded;
          setState(loaded);
          syncReminders(loaded.items, loaded.settings.digestHour);
        }
        if (problem) setToast({ text: problem });
        onReady();
      });
    return () => { alive = false; };
  }, [put, onReady]);

  // Midnight can pass while the app is open or in the background.
  useEffect(() => {
    const refresh = () => {
      const now = localDay(new Date());
      setToday((was) => (was === now ? was : now));
      if (current.current) {
        const rolled = rollSubscriptions(current.current, now);
        if (rolled !== current.current) put(rolled);
      }
    };
    const checkPermission = () => { getPermission().then(setPermission).catch(() => {}); };
    checkPermission();
    const timer = setInterval(refresh, 60_000);
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') return;
      refresh();
      checkPermission();
      // Tops up the planned reminders, and picks up a permission granted in system settings.
      if (current.current) syncReminders(current.current.items, current.current.settings.digestHour);
    });
    return () => { clearInterval(timer); sub.remove(); };
  }, [put]);

  useEffect(() => {
    if (!toast) return;
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(toast.text); // Android and web use the live region.
    let timer: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    // With a screen reader on, the message stays until it is dismissed: reaching Undo takes longer.
    AccessibilityInfo.isScreenReaderEnabled().catch(() => false).then((reader) => {
      if (!reader && !gone) timer = setTimeout(() => setToast(null), toast.undo ? 10_000 : 5000);
    });
    return () => { gone = true; clearTimeout(timer); };
  }, [toast]);

  const store = useMemo<Store | null>(() => {
    if (!state) return null;
    const change = (next: State, text?: string) => {
      const before = current.current ?? state;
      put(next);
      if (text) setToast({ text, undo: before });
    };
    const now = () => current.current ?? state;
    return {
      state, today, toast, permission,
      saveItem: (item) => {
        const s = now();
        const exists = s.items.some((i) => i.id === item.id);
        put({ ...s, items: exists ? s.items.map((i) => (i.id === item.id ? item : i)) : [...s.items, item] });
      },
      removeItem: (id) => {
        const s = now();
        const item = s.items.find((i) => i.id === id);
        if (item) change({ ...s, items: s.items.filter((i) => i.id !== id) }, `Deleted ${item.name}`);
      },
      act: (id, action) => {
        const s = now();
        const item = s.items.find((i) => i.id === id);
        if (!item) return;
        change(complete(s, id, action, localDay(new Date()), newId()), `${OUTCOMES[action.outcome]}: ${item.name}`);
      },
      setSettings: (patch) => {
        const s = now();
        put({ ...s, settings: { ...s.settings, ...patch } });
        setToast(null); // An older Undo would also undo this setting.
      },
      restore: (json) => {
        const next = readState(json);
        change(rollSubscriptions(next, localDay(new Date())), `Restored ${next.items.length} items`);
      },
      undo: () => { if (toast?.undo) put(toast.undo); setToast(null); },
      dismiss: () => setToast(null),
      say: (text) => setToast({ text }),
      askForReminders: async () => {
        const p = await askPermission();
        setPermission(p);
        const s = now();
        if (p === 'granted') syncReminders(s.items, s.settings.digestHour);
        return p;
      },
    };
  }, [state, today, toast, permission, put]);

  // eslint-disable-next-line react-hooks/refs -- the ref is only read inside event handlers
  return store ? <Ctx value={store}>{children}</Ctx> : null;
}
