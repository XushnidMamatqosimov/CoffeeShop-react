import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { StrictMode } from 'react';
import userEvent from '@testing-library/user-event';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route } from 'react-router-dom';
import axios from 'axios';
import { GlobalContext } from '../../hooks/useGlobal';
import ProductsPage from './index';
import productsPageReducer from './slice';
import homePageReducer, { setNewDishes, setPopularDishes } from '../homePage/slice';
import { Product } from '../../../lib/types/product';
import ordersPageReducer from '../ordersPage/slice';
import { retrieveProducts } from './selector';
import { updateProductEngagement } from './slice';
import { getAuthSessionVersion } from '../../service/MemberService';
import ContextProvider from '../../context/ContextProvider';
import { Member } from '../../../lib/types/member';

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
  isLiked: false,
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
  signedIn = false,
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
      <GlobalContext.Provider value={signedIn ? { ...context, authMember: { _id: 'member-a' } as Member } : context}>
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

test('search sends special characters as literal text to the backend', async () => {
  setup();
  await screen.findByRole('link', { name: coffee.productName });
  fireEvent.change(screen.getByRole('searchbox', { name: 'Search our menu' }), { target: { value: 'coffee [large] (hot)+' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  await waitFor(() => expect(http.get).toHaveBeenLastCalledWith(
    `${listURL}?order=createdAt&page=1&limit=8&search=${encodeURIComponent('coffee [large] (hot)+')}`,
    credentials,
   ));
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
  const requestsBeforeOptions = http.get.mock.calls.filter(([url]) => url === 'http://localhost:5001/product/p1').length;
  fireEvent.click(screen.getByRole('button', { name: 'Large' }));
  expect(screen.getByText('$14.00')).toBeInTheDocument();
  expect(screen.getByText('Selected: Large · Ice')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Add to Basket/i }));
  expect(onAdd).toHaveBeenLastCalledWith(expect.objectContaining({
    _id: 'p1', variantId: 'v2', price: 14, size: 'LARGE', type: 'ICE',
  }));
  expect(http.get.mock.calls.filter(([url]) => url === 'http://localhost:5001/product/p1')).toHaveLength(requestsBeforeOptions);
});

test('guest Like opens sign in without losing the selected product option', async () => {
  const openSignIn = jest.fn();
  http.post.mockClear();
  window.addEventListener('coffeeshop:signin', openSignIn);
  setup([{ ...coffee, productInventoryMode: 'SHARED', productVariants: [smallHot, largeIce] }]);
  fireEvent.click(await screen.findByRole('link', { name: 'Choose options for Fixture coffee' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Large' }));
  expect(screen.getByText('Selected: Large · Ice')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '4 likes' }));
  expect(openSignIn).toHaveBeenCalledTimes(1);
  expect(http.post).not.toHaveBeenCalled();
  expect(screen.getByText('Selected: Large · Ice')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Product Details' })).toBeInTheDocument();
  window.removeEventListener('coffeeshop:signin', openSignIn);
});

test('StrictMode shares the in-flight product detail request', async () => {
  let finish!: (value: unknown) => void;
  http.get.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  const store = configureStore({ reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer } });
  render(<StrictMode><Provider store={store}><GlobalContext.Provider value={context}><MemoryRouter initialEntries={['/products/p1']}><Route path="/products"><ProductsPage onAdd={jest.fn()} /></Route></MemoryRouter></GlobalContext.Provider></Provider></StrictMode>);
  expect(http.get).toHaveBeenCalledTimes(1);
  await act(async () => { finish({ data: { result: coffee } }); });
  expect(await screen.findByRole('heading', { name: 'Product Details' })).toBeInTheDocument();
});

test('an uppercase hexadecimal URL opens the canonical product', async () => {
  const id = 'ABCDEFABCDEFABCDEFABCDEF';
  http.get.mockResolvedValueOnce({ data: { result: { ...coffee, _id: id.toLowerCase() } } });
  const store = configureStore({ reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer } });
  render(<Provider store={store}><GlobalContext.Provider value={context}><MemoryRouter initialEntries={[`/products/${id}`]}><Route path="/products"><ProductsPage onAdd={jest.fn()} /></Route></MemoryRouter></GlobalContext.Provider></Provider>);
  expect(await screen.findByRole('heading', { name: 'Product Details' })).toBeInTheDocument();
  expect(http.get).toHaveBeenCalledWith(`http://localhost:5001/product/${id.toLowerCase()}`, credentials);
});

test('refresh waits for the authenticated session before loading personalized detail', async () => {
  let finishSession!: (value: unknown) => void;
  http.get.mockImplementation(url => url.includes('/member/detail')
    ? new Promise(resolve => { finishSession = resolve; })
    : Promise.resolve({ data: { result: { ...coffee, isLiked: true } } }));
  const store = configureStore({ reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer } });
  render(<Provider store={store}><ContextProvider><MemoryRouter initialEntries={['/products/p1']}><Route path="/products"><ProductsPage onAdd={jest.fn()} /></Route></MemoryRouter></ContextProvider></Provider>);
  expect(http.get).toHaveBeenCalledTimes(1);
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/member/detail', credentials);
  await act(async () => { finishSession({ data: { _id: 'member-a', memberNick: 'Customer' } }); });
  const like = await screen.findByRole('button', { name: '4 likes' });
  expect(like).toHaveAttribute('aria-pressed', 'true');
  expect(http.get).toHaveBeenCalledTimes(2);
});

