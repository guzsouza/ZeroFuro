import {
  isCountableUnit,
  validateCategoryName,
  validateMovementForm,
  validateProductForm,
  type MovementFormValues,
  type ProductFormValues,
} from '@/utils/validation';

const product = (overrides: Partial<ProductFormValues> = {}): ProductFormValues => ({
  name: 'Camiseta',
  code: '',
  unit: 'un',
  costPrice: '',
  salePrice: '',
  minQuantity: '',
  initialQuantity: '',
  ...overrides,
});

const errorOf = (result: { ok: boolean; error?: string }) => (result.ok ? null : result.error);

describe('validateProductForm', () => {
  it('fills optional fields with defaults and trims the text', () => {
    const result = validateProductForm(product({ name: '  Bolo de pote ', code: '  ' }));
    expect(result).toEqual({
      ok: true,
      value: {
        name: 'Bolo de pote',
        code: null,
        unit: 'un',
        cost_price: 0,
        sale_price: 0,
        min_quantity: 0,
        quantity: 0,
      },
    });
  });

  it('reads prices and quantities in the Brazilian format', () => {
    const result = validateProductForm(
      product({ unit: 'kg', costPrice: '1.234,567', salePrice: '7,5', minQuantity: '2,5', initialQuantity: '1.000' }),
    );
    expect(result.ok && result.value).toMatchObject({
      cost_price: 1234.57,
      sale_price: 7.5,
      min_quantity: 2.5,
      quantity: 1000,
    });
  });

  it('requires a name within the limit', () => {
    expect(errorOf(validateProductForm(product({ name: '   ' })))).toBe('Informe o nome do produto.');
    expect(errorOf(validateProductForm(product({ name: 'x'.repeat(81) })))).toMatch(/80 caracteres/);
  });

  it('rejects negative or invalid numbers', () => {
    expect(errorOf(validateProductForm(product({ costPrice: '-1' })))).toMatch(/não pode ser negativo/);
    expect(errorOf(validateProductForm(product({ salePrice: 'dez' })))).toMatch(/número inválido/);
    expect(errorOf(validateProductForm(product({ salePrice: '9999999999' })))).toMatch(/grande demais/);
  });

  it('only accepts whole quantities for countable units', () => {
    expect(isCountableUnit('UN')).toBe(true);
    expect(isCountableUnit('kg')).toBe(false);
    expect(errorOf(validateProductForm(product({ initialQuantity: '2,5' })))).toMatch(/número inteiro/);
    expect(validateProductForm(product({ unit: 'kg', initialQuantity: '2,5' })).ok).toBe(true);
  });
});

const movement = (overrides: Partial<MovementFormValues> = {}): MovementFormValues => ({
  type: 'out',
  quantity: '2',
  unitPrice: '45',
  date: '06/12/2026',
  note: '',
  createTransaction: true,
  ...overrides,
});
const camiseta = { unit: 'un', available: 5 };

describe('validateMovementForm', () => {
  it('returns the values to save', () => {
    expect(validateMovementForm(movement({ note: '  Venda balcão ' }), camiseta)).toEqual({
      ok: true,
      value: {
        type: 'out',
        quantity: 2,
        unitPrice: 45,
        date: '2026-12-06',
        note: 'Venda balcão',
        createTransaction: true,
      },
    });
  });

  it('blocks an exit larger than the stock, but not an entry', () => {
    expect(errorOf(validateMovementForm(movement({ quantity: '6' }), camiseta))).toBe(
      'Estoque insuficiente. Disponível: 5 un.',
    );
    expect(validateMovementForm(movement({ type: 'in', quantity: '6' }), camiseta).ok).toBe(true);
  });

  it('requires a positive quantity', () => {
    expect(errorOf(validateMovementForm(movement({ quantity: '0' }), camiseta))).toMatch(/maior que zero/);
    expect(errorOf(validateMovementForm(movement({ quantity: '' }), camiseta))).toBe('Informe a quantidade.');
  });

  it('requires a price only when the transaction is created', () => {
    expect(errorOf(validateMovementForm(movement({ unitPrice: '' }), camiseta))).toMatch(/preço unitário/);
    const loss = validateMovementForm(movement({ unitPrice: '', createTransaction: false }), camiseta);
    expect(loss.ok && loss.value.unitPrice).toBeNull();
  });

  it('rejects a total below one cent', () => {
    const result = validateMovementForm(movement({ quantity: '0,001', unitPrice: '1' }), { unit: 'kg', available: 5 });
    expect(errorOf(result)).toMatch(/R\$ 0,01/);
  });

  it('rejects invalid dates', () => {
    expect(errorOf(validateMovementForm(movement({ date: '31/02/2026' }), camiseta))).toMatch(/Data inválida/);
  });
});

describe('validateCategoryName', () => {
  const existing = [
    { id: '1', name: 'Aluguel', type: 'expense' },
    { id: '2', name: 'Feira', type: 'income' },
  ];

  it('cleans spaces', () => {
    expect(validateCategoryName('  Encomendas   de  bolo ', 'income', existing)).toEqual({
      ok: true,
      value: 'Encomendas de bolo',
    });
  });

  it('blocks a repeated name of the same type, ignoring case', () => {
    expect(errorOf(validateCategoryName('ALUGUEL', 'expense', existing))).toMatch(/Já existe/);
    expect(validateCategoryName('Aluguel', 'income', existing).ok).toBe(true);
  });

  it('allows keeping the same name when editing', () => {
    expect(validateCategoryName('Feira', 'income', existing, '2').ok).toBe(true);
  });

  it('requires a name within the limit', () => {
    expect(errorOf(validateCategoryName('  ', 'income', existing))).toMatch(/Informe/);
    expect(errorOf(validateCategoryName('x'.repeat(41), 'income', existing))).toMatch(/40 caracteres/);
  });
});
