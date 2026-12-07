import { Pressable, StyleSheet, View } from 'react-native';

import { StockBadge } from '@/components/stock-badge';
import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Product } from '@/types/database';
import { formatCurrency } from '@/utils/format';
import { formatQuantity, stockStatus } from '@/utils/inventory';

type ProductItemProps = {
  product: Product;
  onPress?: () => void;
};

/**
 * Product card: big quantity on the left (like the temperature in the
 * prototype's city cards), name and details below, status on the right.
 */
export function ProductItem({ product, onPress }: ProductItemProps) {
  const theme = useTheme();
  const status = stockStatus(product);
  const statusColor =
    status === 'out' ? theme.expense : status === 'low' ? theme.warning : theme.textSecondary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatQuantity(product.quantity, product.unit)} em estoque`}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: status === 'ok' ? theme.cardBorder : statusColor,
        },
        pressed && styles.pressed,
      ]}>
      <View style={styles.info}>
        <View style={styles.quantityRow}>
          <ThemedText style={[styles.quantity, status !== 'ok' && { color: statusColor }]}>
            {formatQuantity(product.quantity)}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {product.unit}
          </ThemedText>
        </View>
        <ThemedText type="smallBold" numberOfLines={1}>
          {product.name}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
          {product.code ? `${product.code} · ` : ''}mín. {formatQuantity(product.min_quantity)}
        </ThemedText>
      </View>

      <View style={styles.side}>
        <View style={[styles.iconCircle, { backgroundColor: theme.backgroundElement }]}>
          <Icon name="inventory" color={statusColor} size={22} />
        </View>
        <ThemedText type="smallBold">{formatCurrency(Number(product.sale_price))}</ThemedText>
        <StockBadge status={status} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.large,
    borderWidth: 1,
  },
  info: {
    flex: 1,
    gap: Spacing.half,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.one,
  },
  quantity: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: 300,
  },
  side: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
});