test('a detail endpoint error remains visible and can be retried without querying the menu', async () => {
  setup();
  await screen.findByRole('link', { name: coffee.productName });
  http.isAxiosError.mockReturnValue(true);
  http.get.mockImplementation(url => url.includes('/product/all')
    ? Promise.resolve({ data: { products: [drink, coffee] } })
    : Promise.reject({ response: { status: 500 } }));
  fireEvent.click(screen.getByRole('link', { name: coffee.productName }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load this product.');
  expect(http.get).not.toHaveBeenCalledWith(`${listURL}?order=createdAt&page=1&limit=100`, credentials);
  http.get.mockResolvedValueOnce({ data: { result: coffee } });
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('heading', { name: 'Product Details' })).toBeInTheDocument();
  http.isAxiosError.mockReset();
});

test('a detail response synchronizes backend view counts across existing product lists', async () => {
  const { store } = setup();
  await screen.findByRole('link', { name: coffee.productName });
  store.dispatch(setPopularDishes([coffee as unknown as Product]));
  store.dispatch(setNewDishes([coffee as unknown as Product]));
  http.get.mockImplementation(url => Promise.resolve({ data: url.includes('/product/all') ? { products: [coffee] } : { result: { ...coffee, productViews: 10 } } }));
  fireEvent.click(screen.getByRole('link', { name: coffee.productName }));
  expect(await screen.findByLabelText('10 views')).toBeInTheDocument();
  expect(store.getState().productsPage.products[0].productViews).toBe(10);
  expect(store.getState().homePage.popularDishes[0].productViews).toBe(10);
  expect(store.getState().homePage.newDishes[0].productViews).toBe(10);
});

test('a late menu response cannot overwrite a newer confirmed like', async () => {
  const { store } = setup(undefined, true);
  await screen.findByRole('link', { name: coffee.productName });
  let finish!: (value: unknown) => void;
  http.get.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  fireEvent.click(screen.getByRole('button', { name: 'Tea' }));
  act(() => { store.dispatch(updateProductEngagement({ productId: coffee._id, productLikes: 5, isLiked: true, sessionVersion: getAuthSessionVersion() })); });
  await act(async () => { finish({ data: { products: [coffee] } }); });
  expect(store.getState().productsPage.products[0]).toMatchObject({ productLikes: 5, isLiked: true });
  expect(screen.getByText('5 likes')).toBeInTheDocument();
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

test('changing language preserves the selected variant and does not fetch the product again', async () => {
  const i18n = (await import('../../../lib/i18n')).default;
  try {
    setup([{ ...coffee, productInventoryMode: 'SHARED', productVariants: [smallHot, largeIce] }], true);
    fireEvent.click(await screen.findByRole('link', { name: 'Choose options for Fixture coffee' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Large' }));
    expect(screen.getByText('Selected: Large · Ice')).toBeInTheDocument();
    const requests = http.get.mock.calls.length;
    await act(async () => { await i18n.changeLanguage('ko'); });
    expect(screen.getByRole('button', { name: '라지' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/라지.*아이스/)).toBeInTheDocument();
    expect(screen.getByText('Fixture coffee')).toBeInTheDocument();
    expect(http.get).toHaveBeenCalledTimes(requests);
    await act(async () => { await i18n.changeLanguage('uz'); });
    expect(screen.getByRole('button', { name: 'Katta' })).toHaveAttribute('aria-pressed', 'true');
    expect(http.get).toHaveBeenCalledTimes(requests);
  } finally {
    await act(async () => { await i18n.changeLanguage('en'); });
  }
});
