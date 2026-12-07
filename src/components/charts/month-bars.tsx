import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatCurrency, formatMonth, type MonthRef } from '@/utils/format';
import { compactAmount, shortMonth, type MonthTotals } from '@/utils/reports';

const BAR_AREA = 96;

type MonthBarsProps = {
  data: MonthTotals[];
  selected: MonthRef;
  onSelect: (month: MonthRef) => void;
};

const sameMonth = (a: MonthRef, b: MonthRef) => a.year === b.year && a.month === b.month;

/**
 * Income vs expenses per month, one pill per month (like the hourly forecast
 * pills of the prototype). Tapping a pill selects that month.
 */
export function MonthBars({ data, selected, onSelect }: MonthBarsProps) {
  const theme = useTheme();
  const max = Math.max(0, ...data.flatMap((d) => [d.income, d.expense]));

  const barHeight = (value: number) => {
    if (value <= 0 || max <= 0) return 0;
    return Math.max(3, (value / max) * BAR_AREA);
  };

  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {data.map((d) => {
        const isSelected = sameMonth(d.month, selected);
        return (
          <Pressable
            key={`${d.month.year}-${d.month.month}`}
            accessibilityRole="radio"
            aria-checked={isSelected}
            accessibilityLabel={`${formatMonth(d.month)}: receitas ${formatCurrency(d.income)}, despesas ${formatCurrency(d.expense)}`}
            onPress={() => onSelect(d.month)}
            style={({ pressed }) => [
              styles.pill,
              {
                backgroundColor: isSelected ? theme.backgroundSelected : theme.backgroundElement,
                borderColor: isSelected ? theme.link : theme.border,
              },
              pressed && styles.pressed,
            ]}>
            <ThemedText
              type="small"
              style={[styles.month, { color: isSelected ? theme.text : theme.textSecondary }]}>
              {shortMonth(d.month)}
            </ThemedText>
            <View style={styles.bars}>
              <View style={[styles.bar, { height: barHeight(d.income), backgroundColor: theme.income }]} />
              <View style={[styles.bar, { height: barHeight(d.expense), backgroundColor: theme.expense }]} />
            </View>
            <ThemedText
              numberOfLines={1}
              style={[styles.value, { color: d.balance < 0 ? theme.expense : theme.text }]}>
              {compactAmount(d.balance)}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  pill: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.three,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  month: {
    fontSize: 12,
    lineHeight: 16,
  },
  bars: {
    height: BAR_AREA,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  bar: {
    width: 7,
    borderRadius: 4,
  },
  value: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: 600,
  },
  pressed: {
    opacity: 0.7,
  },
});
