import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { CategoryForm } from '@/components/category-form';
import { Screen } from '@/components/screen';
import { Card } from '@/components/ui/card';
import { StateMessage } from '@/components/ui/state-message';
import { useTheme } from '@/hooks/use-theme';
import { deleteCategory, getCategory, renameCategory } from '@/services/categories';
import type { Category } from '@/types/database';
import { confirmAction } from '@/utils/confirm';
import { toMessage } from '@/utils/errors';

export default function EditCategoryScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCategory(id)
      .then((c) => {
        // Default categories are read-only (RLS would reject the update anyway).
        if (c.user_id === null) setError('As categorias padrão não podem ser alteradas.');
        else setCategory(c);
      })
      .catch((err: unknown) => setError(toMessage(err, { PGRST116: 'Categoria não encontrada.' })));
  }, [id]);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/categories');
  }

  return (
    <Screen withHeader>
      {error ? (
        <Card>
          <StateMessage icon="lock" title="Não é possível editar" message={error} />
        </Card>
      ) : null}
      {!category && !error ? <ActivityIndicator color={theme.text} /> : null}
      {category ? (
        <CategoryForm
          category={category}
          submitLabel="Salvar alterações"
          onSubmit={async (name) => {
            await renameCategory(id, name);
            goBack();
          }}
          onDelete={async () => {
            const confirmed = await confirmAction(
              'Excluir categoria',
              'As transações desta categoria continuam salvas, mas ficam sem categoria. Esta ação não pode ser desfeita.',
            );
            if (!confirmed) return;
            await deleteCategory(id);
            goBack();
          }}
        />
      ) : null}
    </Screen>
  );
}
