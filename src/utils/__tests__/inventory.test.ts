import {
  filterProducts,
  formatQuantity,
  inventoryTotals,
  needsRestock,
  normalizeText,
  productsToRestock,
  profitMargin,
  quantityToInput,
  stockStatus,
  type StockItem,
} from '@/utils/inventory';

const item = (overrides: Partial<StockItem> & { name: string }): StockItem => ({
  code: null,
  quantity: 10,
  min_quantity: 0,
  cost_price: 0,
  sale_price: 0,
  ...overrides,
});

describe('stockStatus', () => {
  it('is "out" when there is nothing left', () => {
    expect(stockStatus({ quantity: 0, min_quantity: 5 })).toBe('out');
    expect(stockStatus({ quantity: 0, min_quantity: 0 })).toBe('out');
  });

  it('is "low" at or below the minimum', () => {
    expect(stockStatus({ quantity: 5, min_quantity: 5 })).toBe('low');
    expect(stockStatus({ quantity: 2.5, min_quantity: 3 })).toBe('low');
  });

  it('is "ok" above the minimum, or when there is no minimum', () => {
    expect(stockStatus({ quantity: 6, min_quantity: 5 })).toBe('ok');
    expect(stockStatus({ quantity: 1, min_quantity: 0 })).toBe('ok');
  });

  it('accepts numbers that come as strings from the database', () => {
    expect(needsRestock({ quantity: '2' as unknown as number, min_quantity: '3' as unknown as number })).toBe(true);
  });
});

describe('search', () => {
  const products = [
    item({ name: 'Açúcar cristal', code: 'ACU-1' }),
    item({ name: 'Farinha', code: 'FAR-9', quantity: 1, min_quantity: 5 }),
    item({ name: 'Café', code: null }),
  ];

  it('ignores case and accents', () => {
    expect(normalizeText('  Açúcar  ')).toBe('acucar');
    expect(filterProducts(products, 'acucar').map((p) => p.name)).toEqual(['Açúcar cristal']);
    expect(filterProducts(products, 'CAFE').map((p) => p.name)).toEqual(['Café']);
  });

  it('finds by code', () => {
    expect(filterProducts(products, 'far-9').map((p) => p.name)).toEqual(['Farinha']);
  });

  it('returns everything for an empty query, or only what needs restocking', () => {
    expect(filterProducts(products, '   ')).toHaveLength(3);
    expect(filterProducts(products, '', true).map((p) => p.name)).toEqual(['Farinha']);
  });
});

describe('inventoryTotals', () => {
  it('adds the stock value at cost and sale price', () => {
    const totals = inventoryTotals([
      item({ name: 'A', quantity: 3, cost_price: 10.1, sale_price: 20 }),
      item({ name: 'B', quantity: 0, cost_price: 5, sale_price: 9, min_quantity: 2 }),
      item({ name: 'C', quantity: 1.5, cost_price: 4, sale_price: 7 }),
    ]);
    expect(totals).toEqual({ products: 3, toRestock: 1, costValue: 36.3, saleValue: 70.5 });
  });

  it('is zero for an empty list', () => {
    expect(inventoryTotals([])).toEqual({ products: 0, toRestock: 0, costValue: 0, saleValue: 0 });
  });
});

describe('productsToRestock', () => {
  it('lists the most urgent first and skips products with enough stock', () => {
    const list = productsToRestock([
      item({ name: 'Ok', quantity: 50, min_quantity: 5 }),
      item({ name: 'Metade', quantity: 5, min_quantity: 10 }),
      item({ name: 'Zerado', quantity: 0, min_quantity: 3 }),
      item({ name: 'Quase', quantity: 9, min_quantity: 10 }),
    ]);
    expect(list.map((p) => p.name)).toEqual(['Zerado', 'Metade', 'Quase']);
  });

  it('respects the limit', () => {
    const list = productsToRestock(
      [item({ name: 'B', quantity: 0 }), item({ name: 'A', quantity: 0 })],
      1,
    );
    expect(list.map((p) => p.name)).toEqual(['A']);
  });
});

describe('profitMargin', () => {
  it('is the profit over the sale price, in %', () => {
    expect(profitMargin(26, 45)).toBe(42.2);
    expect(profitMargin(6.5, 5)).toBe(-30);
  });

  it('is null without a sale price', () => {
    expect(profitMargin(10, 0)).toBeNull();
  });
});

describe('quantities', () => {
  it('formats with a comma and the unit', () => {
    expect(formatQuantity(2.5, 'kg')).toBe('2,5 kg');
    expect(formatQuantity(1000)).toBe('1.000');
    expect(formatQuantity(1.234567)).toBe('1,235');
  });

  it('fills inputs with a comma', () => {
    expect(quantityToInput(2.5)).toBe('2,5');
    expect(quantityToInput(10)).toBe('10');
  });
});
