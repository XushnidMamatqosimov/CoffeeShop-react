import { Product } from '../../../lib/types/product';
import ProductService from '../../service/ProductService';

// The IDs identify the selected products, independently of their ranking or name.
export const BEST_SELLER_IDS = [
  '6b242b138d8a41f4dc068f1e', // Caffè Mocha
  '6b242a8b8d8a41f4dc068ef4', // Caramel Macchiato
  '6b2429b88d8a41f4dc068e56', // Coffee Latte, created with the other featured drinks
  '6b2428798d8a41f4dc068e17', // Americano
] as const;

/** The public list does not increment views; scan until the fixed IDs are found. */
export async function getBestSellers(service: ProductService): Promise<Product[]> {
  const found = new Map<string, Product>();
  const ids: readonly string[] = BEST_SELLER_IDS;
  const limit = 100;
  for (let page = 1; found.size < ids.length; page += 1) {
    const products = await service.getProducts({ page, limit, order: 'createdAt' });
    for (const product of products) if (ids.includes(product._id)) found.set(product._id, product);
    if (products.length < limit) break;
  }
  return ids.flatMap(id => { const product = found.get(id); return product ? [product] : []; });
}
