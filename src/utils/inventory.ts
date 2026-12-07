/**
 * Pure inventory rules (no Supabase calls), shared by the screens and covered
 * by unit tests.
 */

/** The fields these helpers need. Product rows from the database fit here. */
export type StockItem = {
  name: string;
  code: string | null;
  quantity: number;
  min_quantity: number;
  cost_price: number;
  sale_price: number;
};

export type StockStatus = 'out' | 'low' | 'ok';

/** Units offered in the product form. Any other short text is also accepted. */
export const UNITS = ['un', 'kg', 'g', 'L', 'ml', 'm', 'cx', 'pct'] as const;

/**
 * 'out' = nothing left, 'low' = at or below the minimum, 'ok' = enough.
 * A minimum of 0 means the user does not want low stock alerts for the product.
 */
export function stockStatus(item: Pick<StockItem, 'quantity' | 'min_quantity'>): StockStatus {
  const quantity = Number(item.quantity);
  const min = Number(item.min_quantity);
  if (quantity <= 0) return 'out';
  if (min > 0 && quantity <= min) return 'low';
  return 'ok';
}

export function needsRestock(item: Pick<StockItem, 'quantity' | 'min_quantity'>) {
  return stockStatus(item) !== 'ok';
}

/** Lowercase and without accents, so "acucar" finds "Açúcar". */
export function normalizeText(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Products whose name or code contains the query, optionally only those to restock. */
export function filterProducts<T extends StockItem>(
  products: T[],
  query: string,
  onlyRestock = false,
): T[] {
  const q = normalizeText(query);
  return products.filter((p) => {
    if (onlyRestock && !needsRestock(p)) return false;
    if (!q) return true;
    return normalizeText(p.name).includes(q) || normalizeText(p.code ?? '').includes(q);
  });
}

export type InventoryTotals = {
  products: number;
  /** Products out of stock or at/below the minimum. */
  toRestock: number;
  /** What the stock cost (quantity × cost price). */
  costValue: number;
  /** What the stock is worth at sale price. */
  saleValue: number;
};

export function inventoryTotals(products: StockItem[]): InventoryTotals {
  let toRestock = 0;
  let costValue = 0;
  let saleValue = 0;

  for (const p of products) {
    const quantity = Number(p.quantity);
    if (needsRestock(p)) toRestock++;
    costValue += quantity * Number(p.cost_price);
    saleValue += quantity * Number(p.sale_price);
  }

  return {
    products: products.length,
    toRestock,
    costValue: Math.round(costValue * 100) / 100,
    saleValue: Math.round(saleValue * 100) / 100,
  };
}

/** Profit margin over the sale price, in %. Null when there is no sale price. */
export function profitMargin(costPrice: number, salePrice: number): number | null {
  if (!(salePrice > 0)) return null;
  return Math.round(((salePrice - costPrice) / salePrice) * 1000) / 10;
}

const quantityFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });

/** 2.5 -> "2,5"; with unit -> "2,5 kg" */
export function formatQuantity(value: number, unit?: string) {
  const text = quantityFormatter.format(Number(value));
  return unit ? `${text} ${unit}` : text;
}

/** 2.5 -> "2,5" (to fill an input when editing) */
export function quantityToInput(value: number) {
  return String(Number(value)).replace('.', ',');
}

/**
 * Products that need restocking, most urgent first: out of stock, then the
 * ones furthest below their minimum. Used by the low stock alert.
 */
export function productsToRestock<T extends StockItem>(products: T[], limit?: number): T[] {
  const urgency = (p: T) => (Number(p.min_quantity) > 0 ? Number(p.quantity) / Number(p.min_quantity) : 0);
  const sorted = products
    .filter(needsRestock)
    .sort((a, b) => urgency(a) - urgency(b) || a.name.localeCompare(b.name, 'pt-BR'));
  return limit === undefined ? sorted : sorted.slice(0, limit);
}
