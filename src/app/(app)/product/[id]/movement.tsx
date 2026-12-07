import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { MovementForm } from '@/components/movement-form';
import { Screen } from '@/components/screen';
import { Card } from '@/components/ui/card';
import { StateMessage } from '@/components/ui/state-message';
import { useTheme } from '@/hooks/use-theme';
import { getProduct } from '@/services/products';
import { registerMovement } from '@/services/stock';
import type { Product } from '@/types/database';
import { toMessage } from '@/utils/errors';

export default function MovementScreen() {
  const theme = useTheme();
  const { id, type } = useLocalSearchParams<{ id: string; type?: string }>();
  const initialType = type === 'out' ? 'out' : 'in';
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProduct(id)
      .then(setProduct)
      .catch((err: unknown) => setError(toMessage(err, { PGRST116: 'Produto não encontrado.' })));
  }, [id]);

  return (
    <Screen withHeader>
      <Stack.Screen options={{ title: product ? product.name : 'Movimentar estoque' }} />
      {error ? (
        <Card>
          <StateMessage icon="warning" title="Não foi possível abrir o produto" message={error} />
        </Card>
      ) : null}
      {!product && !error ? <ActivityIndicator color={theme.text} /> : null}
      {product ? (
        <MovementForm
          product={product}
          initialType={initialType}
          onSubmit={async (input) => {
            await registerMovement(input);
            if (router.canGoBack()) router.back();
            else router.replace({ pathname: '/product/[id]', params: { id } });
          }}
        />
      ) : null}
    </Screen>
  );
}
