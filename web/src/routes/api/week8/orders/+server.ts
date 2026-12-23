import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { findProduct, isValidQuantity } from '../../../../lib/week8/mockCatalog';

export const POST: RequestHandler = async ({ request }) => {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return json({ message: 'รูปแบบข้อมูลไม่ถูกต้อง' }, { status: 422 });
  }

  if (typeof body !== 'object' || body === null) {
    return json({ message: 'รูปแบบข้อมูลไม่ถูกต้อง' }, { status: 422 });
  }

  const { productId, quantity } = body as Record<string, unknown>;
  const product = findProduct(productId);

  if (!product) {
    return json({ message: 'ไม่พบสินค้าที่เลือก' }, { status: 422 });
  }

  if (!isValidQuantity(quantity)) {
    return json({ message: 'กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99' }, { status: 422 });
  }

  // คำนวณราคาที่ฝั่ง mock เพื่อไม่ต้องเชื่อราคาจาก browser
  return json(
    {
      productName: product.name,
      unit: product.unit,
      quantity,
      total: product.price * quantity
    },
    { status: 201 }
  );
};