import { router } from 'expo-router';

import { Screen } from '@/components/screen';
import { TransactionForm } from '@/components/transaction-form';
import { createTransaction } from '@/services/transactions';

export default function NewTransactionScreen() {
  return (
    <Screen withHeader>
      <TransactionForm
        submitLabel="Salvar"
        onSubmit={async (input) => {
          await createTransaction(input);
          // replace when the page was opened directly (e.g. reload on web).
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }}
      />
    </Screen>
  );
}
