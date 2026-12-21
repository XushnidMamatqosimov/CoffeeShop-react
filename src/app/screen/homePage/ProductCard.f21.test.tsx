import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import { configureStore } from '@reduxjs/toolkit';
import { Provider, useSelector } from 'react-redux';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { GlobalContext } from '../../hooks/useGlobal';
import homeReducer, { setNewDishes, setPopularDishes } from './slice';
import productsReducer from '../productsPage/slice';
import ordersReducer from '../ordersPage/slice';
import ProductCard from './ProductCard';
import ProductService from '../../service/ProductService';
import MemberService from '../../service/MemberService';
import { Product, ProductVariant } from '../../../lib/types/product';
import { Member } from '../../../lib/types/member';
import { ProductCollection, ProductStatus } from '../../../lib/enums/productEnum';
import type { RootState } from '../../store';
const variant: ProductVariant = { _id: 'small', variantName: 'Small / Hot', variantSize: 'SMALL', variantType: 'HOT', variantPrice: 4.5, variantAvailable: true };
const product: Product = { _id: 'coffee', productName: 'Latte', productCollection: ProductCollection.COFFEE, productStatus: ProductStatus.PROSSESS, productSize: 'SMALL', productCount: 3, productPrice: 4, productImages: [], productViews: 7, productLikes: 2, isLiked: false, productInventoryMode: 'SHARED', productVariants: [variant], createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' };
const member = { _id: 'member' } as Member;
function setup(item: Product, signedIn = true) {
  const store = configureStore({ reducer: { homePage: homeReducer, productsPage: productsReducer, ordersPage: ordersReducer } });
  store.dispatch(setPopularDishes([item])); store.dispatch(setNewDishes([item]));
  const onAdd = jest.fn();
  const Location = () => <span data-testid="location">{useLocation().pathname}</span>;
  render(<Provider store={store}><GlobalContext.Provider value={{ authMember: signedIn ? member : null, setAuthMember: jest.fn(), orderBuilder: new Date(), setOrderBuilder: jest.fn() }}><MemoryRouter><ProductCard product={item} onAdd={onAdd} /><Location /></MemoryRouter></GlobalContext.Provider></Provider>);
  return { store, onAdd };
}
test('adds the sole backend option with its ID and price', () => {
  const { onAdd } = setup(product);
  fireEvent.click(screen.getByRole('button', { name: 'Add to Basket' }));
  expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ _id: 'coffee', variantId: 'small', price: 4.5 }));
});
test('multiple options navigate to product details', () => {
  const { onAdd } = setup({ ...product, productVariants: [variant, { ...variant, _id: 'large', variantSize: 'LARGE' }] });
  fireEvent.click(screen.getByRole('button', { name: 'Choose Options' }));
  expect(screen.getByTestId('location')).toHaveTextContent('/products/coffee'); expect(onAdd).not.toHaveBeenCalled();
});
test('backend-confirmed like updates both home collections', async () => {
  const request = jest.spyOn(ProductService.prototype, 'setLike').mockResolvedValue({ productId: 'coffee', productLikes: 3, isLiked: true });
  const { store } = setup(product);
  fireEvent.click(screen.getByRole('button', { name: 'Like Latte' }));
  await waitFor(() => expect(store.getState().homePage.newDishes[0].productLikes).toBe(3));
  expect(store.getState().homePage.popularDishes[0].isLiked).toBe(true);
  request.mockRestore();
});

