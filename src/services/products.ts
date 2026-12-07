import { supabase } from '../../supabase';

import type { Product } from '@/types/database';

/** Product data the user can edit. The quantity only changes through stock movements. */
export type ProductInput = {
  name: string;
  code: string | null;
  unit: string;
  cost_price: number;
  sale_price: number;
  min_quantity: number;
};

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

/**
 * Creates a product. A trigger logs `initialQuantity` as an "Estoque inicial"
 * entry, so the history matches the stock from the start.
 */
export async function createProduct(input: ProductInput, initialQuantity: number) {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw userError ?? new Error('Usuário não autenticado.');

  // user_id must match auth.uid(), otherwise the RLS insert policy rejects the row.
  const { error } = await supabase
    .from('products')
    .insert({ ...input, quantity: initialQuantity, user_id: userData.user.id });
  if (error) throw error;
}

export async function updateProduct(id: string, input: ProductInput) {
  const { error } = await supabase.from('products').update(input).eq('id', id);
  if (error) throw error;
}

/** Deletes the product and its stock history. Transactions created from it are kept. */
export async function deleteProduct(id: string) {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}
