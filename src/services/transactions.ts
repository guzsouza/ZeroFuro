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

export type MonthSummary = {
  income: number;
  expense: number;
  balance: number;
  /** Expenses grouped by category, biggest first. */
  expensesByCategory: { name: string; total: number }[];
};

/** Totals are computed in the app from the month's transactions. */
export function summarize(transactions: TransactionWithCategory[]): MonthSummary {
  let income = 0;
  let expense = 0;
  const byCategory = new Map<string, number>();

  for (const t of transactions) {
    const amount = Number(t.amount);
    if (t.type === 'income') {
      income += amount;
    } else {
      expense += amount;
      const name = t.category?.name ?? 'Sem categoria';
      byCategory.set(name, (byCategory.get(name) ?? 0) + amount);
    }
  }

  const expensesByCategory = [...byCategory.entries()]
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total);

  return { income, expense, balance: income - expense, expensesByCategory };
}
