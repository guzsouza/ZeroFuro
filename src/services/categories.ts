import { supabase } from '../../supabase';

import type { Category, TransactionType } from '@/types/database';

/**
 * Lists the categories the user can see: the default ones (user_id is null)
 * plus the user's own. RLS on the `categories` table does the filtering.
 */
export async function listCategories(type?: TransactionType): Promise<Category[]> {
  let query = supabase.from('categories').select('*').order('name');
  if (type) query = query.eq('type', type);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getCategory(id: string): Promise<Category> {
  const { data, error } = await supabase.from('categories').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

/** Creates a custom category for the signed-in user. */
export async function createCategory(name: string, type: TransactionType) {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw userError ?? new Error('Usuário não autenticado.');

  // user_id must match auth.uid(), otherwise the RLS insert policy rejects the row.
  const { error } = await supabase
    .from('categories')
    .insert({ name, type, user_id: userData.user.id });
  if (error) throw error;
}

/** Renames a custom category. The type cannot change (column privileges). */
export async function renameCategory(id: string, name: string) {
  const { error } = await supabase.from('categories').update({ name }).eq('id', id);
  if (error) throw error;
}

/** Deletes a custom category. Its transactions stay, without a category. */
export async function deleteCategory(id: string) {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}
