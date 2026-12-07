import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ProductItem } from '@/components/product-item';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { SearchField } from '@/components/ui/search-field';
import { StateMessage } from '@/components/ui/state-message';
import { Spacing } from '@/constants/theme';
import { useFocusData } from '@/hooks/use-focus-data';
import { useTheme } from '@/hooks/use-theme';
import { listProducts } from '@/services/products';
import type { Product } from '@/types/database';
import { formatCurrency } from '@/utils/format';
import { filterProducts, inventoryTotals } from '@/utils/inventory';

const NO_PRODUCTS: Product[] = [];

export default function InventoryScreen() {
  const theme = useTheme();
  const { data: products, loading, error } = useFocusData(listProducts, NO_PRODUCTS);
  const [query, setQuery] = useState('');
  const [onlyRestock, setOnlyRestock] = useState(false);

  const totals = useMemo(() => inventoryTotals(products), [products]);
  const visible = useMemo(
    () => filterProducts(products, query, onlyRestock),
    [products, query, onlyRestock],
  );
  const firstLoad = loading && products.length === 0;

  return (
    <Screen withTabBar>
      <View style={styles.header}>
        <ThemedText type="subtitle" accessibilityRole="header">
          Estoque
        </ThemedText>
        <Button title="Produto" icon="add" compact onPress={() => router.push('/product/new')} />
      </View>

      <Card>
        <View style={styles.totals}>
          <View style={styles.total}>
            <ThemedText type="label">Produtos</ThemedText>
            <ThemedText type="heading">{totals.products}</ThemedText>
          </View>
          <View style={styles.total}>
            <ThemedText type="label">Repor</ThemedText>
            <ThemedText
              type="heading"
              style={totals.toRestock > 0 ? { color: theme.warning } : undefined}>
              {totals.toRestock}
            </ThemedText>
          </View>
          <View style={[styles.total, styles.wide]}>
            <ThemedText type="label">Valor em estoque</ThemedText>
            <ThemedText type="heading" numberOfLines={1}>
              {formatCurrency(totals.costValue)}
            </ThemedText>
          </View>
        </View>
      </Card>

      <SearchField value={query} onChangeText={setQuery} placeholder="Buscar por nome ou código" />

      <View style={styles.chips}>
        <Chip label="Todos" selected={!onlyRestock} onPress={() => setOnlyRestock(false)} />
        <Chip
          label={`Precisam de reposição (${totals.toRestock})`}
          icon="warning"
          selected={onlyRestock}
          onPress={() => setOnlyRestock(true)}
        />
      </View>

      {firstLoad ? <ActivityIndicator color={theme.text} /> : null}

      {error ? (
        <Card>
          <StateMessage icon="warning" title="Não foi possível carregar o estoque" message={error} />
        </Card>
      ) : null}

      {!loading && !error && products.length === 0 ? (
        <Card>
          <StateMessage
            icon="inventory"
            title="Nenhum produto cadastrado"
            message="Cadastre os produtos que você vende para acompanhar o estoque."
          />
          <Button title="Cadastrar produto" icon="add" onPress={() => router.push('/product/new')} />
        </Card>
      ) : null}

      {!loading && products.length > 0 && visible.length === 0 ? (
        <Card>
          <StateMessage
            icon="search"
            title="Nenhum produto encontrado"
            message={onlyRestock ? 'Nenhum produto precisa de reposição.' : 'Tente outro nome ou código.'}
          />
        </Card>
      ) : null}

      <View style={styles.list}>
        {visible.map((product) => (
          <ProductItem
            key={product.id}
            product={product}
            onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totals: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  total: {
    gap: Spacing.half,
  },
  wide: {
    flex: 1,
    alignItems: 'flex-end',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  list: {
    gap: Spacing.three,
  },
});
