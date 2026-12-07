import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemePicker } from '@/components/theme-picker';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { getProfile } from '@/services/profile';
import { confirmAction, showError } from '@/utils/confirm';

export default function SettingsScreen() {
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
      <ThemedText type="subtitle" accessibilityRole="header">
        Ajustes
      </ThemedText>

      <Card label="Aparência" icon="palette">
        <ThemePicker />
      </Card>

      <Card label="Conta" icon="person">
        <View style={styles.field}>
          <ThemedText type="small" themeColor="textSecondary">
            Nome
          </ThemedText>
          <ThemedText>{fullName ?? '—'}</ThemedText>
        </View>
        <View style={styles.field}>
          <ThemedText type="small" themeColor="textSecondary">
            E-mail
          </ThemedText>
          <ThemedText>{user?.email ?? '—'}</ThemedText>
        </View>
      </Card>

      <Button title="Sair da conta" icon="logout" variant="danger" onPress={handleSignOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: Spacing.half,
  },
});
