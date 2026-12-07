import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { ProductForm } from '@/components/product-form';
import { Screen } from '@/components/screen';
import { Card } from '@/components/ui/card';
import { StateMessage } from '@/components/ui/state-message';
import { useTheme } from '@/hooks/use-theme';
import { deleteProduct, getProduct, updateProduct, type ProductInput } from '@/services/products';
import { confirmAction } from '@/utils/confirm';
import { toMessage } from '@/utils/errors';

export default function EditProductScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [initial, setInitial] = useState<ProductInput | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Loaded once: reloading on focus would throw away what the user typed.
  useEffect(() => {
    getProduct(id)
      .then((p) =>
        setInitial({
          name: p.name,
          code: p.code,
          unit: p.unit,
          cost_price: Number(p.cost_price),
          sale_price: Number(p.sale_price),
          min_quantity: Number(p.min_quantity),
        }),
      )
      .catch((err: unknown) => setError(toMessage(err, { PGRST116: 'Produto não encontrado.' })));
  }, [id]);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/product/[id]', params: { id } });
  }

  return (
    <Screen withHeader>
      {error ? (
        <Card>
          <StateMessage icon="warning" title="Não foi possível abrir o produto" message={error} />
        </Card>
      ) : null}
      {!initial && !error ? <ActivityIndicator color={theme.text} /> : null}
      {initial ? (
        <ProductForm
          initial={initial}
          submitLabel="Salvar alterações"
          onSubmit={async (input) => {
            await updateProduct(id, input);
            goBack();
          }}
          onDelete={async () => {
            const confirmed = await confirmAction(
              'Excluir produto',
              'O produto e o histórico de estoque dele serão apagados. As transações lançadas no financeiro continuam. Esta ação não pode ser desfeita.',
            );
            if (!confirmed) return;
            await deleteProduct(id);
            // The product screen behind this one no longer exists.
            router.dismissTo('/inventory');
          }}
        />
      ) : null}
    </Screen>
  );
}
