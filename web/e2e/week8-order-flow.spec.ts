import { expect, test, type Page } from '@playwright/test';

const ENDPOINT = '**/api/week8/orders';

async function openForm(page: Page) {
  // รอให้โหลด script ครบก่อน ปุ่มจึงจะทำงานด้วย JavaScript
  await page.goto('/week8', { waitUntil: 'networkidle' });
}

async function fillAndSubmit(page: Page, quantity: string) {
  await page.getByLabel('สินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน (1-99)').fill(quantity);
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
}

async function expectValuesKept(page: Page, quantity: string) {
  await expect(page.getByLabel('สินค้า')).toHaveValue('notebook');
  await expect(page.getByLabel('จำนวน (1-99)')).toHaveValue(quantity);
}

for (const [quantity, total] of [['1', '129'], ['2', '258'], ['99', '12771']]) {
  test(`จำนวน ${quantity} ส่งสำเร็จและแสดงยอด ${total} บาท`, async ({ page }) => {
    await openForm(page);
    const requestPromise = page.waitForRequest(ENDPOINT);
    await fillAndSubmit(page, quantity);

    const request = await requestPromise;
    expect(request.postDataJSON()).toEqual({ productId: 'notebook', quantity: Number(quantity) });

    const summary = page.getByRole('region', { name: 'สรุปคำสั่งซื้อ' });
    await expect(summary).toContainText(`สมุด ${quantity} เล่ม`);
    await expect(summary).toContainText(`ยอดรวม ${total} บาท`);
  });
}

for (const quantity of ['', '0', '100', '1.5']) {
  test(`จำนวน "${quantity}" แจ้งให้แก้และไม่ส่ง request`, async ({ page }) => {
    let requestCount = 0;
    page.on('request', (request) => {
      if (request.url().includes('/api/week8/orders')) requestCount += 1;
    });

    await openForm(page);
    await fillAndSubmit(page, quantity);

    await expect(page.getByRole('alert')).toContainText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99');
    expect(requestCount).toBe(0);
  });
}

test('ส่งข้อมูลผิดไปที่ endpoint โดยตรงได้ 422', async ({ request }) => {
  const badQuantity = await request.post('/api/week8/orders', {
    data: { productId: 'notebook', quantity: 0 }
  });
  expect(badQuantity.status()).toBe(422);

  const unknownProduct = await request.post('/api/week8/orders', {
    data: { productId: 'unknown', quantity: 1 }
  });
  expect(unknownProduct.status()).toBe(422);
});

test('mock ตอบ 422 แล้วเว็บแจ้งเหตุผลและเก็บค่าที่กรอก', async ({ page }) => {
  await page.route(ENDPOINT, (route) =>
    route.fulfill({ status: 422, json: { message: 'ไม่พบสินค้าที่เลือก' } })
  );
  await openForm(page);
  await fillAndSubmit(page, '2');

  await expect(page.getByRole('alert')).toContainText('ไม่พบสินค้าที่เลือก');
  await expectValuesKept(page, '2');
});

test('ระหว่างรอแสดงสถานะ ปิดปุ่ม และไม่ส่งซ้ำ', async ({ page }) => {
  let requestCount = 0;
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(ENDPOINT, async (route) => {
    requestCount += 1;
    await gate;
    await route.continue();
  });

  await openForm(page);
  await fillAndSubmit(page, '2');

  const button = page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' });
  await expect(page.getByRole('status')).toHaveText('กำลังส่งคำสั่งซื้อ...');
  await expect(button).toBeDisabled();
  // กดซ้ำ และกด Enter ในช่องจำนวน ระหว่างที่ยังรอ
  await button.click({ force: true });
  await page.getByLabel('จำนวน (1-99)').press('Enter');

  release();
  await expect(page.getByText('ยอดรวม 258 บาท')).toBeVisible();
  await expect(button).toBeEnabled();
  expect(requestCount).toBe(1);
});

test('HTTP 500 แจ้งระบบขัดข้องและเก็บค่าที่กรอก', async ({ page }) => {
  await page.route(ENDPOINT, (route) => route.fulfill({ status: 500, body: 'error' }));
  await openForm(page);
  await fillAndSubmit(page, '2');

  await expect(page.getByRole('alert')).toContainText('ระบบขัดข้อง (HTTP 500)');
  await expectValuesKept(page, '2');
});

test('network error แจ้งว่าเชื่อมต่อไม่ได้และลองส่งใหม่ได้', async ({ page }) => {
  await page.route(ENDPOINT, (route) => route.abort());
  await openForm(page);
  await fillAndSubmit(page, '2');

  await expect(page.getByRole('alert')).toContainText('เชื่อมต่อไม่ได้');
  await expectValuesKept(page, '2');

  await page.unroute(ENDPOINT);
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
  await expect(page.getByText('ยอดรวม 258 บาท')).toBeVisible();
});