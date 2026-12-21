import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { Member } from '../../../lib/types/member';
import { Order } from '../../../lib/types/order';
import { GlobalContext } from '../../hooks/useGlobal';
import OrderService from '../../service/OrderService';
import Basket from './Basket';

jest.mock('../../../lib/sweetAlert', () => ({ sweetErrorHandling: jest.fn().mockResolvedValue(undefined) }));

test('successful checkout refreshes orderBuilder after clearing the basket and navigates to orders', async () => {
  const order = jest.spyOn(OrderService.prototype, 'createOrder').mockResolvedValue({} as Order);
  const onDeleteAll = jest.fn();
  const setOrderBuilder = jest.fn();
  const member = { _id: 'member-test' } as Member;
  const item = { _id: 'p1', name: 'Coffee', quantity: 1, price: 10, image: 'x', selectionVerified: true };
  function Location() { return <output data-testid="location">{useLocation().pathname}</output>; }
  render(<MemoryRouter><GlobalContext.Provider value={{ authMember: member, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder }}><Basket cardItems={[item]} onAdd={jest.fn()} onRemove={jest.fn()} onDelete={jest.fn()} onDeleteAll={onDeleteAll} /><Location /></GlobalContext.Provider></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Shopping Basket, 1 items' }));
  fireEvent.click(screen.getByRole('button', { name: 'Place Order' }));
  await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/orders'));
  expect(order).toHaveBeenCalledWith([item]);
  expect(onDeleteAll).toHaveBeenCalledTimes(1);
  expect(setOrderBuilder).toHaveBeenCalledWith(expect.any(Date));
  expect(onDeleteAll.mock.invocationCallOrder[0]).toBeLessThan(setOrderBuilder.mock.invocationCallOrder[0]);
  order.mockRestore();
});

test('basket controls and totals remain available in the redesigned panel', () => {
  const onAdd = jest.fn();
  const onRemove = jest.fn();
  const onDelete = jest.fn();
  const onDeleteAll = jest.fn();
  const item = { _id: 'p1', name: 'Coffee', quantity: 2, price: 4, image: 'x', selectionVerified: true };
  render(<MemoryRouter><GlobalContext.Provider value={{ authMember: null, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() }}><Basket cardItems={[item]} onAdd={onAdd} onRemove={onRemove} onDelete={onDelete} onDeleteAll={onDeleteAll} /></GlobalContext.Provider></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Shopping Basket, 1 items' }));
  expect(screen.getByText('$8.00')).toBeInTheDocument();
  expect(screen.getByText('$13.00')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Increase Coffee quantity' }));
  fireEvent.click(screen.getByRole('button', { name: 'Decrease Coffee quantity' }));
  fireEvent.click(screen.getByRole('button', { name: 'Remove Coffee' }));
  fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
  expect(onAdd).toHaveBeenCalledWith(item);
  expect(onRemove).toHaveBeenCalledWith(item);
  expect(onDelete).toHaveBeenCalledWith(item);
  expect(onDeleteAll).toHaveBeenCalledTimes(1);
});
