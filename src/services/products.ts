import { supabase } from '../../supabase';

import type { Product } from '@/types/database';

/** The user's products, by name. RLS only returns the user's own rows. */
export async function listProducts(): Promise<Product[]> {
  const { data, error } = await supabase.from('products').select('*').order('name');
  if (error) throw error;
  return data;
}

export async function getProduct(id: string): Promise<Product> {
  const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}
