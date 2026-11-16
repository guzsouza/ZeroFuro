// iOS / Android: there is no `localStorage`, so expo-sqlite installs a polyfill
// backed by a local SQLite database. This keeps the user signed in across app launches.
import 'expo-sqlite/localStorage/install';

export const authStorage = localStorage;
