import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route } from 'react-router-dom';
import axios from 'axios';
import { GlobalContext } from '../../hooks/useGlobal';
import ProductsPage from './index';
import productsPageReducer from './slice';
import homePageReducer from '../homePage/slice';
import ordersPageReducer from '../ordersPage/slice';
import { retrieveProducts } from './selector';

jest.mock('axios');
const http = axios as jest.Mocked<typeof axios>;
const coffee = {
  _id: 'p1',
  productName: 'Fixture coffee',
  productCollection: 'COFFEE',
  productPrice: 12,
  productCount: 4,
  productViews: 9,
  productLikes: 4,
  productImages: ['uploads/coffee.jpg'],
};
const drink = { ...coffee, _id: 'p2', productName: 'Fixture drink', productCollection: 'DRINK', productImages: [] };
const smallHot = { _id: 'v1', variantSize: 'SMALL', variantType: 'HOT', variantPrice: 12, variantAvailable: true };
const largeIce = { _id: 'v2', variantSize: 'LARGE', variantType: 'ICE', variantPrice: 14, variantAvailable: true };
const context = { authMember: null, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() };
const listURL = 'http://localhost:5001/product/all';
const credentials = { withCredentials: true };

function setup(
  products: Array<typeof coffee & { productVariants?: typeof smallHot[]; productInventoryMode?: string }> = [coffee, drink],
) {
  http.get.mockImplementation(url => Promise.resolve({
    data: url.includes('/product/all') ? { products } : { result: products[0] },
  }));
  const store = configureStore({
    reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer },
  });
  const onAdd = jest.fn();
  render(
    <Provider store={store}>
      <GlobalContext.Provider value={context}>
        <MemoryRouter initialEntries={['/products']}>
          <Route path="/products"><ProductsPage onAdd={onAdd} /></Route>
        </MemoryRouter>
      </GlobalContext.Provider>
    </Provider>,
  );
  return { store, onAdd };
}

function selectSort(label: string) {
  fireEvent.mouseDown(screen.getByRole('combobox', { name: /Sort by/ }));
  fireEvent.click(screen.getByRole('option', { name: label }));
}

beforeEach(() => { http.get.mockReset(); });

test('loads the full menu, displays product data, and adds an unconfigured item without navigating', async () => {
  const { store, onAdd } = setup();
  expect(screen.getByRole('heading', { name: 'Menu' })).toBeInTheDocument();
  const coffeeCard = (await screen.findByRole('link', { name: coffee.productName })).closest('article')!;
  expect(http.get).toHaveBeenCalledWith(`${listURL}?order=createdAt&page=1&limit=8`, credentials);
  expect(retrieveProducts(store.getState())).toEqual([coffee, drink]);
  expect(within(coffeeCard).getByRole('img', { name: coffee.productName })).toHaveAttribute('src', 'http://localhost:5001/uploads/coffee.jpg');
  expect(screen.getByRole('img', { name: 'Fixture drink: product image unavailable' })).toBeInTheDocument();
  for (const text of ['Coffee', '$12.00', '9 views', '4 likes']) {
    expect(within(coffeeCard).getByText(text)).toBeInTheDocument();
  }
  fireEvent.click(within(coffeeCard).getByRole('button', { name: 'Add Fixture coffee to basket' }));
  expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ _id: 'p1', quantity: 1, price: 12, stockLimit: 4 }));
  expect(screen.getByRole('heading', { name: 'Menu' })).toBeInTheDocument();
});

test('sends supported category values in order and removes the category parameter for All', async () => {
  setup();
  const filters = within(screen.getByRole('group', { name: 'Product categories' }));
  expect(filters.getAllByRole('button').map(button => button.textContent)).toEqual(['All', 'Coffee', 'Tea', 'Cake', 'Drink', 'Other']);
  for (const [label, value] of [['Coffee', 'COFFEE'], ['Tea', 'TEA'], ['Cake', 'CAKE'], ['Drink', 'DRINK'], ['Other', 'OTHER']]) {
    const filter = filters.getByRole('button', { name: label });
    fireEvent.click(filter);
    await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(`${listURL}?order=createdAt&page=1&limit=8&productCollection=${value}`, credentials));
    expect(filter).toHaveAttribute('aria-pressed', 'true');
  }
  fireEvent.click(filters.getByRole('button', { name: 'All' }));
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(`${listURL}?order=createdAt&page=1&limit=8`, credentials));
});

test('searches on click and Enter, clears the search, and preserves the category and sort', async () => {
  setup();
  await screen.findByRole('link', { name: coffee.productName });
  fireEvent.click(screen.getByRole('button', { name: 'Drink' }));
  const sort = screen.getByRole('combobox', { name: /Sort by/ });
  expect(sort).toHaveTextContent('Newest');
  selectSort('Most Viewed');
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(expect.stringContaining('order=productViews'), credentials));
  selectSort('Price');
  const search = screen.getByRole('searchbox', { name: 'Search our menu' });
  fireEvent.change(search, { target: { value: 'coffee & tea' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  const filtered = `${listURL}?order=productPrice&page=1&limit=8&productCollection=DRINK`;
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(`${filtered}&search=coffee%20%26%20tea`, credentials));
  fireEvent.change(search, { target: { value: 'latte' } });
  userEvent.type(search, '{enter}');
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(`${filtered}&search=latte`, credentials));
  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(search).toHaveValue('');
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(filtered, credentials));
});

