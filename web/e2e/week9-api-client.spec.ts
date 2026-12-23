import { test, expect } from '@playwright/test';

const ENDPOINT = '**/api/week8/orders';

test.describe('Week 9 API client flow', () => {
	test('201 (Notebook): sends only productId and quantity and shows success', async ({ page }) => {
		let capturedBody: Record<string, unknown> | null = null;

		await page.route(ENDPOINT, async (route) => {
			const req = route.request();
			expect(req.method()).toBe('POST');
			capturedBody = req.postDataJSON();

			await route.fulfill({
				status: 201,
				contentType: 'application/json',
				body: JSON.stringify({
					orderId: 'ORD-001',
					orderStatus: 'created',
					productId: String(capturedBody?.productId ?? ''),
					productName: 'Notebook',
					unitPriceSatang: 12900,
					quantity: 2,
					totalPriceSatang: 25800
				})
			});
		});

		await page.goto('/week8');
		await page.locator('#productId').selectOption({ index: 0 });
		await page.locator('#quantity').fill('2');
		await page.locator('button[type="submit"]').click();

		expect(capturedBody).not.toBeNull();
		expect(Object.keys(capturedBody!).sort()).toEqual(['productId', 'quantity']);
		expect(typeof capturedBody!.productId).toBe('string');
		expect(typeof capturedBody!.quantity).toBe('number');

		await expect(page.getByRole('status')).toContainText('ORD-001');
		await expect(page.getByRole('status')).toContainText('Notebook');
		await expect(page.getByRole('status')).toContainText('25800 satang');
	});

	test('201 (Pen): selects Pen, sends only productId and quantity and shows success', async ({
		page
	}) => {
		let capturedBody: Record<string, unknown> | null = null;

		await page.route(ENDPOINT, async (route) => {
			const req = route.request();
			expect(req.method()).toBe('POST');
			capturedBody = req.postDataJSON();

			await route.fulfill({
				status: 201,
				contentType: 'application/json',
				body: JSON.stringify({
					orderId: 'ORD-002',
					orderStatus: 'created',
					productId: String(capturedBody?.productId ?? ''),
					productName: 'Pen',
					unitPriceSatang: 2500,
					quantity: 3,
					totalPriceSatang: 7500
				})
			});
		});

		await page.goto('/week8');
		await page.locator('#productId').selectOption({ index: 1 });
		await page.locator('#quantity').fill('3');
		await page.locator('button[type="submit"]').click();

		expect(capturedBody).not.toBeNull();
		expect(Object.keys(capturedBody!).sort()).toEqual(['productId', 'quantity']);
		expect(typeof capturedBody!.productId).toBe('string');
		expect(typeof capturedBody!.quantity).toBe('number');

		await expect(page.getByRole('status')).toContainText('ORD-002');
		await expect(page.getByRole('status')).toContainText('Pen');
		await expect(page.getByRole('status')).toContainText('7500 satang');
	});

	test('422: shows HTTP validation error message', async ({ page }) => {
		await page.route(ENDPOINT, async (route) => {
			await route.fulfill({
				status: 422,
				contentType: 'application/json',
				body: JSON.stringify({ error: 'ข้อมูลสินค้าหรือจำนวนไม่ถูกต้อง' })
			});
		});

		await page.goto('/week8');
		await page.locator('#quantity').fill('1');
		await page.locator('button[type="submit"]').click();

		await expect(page.getByRole('status')).toContainText('ข้อมูลสินค้าหรือจำนวนไม่ถูกต้อง');
	});

	test('500: shows HTTP 500 error message distinct from network error', async ({ page }) => {
		await page.route(ENDPOINT, async (route) => {
			await route.fulfill({
				status: 500,
				contentType: 'application/json',
				body: JSON.stringify({ error: 'Internal server error' })
			});
		});

		await page.goto('/week8');
		await page.locator('#quantity').fill('1');
		await page.locator('button[type="submit"]').click();

		await expect(page.getByRole('status')).toContainText('เซิร์ฟเวอร์ (500)');
	});

	test('route.abort: shows network error distinct from HTTP 500', async ({ page }) => {
		await page.route(ENDPOINT, async (route) => {
			await route.abort();
		});

		await page.goto('/week8');
		await page.locator('#quantity').fill('1');
		await page.locator('button[type="submit"]').click();

		await expect(page.getByRole('status')).toContainText('network error');
	});
});