import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { listTransactions, type TransactionFilters } from '@/services/transactions';
import type { TransactionWithCategory } from '@/types/database';

/**
 * Loads the transactions of a month (optionally of one category).
 * Reloads every time the screen gets focus, so a new or edited
 * transaction shows up when the user comes back from the form.
 */
export function useTransactions({ month, categoryId }: TransactionFilters) {
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { year, month: monthIndex } = month;

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError(null);

      listTransactions({ month: { year, month: monthIndex }, categoryId })
        .then((data) => {
          if (active) setTransactions(data);
        })
        .catch((err: Error) => {
          if (active) setError(err.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      // Ignores the answer of an old request if the filters changed meanwhile.
      return () => {
        active = false;
      };
    }, [year, monthIndex, categoryId]),
  );

  return { transactions, loading, error };
}
