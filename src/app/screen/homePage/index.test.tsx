import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import axios from 'axios';
import HomePage from './index';
import HomePageReducer, { setNewDishes } from './slice';
import { Product } from '../../../lib/types/product';
import { ProductCollection, ProductSize, ProductStatus } from '../../../lib/enums/productEnum';
import ProductsPageReducer from '../productsPage/slice';
import OrdersPageReducer from '../ordersPage/slice';
import PopularDishes from './PopularDishes';
import NewDishes from './NewDishes';

jest.mock('axios');
const http = axios as jest.Mocked<typeof axios>;
const popular = { _id: 'p1', productName: 'Popular fixture', productCollection: 'COFFEE', productSize: 'LARGE', productPrice: 21, productViews: 12, productLikes: 5, isLiked: true, productImages: ['uploads/popular.jpg'], productDesc: 'Popular description' };
const fresh = { _id: 'p2', productName: 'Fresh fixture', productCollection: 'COFFEE', productSize: 'NORMAL', productPrice: 17, productViews: 3, productImages: [] };
const member = { _id: 'm1', memberNick: 'Test member' };

function createTestStore() {
  return configureStore({ reducer: { homePage: HomePageReducer, productsPage: ProductsPageReducer, ordersPage: OrdersPageReducer } });
}

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', { writable: true, value: jest.fn().mockImplementation((query: string) => ({ matches: false, media: query, onchange: null, addListener: jest.fn(), removeListener: jest.fn(), addEventListener: jest.fn(), removeEventListener: jest.fn(), dispatchEvent: jest.fn() })) });
  http.get.mockImplementation((url) => {
    if (url.includes('/member/top-users')) return Promise.resolve({ data: [member] });
    if (url.includes('order=productViews')) return Promise.resolve({ data: { products: [popular] } });
    return Promise.resolve({ data: { products: [fresh] } });
  });
});

test('home requests the original inquiries, dispatches responses and displays actual product data', async () => {
  const store = createTestStore();
  render(<Provider store={store}><HomePage /></Provider>);
  expect(screen.getByLabelText('CoffeeShop highlights')).toBeInTheDocument();
  expect(screen.getByText('Carefully brewed')).toBeInTheDocument();
  expect(await screen.findByText('Popular fixture')).toBeInTheDocument();
  expect(await screen.findByText('Fresh fixture')).toBeInTheDocument();
  await waitFor(() => expect(store.getState().homePage.topUsers).toEqual([member]));
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/product/all?order=productViews&page=1&limit=4&productCollection=COFFEE');
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/product/all?order=createdAt&page=1&limit=4&productCollection=COFFEE');
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/member/top-users');
  expect(http.get).toHaveBeenCalledTimes(3);
  expect(screen.getByText('Test member')).toBeInTheDocument();
  const sections = Array.from(document.querySelectorAll('main > section'));
  expect(sections.findIndex((section) => section.classList.contains('ads-coffeeshop-frame'))).toBeLessThan(sections.findIndex((section) => section.classList.contains('active-users-frame')));
  expect(sections.findIndex((section) => section.classList.contains('active-users-frame'))).toBeLessThan(sections.findIndex((section) => section.classList.contains('events-frame')));
  expect(store.getState().homePage.popularDishes).toEqual([popular]);
  expect(store.getState().homePage.newDishes).toEqual([fresh]);
  expect(store.getState().homePage.popularDishes[0]).toMatchObject({ productViews: 12, productLikes: 5, isLiked: true });
  expect(screen.getByAltText('Popular fixture')).toHaveAttribute('src', 'http://localhost:5001/uploads/popular.jpg');
  expect(screen.getByText('Popular description')).toBeInTheDocument();
  expect(screen.getByLabelText('12 views')).toBeInTheDocument();
  expect(screen.getByLabelText('3 views')).toBeInTheDocument();
  expect(screen.getByText('$17')).toBeInTheDocument();
  expect(screen.getByText('NORMAL size')).toBeInTheDocument();
  expect(screen.getByLabelText('Mahsulot rasmi mavjud emas')).toBeInTheDocument();
  expect(document.querySelector('img[src*="undefined"]')).not.toBeInTheDocument();
});

test('empty arrays display both original no-data messages', () => {
  const store = createTestStore();
  render(<Provider store={store}><PopularDishes /><NewDishes /></Provider>);
  expect(screen.getByText('Popular products are not available')).toBeInTheDocument();
  expect(screen.getByText('New Products not available')).toBeInTheDocument();
});

test('StrictMode repeats the original mount requests in development', async () => {
  const store = createTestStore();
  render(<React.StrictMode><Provider store={store}><HomePage /></Provider></React.StrictMode>);
  await waitFor(() => expect(http.get).toHaveBeenCalledTimes(6));
  expect(http.get.mock.calls.filter(([url]) => url.includes('order=productViews'))).toHaveLength(2);
  expect(http.get.mock.calls.filter(([url]) => url.includes('order=createdAt'))).toHaveLength(2);
  expect(http.get.mock.calls.filter(([url]) => url.includes('/member/top-users'))).toHaveLength(2);
  expect(await screen.findByText('Popular fixture')).toBeInTheDocument();
});


test('approved size rule shows drink volume and non-drink size without undefined volume', () => {
  const store = createTestStore();
  // JSON API timestamps are strings although the inherited interface declares Date.
  const date = '2026-01-01T00:00:00.000Z' as unknown as Date;
  const product: Product = { _id: 'drink', productName: 'Drink fixture', productCollection: ProductCollection.DRINKS, productStatus: ProductStatus.PROSSESS, productSize: ProductSize.NORMAL, productVolume: 0.5, productPrice: 4, productCount: 1, productViews: 1, productImages: [], createdAt: date, updatedAt: date };
  store.dispatch(setNewDishes([product, { ...product, _id: 'dish', productName: 'Dish fixture', productCollection: ProductCollection.DISH, productSize: ProductSize.LARGE }, { ...product, _id: 'no-volume', productName: 'No volume fixture', productVolume: undefined }]));
  const { container } = render(<Provider store={store}><NewDishes /></Provider>);
  const cards = Array.from(container.querySelectorAll('.card'));
  expect(within(cards[0] as HTMLElement).getByText('0.5L')).toBeInTheDocument();
  expect(within(cards[1] as HTMLElement).getByText('LARGE size')).toBeInTheDocument();
  expect(container).not.toHaveTextContent('undefinedL');
});
