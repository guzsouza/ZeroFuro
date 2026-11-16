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
