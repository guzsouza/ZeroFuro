// iOS / Android: expo-sqlite installs a `localStorage` backed by a local SQLite
// database (the same one that keeps the session). Only small UI preferences,
// such as the chosen theme, are stored here. App data lives in Supabase.
import 'expo-sqlite/localStorage/install';

export function readPreference(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // A preference that fails to save is only lost on the next launch.
  }
}
