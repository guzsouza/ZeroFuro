import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { ProductInput } from '@/services/products';
import { toMessage } from '@/utils/errors';
import { amountToInput, parseAmount } from '@/utils/format';
import { profitMargin, quantityToInput, UNITS } from '@/utils/inventory';
import { isCountableUnit, validateProductForm } from '@/utils/validation';

type ProductFormProps = {
  /** Values to start with when editing. Without them, the form creates a product. */
  initial?: ProductInput;
  submitLabel: string;
  /** Receives the validated data and, when creating, the initial quantity. */
  onSubmit: (input: ProductInput, initialQuantity: number) => Promise<void>;
  /** Shows a delete button when provided (edit mode). */
  onDelete?: () => Promise<void>;
};

const ERROR_MESSAGES = { '23505': 'Já existe um produto com este código.' };

export function ProductForm({ initial, submitLabel, onSubmit, onDelete }: ProductFormProps) {
  const theme = useTheme();
  const isEditing = !!initial;
  const [name, setName] = useState(initial?.name ?? '');
  const [code, setCode] = useState(initial?.code ?? '');
  const [unit, setUnit] = useState(initial?.unit ?? 'un');
  const [costPrice, setCostPrice] = useState(initial ? amountToInput(Number(initial.cost_price)) : '');
  const [salePrice, setSalePrice] = useState(initial ? amountToInput(Number(initial.sale_price)) : '');
  const [minQuantity, setMinQuantity] = useState(
    initial ? quantityToInput(Number(initial.min_quantity)) : '',
  );
  const [initialQuantity, setInitialQuantity] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Units are fixed choices; a product saved with another unit keeps it as an extra chip.
  const units: string[] = UNITS.includes(unit as (typeof UNITS)[number]) ? [...UNITS] : [...UNITS, unit];
  const margin = profitMargin(parseAmount(costPrice) || 0, parseAmount(salePrice) || 0);
  const quantityKeyboard = isCountableUnit(unit) ? 'number-pad' : 'decimal-pad';

  async function handleSubmit() {
    const result = validateProductForm({
      name,
      code,
      unit,
      costPrice,
      salePrice,
      minQuantity,
      initialQuantity: isEditing ? '' : initialQuantity,
    });
    if (!result.ok) return setError(result.error);

    const { quantity, ...input } = result.value;
    setError(null);
    setSaving(true);
    try {
      await onSubmit(input, quantity);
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
      <TextField
        label="Nome"
        value={name}
        onChangeText={setName}
        placeholder="Ex.: Camiseta básica, Bolo de pote"
        maxLength={80}
      />
      <TextField
        label="Código"
        hint="Opcional. Código de barras ou referência interna."
        value={code}
        onChangeText={setCode}
        placeholder="Ex.: CAM-01"
        autoCapitalize="characters"
        maxLength={40}
      />

      <View style={styles.group}>
        <ThemedText type="smallBold">Unidade</ThemedText>
        <View style={styles.chips}>
          {units.map((u) => (
            <Chip key={u} label={u} selected={unit === u} onPress={() => setUnit(u)} />
          ))}
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.flex}>
          <TextField
            label="Preço de custo"
            value={costPrice}
            onChangeText={setCostPrice}
            placeholder="0,00"
            keyboardType="decimal-pad"
          />
        </View>
        <View style={styles.flex}>
          <TextField
            label="Preço de venda"
            value={salePrice}
            onChangeText={setSalePrice}
            placeholder="0,00"
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      {margin !== null ? (
        <Card>
          <View style={styles.marginRow}>
            <ThemedText type="label">Margem de lucro</ThemedText>
            <ThemedText
              type="smallBold"
              style={{ color: margin < 0 ? theme.expense : theme.income }}>
              {margin.toLocaleString('pt-BR')}%
            </ThemedText>
          </View>
          {margin < 0 ? (
            <ThemedText type="small" themeColor="textSecondary">
              O preço de venda está abaixo do custo.
            </ThemedText>
          ) : null}
        </Card>
      ) : null}

      <TextField
        label="Estoque mínimo"
        hint="O app avisa quando a quantidade chegar a esse número. Use 0 para não avisar."
        value={minQuantity}
        onChangeText={setMinQuantity}
        placeholder="0"
        keyboardType={quantityKeyboard}
      />

      {isEditing ? null : (
        <TextField
          label="Quantidade inicial"
          hint="Quanto você tem hoje. Entra no histórico como “Estoque inicial”."
          value={initialQuantity}
          onChangeText={setInitialQuantity}
          placeholder="0"
          keyboardType={quantityKeyboard}
        />
      )}

      <FormError message={error} />

      <Button title={submitLabel} onPress={handleSubmit} loading={saving} disabled={deleting} />
      {onDelete ? (
        <Button
          title="Excluir produto"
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  flex: {
    flex: 1,
  },
  marginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
