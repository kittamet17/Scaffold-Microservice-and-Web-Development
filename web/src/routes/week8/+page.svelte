<script lang="ts">
	import { mockCatalog } from '../../lib/week8/mockCatalog';

	type OrderSummary = {
		orderId: string;
		orderStatus: string;
		productId: string;
		productName: string;
		unitPriceSatang: number;
		quantity: number;
		totalPriceSatang: number;
	};

	let productId = $state(mockCatalog[0].id);
	let quantityInput = $state('1');

	let status = $state<'idle' | 'submitting' | 'success' | 'error'>('idle');
	let errorMessage = $state('');
	let orderSummary = $state<OrderSummary | null>(null);

	function validateQuantity(raw: string): number | null {
		const trimmed = raw.trim();
		if (!trimmed) return null;
		const parsed = Number(trimmed);
		if (!Number.isInteger(parsed) || parsed < 1 || parsed > 99) {
			return null;
		}
		return parsed;
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (status === 'submitting') return;

		orderSummary = null;
		errorMessage = '';

		const quantity = validateQuantity(quantityInput);
		if (quantity === null) {
			status = 'error';
			errorMessage = 'กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99';
			return;
		}

		status = 'submitting';

		try {
			const response = await fetch('/api/week8/orders', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ productId, quantity })
			});

			if (response.status === 201) {
				const data: OrderSummary = await response.json();
				orderSummary = data;
				status = 'success';
				return;
			}

			if (response.status === 422) {
				const err = await response.json().catch(() => null);
				errorMessage =
					err?.error ?? 'ข้อมูลสินค้าหรือจำนวนไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง';
				status = 'error';
				return;
			}

			if (response.status >= 500) {
				errorMessage = 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ (500) กรุณาลองใหม่อีกครั้ง';
				status = 'error';
				return;
			}

			errorMessage = `เกิดข้อผิดพลาด (HTTP ${response.status}) กรุณาลองใหม่อีกครั้ง`;
			status = 'error';
		} catch {
			errorMessage =
				'เชื่อมต่อไม่สำเร็จ (network error) กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่';
			status = 'error';
		}
	}
</script>

<main>
	<h1>สั่งซื้อสินค้าจำลอง (Week 8)</h1>

	<form onsubmit={handleSubmit} novalidate>
		<div>
			<label for="productId">เลือกสินค้า</label>
			<select
				id="productId"
				bind:value={productId}
				disabled={status === 'submitting'}
			>
				{#each mockCatalog as item (item.id)}
					<option value={item.id}>
						{item.name} ({item.unitPriceSatang} satang)
					</option>
				{/each}
			</select>
		</div>

		<div>
			<label for="quantity">จำนวน (1–99)</label>
			<input
				id="quantity"
				type="text"
				inputmode="numeric"
				bind:value={quantityInput}
				disabled={status === 'submitting'}
			/>
		</div>

		<button type="submit" disabled={status === 'submitting'}>
			{status === 'submitting' ? 'กำลังส่งคำสั่งซื้อ…' : 'ส่งคำสั่งซื้อ'}
		</button>
	</form>

	<div aria-live="polite" role="status">
		{#if status === 'submitting'}
			<p>กำลังส่งคำสั่งซื้อ…</p>
		{:else if status === 'error' && errorMessage}
			<p>{errorMessage}</p>
		{:else if status === 'success' && orderSummary}
			<section>
				<h2>สั่งซื้อสำเร็จ</h2>
				<p>
					เลขคำสั่งซื้อ: {orderSummary.orderId} ({orderSummary.orderStatus})
				</p>
				<p>
					รายการ: {orderSummary.productName} ราคา
					{orderSummary.unitPriceSatang} satang จำนวน
					{orderSummary.quantity} ชิ้น รวม
					{orderSummary.totalPriceSatang} satang
				</p>
			</section>
		{/if}
	</div>
</main>