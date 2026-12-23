export type Product = {
  id: string;
  name: string;
  unit: string;
  price: number;
};

export type OrderSummary = {
  productName: string;
  unit: string;
  quantity: number;
  total: number;
};

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

export const products: Product[] = [
  { id: 'notebook', name: 'สมุด', unit: 'เล่ม', price: 129 },
  { id: 'pen', name: 'ปากกา', unit: 'ด้าม', price: 25 }
];

export function findProduct(id: unknown): Product | undefined {
  return products.find((product) => product.id === id);
}

export function isValidQuantity(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_QUANTITY &&
    value <= MAX_QUANTITY
  );
}