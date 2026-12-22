import { act, fireEvent, render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import axios from 'axios';
import ProductsPage from './index';
import productsPageReducer from './slice';
import homePageReducer from '../homePage/slice';
import ordersPageReducer from '../ordersPage/slice';
import { retrieveChosenProduct } from './selector';
import { GlobalContext } from '../../hooks/useGlobal';
import { Member } from '../../../lib/types/member';

jest.mock('axios');
const http = axios as jest.Mocked<typeof axios>;
const product = { _id: 'fixture-id', productName: 'Fixture latte', productCollection: 'COFFEE', productCount: 3, productPrice: 7, productDesc: 'Freshly prepared fixture', productViews: 12, productLikes: 3, isLiked: true, productImages: ['/uploads/one.jpg', 'uploads/two.jpg'] };
const context = { authMember: { _id: 'member-a' } as Member, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() };

function makeStore() { return configureStore({ reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer } }); }
function setup(item: unknown = product) {
  http.get.mockResolvedValue({ data: { result: item } });
  const store = makeStore();
  const onAdd = jest.fn();
  const result = render(<Provider store={store}><GlobalContext.Provider value={context}><MemoryRouter initialEntries={['/products/fixture-id']}><Route path="/products"><ProductsPage onAdd={onAdd} /></Route></MemoryRouter></GlobalContext.Provider></Provider>);
  return { store, onAdd, ...result };
}
beforeEach(() => { http.get.mockReset(); });

test('navigating between IDs ignores an older product response', async () => {
  let resolveFirst!: (value: unknown) => void;
  const first = new Promise(resolve => { resolveFirst = resolve; });
  const second = { ...product, _id: 'second-id', productName: 'Second latte', productViews: 15 };
  http.get.mockImplementation(url => url.endsWith('/fixture-id') ? first : Promise.resolve({ data: { result: second } }));
  const store = makeStore();
  const history = createMemoryHistory({ initialEntries: ['/products/fixture-id'] });
  render(<Provider store={store}><GlobalContext.Provider value={context}><Router history={history}><Route path="/products"><ProductsPage onAdd={jest.fn()} /></Route></Router></GlobalContext.Provider></Provider>);
  act(() => { history.push('/products/second-id'); });
  expect(await screen.findByText('Second latte')).toBeInTheDocument();
  await act(async () => { resolveFirst({ data: { result: product } }); await first; });
  expect(retrieveChosenProduct(store.getState())).toMatchObject({ _id: 'second-id', productViews: 15 });
  expect(screen.queryByText('Fixture latte')).not.toBeInTheDocument();
  expect(http.get).toHaveBeenCalledTimes(2);
});

test('detail displays backend engagement and adds the actual product without another view request', async () => {
  const { store, onAdd } = setup();
  expect(await screen.findByText('Fixture latte')).toBeInTheDocument();
  expect(http.get).toHaveBeenCalledTimes(1);
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/product/fixture-id', { withCredentials: true });
  expect(retrieveChosenProduct(store.getState())).toMatchObject({ productViews: 12, productLikes: 3, isLiked: true });
  expect(screen.getByLabelText('12 views')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '3 likes' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByAltText('Fixture latte — 1')).toHaveAttribute('src', 'http://localhost:5001/uploads/one.jpg');
  fireEvent.click(screen.getByRole('button', { name: /Add to Basket/i }));
  expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ _id: 'fixture-id', quantity: 1, price: 7 }));
  expect(http.get).toHaveBeenCalledTimes(1);
});

test.each([[], undefined, [null, '']])('missing image %p keeps product detail usable without another request', async images => {
  const { container } = setup({ ...product, productImages: images });
  await screen.findByText('Fixture latte');
  expect(screen.getByRole('img', { name: 'Product image unavailable' })).toBeInTheDocument();
  expect(container.querySelector('img[src*="undefined"]')).not.toBeInTheDocument();
  expect(http.get).toHaveBeenCalledTimes(1);
});


test('successful add confirms and clears the selected options without refetching', async () => {
  const item = { ...product, productInventoryMode: 'SHARED', productVariants: [
    { _id: 'small-hot', variantSize: 'SMALL', variantType: 'HOT', variantPrice: 7, variantAvailable: true },
    { _id: 'large-ice', variantSize: 'LARGE', variantType: 'ICE', variantPrice: 8, variantAvailable: true },
  ] };
  const { onAdd } = setup(item);
  onAdd.mockReturnValue(true);
  await screen.findByText('Fixture latte');
  fireEvent.click(screen.getByRole('button', { name: 'Small' }));
  fireEvent.click(screen.getByRole('button', { name: /Hot/i }));
  fireEvent.click(screen.getByRole('button', { name: /Add to Basket/i }));
  expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ variantId: 'small-hot' }));
  expect(screen.getByText('Added to your basket.')).toBeInTheDocument();
  expect(screen.getByRole('status').closest('.MuiSnackbar-root')).toHaveClass('MuiSnackbar-anchorOriginTopCenter');
  expect(screen.getByRole('button', { name: 'Small' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('button', { name: /Add to Basket/i })).toBeDisabled();
  expect(http.get).toHaveBeenCalledTimes(1);
});

test('a rejected add keeps the selection and shows an error', async () => {
  const item = { ...product, productInventoryMode: 'SHARED', productVariants: [
    { _id: 'small-hot', variantSize: 'SMALL', variantType: 'HOT', variantPrice: 7, variantAvailable: true },
    { _id: 'large-ice', variantSize: 'LARGE', variantType: 'ICE', variantPrice: 8, variantAvailable: true },
  ] };
  const { onAdd } = setup(item);
  onAdd.mockReturnValue(false);
  await screen.findByText('Fixture latte');
  fireEvent.click(screen.getByRole('button', { name: 'Small' }));
  fireEvent.click(screen.getByRole('button', { name: /Hot/i }));
  fireEvent.click(screen.getByRole('button', { name: /Add to Basket/i }));
  expect(screen.getByText('Could not add this item. Check the available stock and try again.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Small' })).toHaveAttribute('aria-pressed', 'true');
});
