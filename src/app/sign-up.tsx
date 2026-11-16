import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { translateAuthError } from '@/utils/auth-errors';

const MIN_PASSWORD_LENGTH = 6;

export default function SignUpScreen() {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!fullName.trim() || !email.trim() || !password) {
      setError('Preencha todos os campos.');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await signUp(fullName.trim(), email.trim(), password);
      // Email confirmation is off, so Supabase returns a session and the user goes straight in.
    } catch (err) {
      setError(translateAuthError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <ThemedText type="subtitle">Criar conta</ThemedText>
        <ThemedText themeColor="textSecondary">Organize as receitas e despesas do seu MEI.</ThemedText>
      </View>

      <TextField
        label="Nome"
        value={fullName}
        onChangeText={setFullName}
        placeholder="Seu nome"
        autoComplete="name"
        textContentType="name"
      />
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="voce@email.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        placeholder={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres`}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={handleSubmit}
      />

      <FormError message={error} />

      <Button title="Criar conta" onPress={handleSubmit} loading={loading} />

      <View style={styles.footer}>
        <ThemedText type="small" themeColor="textSecondary">
          Já tem conta?
        </ThemedText>
        <Link href="/sign-in" replace>
          <ThemedText type="linkPrimary">Entrar</ThemedText>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.two,
    marginTop: Spacing.six,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
});
