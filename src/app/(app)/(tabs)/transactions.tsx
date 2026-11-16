import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { MonthSelector } from '@/components/month-selector';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { TransactionItem } from '@/components/transaction-item';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Spacing } from '@/constants/theme';
import { useTransactions } from '@/hooks/use-transactions';
import { listCategories } from '@/services/categories';
import type { Category } from '@/types/database';
import { currentMonth } from '@/utils/format';

export default function TransactionsScreen() {
  const [month, setMonth] = useState(currentMonth);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const { transactions, loading, error } = useTransactions({ month, categoryId });

  useEffect(() => {
    listCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  return (
    <Screen withTabBar>
      <View style={styles.header}>
        <ThemedText type="subtitle">Transações</ThemedText>
        <Button title="+ Nova" onPress={() => router.push('/transaction/new')} />
      </View>

      <MonthSelector value={month} onChange={setMonth} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chips}>
          <Chip label="Todas" selected={categoryId === null} onPress={() => setCategoryId(null)} />
          {categories.map((c) => (
            <Chip
              key={c.id}
              label={c.name}
              selected={categoryId === c.id}
              onPress={() => setCategoryId(c.id)}
            />
          ))}
        </View>
      </ScrollView>

      <FormError message={error} />
      {loading ? <ActivityIndicator /> : null}

      {!loading && transactions.length === 0 ? (
        <ThemedText themeColor="textSecondary">Nenhuma transação encontrada.</ThemedText>
      ) : null}

      <View style={styles.list}>
        {transactions.map((t) => (
          <TransactionItem
            key={t.id}
            transaction={t}
            onPress={() => router.push({ pathname: '/transaction/[id]', params: { id: t.id } })}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chips: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  list: {
    gap: Spacing.two,
  },
});
