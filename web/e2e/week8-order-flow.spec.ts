import { test, expect } from '@playwright/test';

test('rejects quantity zero before sending', async ({ page }) => {
  let requests = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' &&
        new URL(request.url()).pathname === '/api/week8/orders') {
      requests += 1;
    }
  });
  await page.goto('/week8');
  await page.getByLabel('จำนวน').fill('0');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
  await expect(page.getByText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99')).toBeVisible();
  expect(requests).toBe(0);
});

test('1. ข้อมูลถูกต้อง: แสดง pending ระหว่างรอ และแสดงสรุปสินค้าจาก response เมื่อสำเร็จ', async ({
  page
}) => {
  await page.goto('/week8');

    await page.route('**/api/week8/orders', async (route) => {
    await new Promise((r) => setTimeout(r, 300));
    await route.continue();
  });

  await page.getByLabel('เลือกสินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน (1–99)').fill('2');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  await expect(page.getByText('กำลังส่งคำสั่งซื้อ…').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'กำลังส่งคำสั่งซื้อ…' })).toBeDisabled();

  await expect(page.getByText('สั่งซื้อสำเร็จ')).toBeVisible();
  await expect(page.getByRole('status').getByText('NoteNook')).toBeVisible();
  await expect(page.getByText('รวม 25800 satang')).toBeVisible();
});

test('2. จำนวนไม่ถูกต้อง (เว้นว่าง, 100, 1.5): แจ้งให้แก้ไขและไม่ส่ง request', async ({
  page
}) => {
  let requests = 0;
  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      new URL(request.url()).pathname === '/api/week8/orders'
    ) {
      requests += 1;
    }
  });

  await page.goto('/week8');

  for (const invalidValue of ['', '100', '1.5']) {
    await page.getByLabel('จำนวน (1–99)').fill(invalidValue);
    await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();
    await expect(page.getByText('กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99')).toBeVisible();
  }

  expect(requests).toBe(0);
});

test('3. ส่งข้อมูลผิดไปยัง endpoint โดยตรง: Web mock ตอบ HTTP 422', async ({ request }) => {
  const resUnknown = await request.post('/api/week8/orders', {
    data: { productId: 'unknown-item', quantity: 2 }
  });
  expect(resUnknown.status()).toBe(422);

  const resInvalidQty = await request.post('/api/week8/orders', {
    data: { productId: 'notebook', quantity: 0 }
  });
  expect(resInvalidQty.status()).toBe(422);
});

test('4. ระหว่างรอ response: แสดง pending ปิดปุ่มส่ง และไม่ส่ง request ซ้ำเมื่อพยายามกดอีกครั้ง', async ({
  page
}) => {
  let requests = 0;
  await page.route('**/api/week8/orders', async (route) => {
    requests += 1;
    await new Promise((r) => setTimeout(r, 400));
    await route.continue();
  });

  await page.goto('/week8');
  await page.getByLabel('เลือกสินค้า').selectOption('pen');
  await page.getByLabel('จำนวน (1–99)').fill('2');

  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  const pendingBtn = page.getByRole('button', { name: 'กำลังส่งคำสั่งซื้อ…' });
  await expect(pendingBtn).toBeDisabled();

  await pendingBtn.click({ force: true });

  await expect(page.getByText('สั่งซื้อสำเร็จ')).toBeVisible();
  await expect(page.getByText('รวม 5000 satang')).toBeVisible();
  expect(requests).toBe(1);
});

test('5. HTTP 500: แจ้ง server error และเก็บค่าที่ผู้ใช้กรอกไว้', async ({ page }) => {
  await page.route('**/api/week8/orders', (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Internal Server Error' })
    })
  );

  await page.goto('/week8');
  await page.getByLabel('เลือกสินค้า').selectOption('notebook');
  await page.getByLabel('จำนวน (1–99)').fill('3');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  await expect(page.getByText('เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ (500)')).toBeVisible();
  await expect(page.getByLabel('จำนวน (1–99)')).toHaveValue('3');
  await expect(page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' })).toBeEnabled();
});

test('6. Network error: แจ้งเชื่อมต่อไม่ได้และเปิดให้ลองส่งใหม่ได้', async ({ page }) => {
  await page.route('**/api/week8/orders', (route) => route.abort());

  await page.goto('/week8');
  await page.getByLabel('จำนวน (1–99)').fill('1');
  await page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' }).click();

  await expect(page.getByText('network error')).toBeVisible();
  await expect(page.getByLabel('จำนวน (1–99)')).toHaveValue('1');
  await expect(page.getByRole('button', { name: 'ส่งคำสั่งซื้อ' })).toBeEnabled();
});