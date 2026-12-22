import { webcrypto } from 'crypto';
import PaymentService from '../../service/PaymentService';
import { PaymentMethod, PaymentStatus, PaymentResult } from '../../../lib/types/payment';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Switch } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';
import OrdersPage from './index';
import ordersPageReducer from './slice';
import homePageReducer from '../homePage/slice';
import productsPageReducer from '../productsPage/slice';
import { GlobalContext } from '../../hooks/useGlobal';
import { Member } from '../../../lib/types/member';
import { sweetErrorHandling } from '../../../lib/sweetAlert';

Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true });
jest.mock('axios');
jest.mock('../../../lib/sweetAlert', () => ({ sweetErrorHandling: jest.fn().mockResolvedValue(undefined), sweetTopSuccessAlert: jest.fn().mockResolvedValue(undefined) }));
const http = axios as jest.Mocked<typeof axios>;
const memberA = { _id: 'member-a', memberNick: 'Alice', memberType: 'USER', memberAddress: 'A address' } as Member;
const memberB = { _id: 'member-b', memberNick: 'Bob', memberType: 'USER', memberAddress: '' } as Member;
const order = { _id: 'order-1', memberId: 'member-a', orderTotal: 29, orderDelivery: 5, orderStatus: 'PAUSE', orderItems: [{ _id: 'item-1', productId: 'p1', itemPrice: 12, itemQuantity: 2 }, { _id: 'item-2', productId: 'missing', itemPrice: 1, itemQuantity: 1 }], productData: [{ _id: 'p1', productName: 'Actual product', productPrice: 99, productImages: ['uploads/product.jpg'] }] };
const processOrder = { ...order, _id: 'order-2', orderStatus: 'PROCESS' };
const finishOrder = { ...order, _id: 'order-3', orderStatus: 'FINISH' };

function setup(initialMember: Member | null = memberA) {
  const store = configureStore({ reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer } });
  function Harness() {
    const [authMember, setAuthMember] = useState<Member | null>(initialMember);
    const [orderBuilder, setOrderBuilder] = useState(new Date());
    return <Provider store={store}><GlobalContext.Provider value={{ authMember, setAuthMember, orderBuilder, setOrderBuilder }}><MemoryRouter initialEntries={['/orders']}><button onClick={() => setAuthMember(memberB)}>Switch account</button><button onClick={() => setAuthMember(null)}>Log out</button><Switch><Route path="/orders"><OrdersPage /></Route><Route path="/"><p>Home redirect</p></Route></Switch></MemoryRouter></GlobalContext.Provider></Provider>;
  }
  return { store, ...render(<Harness />) };
}
function respondByStatus(url: string) {
  const orders = url.includes('orderStatus=PAUSE') ? [order] : url.includes('orderStatus=PROCESS') ? [processOrder] : [finishOrder];
  return Promise.resolve({ data: { ordersList: orders } });
}
beforeEach(() => { jest.spyOn(PaymentService.prototype, 'listCards').mockResolvedValue([]); http.get.mockReset(); http.post.mockReset(); http.get.mockImplementation(respondByStatus); (sweetErrorHandling as jest.Mock).mockResolvedValue(undefined); jest.spyOn(window, 'confirm').mockReturnValue(true); });
afterEach(() => jest.restoreAllMocks());

