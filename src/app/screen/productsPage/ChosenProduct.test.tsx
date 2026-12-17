import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import axios from 'axios';
import type { Swiper as SwiperInstance } from 'swiper';
import ProductsPage from './index';
import productsPageReducer from './slice';
import homePageReducer from '../homePage/slice';
import ordersPageReducer from '../ordersPage/slice';
import { retrieveChosenProduct, retrieveCoffeeShop } from './selector';

jest.mock('axios');
const http = axios as jest.Mocked<typeof axios>;
const product = { _id: 'fixture-id', productName: 'Fixture latte', productPrice: 7, productDesc: 'Freshly prepared fixture', productViews: 12, productLikes: 3, isLiked: true, productImages: ['/uploads/one.jpg', 'uploads/two.jpg'] };
const shop = { _id: 'shop-id', memberNick: 'Fixture shop', memberPhone: 'private-phone', memberAddress: 'private-address' };

function setup(item: unknown = product) {
  http.get.mockImplementation((url) => Promise.resolve({ data: url.includes('/member/coffeeshop') ? shop : { result: item } }));
  const store = configureStore({ reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer } });
  const onAdd = jest.fn();
  const result = render(<Provider store={store}><MemoryRouter initialEntries={['/products/fixture-id']}><Route path="/products"><ProductsPage onAdd={onAdd} /></Route></MemoryRouter></Provider>);
  return { store, onAdd, ...result };
}
beforeEach(() => { http.get.mockReset(); });

test('changing product ignores an outdated response without refetching the shop', async () => {
  let resolveFirst!: (value: { data: { result: typeof product } }) => void;
  const first = new Promise<{ data: { result: typeof product } }>((resolve) => { resolveFirst = resolve; });
  const secondProduct = { ...product, _id: 'second-id', productName: 'Second latte' };
  http.get.mockImplementation((url) => {
    if (url.includes('/member/coffeeshop')) return Promise.resolve({ data: shop });
    return url.endsWith('/fixture-id') ? first : Promise.resolve({ data: { result: secondProduct } });
  });
  const store = configureStore({ reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer } });
  const history = createMemoryHistory({ initialEntries: ['/products/fixture-id'] });
  render(<Provider store={store}><Router history={history}><Route path="/products"><ProductsPage onAdd={jest.fn()} /></Route></Router></Provider>);

  act(() => { history.push('/products/second-id'); });
  expect(await screen.findByText('Second latte')).toBeInTheDocument();
  await act(async () => { resolveFirst({ data: { result: product } }); await first; });
  expect(retrieveChosenProduct(store.getState())).toEqual(secondProduct);
  expect(screen.queryByText('Fixture latte')).not.toBeInTheDocument();
  expect(http.get.mock.calls.filter(([url]) => url.includes('/member/coffeeshop'))).toHaveLength(1);
  expect(http.get).toHaveBeenCalledTimes(3);
});

test('detail fetches both original services, dispatches data, renders real fields and basket payload', async () => {
  const { store, onAdd } = setup();
  expect(await screen.findByText('Fixture latte')).toBeInTheDocument();
  await waitFor(() => expect(screen.getByText('Fixture shop')).toBeInTheDocument());
  expect(http.get).toHaveBeenCalledTimes(2);
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/product/fixture-id', { withCredentials: true });
  expect(http.get).toHaveBeenCalledWith('http://localhost:5001/member/coffeeshop');
  expect(retrieveChosenProduct(store.getState())).toEqual(product);
  expect(retrieveCoffeeShop(store.getState())).toEqual(shop);
  expect(retrieveChosenProduct(store.getState())).toMatchObject({ productViews: 12, productLikes: 3, isLiked: true });
  expect(screen.queryByText('private-phone')).not.toBeInTheDocument();
  expect(screen.queryByText('private-address')).not.toBeInTheDocument();
  expect(screen.getByText('Freshly prepared fixture')).toBeInTheDocument();
  expect(screen.getByText('$7')).toBeInTheDocument();
  expect(screen.getByLabelText('12 views')).toBeInTheDocument();
  expect(screen.getByText('3 likes')).toBeInTheDocument();
  expect(screen.getByText('Namuna reyting')).toBeInTheDocument();
  expect(screen.getByLabelText('Namuna reyting: 5 dan 2.5')).toBeInTheDocument();
  expect(screen.getByAltText('Fixture latte — 1')).toHaveAttribute('src', 'http://localhost:5001/uploads/one.jpg');
  expect(screen.getByAltText('Fixture latte — 2')).toHaveAttribute('src', 'http://localhost:5001/uploads/two.jpg');
  fireEvent.click(screen.getByRole('button', { name: 'Add To Basket' }));
  expect(onAdd).toHaveBeenCalledWith({ _id: 'fixture-id', quantity: 1, name: 'Fixture latte', price: 7, image: '/uploads/one.jpg' });
  expect(http.get).toHaveBeenCalledTimes(2);
});

test('single image does not loop; missing description uses the original fallback', async () => {
  const { container } = setup({ ...product, productImages: ['uploads/one.jpg'], productDesc: '' });
  await screen.findByText('Fixture latte');
  expect(screen.getByText('No Description')).toBeInTheDocument();
  const swiper = (container.querySelector('.swiper-area') as HTMLElement & { swiper: SwiperInstance }).swiper;
  expect(swiper.params.loop).toBe(false);
  expect(swiper.params.slidesPerView).toBe(1);
  expect(swiper.params.spaceBetween).toBe(10);
});

test.each([[], undefined, [null, '']])('invalid image data %p shows fallback and prevents an invalid basket entry', async (images) => {
  const { onAdd, container } = setup({ ...product, productImages: images });
  await screen.findByText('Fixture latte');
  expect(screen.getByRole('img', { name: 'Mahsulot rasmi mavjud emas' })).toBeInTheDocument();
  expect(container.querySelector('img[src*="undefined"]')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Add To Basket' })).toBeDisabled();
  expect(onAdd).not.toHaveBeenCalled();
});

test('multiple-image gallery loops and previous/next controls navigate without additional requests', async () => {
  const width = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
  const { container, unmount } = setup();
  await screen.findByText('Fixture latte');
  const swiper = (container.querySelector('.swiper-area') as HTMLElement & { swiper: SwiperInstance }).swiper;
  expect(swiper.params.loop).toBe(true);
  expect(swiper.realIndex).toBe(0);
  fireEvent.click(screen.getByRole('button', { name: 'Keyingi rasm' }));
  expect(swiper.realIndex).toBe(1);
  fireEvent.transitionEnd(container.querySelector('.swiper-wrapper')!);
  fireEvent.click(screen.getByRole('button', { name: 'Oldingi rasm' }));
  expect(swiper.realIndex).toBe(0);
  expect(http.get).toHaveBeenCalledTimes(2);
  unmount();
  width.mockRestore();
});
