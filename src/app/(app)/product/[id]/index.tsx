import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { MovementItem } from '@/components/movement-item';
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
import { deleteMovement, listMovements } from '@/services/stock';
import type { Product, StockMovement } from '@/types/database';
import { confirmAction, showError } from '@/utils/confirm';
import { toMessage } from '@/utils/errors';
import { formatCurrency } from '@/utils/format';
import { formatQuantity, profitMargin, stockStatus } from '@/utils/inventory';

type ProductData = { product: Product; movements: StockMovement[] };

export default function ProductScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useCallback(
    async (): Promise<ProductData> => {
      const [product, movements] = await Promise.all([getProduct(id), listMovements(id)]);
      return { product, movements };
    },
    [id],
  );
  const { data, loading, error, reload } = useFocusData<ProductData | null>(load, null);

  return (
    <Screen withHeader>
      <Stack.Screen options={{ title: data?.product.name ?? 'Produto' }} />

      {loading && !data ? <ActivityIndicator color={theme.text} /> : null}
      {error ? (
        <Card>
          <StateMessage icon="warning" title="Não foi possível carregar o produto" message={error} />
        </Card>
      ) : null}

      {data ? <ProductDetails product={data.product} movements={data.movements} onChange={reload} /> : null}
    </Screen>
  );
}

type ProductDetailsProps = ProductData & {
  /** Called after a movement is deleted, to load the new stock. */
  onChange: () => void;
};

function ProductDetails({ product, movements, onChange }: ProductDetailsProps) {
  const theme = useTheme();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const status = stockStatus(product);
  const quantity = Number(product.quantity);
  const cost = Number(product.cost_price);
  const sale = Number(product.sale_price);
  const margin = profitMargin(cost, sale);

  function openMovement(type: 'in' | 'out') {
    router.push({ pathname: '/product/[id]/movement', params: { id: product.id, type } });
  }

  async function handleDelete(movement: StockMovement) {
    const confirmed = await confirmAction(
      'Excluir movimentação',
      movement.transaction_id
        ? 'O estoque volta ao que era antes e a transação lançada no financeiro também é excluída.'
        : 'O estoque volta ao que era antes desta movimentação.',
    );
    if (!confirmed) return;

    setDeletingId(movement.id);
    try {
      await deleteMovement(movement.id);
      onChange();
    } catch (err) {
      showError(toMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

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

      <View style={styles.actions}>
        <View style={styles.flex}>
          <Button title="Entrada" icon="entry" onPress={() => openMovement('in')} />
        </View>
        <View style={styles.flex}>
          <Button
            title="Saída"
            icon="exit"
            variant="secondary"
            disabled={quantity <= 0}
            onPress={() => openMovement('out')}
          />
        </View>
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

      <Card label="Histórico" icon="history">
        {movements.length === 0 ? (
          <ThemedText type="small" themeColor="textSecondary">
            Nenhuma movimentação ainda. Use “Entrada” para registrar uma compra.
          </ThemedText>
        ) : (
          movements.map((movement) => (
            <MovementItem
              key={movement.id}
              movement={movement}
              unit={product.unit}
              deleting={deletingId === movement.id}
              onDelete={() => handleDelete(movement)}
            />
          ))
        )}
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
  actions: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  flex: {
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
});
