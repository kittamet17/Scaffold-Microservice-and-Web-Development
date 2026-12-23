import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { findProductById } from '../../../../lib/week8/mockCatalog';

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;

	try {
		body = await request.json();
	} catch {
		return json({ error: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง' }, { status: 422 });
	}

	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return json({ error: 'รูปแบบข้อมูลคำสั่งซื้อไม่ถูกต้อง' }, { status: 422 });
	}

	const payload = body as Record<string, unknown>;
	const productId = typeof payload.productId === 'string' ? payload.productId.trim() : '';
	const quantity = payload.quantity;

	const product = findProductById(productId);
	if (!product) {
		return json(
			{ error: 'ไม่พบสินค้าที่เลือก กรุณาตรวจสอบรหัสสินค้า' },
			{ status: 422 }
		);
	}

	if (
		typeof quantity !== 'number' ||
		!Number.isInteger(quantity) ||
		quantity < 1 ||
		quantity > 99
	) {
		return json(
			{ error: 'กรุณาระบุจำนวนเป็นจำนวนเต็มตั้งแต่ 1 ถึง 99' },
			{ status: 422 }
		);
	}

	const totalPriceSatang = product.unitPriceSatang * quantity;
	const orderId = `ORD-${Date.now().toString().slice(-6)}`;

	return json(
		{
			orderId,
			orderStatus: 'CREATED',
			productId: product.id,
			productName: product.name,
			unitPriceSatang: product.unitPriceSatang,
			quantity,
			totalPriceSatang
		},
		{ status: 201 }
	);
};