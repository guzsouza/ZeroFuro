/**
 * Validation of the inventory forms. Pure functions: they get the text typed
 * by the user and return either the values to save or a message in Portuguese.
 * The database checks the same rules again (constraints and triggers).
 */
import { parseAmount } from '@/utils/format';

/** Largest value the numeric columns accept, with some room. */
const MAX_VALUE = 999_999_999;

/** Units that only make sense in whole numbers. */
const COUNTABLE_UNITS = ['un', 'cx', 'pct'];

export function isCountableUnit(unit: string) {
  return COUNTABLE_UNITS.includes(unit.trim().toLowerCase());
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

/**
 * Reads a number typed by the user. Empty text becomes `emptyValue` when given
 * (optional fields), otherwise it is an error.
 */
export function parseNumberField(
  text: string,
  label: string,
  options: { emptyValue?: number; decimals: number; positive?: boolean; integer?: boolean },
): Result<number> {
  if (!text.trim()) {
    return options.emptyValue === undefined ? fail(`Informe ${label}.`) : { ok: true, value: options.emptyValue };
  }

  const value = parseAmount(text);
  if (!Number.isFinite(value)) return fail(`${capitalize(label)}: número inválido.`);
  if (value < 0) return fail(`${capitalize(label)} não pode ser negativo.`);
  if (options.positive && value <= 0) return fail(`${capitalize(label)} deve ser maior que zero.`);
  if (value > MAX_VALUE) return fail(`${capitalize(label)} é grande demais.`);
  if (options.integer && !Number.isInteger(value)) {
    return fail(`${capitalize(label)} deve ser um número inteiro para esta unidade.`);
  }

  const factor = 10 ** options.decimals;
  return { ok: true, value: Math.round(value * factor) / factor };
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export type ProductFormValues = {
  name: string;
  code: string;
  unit: string;
  costPrice: string;
  salePrice: string;
  minQuantity: string;
  /** Only when creating. */
  initialQuantity?: string;
};

export type ProductFormData = {
  name: string;
  code: string | null;
  unit: string;
  cost_price: number;
  sale_price: number;
  min_quantity: number;
  quantity: number;
};

export function validateProductForm(values: ProductFormValues): Result<ProductFormData> {
  const name = values.name.trim();
  const code = values.code.trim();
  const unit = values.unit.trim();

  if (!name) return fail('Informe o nome do produto.');
  if (name.length > 80) return fail('O nome pode ter no máximo 80 caracteres.');
  if (code.length > 40) return fail('O código pode ter no máximo 40 caracteres.');
  if (!unit || unit.length > 10) return fail('Escolha a unidade do produto.');

  const integer = isCountableUnit(unit);
  const cost = parseNumberField(values.costPrice, 'o preço de custo', { emptyValue: 0, decimals: 2 });
  if (!cost.ok) return cost;
  const sale = parseNumberField(values.salePrice, 'o preço de venda', { emptyValue: 0, decimals: 2 });
  if (!sale.ok) return sale;
  const min = parseNumberField(values.minQuantity, 'o estoque mínimo', {
    emptyValue: 0,
    decimals: 3,
    integer,
  });
  if (!min.ok) return min;
  const initial = parseNumberField(values.initialQuantity ?? '', 'a quantidade inicial', {
    emptyValue: 0,
    decimals: 3,
    integer,
  });
  if (!initial.ok) return initial;

  return {
    ok: true,
    value: {
      name,
      code: code || null,
      unit,
      cost_price: cost.value,
      sale_price: sale.value,
      min_quantity: min.value,
      quantity: initial.value,
    },
  };
}
