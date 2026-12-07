import { supabase } from '../../supabase';

import type { TransactionType, TransactionWithCategory } from '@/types/database';
import { monthRange, type MonthRef } from '@/utils/format';

const SELECT_WITH_CATEGORY = '*, category:categories(*)';

export type TransactionInput = {
  description: string;
  amount: number;
  date: string;
  type: TransactionType;
  category_id: string | null;
};

export type TransactionFilters = {
  month: MonthRef;
  categoryId?: string | null;
};

/** Transactions of one month, newest first. RLS only returns the user's own rows. */
export async function listTransactions({
  month,
  categoryId,
}: TransactionFilters): Promise<TransactionWithCategory[]> {
  const { start, end } = monthRange(month);

  let query = supabase
    .from('transactions')
    .select(SELECT_WITH_CATEGORY)
    .gte('date', start)
    .lte('date', end)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (categoryId) query = query.eq('category_id', categoryId);

  const { data, error } = await query;
  if (error) throw error;
  return data as TransactionWithCategory[];
}

/** Transactions between two ISO dates (inclusive), oldest first. Used by the reports. */
export async function listTransactionsBetween(
  start: string,
  end: string,
): Promise<TransactionWithCategory[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select(SELECT_WITH_CATEGORY)
    .gte('date', start)
    .lte('date', end)
    .order('date', { ascending: true });
  if (error) throw error;
  return data as TransactionWithCategory[];
}

export async function getTransaction(id: string): Promise<TransactionWithCategory> {
  const { data, error } = await supabase
    .from('transactions')
    .select(SELECT_WITH_CATEGORY)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as TransactionWithCategory;
}

export async function createTransaction(input: TransactionInput) {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw userError ?? new Error('Usuário não autenticado.');

  // user_id must match auth.uid(), otherwise the RLS insert policy rejects the row.
  const { error } = await supabase
    .from('transactions')
    .insert({ ...input, user_id: userData.user.id });
  if (error) throw error;
}

export async function updateTransaction(id: string, input: TransactionInput) {
  const { error } = await supabase.from('transactions').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteTransaction(id: string) {
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw error;
}
