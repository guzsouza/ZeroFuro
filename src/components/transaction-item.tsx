import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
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
  const sign = isIncome ? '+' : '−';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.pressed,
      ]}>
      <View style={styles.info}>
        <ThemedText numberOfLines={1}>{transaction.description}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {transaction.category?.name ?? 'Sem categoria'} · {isoToDisplayDate(transaction.date)}
        </ThemedText>
      </View>
      <ThemedText type="smallBold" style={{ color: isIncome ? theme.income : theme.expense }}>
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
    borderRadius: Spacing.three,
  },
  info: {
    flex: 1,
    gap: Spacing.half,
  },
  pressed: {
    opacity: 0.7,
  },
});
