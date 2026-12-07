import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { listCategories } from '@/services/categories';
import type { Category, TransactionType } from '@/types/database';
import { toMessage } from '@/utils/errors';
import { validateCategoryName } from '@/utils/validation';

type CategoryFormProps = {
  /** When editing: the category being changed. Its type is fixed. */
  category?: Category;
  submitLabel: string;
  onSubmit: (name: string, type: TransactionType) => Promise<void>;
  onDelete?: () => Promise<void>;
};

const ERROR_MESSAGES = { '23505': 'Já existe uma categoria com este nome.' };

export function CategoryForm({ category, submitLabel, onSubmit, onDelete }: CategoryFormProps) {
  const theme = useTheme();
  const [type, setType] = useState<TransactionType>(category?.type ?? 'expense');
  const [name, setName] = useState(category?.name ?? '');
  const [existing, setExisting] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Used to warn about repeated names before saving. The database checks it again.
  useEffect(() => {
    listCategories()
      .then(setExisting)
      .catch(() => setExisting([]));
  }, []);

  async function handleSubmit() {
    const result = validateCategoryName(name, type, existing, category?.id);
    if (!result.ok) return setError(result.error);

    setError(null);
    setSaving(true);
    try {
      await onSubmit(result.value, type);
    } catch (err) {
      setError(toMessage(err, ERROR_MESSAGES));
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!onDelete) return;
    setDeleting(true);
    try {
      await onDelete();
    } catch (err) {
      setError(toMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <View style={styles.form}>
      {category ? (
        <ThemedText type="small" themeColor="textSecondary">
          Categoria de {category.type === 'income' ? 'receita' : 'despesa'}. O tipo não muda depois
          de criado, para não bagunçar as transações que já usam esta categoria.
        </ThemedText>
      ) : (
        <View style={styles.group}>
          <ThemedText type="smallBold">Tipo</ThemedText>
          <View style={styles.row}>
            <View style={styles.flex}>
              <Chip
                label="Despesa"
                icon="expense"
                selected={type === 'expense'}
                color={theme.expense}
                onPress={() => setType('expense')}
              />
            </View>
            <View style={styles.flex}>
              <Chip
                label="Receita"
                icon="income"
                selected={type === 'income'}
                color={theme.income}
                onPress={() => setType('income')}
              />
            </View>
          </View>
        </View>
      )}

      <TextField
        label="Nome"
        value={name}
        onChangeText={setName}
        placeholder={type === 'income' ? 'Ex.: Feira de domingo, Encomendas' : 'Ex.: Embalagens, Gás'}
        maxLength={40}
        onSubmitEditing={handleSubmit}
      />

      <FormError message={error} />

      <Button title={submitLabel} onPress={handleSubmit} loading={saving} disabled={deleting} />
      {onDelete ? (
        <Button
          title="Excluir categoria"
          icon="delete"
          variant="secondary"
          onPress={handleDelete}
          loading={deleting}
          disabled={saving}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.four,
  },
  group: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flex: {
    flex: 1,
  },
});
