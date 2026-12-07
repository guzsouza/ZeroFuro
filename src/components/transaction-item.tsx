import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { TransactionWithCategory } from '@/types/database';
import { formatCurrency, isoToDisplayDate } from '@/utils/format';

type TransactionItemProps = {
  transaction: TransactionWithCategory;
  onPress?: () => void;
};

export function TransactionItem({ transaction, onPress }: TransactionItemProps) {
  const theme = useTheme();
  const isIncome = transaction.type === 'income';
  const color = isIncome ? theme.income : theme.expense;
  const sign = isIncome ? '+' : '−';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: theme.card, borderColor: theme.cardBorder },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.badge, { backgroundColor: theme.backgroundElement }]}>
        <Icon name={isIncome ? 'income' : 'expense'} color={color} size={16} />
      </View>
      <View style={styles.info}>
        <ThemedText numberOfLines={1}>{transaction.description}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
          {transaction.category?.name ?? 'Sem categoria'} · {isoToDisplayDate(transaction.date)}
        </ThemedText>
      </View>
      <ThemedText type="smallBold" style={{ color }}>
        {sign} {formatCurrency(Number(transaction.amount))}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.medium,
    borderWidth: 1,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: Spacing.half,
  },
  pressed: {
    opacity: 0.75,
  },
});
