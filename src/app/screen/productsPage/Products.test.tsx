import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route } from 'react-router-dom';
import axios from 'axios';
import ProductsPage from './index';
import productsPageReducer from './slice';
import homePageReducer from '../homePage/slice';
import ordersPageReducer from '../ordersPage/slice';
import { retrieveProducts } from './selector';

jest.mock('axios');
const http = axios as jest.Mocked<typeof axios>;
const fixture = { _id: 'p1', productName: 'Fixture coffee', productCollection: 'DISH', productPrice: 12, productSize: 'LARGE', productViews: 9, productLikes: 4, isLiked: true, productImages: ['uploads/coffee.jpg'] };
const drink = { ...fixture, _id: 'p2', productName: 'Fixture drink', productCollection: 'DRINKS', productVolume: 0.5, productImages: [] };
function setup(data = [fixture, drink], path = '/products') {
  http.get.mockImplementation((url) => Promise.resolve({ data: url.includes('/member/coffeeshop') ? { memberNick: 'Fixture shop' } : url.includes('/product/all') ? { products: data } : { result: fixture } }));
  const store = configureStore({ reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer } });
  const onAdd = jest.fn();
  const view = render(<Provider store={store}><MemoryRouter initialEntries={[path]}><Route path="/products"><ProductsPage onAdd={onAdd} /></Route></MemoryRouter></Provider>);
  return { store, onAdd, ...view };
}
beforeEach(() => { http.get.mockReset(); });

test('initial inquiry loads every category, with Redux data, cards, and basket payload', async () => {
  const { store, onAdd } = setup();
  expect(screen.getByRole('heading', { name: 'CoffeeShop Menu' })).toBeInTheDocument();
  expect(await screen.findByRole('button', { name: 'Fixture coffee' })).toBeInTheDocument();
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/product/all?order=createdAt&page=1&limit=8');
  expect(retrieveProducts(store.getState())).toEqual([fixture, drink]);
  expect(retrieveProducts(store.getState())[0]).toMatchObject({ productLikes: 4, isLiked: true, productViews: 9 });
  expect(screen.getByRole('img', { name: 'Fixture coffee' })).toHaveStyle({ backgroundImage: 'url(http://localhost:5001/uploads/coffee.jpg)' });
  expect(screen.getByRole('img', { name: 'Fixture drink: product image unavailable' })).toBeInTheDocument();
  expect(screen.getByText('LARGE size')).toBeInTheDocument();
  expect(screen.getByText('0.5 L')).toBeInTheDocument();
  expect(screen.getAllByText('$12')).toHaveLength(2);
  expect(screen.getAllByLabelText('9 views')).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: 'Add Fixture coffee to basket' }));
  expect(onAdd).toHaveBeenCalledWith({ _id: 'p1', quantity: 1, name: 'Fixture coffee', price: 12, image: 'uploads/coffee.jpg' });
  expect(screen.getByRole('heading', { name: 'CoffeeShop Menu' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Fixture coffee' }));
  expect(await screen.findByRole('heading', { name: 'Product Detail' })).toBeInTheDocument();
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/product/p1', { withCredentials: true });
});

test('category and sorting controls preserve filters and reset page', async () => {
  setup();
  await screen.findByRole('button', { name: 'Fixture coffee' });
  fireEvent.click(screen.getByRole('button', { name: 'Go to page 2' }));
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(expect.stringContaining('page=2')));
  for (const [name, collection] of [['Coffee', 'COFFEE'], ['Tea', 'TEA'], ['Dessert', 'DESSERT'], ['Bakery', 'BAKERY'], ['Cold drinks', 'COLD_DRINKS'], ['Other', 'OTHER'], ['Dessert (legacy)', 'DESERT'], ['Drink', 'DRINKS'], ['Salad', 'SALAD'], ['Dish', 'DISH']]) {
    fireEvent.click(screen.getByRole('button', { name }));
    await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(expect.stringContaining(`page=1&limit=8&productCollection=${collection}`)));
    expect(screen.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
  }
  fireEvent.click(screen.getByRole('button', { name: 'Go to page 2' }));
  for (const [name, order] of [['Price', 'productPrice'], ['Views', 'productViews'], ['New', 'createdAt']]) {
    fireEvent.click(screen.getByRole('button', { name }));
    await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(expect.stringContaining(`order=${order}&page=1`)));
    expect(screen.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
  }
});

test('search is submitted on click or Enter and clearing resets it while filters remain', async () => {
  setup();
  await screen.findByRole('button', { name: 'Fixture coffee' });
  fireEvent.click(screen.getByRole('button', { name: 'Drink' }));
  fireEvent.click(screen.getByRole('button', { name: 'Price' }));
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(expect.stringContaining('productCollection=DRINKS')));
  const search = screen.getByRole('searchbox', { name: 'Search products' });
  const calls = http.get.mock.calls.length;
  fireEvent.change(search, { target: { value: 'coffee & tea' } });
  expect(http.get).toHaveBeenCalledTimes(calls);
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith('http://localhost:5001/product/all?order=productPrice&page=1&limit=8&productCollection=DRINKS&search=coffee%20%26%20tea'));
  fireEvent.change(search, { target: { value: 'latte' } });
  fireEvent.keyDown(search, { key: 'Enter', code: 'Enter' });
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(expect.stringContaining('&search=latte')));
  fireEvent.change(search, { target: { value: '' } });
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith('http://localhost:5001/product/all?order=productPrice&page=1&limit=8&productCollection=DRINKS'));
});

test('pagination requests previous and next pages; empty list displays original message', async () => {
  const { unmount } = setup();
  await screen.findByRole('button', { name: 'Fixture coffee' });
  const pagination = screen.getByRole('navigation', { name: 'pagination navigation' });
  fireEvent.click(within(pagination).getByRole('button', { name: 'Go to next page' }));
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(expect.stringContaining('page=2')));
  fireEvent.click(within(pagination).getByRole('button', { name: 'Go to previous page' }));
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(expect.stringContaining('page=1')));
  unmount();
  setup([]);
  await waitFor(() => expect(screen.getByText('Products are not available!')).toBeInTheDocument());
});

test('nested detail route fetches the selected product', async () => {
  setup([], '/products/p1');
  expect(await screen.findByRole('heading', { name: 'Product Detail' })).toBeInTheDocument();
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/product/p1', { withCredentials: true });
});


test('a failed category request clears products from the previous category', async () => {
  const { store } = setup();
  await screen.findByRole('button', { name: 'Fixture coffee' });
  http.get.mockRejectedValueOnce(new Error('No products in this category'));
  fireEvent.click(screen.getByRole('button', { name: 'Tea' }));
  await waitFor(() => expect(retrieveProducts(store.getState())).toEqual([]));
  expect(screen.getByText('Products are not available!')).toBeInTheDocument();
});
