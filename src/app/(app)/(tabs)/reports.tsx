import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { CategoryBars } from '@/components/charts/category-bars';
import { MonthBars } from '@/components/charts/month-bars';
import { MonthSelector } from '@/components/month-selector';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { ProgressBar } from '@/components/ui/progress-bar';
import { StateMessage } from '@/components/ui/state-message';
import { Spacing } from '@/constants/theme';
import { useFocusData } from '@/hooks/use-focus-data';
import { useTheme } from '@/hooks/use-theme';
import { listProducts } from '@/services/products';
import { listTransactionsBetween } from '@/services/transactions';
import type { Product, TransactionWithCategory } from '@/types/database';
import { currentMonth, formatCurrency, formatMonth, monthRange, type MonthRef } from '@/utils/format';
import { inventoryTotals } from '@/utils/inventory';
import { categoryBreakdown, lastMonths, monthlyTotals, yearRevenue } from '@/utils/reports';

const MONTHS_IN_CHART = 6;
const NO_TRANSACTIONS: TransactionWithCategory[] = [];
const NO_PRODUCTS: Product[] = [];

export default function ReportsScreen() {
  const theme = useTheme();
  // The chart shows 6 months ending at `endMonth`; `selected` is the month in focus.
  const [endMonth, setEndMonth] = useState<MonthRef>(currentMonth);
  const [selected, setSelected] = useState<MonthRef>(currentMonth);

  const months = useMemo(() => lastMonths(endMonth, MONTHS_IN_CHART), [endMonth]);
  // One query covers the chart and the revenue since January (for the MEI limit).
  const start = [monthRange(months[0]).start, `${endMonth.year}-01-01`].sort()[0];
  const end = monthRange(endMonth).end;
  const load = useCallback(() => listTransactionsBetween(start, end), [start, end]);
  const { data: transactions, loading, error } = useFocusData(load, NO_TRANSACTIONS);
  const { data: products } = useFocusData(listProducts, NO_PRODUCTS);

  const totals = useMemo(() => monthlyTotals(transactions, months), [transactions, months]);
  const expenses = useMemo(() => categoryBreakdown(transactions, 'expense', selected), [transactions, selected]);
  const incomes = useMemo(() => categoryBreakdown(transactions, 'income', selected), [transactions, selected]);
  const revenue = useMemo(() => yearRevenue(transactions, endMonth), [transactions, endMonth]);
  const stock = useMemo(() => inventoryTotals(products), [products]);

  const selectedTotals = totals.find(
    (t) => t.month.year === selected.year && t.month.month === selected.month,
  );
  const period = totals.reduce(
    (acc, t) => ({ income: acc.income + t.income, expense: acc.expense + t.expense }),
    { income: 0, expense: 0 },
  );
  const revenueColor =
    revenue.status === 'over' ? theme.expense : revenue.status === 'attention' ? theme.warning : undefined;

  function changeEndMonth(month: MonthRef) {
    setEndMonth(month);
    setSelected(month);
  }

  return (
    <Screen withTabBar>
      <ThemedText type="subtitle" accessibilityRole="header">
        Relatórios
      </ThemedText>

      <View style={styles.group}>
        <ThemedText type="label">Últimos 6 meses até</ThemedText>
        <MonthSelector value={endMonth} onChange={changeEndMonth} />
      </View>

      {loading && transactions.length === 0 ? <ActivityIndicator color={theme.text} /> : null}
      {error ? (
        <Card>
          <StateMessage icon="warning" title="Não foi possível carregar os relatórios" message={error} />
        </Card>
      ) : null}

      <Card label="Receitas x despesas" icon="reports">
        <MonthBars data={totals} selected={selected} onSelect={setSelected} />
        <View style={styles.legend}>
          <LegendItem color={theme.income} label="Receitas" />
          <LegendItem color={theme.expense} label="Despesas" />
          <ThemedText type="small" themeColor="textSecondary">
            Toque em um mês para ver os detalhes.
          </ThemedText>
        </View>
        {selectedTotals ? (
          <View style={styles.totals}>
            <Total label={formatMonth(selected)} value="" />
            <Total label="Receitas" value={formatCurrency(selectedTotals.income)} color={theme.income} />
            <Total label="Despesas" value={formatCurrency(selectedTotals.expense)} color={theme.expense} />
            <Total
              label="Saldo"
              value={formatCurrency(selectedTotals.balance)}
              color={selectedTotals.balance < 0 ? theme.expense : undefined}
            />
          </View>
        ) : null}
      </Card>

      <Card label={`Despesas por categoria · ${formatMonth(selected)}`} icon="chart">
        <CategoryBars items={expenses} emptyMessage="Nenhuma despesa neste mês." />
      </Card>

      <Card label={`Receitas por categoria · ${formatMonth(selected)}`} icon="income">
        <CategoryBars items={incomes} color={theme.income} emptyMessage="Nenhuma receita neste mês." />
      </Card>

      <Card label={`Faturamento MEI em ${endMonth.year}`} icon="insights">
        <ThemedText type="heading" style={revenueColor ? { color: revenueColor } : undefined}>
          {formatCurrency(revenue.revenue)}
        </ThemedText>
        <ProgressBar value={revenue.share} color={revenueColor} height={10} />
        <ThemedText type="small" themeColor="textSecondary">
          {Math.round(revenue.share * 100)}% do limite anual de {formatCurrency(revenue.limit)}
          {revenue.remaining > 0 ? ` · faltam ${formatCurrency(revenue.remaining)}` : ''}.
        </ThemedText>
        <ThemedText type="small" style={revenueColor ? { color: revenueColor } : undefined}>
          {revenue.status === 'over'
            ? 'O faturamento passou do limite do MEI. Procure um contador para ver o desenquadramento.'
            : revenue.status === 'attention'
              ? 'Atenção: o faturamento já passou de 80% do limite do ano.'
              : `Soma das receitas de janeiro até ${formatMonth(endMonth).toLowerCase()}.`}
        </ThemedText>
      </Card>

      <Card label="Resumo dos 6 meses" icon="savings">
        <InfoRow label="Receitas" value={formatCurrency(period.income)} color={theme.income} />
        <InfoRow label="Despesas" value={formatCurrency(period.expense)} color={theme.expense} />
        <InfoRow label="Saldo" value={formatCurrency(period.income - period.expense)} />
        <InfoRow label="Média de receitas por mês" value={formatCurrency(period.income / MONTHS_IN_CHART)} />
      </Card>

      {products.length > 0 ? (
        <Card label="Estoque hoje" icon="inventory">
          <InfoRow label="Valor de custo" value={formatCurrency(stock.costValue)} />
          <InfoRow label="Valor de venda" value={formatCurrency(stock.saleValue)} />
          <InfoRow
            label="Lucro se vender tudo"
            value={formatCurrency(stock.saleValue - stock.costValue)}
            color={theme.income}
          />
          <InfoRow
            label="Produtos para repor"
            value={String(stock.toRestock)}
            color={stock.toRestock > 0 ? theme.warning : undefined}
          />
        </Card>
      ) : null}
    </Screen>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

function Total({ label, value, color }: { label: string; value: string; color?: string }) {
  if (!value) {
    return (
      <ThemedText type="smallBold" style={styles.totalTitle}>
        {label}
      </ThemedText>
    );
  }
  return (
    <View style={styles.total}>
      <ThemedText type="label">{label}</ThemedText>
      <ThemedText type="smallBold" style={color ? { color } : undefined}>
        {value}
      </ThemedText>
    </View>
  );
}

function InfoRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.infoRow}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold" style={color ? { color } : undefined}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: Spacing.two,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: Spacing.three,
    rowGap: Spacing.one,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  totals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  totalTitle: {
    width: '100%',
  },
  total: {
    flexGrow: 1,
    gap: Spacing.half,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
});
