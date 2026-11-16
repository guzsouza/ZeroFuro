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
import type { TransactionInput } from '@/services/transactions';
import type { Category, TransactionType } from '@/types/database';
import {
  amountToInput,
  displayDateToISO,
  isoToDisplayDate,
  parseAmount,
  toISODate,
} from '@/utils/format';

type TransactionFormProps = {
  /** Values to start with when editing. */
  initial?: TransactionInput;
  submitLabel: string;
  onSubmit: (input: TransactionInput) => Promise<void>;
  /** Shows a delete button when provided (edit mode). */
  onDelete?: () => Promise<void>;
};

export function TransactionForm({ initial, submitLabel, onSubmit, onDelete }: TransactionFormProps) {
  const theme = useTheme();
  const [type, setType] = useState<TransactionType>(initial?.type ?? 'expense');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [amount, setAmount] = useState(initial ? amountToInput(initial.amount) : '');
  const [date, setDate] = useState(isoToDisplayDate(initial?.date ?? toISODate(new Date())));
  const [categoryId, setCategoryId] = useState<string | null>(initial?.category_id ?? null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    listCategories()
      .then(setCategories)
      .catch(() => setError('Não foi possível carregar as categorias.'));
  }, []);

  // Only the categories that match the chosen type (income or expense).
  const visibleCategories = categories.filter((c) => c.type === type);

  function changeType(newType: TransactionType) {
    setType(newType);
    setCategoryId(null);
  }

  async function handleSubmit() {
    const value = parseAmount(amount);
    const isoDate = displayDateToISO(date);

    if (!description.trim()) return setError('Informe uma descrição.');
    if (!Number.isFinite(value) || value <= 0) return setError('Informe um valor maior que zero.');
    if (!isoDate) return setError('Data inválida. Use o formato DD/MM/AAAA.');

    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        description: description.trim(),
        amount: Math.round(value * 100) / 100,
        date: isoDate,
        type,
        category_id: categoryId,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível salvar.');
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!onDelete) return;
    setDeleting(true);
    try {
      await onDelete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível excluir.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <View style={styles.form}>
      <View style={styles.typeRow}>
        <View style={styles.flex}>
          <Chip
            label="Despesa"
            selected={type === 'expense'}
            color={theme.expense}
            onPress={() => changeType('expense')}
          />
        </View>
        <View style={styles.flex}>
          <Chip
            label="Receita"
            selected={type === 'income'}
            color={theme.income}
            onPress={() => changeType('income')}
          />
        </View>
      </View>

      <TextField
        label="Descrição"
        value={description}
        onChangeText={setDescription}
        placeholder="Ex.: Venda balcão, Compra de estoque"
      />
      <TextField
        label="Valor (R$)"
        value={amount}
        onChangeText={setAmount}
        placeholder="0,00"
        keyboardType="decimal-pad"
      />
      <TextField
        label="Data"
        value={date}
        onChangeText={setDate}
        placeholder="DD/MM/AAAA"
        keyboardType="numbers-and-punctuation"
        maxLength={10}
      />

      <View style={styles.categories}>
        <ThemedText type="smallBold">Categoria</ThemedText>
        <View style={styles.chips}>
          {visibleCategories.map((c) => (
            <Chip
              key={c.id}
              label={c.name}
              selected={categoryId === c.id}
              onPress={() => setCategoryId(categoryId === c.id ? null : c.id)}
            />
          ))}
          {visibleCategories.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">
              Nenhuma categoria disponível.
            </ThemedText>
          ) : null}
        </View>
      </View>

      <FormError message={error} />

      <Button title={submitLabel} onPress={handleSubmit} loading={saving} />
      {onDelete ? (
        <Button
          title="Excluir transação"
          variant="secondary"
          onPress={handleDelete}
          loading={deleting}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.four,
  },
  typeRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  flex: {
    flex: 1,
  },
  categories: {
    gap: Spacing.two,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
});
