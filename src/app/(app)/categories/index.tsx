import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { StateMessage } from '@/components/ui/state-message';
import { Radius, Spacing } from '@/constants/theme';
import { useFocusData } from '@/hooks/use-focus-data';
import { useTheme } from '@/hooks/use-theme';
import { listCategories } from '@/services/categories';
import type { Category, TransactionType } from '@/types/database';

const NO_CATEGORIES: Category[] = [];
const GROUPS: { type: TransactionType; label: string }[] = [
  { type: 'income', label: 'Receitas' },
  { type: 'expense', label: 'Despesas' },
];

export default function CategoriesScreen() {
  const theme = useTheme();
  const { data: categories, loading, error } = useFocusData(listCategories, NO_CATEGORIES);

  return (
    <Screen withHeader>
      <ThemedText type="small" themeColor="textSecondary">
        As categorias padrão servem para qualquer MEI e não podem ser alteradas. Crie as suas para
        organizar o caixa do jeito do seu negócio.
      </ThemedText>

      <Button title="Nova categoria" icon="add" onPress={() => router.push('/categories/new')} />

      {loading && categories.length === 0 ? <ActivityIndicator color={theme.text} /> : null}
      {error ? (
        <Card>
          <StateMessage icon="warning" title="Não foi possível carregar as categorias" message={error} />
        </Card>
      ) : null}

      {GROUPS.map((group) => {
        const items = categories.filter((c) => c.type === group.type);
        if (items.length === 0) return null;
        return (
          <Card key={group.type} label={group.label} icon={group.type === 'income' ? 'income' : 'expense'}>
            {items.map((category) => (
              <CategoryRow key={category.id} category={category} />
            ))}
          </Card>
        );
      })}
    </Screen>
  );
}

function CategoryRow({ category }: { category: Category }) {
  const theme = useTheme();
  const isDefault = category.user_id === null;

  const content = (
    <>
      <ThemedText style={styles.name} numberOfLines={1}>
        {category.name}
      </ThemedText>
      {isDefault ? (
        <View style={[styles.badge, { backgroundColor: theme.backgroundElement }]}>
          <Icon name="lock" color={theme.textSecondary} size={12} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.badgeText}>
            Padrão
          </ThemedText>
        </View>
      ) : (
        <Icon name="chevronRight" color={theme.textSecondary} size={16} />
      )}
    </>
  );

  if (isDefault) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Editar categoria ${category.name}`}
      onPress={() => router.push({ pathname: '/categories/[id]', params: { id: category.id } })}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 32,
  },
  name: {
    flex: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Radius.pill,
  },
  badgeText: {
    fontSize: 12,
    lineHeight: 16,
  },
  pressed: {
    opacity: 0.7,
  },
});
