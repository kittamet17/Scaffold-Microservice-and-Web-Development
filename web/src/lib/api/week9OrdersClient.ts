export interface CreateOrderRequest {
	productId: string;
	quantity: number;
}

export interface CreateOrderSuccessData {
	orderId?: string;
	orderStatus?: string;
	[key: string]: unknown;
}

export type CreateOrderResult =
	| {
			ok: true;
			status: number;
			data: CreateOrderSuccessData;
	  }
	| {
			ok: false;
			kind: 'http';
			status: number;
			body: unknown;
			message: string;
	  }
	| {
			ok: false;
			kind: 'network';
			message: string;
	  };

const WEEK8_ORDERS_ENDPOINT = '/api/week8/orders';

export async function createWeek8Order(
	input: CreateOrderRequest,
	fetchFn: typeof fetch = fetch
): Promise<CreateOrderResult> {
	const payload: CreateOrderRequest = {
		productId: input.productId,
		quantity: input.quantity
	};

	try {
		const response = await fetchFn(WEEK8_ORDERS_ENDPOINT, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(payload)
		});

		const body = await response.json().catch(() => null);

		if (!response.ok) {
			return {
				ok: false,
				kind: 'http',
				status: response.status,
				body,
				message:
					(body && typeof body.message === 'string' && body.message) ||
					(body && typeof body.error === 'string' && body.error) ||
					`HTTP Error (${response.status})`
			};
		}

		return {
			ok: true,
			status: response.status,
			data: (body ?? {}) as CreateOrderSuccessData
		};
	} catch {
		return {
			ok: false,
			kind: 'network',
			message: 'Network error: ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้'
		};
	}
}