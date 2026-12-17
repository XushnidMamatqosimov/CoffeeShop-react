import { Product, ProductVariant } from './types/product';
import { ProductCollection, ProductType } from './enums/productEnum';
import { CardItem } from './types/search';

export const optionLabel = (value?: string | null): string => value ? ({ SMALL: 'Small', REGULAR: 'Regular', LARGE: 'Large', STANDARD: 'Standard size', HOT: 'Hot', ICE: 'Ice' } as Record<string, string>)[value] || value : '';
export const optionStock = (product: Product, variant?: ProductVariant): number | undefined =>
  product.productInventoryMode === 'SHARED' || !product.productVariants?.length ? product.productCount : variant?.variantCount ?? undefined;
export const optionOrderable = (product: Product, variant: ProductVariant): boolean => {
  const typed = product.productCollection === ProductCollection.COFFEE || product.productCollection === ProductCollection.TEA;
  const validType = typed ? variant.variantType === ProductType.HOT || variant.variantType === ProductType.ICE : !variant.variantType;
  return !!variant.variantSize && validType && variant.variantAvailable && (optionStock(product, variant) ?? 0) > 0;
};
export const basketItem = (product: Product, variant?: ProductVariant): CardItem => ({
  _id: product._id, variantId: variant?._id, size: variant?.variantSize || undefined, type: variant?.variantType || undefined,
  name: product.productName, price: variant?.variantPrice ?? product.productPrice, quantity: 1,
  image: product.productImages?.[0] || '', selectionVerified: true,
  stockLimit: optionStock(product, variant),
  stockKey: product.productInventoryMode === 'SHARED' || !product.productVariants?.length ? product._id : `${product._id}:${variant?._id || ''}`, 
});
