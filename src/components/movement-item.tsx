import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { StockMovement } from '@/types/database';
import { formatCurrency, isoToDisplayDate } from '@/utils/format';
import { formatQuantity } from '@/utils/inventory';

type MovementItemProps = {
  movement: StockMovement;
  unit: string;
  onDelete: () => void;
  deleting?: boolean;
};

/** One line of a product's stock history. */
export function MovementItem({ movement, unit, onDelete, deleting }: MovementItemProps) {
  const theme = useTheme();
  const isEntry = movement.type === 'in';
  const color = isEntry ? theme.income : theme.expense;
  const quantity = Number(movement.quantity);
  const price = movement.unit_price === null ? null : Number(movement.unit_price);

  return (
    <View style={[styles.row, { borderColor: theme.cardBorder }, deleting && styles.dimmed]}>
      <Icon name={isEntry ? 'entry' : 'exit'} color={color} size={22} />
      <View style={styles.info}>
        <ThemedText type="smallBold" style={{ color }}>
          {isEntry ? '+' : '−'} {formatQuantity(quantity, unit)}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
          {isoToDisplayDate(movement.date)}
          {movement.note ? ` · ${movement.note}` : ''}
        </ThemedText>
        {movement.transaction_id ? (
          <ThemedText type="small" style={{ color: theme.link }}>
            Lançado no financeiro
          </ThemedText>
        ) : null}
      </View>
      {price !== null ? (
        <View style={styles.values}>
          <ThemedText type="smallBold">{formatCurrency(quantity * price)}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {formatCurrency(price)}/{unit}
          </ThemedText>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Excluir movimentação"
        disabled={deleting}
        hitSlop={8}
        onPress={onDelete}
        style={({ pressed }) => [
          styles.deleteButton,
          { backgroundColor: theme.backgroundElement },
          pressed && styles.dimmed,
        ]}>
        <Icon name="delete" color={theme.textSecondary} size={16} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
  },
  info: {
    flex: 1,
    gap: Spacing.half,
  },
  values: {
    alignItems: 'flex-end',
    gap: Spacing.half,
  },
  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: {
    opacity: 0.5,
  },
});
