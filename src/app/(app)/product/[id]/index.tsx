import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { StockBadge } from '@/components/stock-badge';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StateMessage } from '@/components/ui/state-message';
import { Spacing } from '@/constants/theme';
import { useFocusData } from '@/hooks/use-focus-data';
import { useTheme } from '@/hooks/use-theme';
import { getProduct } from '@/services/products';
import type { Product } from '@/types/database';
import { formatCurrency } from '@/utils/format';
import { formatQuantity, profitMargin, stockStatus } from '@/utils/inventory';

export default function ProductScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const loadProduct = useCallback(() => getProduct(id), [id]);
  const { data: product, loading, error } = useFocusData<Product | null>(loadProduct, null);

  return (
    <Screen withHeader>
      <Stack.Screen options={{ title: product?.name ?? 'Produto' }} />

      {loading && !product ? <ActivityIndicator color={theme.text} /> : null}
      {error ? (
        <Card>
          <StateMessage icon="warning" title="Não foi possível carregar o produto" message={error} />
        </Card>
      ) : null}

      {product ? <ProductDetails product={product} /> : null}
    </Screen>
  );
}

function ProductDetails({ product }: { product: Product }) {
  const theme = useTheme();
  const status = stockStatus(product);
  const quantity = Number(product.quantity);
  const cost = Number(product.cost_price);
  const sale = Number(product.sale_price);
  const margin = profitMargin(cost, sale);

  return (
    <>
      <View style={styles.hero}>
        <ThemedText type="label">Em estoque</ThemedText>
        <View style={styles.quantityRow}>
          <ThemedText
            type="display"
            style={status === 'ok' ? undefined : { color: status === 'out' ? theme.expense : theme.warning }}>
            {formatQuantity(quantity)}
          </ThemedText>
          <ThemedText type="heading" themeColor="textSecondary">
            {product.unit}
          </ThemedText>
        </View>
        <StockBadge status={status} style={styles.centered} />
        <ThemedText type="small" themeColor="textSecondary">
          {product.code ? `Código ${product.code} · ` : ''}
          Mínimo {formatQuantity(Number(product.min_quantity), product.unit)}
        </ThemedText>
      </View>

      <Card label="Preços e valores" icon="savings">
        <InfoRow label="Preço de custo" value={formatCurrency(cost)} />
        <InfoRow label="Preço de venda" value={formatCurrency(sale)} />
        <InfoRow
          label="Margem de lucro"
          value={margin === null ? '—' : `${margin.toLocaleString('pt-BR')}%`}
          color={margin === null ? undefined : margin < 0 ? theme.expense : theme.income}
        />
        <InfoRow label="Valor em estoque (custo)" value={formatCurrency(quantity * cost)} />
      </Card>

      <Button
        title="Editar produto"
        icon="edit"
        variant="secondary"
        onPress={() => router.push({ pathname: '/product/[id]/edit', params: { id: product.id } })}
      />
    </>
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
  hero: {
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
  },
  centered: {
    alignSelf: 'center',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
});
