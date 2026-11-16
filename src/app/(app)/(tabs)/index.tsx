import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { MonthSelector } from '@/components/month-selector';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TransactionItem } from '@/components/transaction-item';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTransactions } from '@/hooks/use-transactions';
import { summarize } from '@/services/transactions';
import { currentMonth, formatCurrency } from '@/utils/format';

const RECENT_COUNT = 5;

export default function HomeScreen() {
  const theme = useTheme();
  const [month, setMonth] = useState(currentMonth);
  const { transactions, loading, error } = useTransactions({ month });

  // Totals only change when the list changes.
  const summary = useMemo(() => summarize(transactions), [transactions]);
  const biggestExpense = summary.expensesByCategory[0]?.total ?? 0;

  return (
    <Screen withTabBar>
      <ThemedText type="subtitle">Resumo</ThemedText>
      <MonthSelector value={month} onChange={setMonth} />

      <ThemedView type="backgroundElement" style={styles.balanceCard}>
        <ThemedText type="small" themeColor="textSecondary">
          Saldo do mês
        </ThemedText>
        <ThemedText
          type="subtitle"
          style={{ color: summary.balance < 0 ? theme.expense : theme.text }}>
          {formatCurrency(summary.balance)}
        </ThemedText>
      </ThemedView>

      <View style={styles.row}>
        <ThemedView type="backgroundElement" style={styles.smallCard}>
          <ThemedText type="small" themeColor="textSecondary">
            Receitas
          </ThemedText>
          <ThemedText type="smallBold" style={{ color: theme.income }}>
            {formatCurrency(summary.income)}
          </ThemedText>
        </ThemedView>
        <ThemedView type="backgroundElement" style={styles.smallCard}>
          <ThemedText type="small" themeColor="textSecondary">
            Despesas
          </ThemedText>
          <ThemedText type="smallBold" style={{ color: theme.expense }}>
            {formatCurrency(summary.expense)}
          </ThemedText>
        </ThemedView>
      </View>

      <Button title="+ Nova transação" onPress={() => router.push('/transaction/new')} />

      <FormError message={error} />
      {loading ? <ActivityIndicator /> : null}

      {summary.expensesByCategory.length > 0 ? (
        <View style={styles.section}>
          <ThemedText type="smallBold">Despesas por categoria</ThemedText>
          {summary.expensesByCategory.map((item) => (
            <View key={item.name} style={styles.categoryRow}>
              <View style={styles.categoryLabel}>
                <ThemedText type="small">{item.name}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {formatCurrency(item.total)}
                </ThemedText>
              </View>
              <View style={[styles.barTrack, { backgroundColor: theme.backgroundElement }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      backgroundColor: theme.expense,
                      width: `${(item.total / biggestExpense) * 100}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.section}>
        <ThemedText type="smallBold">Últimas transações</ThemedText>
        {!loading && transactions.length === 0 ? (
          <ThemedText type="small" themeColor="textSecondary">
            Nenhuma transação neste mês. Toque em “Nova transação” para começar.
          </ThemedText>
        ) : null}
        {transactions.slice(0, RECENT_COUNT).map((t) => (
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
  balanceCard: {
    padding: Spacing.four,
    borderRadius: Spacing.four,
    gap: Spacing.one,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  smallCard: {
    flex: 1,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
  section: {
    gap: Spacing.two,
  },
  categoryRow: {
    gap: Spacing.one,
  },
  categoryLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
});
