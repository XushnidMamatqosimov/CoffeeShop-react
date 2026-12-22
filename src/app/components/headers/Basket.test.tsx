import { webcrypto } from 'crypto';
import { useState } from 'react';
import { OrderType } from '../../../lib/enums/orderEnum';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { Member } from '../../../lib/types/member';
import { Order } from '../../../lib/types/order';
import { GlobalContext } from '../../hooks/useGlobal';
import OrderService from '../../service/OrderService';
import Basket, { BasketProps } from './Basket';

function BasketHarness(props: Omit<BasketProps, 'orderType' | 'setOrderType'>) {
  const [orderType, setOrderType] = useState<OrderType | null>(null);
  return <Basket {...props} orderType={orderType} setOrderType={setOrderType} />;
}

Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true });

jest.mock('../../../lib/sweetAlert', () => ({ sweetErrorHandling: jest.fn().mockResolvedValue(undefined) }));
beforeEach(() => localStorage.clear());

test('successful checkout refreshes orderBuilder after clearing the basket and navigates to orders', async () => {
  const order = jest.spyOn(OrderService.prototype, 'createOrder').mockResolvedValue({} as Order);
  const onDeleteAll = jest.fn();
  const setOrderBuilder = jest.fn();
  const member = { _id: 'member-test' } as Member;
  const item = { _id: 'p1', name: 'Coffee', quantity: 1, price: 10, image: 'x', selectionVerified: true };
  function Location() { return <output data-testid="location">{useLocation().pathname}</output>; }
  render(<MemoryRouter><GlobalContext.Provider value={{ authMember: member, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder }}><BasketHarness cardItems={[item]} onAdd={jest.fn()} onRemove={jest.fn()} onDelete={jest.fn()} onDeleteAll={onDeleteAll} /><Location /></GlobalContext.Provider></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Shopping Basket, 1 items' }));
  expect(screen.getByRole('button', { name: 'Place Order' })).toBeDisabled();
  fireEvent.click(screen.getByRole('radio', { name: /Dine In/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Place Order' }));
  await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/orders'));
  expect(order).toHaveBeenCalledWith([item], OrderType.DINE_IN, expect.any(String));
  expect(onDeleteAll).not.toHaveBeenCalled();
  expect(setOrderBuilder).toHaveBeenCalledWith(expect.any(Date));
  fireEvent.click(screen.getByRole('button', { name: 'Shopping Basket, 1 items' }));
  expect(screen.getByRole('radio', { name: /Dine In/ })).toBeChecked();
  order.mockRestore();
});

test('basket controls and totals remain available in the redesigned panel', () => {
  const onAdd = jest.fn();
  const onRemove = jest.fn();
  const onDelete = jest.fn();
  const onDeleteAll = jest.fn();
  const item = { _id: 'p1', name: 'Coffee', quantity: 2, price: 4, image: 'x', selectionVerified: true };
  render(<MemoryRouter><GlobalContext.Provider value={{ authMember: null, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() }}><BasketHarness cardItems={[item]} onAdd={onAdd} onRemove={onRemove} onDelete={onDelete} onDeleteAll={onDeleteAll} /></GlobalContext.Provider></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Shopping Basket, 1 items' }));
  expect(screen.getAllByText('$8.00')).toHaveLength(2);
  expect(screen.queryByText('Subtotal')).not.toBeInTheDocument();
  expect(screen.queryByText('YOUR SELECTION')).not.toBeInTheDocument();
  expect(screen.queryByText('YOUR ITEMS')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Increase Coffee quantity' }));
  fireEvent.click(screen.getByRole('button', { name: 'Decrease Coffee quantity' }));
  fireEvent.click(screen.getByRole('button', { name: 'Remove Coffee' }));
  fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
  expect(onAdd).toHaveBeenCalledWith(item);
  expect(onRemove).toHaveBeenCalledWith(item);
  expect(onDelete).toHaveBeenCalledWith(item);
  expect(onDeleteAll).toHaveBeenCalledTimes(1);
});

test('switching types and language preserves selection and prevents submission until selected', async () => {
  const i18n = (await import('../../../lib/i18n')).default;
  const createOrder = jest.spyOn(OrderService.prototype, 'createOrder');
  const item = { _id: 'p1', name: 'Coffee', quantity: 1, price: 10, image: 'x', selectionVerified: true };
  const member = { _id: 'member-test' } as Member;
  try {
    render(<MemoryRouter><GlobalContext.Provider value={{ authMember: member, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() }}><BasketHarness cardItems={[item]} onAdd={jest.fn()} onRemove={jest.fn()} onDelete={jest.fn()} onDeleteAll={jest.fn()} /></GlobalContext.Provider></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Shopping Basket, 1 items' }));
    expect(screen.getByRole('button', { name: 'Place Order' })).toBeDisabled();
    expect(createOrder).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('radio', { name: /Dine In/ }));
    expect(screen.getByRole('radio', { name: /Dine In/ })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: /Takeaway/ }));
    expect(screen.getByRole('radio', { name: /Takeaway/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Dine In/ })).not.toBeChecked();
    await act(async () => { await i18n.changeLanguage('ko'); });
    expect(screen.getByRole('radio', { name: /포장/ })).toBeChecked();
    await act(async () => { await i18n.changeLanguage('uz'); });
    expect(screen.getByRole('radio', { name: /Olib ketish/ })).toBeChecked();
  } finally {
    await act(async () => { await i18n.changeLanguage('en'); });
    createOrder.mockRestore();
  }
});

test('failed order preserves basket and selected takeaway; clearing resets selection', async () => {
  const createOrder = jest.spyOn(OrderService.prototype, 'createOrder').mockRejectedValue(new Error('network'));
  const onDeleteAll = jest.fn();
  const item = { _id: 'p1', name: 'Coffee', quantity: 1, price: 10, image: 'x', selectionVerified: true };
  const member = { _id: 'member-test' } as Member;
  render(<MemoryRouter><GlobalContext.Provider value={{ authMember: member, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() }}><BasketHarness cardItems={[item]} onAdd={jest.fn()} onRemove={jest.fn()} onDelete={jest.fn()} onDeleteAll={onDeleteAll} /></GlobalContext.Provider></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Shopping Basket, 1 items' }));
  fireEvent.click(screen.getByRole('radio', { name: /Takeaway/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Place Order' }));
  await waitFor(() => expect(createOrder).toHaveBeenCalledWith([item], OrderType.TAKEAWAY, expect.any(String)));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Place Order' })).toBeEnabled());
  expect(onDeleteAll).not.toHaveBeenCalled();
  expect(screen.getByRole('radio', { name: /Takeaway/ })).toBeChecked();
  expect(screen.getByText('Coffee')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
  expect(onDeleteAll).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('radio', { name: /Takeaway/ })).not.toBeChecked();
  createOrder.mockRestore();
});

test('selection remains when basket quantities change', () => {
  const member = { _id: 'member-test' } as Member;
  const props = { onAdd: jest.fn(), onRemove: jest.fn(), onDelete: jest.fn(), onDeleteAll: jest.fn() };
  const item = { _id: 'p1', name: 'Coffee', quantity: 1, price: 10, image: 'x', selectionVerified: true };
  const view = (quantity: number) => <MemoryRouter><GlobalContext.Provider value={{ authMember: member, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() }}><BasketHarness {...props} cardItems={[{ ...item, quantity }]} /></GlobalContext.Provider></MemoryRouter>;
  const { rerender } = render(view(1));
  fireEvent.click(screen.getByRole('button', { name: 'Shopping Basket, 1 items' }));
  fireEvent.click(screen.getByRole('radio', { name: /Dine In/ }));
  rerender(view(2));
  expect(screen.getByRole('radio', { name: /Dine In/ })).toBeChecked();
  expect(screen.getAllByText('$20.00')).toHaveLength(2);
});
