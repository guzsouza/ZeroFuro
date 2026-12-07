import { supabase } from '../../supabase';

import type { StockMovement, StockMovementType } from '@/types/database';

export type MovementInput = {
  productId: string;
  type: StockMovementType;
  quantity: number;
  unitPrice: number | null;
  /** AAAA-MM-DD */
  date: string;
  note: string | null;
  /** Also create the sale (income) or purchase (expense) in the cash flow. */
  createTransaction: boolean;
};

const HISTORY_LIMIT = 100;

/** Latest movements of a product, newest first. */
export async function listMovements(productId: string): Promise<StockMovement[]> {
  const { data, error } = await supabase
    .from('stock_movements')
    .select('*')
    .eq('product_id', productId)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(HISTORY_LIMIT);
  if (error) throw error;
  return data;
}

/**
 * Registers an entry or exit through the database function, which updates the
 * stock, blocks negative stock and creates the transaction in one go.
 */
export async function registerMovement(input: MovementInput) {
  const { error } = await supabase.rpc('register_stock_movement', {
    p_product_id: input.productId,
    p_type: input.type,
    p_quantity: input.quantity,
    p_unit_price: input.unitPrice,
    p_date: input.date,
    p_note: input.note,
    p_create_transaction: input.createTransaction,
  });
  if (error) throw error;
}

/** Deletes a movement (the stock is reverted) and the transaction created with it. */
export async function deleteMovement(id: string) {
  const { error } = await supabase.rpc('delete_stock_movement', {
    p_movement_id: id,
    p_delete_transaction: true,
  });
  if (error) throw error;
}
