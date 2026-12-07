import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { FormError } from '@/components/form-error';
import { Screen } from '@/components/screen';
import { TransactionForm } from '@/components/transaction-form';
import { useTheme } from '@/hooks/use-theme';
import {
  deleteTransaction,
  getTransaction,
  updateTransaction,
  type TransactionInput,
} from '@/services/transactions';
import { confirmAction } from '@/utils/confirm';

export default function EditTransactionScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [initial, setInitial] = useState<TransactionInput | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getTransaction(id)
      .then((t) =>
        setInitial({
          description: t.description,
          amount: Number(t.amount),
          date: t.date,
          type: t.type,
          category_id: t.category_id,
        }),
      )
      .catch(() => setError('Transação não encontrada.'));
  }, [id]);

  // Comes back to the list. Uses replace when the page was opened directly (e.g. reload on web).
  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/transactions');
  }

  return (
    <Screen withHeader>
      <FormError message={error} />
      {!initial && !error ? <ActivityIndicator color={theme.text} /> : null}
      {initial ? (
        <TransactionForm
          initial={initial}
          submitLabel="Salvar alterações"
          onSubmit={async (input) => {
            await updateTransaction(id, input);
            goBack();
          }}
          onDelete={async () => {
            const confirmed = await confirmAction(
              'Excluir transação',
              'Esta ação não pode ser desfeita.',
            );
            if (!confirmed) return;
            await deleteTransaction(id);
            goBack();
          }}
        />
      ) : null}
    </Screen>
  );
}
