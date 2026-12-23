export interface MockProduct {
	id: string;
	name: string;
	unitPriceSatang: number;
}

export const mockCatalog: MockProduct[] = [
	{ id: 'notebook', name: 'NoteNook', unitPriceSatang: 12900 },
	{ id: 'pen', name: 'Pen', unitPriceSatang: 2500 }
];

export function findProductById(productId: string): MockProduct | undefined {
	return mockCatalog.find((item) => item.id === productId);
}