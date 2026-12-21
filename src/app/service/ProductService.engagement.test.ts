import axios from 'axios';
import ProductService from './ProductService';

jest.mock('axios');
const http = axios as jest.Mocked<typeof axios>;
const credentials = { withCredentials: true };

beforeEach(() => { http.get.mockReset(); http.post.mockReset(); http.delete.mockReset(); });

test('like and unlike send the documented methods and accept only valid confirmed results', async () => {
  const service = new ProductService();
  const url = 'http://localhost:5001/product/p1/like';
  http.post.mockResolvedValueOnce({ data: { result: { productId: 'p1', productLikes: 2, isLiked: true } } });
  http.delete.mockResolvedValueOnce({ data: { result: { productId: 'p1', productLikes: 1, isLiked: false } } });
  expect(await service.setLike('p1', true)).toEqual({ productId: 'p1', productLikes: 2, isLiked: true });
  expect(await service.setLike('p1', false)).toEqual({ productId: 'p1', productLikes: 1, isLiked: false });
  expect(http.post).toHaveBeenCalledWith(url, undefined, credentials);
  expect(http.delete).toHaveBeenCalledWith(url, credentials);
  http.post.mockResolvedValueOnce({ data: { result: { productId: 'p1', productLikes: -1, isLiked: true } } });
  await expect(service.setLike('p1', true)).rejects.toThrow('Invalid engagement response');
});

test('overlapping detail requests for the same product share one request', async () => {
  let finish!: (value: unknown) => void;
  http.get.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  const service = new ProductService();
  const first = service.getProduct('p1');
  const second = service.getProduct('p1');
  expect(http.get).toHaveBeenCalledTimes(1);
  finish({ data: { result: { _id: 'p1', productViews: 3, productLikes: 1, isLiked: false } } });
  await expect(first).resolves.toMatchObject({ _id: 'p1', productViews: 3 });
  await expect(second).resolves.toMatchObject({ _id: 'p1', productViews: 3 });
});

test('a newer confirmed data generation does not reuse an older in-flight detail request', async () => {
  const pending: Array<(value: unknown) => void> = [];
  http.get.mockImplementation(() => new Promise(resolve => { pending.push(resolve); }));
  const first = new ProductService(1).getProduct('p1');
  const second = new ProductService(2).getProduct('p1');
  expect(http.get).toHaveBeenCalledTimes(2);
  pending.forEach((finish, index) => finish({ data: { result: { _id: 'p1', productViews: index + 1, productLikes: 0, isLiked: false } } }));
  await expect(first).resolves.toMatchObject({ productViews: 1 });
  await expect(second).resolves.toMatchObject({ productViews: 2 });
});

test('accepts the canonical lowercase ID returned for an uppercase hexadecimal URL ID', async () => {
  const id = 'ABCDEFABCDEFABCDEFABCDEF';
  http.get.mockResolvedValueOnce({ data: { result: { _id: id.toLowerCase(), productViews: 0, productLikes: 0, isLiked: false } } });
  await expect(new ProductService().getProduct(id)).resolves.toMatchObject({ _id: id.toLowerCase() });
});
