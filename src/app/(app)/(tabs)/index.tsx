import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

export default function HomeScreen() {
  return (
    <Screen withTabBar>
      <ThemedText type="subtitle">Resumo</ThemedText>
      <ThemedText themeColor="textSecondary">Em breve: saldo, receitas e despesas do mês.</ThemedText>
    </Screen>
  );
}
