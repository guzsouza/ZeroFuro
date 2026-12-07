import { router } from 'expo-router';

import { ProductForm } from '@/components/product-form';
import { Screen } from '@/components/screen';
import { createProduct } from '@/services/products';

export default function NewProductScreen() {
  return (
    <Screen withHeader>
      <ProductForm
        submitLabel="Cadastrar produto"
        onSubmit={async (input, initialQuantity) => {
          await createProduct(input, initialQuantity);
          // replace when the page was opened directly (e.g. reload on web).
          if (router.canGoBack()) router.back();
          else router.replace('/inventory');
        }}
      />
    </Screen>
  );
}
