import { act, render, screen, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import { GlobalContext } from '../../hooks/useGlobal';
import HomePage from './index';
import homeReducer from './slice';
import productsReducer from '../productsPage/slice';
import ordersReducer from '../ordersPage/slice';
import { BEST_SELLER_IDS } from './bestSellers';
import { Member } from '../../../lib/types/member';

jest.mock('axios');
jest.mock('./Advertisement', () => () => null);
jest.mock('./ActiveUsers', () => () => null);
jest.mock('./Events', () => () => null);
jest.mock('./Brands', () => () => null);
const http = axios as jest.Mocked<typeof axios>;
const context = { authMember: null, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() };
const item = (id: string, views = 2) => ({ _id: id, productName: `Coffee ${id}`, productCollection: 'COFFEE', productPrice: 4, productCount: 4, productViews: views, productLikes: 1, isLiked: false, productImages: [] });
const storeForTest = () => configureStore({ reducer: { homePage: homeReducer, productsPage: productsReducer, ordersPage: ordersReducer } });

beforeEach(() => { http.get.mockReset(); });

test('fixed best sellers and new menu use credentialed lists without requesting product details', async () => {
  const featured = BEST_SELLER_IDS.map(id => item(id));
  http.get.mockImplementation(url => Promise.resolve({ data: url.includes('/member/top-users') ? [] : { products: url.includes('limit=100') ? featured : [featured[0]] } }));
  const store = storeForTest();
  render(<Provider store={store}><GlobalContext.Provider value={context}><MemoryRouter><HomePage /></MemoryRouter></GlobalContext.Provider></Provider>);
  await waitFor(() => expect(store.getState().homePage.popularDishes).toHaveLength(4));
  expect(store.getState().homePage.popularDishes.map(product => product._id)).toEqual([...BEST_SELLER_IDS]);
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/product/all?order=createdAt&page=1&limit=100', { withCredentials: true });
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/product/all?order=createdAt&page=1&limit=4', { withCredentials: true });
  expect(http.get.mock.calls.some(([url]) => /\/product\/(?!all)/.test(url))).toBe(false);
});

test('StrictMode shares the in-flight home product-list requests', async () => {
  const featured = BEST_SELLER_IDS.map(id => item(id));
  http.get.mockImplementation(url => Promise.resolve({ data: url.includes('/member/top-users') ? [] : { products: featured } }));
  const store = storeForTest();
  render(<StrictMode><Provider store={store}><GlobalContext.Provider value={context}><MemoryRouter><HomePage /></MemoryRouter></GlobalContext.Provider></Provider></StrictMode>);
  await waitFor(() => expect(store.getState().homePage.popularDishes).toHaveLength(4));
  expect(http.get.mock.calls.filter(([url]) => url.includes('/product/all') && url.includes('limit=100'))).toHaveLength(1);
  expect(http.get.mock.calls.filter(([url]) => url.includes('/product/all') && url.includes('limit=4'))).toHaveLength(1);
});

test('a late featured response cannot overwrite newer views from the new menu', async () => {
  let finish!: (value: unknown) => void;
  http.get.mockImplementation(url => {
    if (url.includes('/member/top-users')) return Promise.resolve({ data: [] });
    if (url.includes('limit=100')) return new Promise(resolve => { finish = resolve; });
    return Promise.resolve({ data: { products: [item(BEST_SELLER_IDS[0], 9)] } });
  });
  const store = storeForTest();
  render(<Provider store={store}><GlobalContext.Provider value={context}><MemoryRouter><HomePage /></MemoryRouter></GlobalContext.Provider></Provider>);
  await waitFor(() => expect(store.getState().homePage.newDishes[0]?.productViews).toBe(9));
  await act(async () => { finish({ data: { products: [item(BEST_SELLER_IDS[0], 2)] } }); });
  expect(store.getState().homePage.popularDishes[0].productViews).toBe(9);
  expect(screen.getByText('Some featured products are currently unavailable.')).toBeInTheDocument();
});

test('an old account response cannot replace the next account personalized state', async () => {
  let finishA!: (value: unknown) => void;
  let currentAccount = 'a';
  http.get.mockImplementation(url => {
    if (url.includes('/member/top-users')) return Promise.resolve({ data: [] });
    if (currentAccount === 'a' && url.includes('limit=100')) return new Promise(resolve => { finishA = resolve; });
    const products = BEST_SELLER_IDS.map(id => ({ ...item(id), isLiked: currentAccount === 'a' }));
    return Promise.resolve({ data: { products } });
  });
  const store = storeForTest();
  const a = { ...context, authMember: { _id: 'a' } as Member };
  const b = { ...context, authMember: { _id: 'b' } as Member };
  const view = render(<Provider store={store}><GlobalContext.Provider value={a}><MemoryRouter><HomePage /></MemoryRouter></GlobalContext.Provider></Provider>);
  await waitFor(() => expect(store.getState().homePage.newDishes[0]?.isLiked).toBe(true));
  currentAccount = 'b';
  view.rerender(<Provider store={store}><GlobalContext.Provider value={b}><MemoryRouter><HomePage /></MemoryRouter></GlobalContext.Provider></Provider>);
  await waitFor(() => expect(store.getState().homePage.popularDishes).toHaveLength(4));
  await act(async () => { finishA({ data: { products: BEST_SELLER_IDS.map(id => ({ ...item(id), isLiked: true })) } }); });
  expect(store.getState().homePage.popularDishes.every(product => !product.isLiked)).toBe(true);
});