test('paginates a full menu, resets pagination on filtering, and avoids an empty next page', async () => {
  setup();
  const fullPage = Array.from({ length: 8 }, (_, index) => ({ ...coffee, _id: `coffee-${index}` }));
  http.get.mockImplementation(url => {
    const query = new URL(url).searchParams;
    const products = query.has('productCollection') ? []
      : query.get('limit') === '1' || query.get('page') === '2' ? [drink]
      : fullPage;
    return Promise.resolve({ data: { products } });
  });
  // Start an inquiry with the paged responses after the initial request.
  selectSort('Price');
  fireEvent.click(await screen.findByRole('button', { name: 'Go to next page' }));
  expect(await screen.findByRole('link', { name: drink.productName })).toBeInTheDocument();
  expect(http.get).toHaveBeenLastCalledWith(`${listURL}?order=productPrice&page=2&limit=8`, credentials);
  expect(screen.getByRole('button', { name: 'Go to next page' })).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: 'Cake' }));
  expect(await screen.findByText('No products available.')).toBeInTheDocument();
  expect(http.get).toHaveBeenLastCalledWith(`${listURL}?order=productPrice&page=1&limit=8&productCollection=CAKE`, credentials);

  http.get.mockImplementation(url => Promise.resolve({ data: { products: url.includes('limit=1') ? [] : fullPage } }));
  fireEvent.click(screen.getByRole('button', { name: 'All' }));
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(`${listURL}?order=productPrice&page=9&limit=1`, credentials));
  expect(await screen.findAllByRole('link', { name: coffee.productName })).toHaveLength(8);
  expect(screen.queryByRole('navigation', { name: 'Menu pages' })).not.toBeInTheDocument();
});

test('sends configurable items to the existing detail page and adds a sole variant directly', async () => {
  const { onAdd } = setup([
    { ...coffee, productInventoryMode: 'SHARED', productVariants: [smallHot, largeIce] },
    { ...drink, productCollection: 'COFFEE', productInventoryMode: 'SHARED', productVariants: [smallHot] },
  ]);
  fireEvent.click(await screen.findByRole('button', { name: 'Add Fixture drink to basket' }));
  expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ _id: 'p2', variantId: 'v1', size: 'SMALL', type: 'HOT' }));
  fireEvent.click(screen.getByRole('link', { name: 'Choose options for Fixture coffee' }));
  expect(await screen.findByRole('heading', { name: 'Product Details' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Select Size' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Select Type' })).toBeInTheDocument();
  expect(http.get).toHaveBeenLastCalledWith('http://localhost:5001/product/p1', credentials);
  fireEvent.click(screen.getByRole('button', { name: 'Large' }));
  expect(screen.getByText('$14.00')).toBeInTheDocument();
  expect(screen.getByText('Selected: Large · Ice')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Add to Basket/i }));
  expect(onAdd).toHaveBeenLastCalledWith(expect.objectContaining({
    _id: 'p1', variantId: 'v2', price: 14, size: 'LARGE', type: 'ICE',
  }));
});

test('shows a request failure and can retry the current filters', async () => {
  const { store } = setup();
  await screen.findByRole('link', { name: coffee.productName });
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  http.get.mockRejectedValueOnce(new Error('Network unavailable'));
  fireEvent.click(screen.getByRole('button', { name: 'Tea' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load products.');
  expect(retrieveProducts(store.getState())).toEqual([]);
  http.get.mockResolvedValueOnce({ data: { products: [] } });
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('No products available.')).toBeInTheDocument();
  expect(http.get).toHaveBeenLastCalledWith(`${listURL}?order=createdAt&page=1&limit=8&productCollection=TEA`, credentials);
  log.mockRestore();
});

test('supports keyboard sorting and Escape restores focus without changing the sort', async () => {
  setup();
  await screen.findByRole('link', { name: coffee.productName });
  const sort = screen.getByRole('combobox', { name: /Sort by/ });
  act(() => sort.focus());
  fireEvent.keyDown(sort, { key: 'ArrowDown' });
  const newest = screen.getByRole('option', { name: 'Newest' });
  expect(newest).toHaveAttribute('aria-selected', 'true');
  expect(newest).toHaveFocus();
  fireEvent.keyDown(newest, { key: 'ArrowDown' });
  const price = screen.getByRole('option', { name: 'Price' });
  expect(price).toHaveFocus();
  fireEvent.keyDown(price, { key: 'Enter' });
  await waitFor(() => expect(sort).toHaveTextContent('Price'));
  expect(http.get).toHaveBeenLastCalledWith(`${listURL}?order=productPrice&page=1&limit=8`, credentials);

  fireEvent.keyDown(sort, { key: ' ' });
  fireEvent.keyDown(screen.getByRole('option', { name: 'Price' }), { key: 'Escape' });
  await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
  expect(sort).toHaveFocus();
  expect(sort).toHaveTextContent('Price');
});
