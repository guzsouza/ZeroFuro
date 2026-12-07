import { router } from 'expo-router';

import { CategoryForm } from '@/components/category-form';
import { Screen } from '@/components/screen';
import { createCategory } from '@/services/categories';

export default function NewCategoryScreen() {
  return (
    <Screen withHeader>
      <CategoryForm
        submitLabel="Criar categoria"
        onSubmit={async (name, type) => {
          await createCategory(name, type);
          if (router.canGoBack()) router.back();
          else router.replace('/categories');
        }}
      />
    </Screen>
  );
}
