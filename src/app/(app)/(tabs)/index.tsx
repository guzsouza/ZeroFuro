import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { LowStockCard } from '@/components/low-stock-card';
import { MonthSelector } from '@/components/month-selector';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { TransactionItem } from '@/components/transaction-item';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { ProgressBar } from '@/components/ui/progress-bar';
import { SectionHeader } from '@/components/ui/section-header';
import { StateMessage } from '@/components/ui/state-message';
import { Spacing } from '@/constants/theme';
import { useFocusData } from '@/hooks/use-focus-data';
import { useTheme } from '@/hooks/use-theme';
import { useTransactions } from '@/hooks/use-transactions';
import { listProducts } from '@/services/products';
import { summarize } from '@/services/transactions';
import type { Product } from '@/types/database';
import { currentMonth, formatCurrency } from '@/utils/format';

const RECENT_COUNT = 5;
const NO_PRODUCTS: Product[] = [];

export default function HomeScreen() {
  const theme = useTheme();
  const [month, setMonth] = useState(currentMonth);
  const { transactions, loading, error } = useTransactions({ month });
  // If the inventory cannot be loaded, the home screen simply shows no alert.
  const { data: products } = useFocusData(listProducts, NO_PRODUCTS);

  // Totals only change when the list changes.
  const summary = useMemo(() => summarize(transactions), [transactions]);
  const biggestExpense = summary.expensesByCategory[0]?.total ?? 0;
  const balanceText = formatCurrency(summary.balance);

  return (
    <Screen withTabBar>
      <View style={styles.hero}>
        <ThemedText type="label">Saldo do mês</ThemedText>
        <ThemedText
          type="display"
          accessibilityRole="header"
          style={[
            styles.center,
            balanceText.length > 13 && styles.longAmount,
            summary.balance < 0 && { color: theme.expense },
          ]}>
          {balanceText}
        </ThemedText>
        <View style={styles.heroLine}>
          <View style={styles.heroItem}>
            <Icon name="income" color={theme.income} size={14} />
            <ThemedText type="small" themeColor="textSecondary">
              Receitas{' '}
              <ThemedText type="smallBold" style={{ color: theme.income }}>
                {formatCurrency(summary.income)}
              </ThemedText>
            </ThemedText>
          </View>
          <View style={styles.heroItem}>
            <Icon name="expense" color={theme.expense} size={14} />
            <ThemedText type="small" themeColor="textSecondary">
              Despesas{' '}
              <ThemedText type="smallBold" style={{ color: theme.expense }}>
                {formatCurrency(summary.expense)}
              </ThemedText>
            </ThemedText>
          </View>
        </View>
      </View>

      <MonthSelector value={month} onChange={setMonth} />

      <Button title="Nova transação" icon="add" onPress={() => router.push('/transaction/new')} />

      <LowStockCard products={products} />

      <FormError message={error} />
      {loading ? <ActivityIndicator color={theme.text} /> : null}

      {summary.expensesByCategory.length > 0 ? (
        <Card label="Despesas por categoria" icon="chart">
          {summary.expensesByCategory.map((item) => (
            <View key={item.name} style={styles.categoryRow}>
              <View style={styles.categoryLabel}>
                <ThemedText type="small" numberOfLines={1} style={styles.flex}>
                  {item.name}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {formatCurrency(item.total)}
                </ThemedText>
              </View>
              <ProgressBar value={biggestExpense > 0 ? item.total / biggestExpense : 0} />
            </View>
          ))}
        </Card>
      ) : null}

      <View style={styles.section}>
        <SectionHeader
          title="Últimas transações"
          icon="history"
          actionLabel="Ver todas"
          onAction={() => router.push('/transactions')}
        />
        {!loading && !error && transactions.length === 0 ? (
          <Card>
            <StateMessage
              icon="wallet"
              title="Nenhuma transação neste mês"
              message="Toque em “Nova transação” para registrar uma venda ou despesa."
            />
          </Card>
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
  hero: {
    alignItems: 'center',
    gap: Spacing.one,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  center: {
    textAlign: 'center',
  },
  // Big balances ("R$ 123.456,78") get a smaller size so they fit on phones.
  longAmount: {
    fontSize: 40,
    lineHeight: 48,
  },
  heroLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: Spacing.three,
    rowGap: Spacing.one,
  },
  heroItem: {
    flexDirection: 'row',
    alignItems: 'center',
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
    gap: Spacing.two,
  },
  flex: {
    flex: 1,
  },
});