test('fetches all statuses once, displays historical prices and describes demo payment', async () => {
  const { store } = setup();
  expect(await screen.findByText('Actual product')).toBeInTheDocument();
  expect(http.get).toHaveBeenCalledTimes(3);
  for (const status of ['PAUSE', 'PROCESS', 'FINISH']) expect(http.get).toHaveBeenCalledWith(`http://localhost:5001/order/getAll?page=1&limit=5&orderStatus=${status}`, { withCredentials: true });
  expect(store.getState().ordersPage.pausedOrders).toEqual([order]);
  expect(screen.getByText('Product unavailable')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Actual product' })).toHaveAttribute('src', 'http://localhost:5001/uploads/product.jpg');
  expect(screen.getByRole('img', { name: 'Product image unavailable' })).toBeInTheDocument();
  expect(screen.getByText('$12.00')).toBeInTheDocument();
  expect(screen.getAllByText('$24.00').length).toBeGreaterThan(0);
  expect(screen.queryByText('$99.00')).not.toBeInTheDocument();
  expect(screen.getByText('$29.00')).toBeInTheDocument();
  expect(screen.getByText('Alice')).toBeInTheDocument();
  expect(screen.getByText('A address')).toBeInTheDocument();
  expect(screen.getByAltText('Member profile')).toHaveAttribute('src', '/icons/default-user.svg');
  expect(screen.getByText(/No real money will be charged/)).toBeInTheDocument();
  expect(screen.queryByLabelText('Card number')).not.toBeInTheDocument();
  expect(screen.queryByLabelText('CVV')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab', { name: 'PROCESSING' }));
  expect(await screen.findByText(/Ordered:/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab', { name: 'COMPLETED' }));
  expect(screen.queryByRole('button', { name: 'Verify to Fulfil' })).not.toBeInTheDocument();
  expect(http.get).toHaveBeenCalledTimes(3);
});

test('confirmed demo payment selects processing without a status update request', async () => {
  const result: PaymentResult = { order: { ...processOrder, _id: 'order-1' } as unknown as import('../../../lib/types/order').Order, payment: { _id: 'payment-1', orderId: 'order-1', paymentMethod: PaymentMethod.PAYCO, paymentStatus: PaymentStatus.PAID, paymentAmount: 29, paymentCurrency: 'USD', paymentReference: 'DEMO-1', paymentMode: 'DEMO' } };
  const confirm = jest.spyOn(PaymentService.prototype, 'confirm').mockResolvedValue(result);
  jest.spyOn(PaymentService.prototype, 'listCards').mockResolvedValue([]);
  setup();
  await screen.findByText('Actual product');
  fireEvent.click(screen.getByRole('button', { name: 'Resume payment' }));
  fireEvent.click(screen.getByRole('button', { name: 'PAYCO' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
  await waitFor(() => expect(confirm).toHaveBeenCalledWith('order-1', expect.objectContaining({ paymentMethod: PaymentMethod.PAYCO })));
  await waitFor(() => expect(screen.getByRole('tab', { name: 'PROCESSING' })).toHaveAttribute('aria-selected', 'true'));
  expect(http.post).not.toHaveBeenCalled();
});

test('cancellation requires confirmation and processing orders have no customer completion action', async () => {
  http.post.mockResolvedValue({ data: { updatedOrder: order } });
  setup();
  await screen.findByText('Actual product');
  (window.confirm as jest.Mock).mockReturnValueOnce(false);
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(http.post).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(http.post).toHaveBeenCalledWith('http://localhost:5001/order/update', { orderId: 'order-1', orderStatus: 'DELETE' }, { withCredentials: true }));
  expect(screen.getByRole('tab', { name: 'PENDING' })).toHaveAttribute('aria-selected', 'true');
  await waitFor(() => expect(http.get).toHaveBeenCalledTimes(6));
  fireEvent.click(screen.getByRole('tab', { name: 'PROCESSING' }));
  expect(await screen.findByText(/Ordered:/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Verify to Fulfil' })).not.toBeInTheDocument();
  expect(http.post).toHaveBeenCalledTimes(1);
});

test('failed action preserves orders and selected tab and reports the failure', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  http.post.mockRejectedValue(new Error('unavailable'));
  setup();
  await screen.findByText('Actual product');
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  await waitFor(() => expect(sweetErrorHandling).toHaveBeenCalled());
  expect(screen.getByRole('tab', { name: 'PENDING' })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByText('Actual product')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
});

test('account switch hides cached orders and ignores earlier account responses', async () => {
  const oldResponses: Array<(value: unknown) => void> = [];
  let phase = 'old';
  http.get.mockImplementation(() => phase === 'old' ? new Promise((resolve) => { oldResponses.push(resolve); }) : Promise.resolve({ data: { ordersList: [] } }));
  const { store } = setup();
  await waitFor(() => expect(http.get).toHaveBeenCalledTimes(3));
  phase = 'new';
  fireEvent.click(screen.getByRole('button', { name: 'Switch account' }));
  expect(screen.getByText('Bob')).toBeInTheDocument();
  await screen.findByText('No pending orders');
  await act(async () => { oldResponses.forEach((resolve) => resolve({ data: { ordersList: [order] } })); });
  expect(screen.queryByText('Actual product')).not.toBeInTheDocument();
  expect(store.getState().ordersPage.pausedOrders).toEqual([]);
  expect(store.getState().ordersPage.processOrders).toEqual([]);
  expect(store.getState().ordersPage.finishedOrders).toEqual([]);
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
  expect(screen.getByText('Home redirect')).toBeInTheDocument();
  expect(store.getState().ordersPage.finishedOrders).toEqual([]);
});

test('previously displayed orders disappear immediately when another account starts loading', async () => {
  const { store } = setup();
  await screen.findByText('Actual product');
  http.get.mockImplementation(() => new Promise(() => {}));
  fireEvent.click(screen.getByRole('button', { name: 'Switch account' }));
  expect(screen.queryByText('Actual product')).not.toBeInTheDocument();
  expect(screen.getByText('Loading orders...')).toHaveAttribute('role', 'status');
  expect(store.getState().ordersPage.pausedOrders).toEqual([]);
});

test('a previous account’s pending action cannot change the new account’s tabs or refresh its orders', async () => {
  let complete!: (value: unknown) => void;
  http.post.mockImplementation(() => new Promise((resolve) => { complete = resolve; }));
  setup();
  await screen.findByText('Actual product');
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  http.get.mockResolvedValue({ data: { ordersList: [] } });
  fireEvent.click(screen.getByRole('button', { name: 'Switch account' }));
  await screen.findByText('No pending orders');
  await act(async () => { complete({ data: { updatedOrder: processOrder } }); });
  expect(screen.getByRole('tab', { name: 'PENDING' })).toHaveAttribute('aria-selected', 'true');
  expect(http.get).toHaveBeenCalledTimes(6);
  expect(screen.queryByText('Actual product')).not.toBeInTheDocument();
});

test('unauthenticated route redirects without order requests', () => {
  setup(null);
  expect(screen.getByText('Home redirect')).toBeInTheDocument();
  expect(http.get).not.toHaveBeenCalled();
});

test('failed retrieval is shown as an error rather than empty order history', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  http.get.mockRejectedValue(new Error('network failed'));
  setup();
  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load orders. Please try again.');
  expect(screen.queryByText('No pending orders')).not.toBeInTheDocument();
});

test('order types and historical delivery totals appear on all order status cards', async () => {
  http.get.mockImplementation(url => {
    const result = url.includes('orderStatus=PAUSE') ? { ...order, orderType: 'DINE_IN', orderTotal: 24, orderDelivery: 0 }
      : url.includes('orderStatus=PROCESS') ? { ...processOrder, orderType: 'TAKEAWAY', orderTotal: 24, orderDelivery: 0 }
      : finishOrder;
    return Promise.resolve({ data: { ordersList: [result] } });
  });
  setup();
  expect(await screen.findByText('Dine In')).toBeInTheDocument();
  expect(screen.getByText('$0.00')).toBeInTheDocument();
  expect(screen.getAllByText('$24.00').length).toBeGreaterThan(0);
  fireEvent.click(screen.getByRole('tab', { name: 'PROCESSING' }));
  expect(await screen.findByText('Takeaway')).toBeInTheDocument();
  expect(screen.getByText('$0.00')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab', { name: 'COMPLETED' }));
  expect(await screen.findByText('Order type unspecified')).toBeInTheDocument();
  expect(screen.getByText('$5.00')).toBeInTheDocument();
  expect(screen.getByText('$29.00')).toBeInTheDocument();
});

test('checkout confirmation shows the total returned by the backend', async () => {
  const store = configureStore({ reducer: { homePage: homePageReducer, productsPage: productsPageReducer, ordersPage: ordersPageReducer } });
  const context = { authMember: memberA, setAuthMember: jest.fn(), orderBuilder: new Date(0), setOrderBuilder: jest.fn() };
  render(<Provider store={store}><GlobalContext.Provider value={context}><MemoryRouter initialEntries={[{ pathname: '/orders', state: { createdOrder: { ...order, orderTotal: 42.75 } } }]}><Route path="/orders"><OrdersPage /></Route></MemoryRouter></GlobalContext.Provider></Provider>);
  expect(screen.getByText('Order placed. Confirmed total: $42.75')).toBeInTheDocument();
  await screen.findByText('Actual product');
});


test('the demo payment panel displays only the signed-in member’s masked saved cards', async () => {
  const list = jest.spyOn(PaymentService.prototype, 'listCards');
  list.mockResolvedValueOnce([{ _id: 'card-1', cardholderName: 'Demo User', cardBrand: 'VISA', cardLast4: '4242', expiryMonth: 12, expiryYear: 2035, isDefault: true }]).mockResolvedValueOnce([]);
  setup();
  const summary = screen.getByRole('region', { name: 'Saved demo cards' });
  expect(await within(summary).findByText('VISA ···· 4242')).toBeInTheDocument();
  expect(within(summary).getByText('Demo User')).toBeInTheDocument();
  expect(within(summary).getByText('Default')).toBeInTheDocument();
  expect(within(summary).queryByText('4242424242424242')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Switch account' }));
  await waitFor(() => expect(within(screen.getByRole('region', { name: 'Saved demo cards' })).getByText('No saved demo cards.')).toBeInTheDocument());
  expect(screen.queryByText('Demo User')).not.toBeInTheDocument();
});
