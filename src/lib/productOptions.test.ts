import { ProductCollection, ProductStatus } from './enums/productEnum';
import { basketItem, optionOrderable } from './productOptions';
import { Product, ProductVariant } from './types/product';
const small: ProductVariant = { _id: 's', variantName: 'Small / Hot', variantSize: 'SMALL', variantType: 'HOT', variantPrice: 4.25, variantAvailable: true, variantCount: 0 };
const product: Product = { _id: 'p', productName: 'Coffee', productCollection: ProductCollection.COFFEE, productStatus: ProductStatus.PROSSESS, productSize: 'SMALL', productCount: 2, productPrice: 4, productImages: [], productViews: 0, productLikes: 0, isLiked: false, productVariants: [small], productInventoryMode: 'SHARED', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' };
test('shared inventory and selected option price use backend values', () => {
  expect(optionOrderable(product, small)).toBe(true);
  expect(basketItem(product, small)).toMatchObject({ _id: 'p', variantId: 's', price: 4.25, size: 'SMALL', type: 'HOT' });
  expect(optionOrderable({ ...product, productCount: 0 }, small)).toBe(false);
  expect(optionOrderable({ ...product, productInventoryMode: null }, small)).toBe(false);
  expect(optionOrderable(product, { ...small, variantAvailable: false })).toBe(false);
});
test('category-incompatible types cannot be ordered', () => {
  expect(optionOrderable({ ...product, productCollection: ProductCollection.CAKE }, small)).toBe(false);
});
