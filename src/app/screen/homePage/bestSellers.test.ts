import ProductService from '../../service/ProductService';
import { Product } from '../../../lib/types/product';
import { BEST_SELLER_IDS, getBestSellers } from './bestSellers';

const product = (id: string) => ({ _id: id }) as Product;

test('selects the fixed IDs in the specified order across pages without opening details', async () => {
  const service = new ProductService();
  const unrelated = Array.from({ length: 98 }, (_, i) => product(`new-${i}`));
  const list = jest.spyOn(service, 'getProducts')
    .mockResolvedValueOnce([product(BEST_SELLER_IDS[3]), ...unrelated, product(BEST_SELLER_IDS[1])])
    .mockResolvedValueOnce([product(BEST_SELLER_IDS[2]), product(BEST_SELLER_IDS[0])]);
  const detail = jest.spyOn(service, 'getProduct');
  const results = await getBestSellers(service);
  expect(results.map(item => item._id)).toEqual([...BEST_SELLER_IDS]);
  expect(list).toHaveBeenNthCalledWith(1, { page: 1, limit: 100, order: 'createdAt' });
  expect(list).toHaveBeenNthCalledWith(2, { page: 2, limit: 100, order: 'createdAt' });
  expect(detail).not.toHaveBeenCalled();
});

test('does not replace missing selected products with unrelated products', async () => {
  const service = new ProductService();
  jest.spyOn(service, 'getProducts').mockResolvedValue([product('other'), product(BEST_SELLER_IDS[2])]);
  expect((await getBestSellers(service)).map(item => item._id)).toEqual([BEST_SELLER_IDS[2]]);
});
