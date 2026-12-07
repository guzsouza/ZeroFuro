import { useSyncExternalStore } from 'react';

import { isThemeName, Themes, type ThemeName } from '@/constants/theme';
import { readPreference, writePreference } from '@/lib/preferences';

const STORAGE_KEY = 'zerofuro.theme';
const DEFAULT_THEME: ThemeName = 'default';

/**
 * The chosen theme lives in a tiny store outside React: the value plus a list
 * of listeners. useSyncExternalStore re-renders every component that reads it
 * when setThemeName is called, so the whole app changes at once.
 */
const listeners = new Set<() => void>();
let current: ThemeName | null = null;

function getSnapshot(): ThemeName {
  if (current === null) {
    const saved = readPreference(STORAGE_KEY);
    current = isThemeName(saved) ? saved : DEFAULT_THEME;
  }
  return current;
}

// Web static rendering has no saved preference: the page is rendered with the
// default theme and switches to the saved one right after hydration.
function getServerSnapshot(): ThemeName {
  return DEFAULT_THEME;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setThemeName(name: ThemeName) {
  current = name;
  writePreference(STORAGE_KEY, name);
  listeners.forEach((listener) => listener());
}

export function useThemeName(): ThemeName {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Colors of the current theme. */
export function useTheme() {
  return Themes[useThemeName()];
}
