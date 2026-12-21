import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import { Member } from '../lib/types/member';
import { Product } from '../lib/types/product';
import { GlobalContext } from './hooks/useGlobal';
import homeReducer, { setNewDishes } from './screen/homePage/slice';
import productsReducer, { setProducts, updateProductEngagement } from './screen/productsPage/slice';
import ordersReducer from './screen/ordersPage/slice';
import App from './App';

jest.mock('./components/headers/HomeNavbar', () => () => null);
jest.mock('./components/headers/OtherNavbar', () => () => null);
jest.mock('./components/footer', () => () => null);
jest.mock('./components/auth', () => () => null);
jest.mock('./screen/homePage', () => () => null);
jest.mock('./screen/productsPage', () => () => null);
jest.mock('./screen/ordersPage', () => () => null);
jest.mock('./screen/userPape', () => () => null);
jest.mock('./screen/helpPage', () => () => null);

test('logout and another account clear personalized hearts while retaining public counters', () => {
  const a = { _id: 'a' } as Member;
  const b = { _id: 'b' } as Member;
  const item = { _id: 'p1', productViews: 8, productLikes: 3, isLiked: false } as Product;
  const store = configureStore({ reducer: { homePage: homeReducer, productsPage: productsReducer, ordersPage: ordersReducer } });
  store.dispatch(setNewDishes([item])); store.dispatch(setProducts([item]));
  function Session() {
    const [member, setMember] = useState<Member | null>(a);
    return <GlobalContext.Provider value={{ authMember: member, setAuthMember: setMember, orderBuilder: new Date(0), setOrderBuilder: jest.fn() }}>
      <button onClick={() => setMember(null)}>Sign out test</button><button onClick={() => setMember(b)}>Sign in B test</button><App />
    </GlobalContext.Provider>;
  }
  render(<Provider store={store}><MemoryRouter><Session /></MemoryRouter></Provider>);
  act(() => { store.dispatch(updateProductEngagement({ productId: 'p1', productLikes: 3, isLiked: true, sessionVersion: 0 })); });
  expect(store.getState().productsPage.products[0].isLiked).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'Sign out test' }));
  expect(store.getState().productsPage.products[0]).toMatchObject({ productViews: 8, productLikes: 3, isLiked: false });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in B test' }));
  expect(store.getState().productsPage.products[0].isLiked).toBe(false);
  expect(store.getState().productsPage.confirmedEngagement.p1.like).toBeUndefined();
});
