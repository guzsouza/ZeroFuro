import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemePicker } from '@/components/theme-picker';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { CURRENT_PLAN, PLANS } from '@/constants/plans';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useTheme } from '@/hooks/use-theme';
import { getProfile } from '@/services/profile';
import { confirmAction, showError } from '@/utils/confirm';

export default function SettingsScreen() {
  const theme = useTheme();
  const { session, signOut } = useAuth();
  const [fullName, setFullName] = useState<string | null>(null);
  const user = session?.user;
  const currentPlanName = PLANS.find((p) => p.id === CURRENT_PLAN)?.name ?? 'Grátis';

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

      <Card label="Seu plano" icon="plans" style={{ borderColor: theme.link }}>
        <View style={styles.link}>
          <View style={styles.flex}>
            <ThemedText type="heading">{currentPlanName}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Conheça o plano Inteligente, com assistente de IA.
            </ThemedText>
          </View>
          <Button title="Ver planos" icon="plans" compact onPress={() => router.push('/plans')} />
        </View>
      </Card>

      <Card label="Aparência" icon="palette">
        <ThemePicker />
      </Card>

      <Card label="Negócio" icon="category">
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/categories')}
          style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
          <View style={styles.flex}>
            <ThemedText>Categorias</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Crie categorias de receita e despesa do seu negócio.
            </ThemedText>
          </View>
          <Icon name="chevronRight" color={theme.textSecondary} size={18} />
        </Pressable>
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
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  flex: {
    flex: 1,
    gap: Spacing.half,
  },
  pressed: {
    opacity: 0.7,
  },
});
