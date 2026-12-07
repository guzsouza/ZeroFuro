import { Stack } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';

/** Screens for signed-in users: the tabs, plus the forms opened as modals. */
export default function AppLayout() {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.text,
        headerTitleStyle: { color: theme.text },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="transaction/new"
        options={{ title: 'Nova transação', presentation: 'modal' }}
      />
      <Stack.Screen
        name="transaction/[id]"
        options={{ title: 'Editar transação', presentation: 'modal' }}
      />
      <Stack.Screen name="product/new" options={{ title: 'Novo produto', presentation: 'modal' }} />
      <Stack.Screen name="product/[id]/index" options={{ title: 'Produto' }} />
      <Stack.Screen
        name="product/[id]/edit"
        options={{ title: 'Editar produto', presentation: 'modal' }}
      />
      <Stack.Screen
        name="product/[id]/movement"
        options={{ title: 'Movimentar estoque', presentation: 'modal' }}
      />
      <Stack.Screen name="categories/index" options={{ title: 'Categorias' }} />
      <Stack.Screen
        name="categories/new"
        options={{ title: 'Nova categoria', presentation: 'modal' }}
      />
      <Stack.Screen
        name="categories/[id]"
        options={{ title: 'Editar categoria', presentation: 'modal' }}
      />
      <Stack.Screen name="plans" options={{ title: 'Planos' }} />
    </Stack>
  );
}
