import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { getProfile } from '@/services/profile';
import { confirmAction, showError } from '@/utils/confirm';

export default function ProfileScreen() {
  const { session, signOut } = useAuth();
  const [fullName, setFullName] = useState<string | null>(null);
  const user = session?.user;

  useEffect(() => {
    if (!user) return;
    getProfile(user.id)
      .then((profile) => setFullName(profile?.full_name ?? null))
      .catch(() => setFullName(null));
  }, [user]);

  async function handleSignOut() {
    const confirmed = await confirmAction('Sair', 'Deseja sair da sua conta?');
    if (!confirmed) return;
    try {
      await signOut();
      // The protected routes send the user back to the sign-in screen.
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Não foi possível sair.');
    }
  }

  return (
    <Screen withTabBar>
      <ThemedText type="subtitle">Perfil</ThemedText>

      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="small" themeColor="textSecondary">
          Nome
        </ThemedText>
        <ThemedText>{fullName ?? '—'}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.spaced}>
          E-mail
        </ThemedText>
        <ThemedText>{user?.email}</ThemedText>
      </ThemedView>

      <Button title="Sair da conta" variant="danger" onPress={handleSignOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.four,
    borderRadius: Spacing.four,
    gap: Spacing.one,
  },
  spaced: {
    marginTop: Spacing.three,
  },
});
