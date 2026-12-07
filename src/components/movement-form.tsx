import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { TextField } from '@/components/ui/text-field';
import { Toggle } from '@/components/ui/toggle';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { MovementInput } from '@/services/stock';
import type { Product, StockMovementType } from '@/types/database';
import { toMessage } from '@/utils/errors';
import { amountToInput, formatCurrency, isoToDisplayDate, parseAmount, toISODate } from '@/utils/format';
import { formatQuantity } from '@/utils/inventory';
import { isCountableUnit, validateMovementForm } from '@/utils/validation';

type MovementFormProps = {
  product: Product;
  initialType: StockMovementType;
  onSubmit: (input: MovementInput) => Promise<void>;
};

/** Suggested unit price: what the product costs (entry) or sells for (exit). */
function suggestedPrice(product: Product, type: StockMovementType) {
  const price = Number(type === 'in' ? product.cost_price : product.sale_price);
  return price > 0 ? amountToInput(price) : '';
}

export function MovementForm({ product, initialType, onSubmit }: MovementFormProps) {
  const theme = useTheme();
  const [type, setType] = useState<StockMovementType>(initialType);
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState(() => suggestedPrice(product, initialType));
  const [date, setDate] = useState(isoToDisplayDate(toISODate(new Date())));
  const [note, setNote] = useState('');
  const [createTransaction, setCreateTransaction] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const available = Number(product.quantity);
  const typedQuantity = parseAmount(quantity);
  const typedPrice = parseAmount(unitPrice);
  const hasQuantity = Number.isFinite(typedQuantity) && typedQuantity > 0;
  const total = hasQuantity && Number.isFinite(typedPrice) ? typedQuantity * typedPrice : 0;
  const after = hasQuantity ? available + (type === 'in' ? typedQuantity : -typedQuantity) : available;

  function changeType(newType: StockMovementType) {
    setType(newType);
    setUnitPrice(suggestedPrice(product, newType));
  }

  async function handleSubmit() {
    const result = validateMovementForm(
      { type, quantity, unitPrice, date, note, createTransaction },
      { unit: product.unit, available },
    );
    if (!result.ok) return setError(result.error);

    setError(null);
    setSaving(true);
    try {
      await onSubmit({ productId: product.id, ...result.value });
    } catch (err) {
      setError(toMessage(err));
      setSaving(false);
    }
  }

  const isEntry = type === 'in';

  return (
    <View style={styles.form}>
      <View style={styles.typeRow}>
        <View style={styles.flex}>
          <Chip
            label="Entrada"
            icon="entry"
            selected={isEntry}
            color={theme.income}
            onPress={() => changeType('in')}
          />
        </View>
        <View style={styles.flex}>
          <Chip
            label="Saída"
            icon="exit"
            selected={!isEntry}
            color={theme.expense}
            onPress={() => changeType('out')}
          />
        </View>
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {isEntry
          ? 'Compra de mercadoria, produção ou devolução de cliente.'
          : 'Venda, perda, quebra ou uso próprio.'}{' '}
        Em estoque agora: {formatQuantity(available, product.unit)}.
      </ThemedText>

      <View style={styles.row}>
        <View style={styles.flex}>
          <TextField
            label={`Quantidade (${product.unit})`}
            value={quantity}
            onChangeText={setQuantity}
            placeholder="0"
            keyboardType={isCountableUnit(product.unit) ? 'number-pad' : 'decimal-pad'}
          />
        </View>
        <View style={styles.flex}>
          <TextField
            label="Preço unitário"
            value={unitPrice}
            onChangeText={setUnitPrice}
            placeholder="0,00"
            keyboardType="decimal-pad"
          />
        </View>
      </View>

      <TextField
        label="Data"
        value={date}
        onChangeText={setDate}
        placeholder="DD/MM/AAAA"
        keyboardType="numbers-and-punctuation"
        maxLength={10}
      />
      <TextField
        label="Observação"
        hint="Opcional."
        value={note}
        onChangeText={setNote}
        placeholder={isEntry ? 'Ex.: Fornecedor, nota fiscal' : 'Ex.: Venda balcão, perda'}
        maxLength={200}
      />

      <Card>
        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <ThemedText type="smallBold">Lançar no financeiro</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {isEntry
                ? 'Cria uma despesa em “Compra de mercadorias”.'
                : 'Cria uma receita em “Venda de produtos”. Desligue para perdas e uso próprio.'}
            </ThemedText>
          </View>
          <Toggle
            accessibilityLabel="Lançar no financeiro"
            value={createTransaction}
            onValueChange={setCreateTransaction}
          />
        </View>
      </Card>

      <Card>
        <View style={styles.summaryRow}>
          <ThemedText type="label">Total</ThemedText>
          <ThemedText type="smallBold">{formatCurrency(total)}</ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <ThemedText type="label">Estoque depois</ThemedText>
          <ThemedText type="smallBold" style={after < 0 ? { color: theme.expense } : undefined}>
            {formatQuantity(after, product.unit)}
          </ThemedText>
        </View>
      </Card>

      <FormError message={error} />

      <Button
        title={isEntry ? 'Registrar entrada' : 'Registrar saída'}
        icon={isEntry ? 'entry' : 'exit'}
        onPress={handleSubmit}
        loading={saving}
      />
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
  row: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  flex: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