test('like and unlike render only the results confirmed by the backend', async () => {
  const request = jest.spyOn(ProductService.prototype, 'setLike')
    .mockResolvedValueOnce({ productId: 'coffee', productLikes: 3, isLiked: true })
    .mockResolvedValueOnce({ productId: 'coffee', productLikes: 2, isLiked: false });
  const store = configureStore({ reducer: { homePage: homeReducer, productsPage: productsReducer, ordersPage: ordersReducer } });
  store.dispatch(setNewDishes([product]));
  function BoundCard() { const item = useSelector((state: RootState) => state.homePage.newDishes[0]); return <ProductCard product={item} />; }
  render(<Provider store={store}><GlobalContext.Provider value={{ authMember: member, setAuthMember: jest.fn(), orderBuilder: new Date(), setOrderBuilder: jest.fn() }}><MemoryRouter><BoundCard /></MemoryRouter></GlobalContext.Provider></Provider>);
  fireEvent.click(screen.getByRole('button', { name: 'Like Latte' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Unlike Latte' }));
  await screen.findByRole('button', { name: 'Like Latte' });
  expect(request.mock.calls).toEqual([['coffee', true], ['coffee', false]]);
  expect(store.getState().homePage.newDishes[0]).toMatchObject({ productLikes: 2, isLiked: false });
  request.mockRestore();
});

test('a failed like leaves the confirmed counter and heart unchanged', async () => {
  const request = jest.spyOn(ProductService.prototype, 'setLike').mockRejectedValue(new Error('offline'));
  const { store } = setup(product);
  fireEvent.click(screen.getByRole('button', { name: 'Like Latte' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to update your like.');
  expect(store.getState().homePage.newDishes[0]).toMatchObject({ productLikes: 2, isLiked: false });
  expect(screen.getByRole('button', { name: 'Like Latte' })).toHaveAttribute('aria-pressed', 'false');
  request.mockRestore();
});

test('a like response from an earlier authentication session cannot update the current session', async () => {
  let resolveLike!: (value: { productId: string; productLikes: number; isLiked: boolean }) => void;
  const request = jest.spyOn(ProductService.prototype, 'setLike').mockReturnValue(new Promise(resolve => { resolveLike = resolve; }));
  const logout = jest.spyOn(axios, 'post').mockResolvedValue({ data: { logout: true } });
  const { store } = setup(product);
  fireEvent.click(screen.getByRole('button', { name: 'Like Latte' }));
  await act(async () => { await new MemberService().logout(); resolveLike({ productId: 'coffee', productLikes: 3, isLiked: true }); });
  expect(store.getState().homePage.newDishes[0].productLikes).toBe(2);
  request.mockRestore();
  logout.mockRestore();
});

test('the same product cannot send overlapping likes from different cards', async () => {
  let resolveLike!: (value: { productId: string; productLikes: number; isLiked: boolean }) => void;
  const request = jest.spyOn(ProductService.prototype, 'setLike').mockReturnValue(new Promise(resolve => { resolveLike = resolve; }));
  const store = configureStore({ reducer: { homePage: homeReducer, productsPage: productsReducer, ordersPage: ordersReducer } });
  store.dispatch(setNewDishes([product]));
  render(<Provider store={store}><GlobalContext.Provider value={{ authMember: member, setAuthMember: jest.fn(), orderBuilder: new Date(), setOrderBuilder: jest.fn() }}><MemoryRouter><ProductCard product={product} /><ProductCard product={product} /></MemoryRouter></GlobalContext.Provider></Provider>);
  const buttons = screen.getAllByRole('button', { name: 'Like Latte' });
  fireEvent.click(buttons[0]);
  expect(buttons[1]).toBeDisabled();
  fireEvent.click(buttons[1]);
  expect(request).toHaveBeenCalledTimes(1);
  await act(async () => { resolveLike({ productId: 'coffee', productLikes: 3, isLiked: true }); });
  expect(buttons[1]).not.toBeDisabled();
  request.mockRestore();
});

test('an expired session opens sign in instead of leaving a stale authenticated like', async () => {
  const request = jest.spyOn(ProductService.prototype, 'setLike').mockRejectedValue({ isAxiosError: true, response: { status: 401 } });
  const openSignIn = jest.fn();
  const setAuthMember = jest.fn();
  window.addEventListener('coffeeshop:signin', openSignIn);
  localStorage.setItem('memberData', JSON.stringify(member));
  const store = configureStore({ reducer: { homePage: homeReducer, productsPage: productsReducer, ordersPage: ordersReducer } });
  render(<Provider store={store}><GlobalContext.Provider value={{ authMember: member, setAuthMember, orderBuilder: new Date(), setOrderBuilder: jest.fn() }}><MemoryRouter><ProductCard product={product} /></MemoryRouter></GlobalContext.Provider></Provider>);
  fireEvent.click(screen.getByRole('button', { name: 'Like Latte' }));
  await waitFor(() => expect(openSignIn).toHaveBeenCalledTimes(1));
  expect(setAuthMember).toHaveBeenCalledWith(null);
  expect(localStorage.getItem('memberData')).toBeNull();
  window.removeEventListener('coffeeshop:signin', openSignIn);
  request.mockRestore();
});

test('guest Like ignores stale personalized state and opens sign in without a request or navigation', () => {
  const request = jest.spyOn(ProductService.prototype, 'setLike');
  const openSignIn = jest.fn();
  window.addEventListener('coffeeshop:signin', openSignIn);
  setup({ ...product, isLiked: true }, false);
  expect(screen.getByRole('button', { name: 'Like Latte' })).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(screen.getByRole('button', { name: 'Like Latte' }));
  expect(openSignIn).toHaveBeenCalledTimes(1);
  expect(request).not.toHaveBeenCalled();
  expect(screen.getByTestId('location')).toHaveTextContent('/');
  window.removeEventListener('coffeeshop:signin', openSignIn);
  request.mockRestore();
});
