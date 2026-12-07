// Web: the browser's localStorage. It does not exist during static rendering
// (no `window`) and can be blocked in private windows, hence the checks.

export function readPreference(key: string): string | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writePreference(key: string, value: string) {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
  } catch {
    // A preference that fails to save is only lost on the next visit.
  }
}
