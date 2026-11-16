// Web: return undefined so supabase-js picks the browser's own localStorage
// when it exists, and falls back to memory during static rendering (no `window`).
export const authStorage = undefined;
