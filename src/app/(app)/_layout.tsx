import { Stack } from 'expo-router';

/** Screens for signed-in users: the tabs, plus the transaction form opened as a modal. */
export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="transaction/new"
        options={{ title: 'Nova transação', presentation: 'modal' }}
      />
      <Stack.Screen
        name="transaction/[id]"
        options={{ title: 'Editar transação', presentation: 'modal' }}
      />
    </Stack>
  );
}
