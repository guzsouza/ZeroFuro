import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { MonthSelector } from '@/components/month-selector';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { TransactionItem } from '@/components/transaction-item';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { StateMessage } from '@/components/ui/state-message';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTransactions } from '@/hooks/use-transactions';
import { listCategories } from '@/services/categories';
import { summarize } from '@/services/transactions';
import type { Category } from '@/types/database';
import { currentMonth, formatCurrency } from '@/utils/format';

export default function TransactionsScreen() {
  const theme = useTheme();
  const [month, setMonth] = useState(currentMonth);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const { transactions, loading, error } = useTransactions({ month, categoryId });
  const summary = useMemo(() => summarize(transactions), [transactions]);

  useEffect(() => {
    listCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  return (
    <Screen withTabBar>
      <View style={styles.header}>
        <ThemedText type="subtitle" accessibilityRole="header">
          Transações
        </ThemedText>
        <Button title="Nova" icon="add" compact onPress={() => router.push('/transaction/new')} />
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

      <Card>
        <View style={styles.totals}>
          <View style={styles.total}>
            <ThemedText type="label">Entradas</ThemedText>
            <ThemedText type="smallBold" style={{ color: theme.income }}>
              {formatCurrency(summary.income)}
            </ThemedText>
          </View>
          <View style={styles.total}>
            <ThemedText type="label">Saídas</ThemedText>
            <ThemedText type="smallBold" style={{ color: theme.expense }}>
              {formatCurrency(summary.expense)}
            </ThemedText>
          </View>
          <View style={styles.total}>
            <ThemedText type="label">Saldo</ThemedText>
            <ThemedText type="smallBold">{formatCurrency(summary.balance)}</ThemedText>
          </View>
        </View>
      </Card>

      <FormError message={error} />
      {loading ? <ActivityIndicator color={theme.text} /> : null}

      {!loading && !error && transactions.length === 0 ? (
        <Card>
          <StateMessage
            icon="transactions"
            title="Nenhuma transação encontrada"
            message="Mude o mês ou o filtro de categoria, ou registre uma nova transação."
          />
        </Card>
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
  totals: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  total: {
    flex: 1,
    gap: Spacing.half,
  },
  list: {
    gap: Spacing.two,
  },
});
