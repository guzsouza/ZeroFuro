import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { StockBadge } from '@/components/stock-badge';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Product } from '@/types/database';
import { formatQuantity, productsToRestock, stockStatus } from '@/utils/inventory';

const MAX_ITEMS = 5;

/** Home card with the products that need restocking. Renders nothing when all is fine. */
export function LowStockCard({ products }: { products: Product[] }) {
  const theme = useTheme();
  const all = productsToRestock(products);
  if (all.length === 0) return null;

  const shown = all.slice(0, MAX_ITEMS);
  const hidden = all.length - shown.length;

  return (
    <Card
      label={all.length === 1 ? '1 produto para repor' : `${all.length} produtos para repor`}
      icon="warning"
      style={{ borderColor: theme.warning }}
      action={
        <Pressable accessibilityRole="link" hitSlop={8} onPress={() => router.push('/inventory')}>
          <ThemedText type="small" style={{ color: theme.link }}>
            Ver estoque
          </ThemedText>
        </Pressable>
      }>
      {shown.map((product) => (
        <Pressable
          key={product.id}
          accessibilityRole="button"
          accessibilityLabel={`${product.name}: ${formatQuantity(product.quantity, product.unit)} de mínimo ${formatQuantity(product.min_quantity, product.unit)}`}
          onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
          <View style={styles.info}>
            <ThemedText type="smallBold" numberOfLines={1}>
              {product.name}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {formatQuantity(product.quantity, product.unit)} · mín.{' '}
              {formatQuantity(product.min_quantity, product.unit)}
            </ThemedText>
          </View>
          <StockBadge status={stockStatus(product)} />
          <Icon name="chevronRight" color={theme.textSecondary} size={16} />
        </Pressable>
      ))}
      {hidden > 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          e mais {hidden} {hidden === 1 ? 'produto' : 'produtos'}.
        </ThemedText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  info: {
    flex: 1,
    gap: Spacing.half,
  },
  pressed: {
    opacity: 0.7,
  },
});
