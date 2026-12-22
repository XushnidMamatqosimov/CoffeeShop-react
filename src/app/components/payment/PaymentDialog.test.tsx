import { webcrypto } from 'crypto';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Order } from '../../../lib/types/order';
import { OrderStatus } from '../../../lib/enums/orderEnum';
import { PaymentMethod, PaymentStatus } from '../../../lib/types/payment';
import PaymentService from '../../service/PaymentService';
import PaymentDialog from './PaymentDialog';

Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true });
const order = { _id: 'order-1', memberId: 'member-1', orderTotal: 9, orderStatus: OrderStatus.PAUSE, orderType: 'DINE_IN' } as Order;
beforeEach(() => { localStorage.clear(); jest.spyOn(PaymentService.prototype, 'listCards').mockResolvedValue([]); });
afterEach(() => jest.restoreAllMocks());

test.each([['PAYCO', PaymentMethod.PAYCO], ['Kakao Pay', PaymentMethod.KAKAO_PAY]])('%s submits actual provider and accepts backend confirmation', async (label, method) => {
  const onPaid = jest.fn();
  const result = { order: { ...order, orderStatus: OrderStatus.PROCESS }, payment: { _id: 'payment-1', orderId: order._id, paymentMethod: method, paymentStatus: PaymentStatus.PAID, paymentAmount: 9, paymentCurrency: 'USD', paymentReference: 'DEMO-1', paymentMode: 'DEMO' as const } };
  const confirm = jest.spyOn(PaymentService.prototype, 'confirm').mockResolvedValue(result);
  render(<PaymentDialog order={order} memberId="member-1" onClose={jest.fn()} onPaid={onPaid} />);
  fireEvent.click(screen.getByRole('button', { name: label }));
  expect(confirm).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
  await waitFor(() => expect(onPaid).toHaveBeenCalledWith(result));
  expect(confirm).toHaveBeenCalledWith('order-1', expect.objectContaining({ paymentMethod: method, idempotencyKey: expect.any(String) }));
});

test('unknown network result requires checking backend before another payment attempt', async () => {
  const confirm = jest.spyOn(PaymentService.prototype, 'confirm').mockRejectedValue(new Error('network'));
  const get = jest.spyOn(PaymentService.prototype, 'get').mockResolvedValue({ order, payment: null });
  render(<PaymentDialog order={order} memberId="member-1" onClose={jest.fn()} onPaid={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'PAYCO' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Check payment status' }));
  await waitFor(() => expect(get).toHaveBeenCalledWith('order-1'));
  expect(confirm).toHaveBeenCalledTimes(1);
});

test('a confirmed failure allows another provider on the same order with a new attempt', async () => {
  const failed = { order, payment: { _id: 'failed-1', orderId: order._id, paymentMethod: PaymentMethod.PAYCO, paymentStatus: PaymentStatus.FAILED, paymentAmount: 9, paymentCurrency: 'USD', paymentReference: 'DEMO-FAILED', paymentMode: 'DEMO' as const } };
  const paid = { order: { ...order, orderStatus: OrderStatus.PROCESS }, payment: { ...failed.payment, _id: 'paid-1', paymentMethod: PaymentMethod.KAKAO_PAY, paymentStatus: PaymentStatus.PAID } };
  const confirm = jest.spyOn(PaymentService.prototype, 'confirm').mockResolvedValueOnce(failed).mockResolvedValueOnce(paid);
  render(<PaymentDialog order={order} memberId="member-1" onClose={jest.fn()} onPaid={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'PAYCO' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Simulate a failed payment (demo)' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
  expect(await screen.findByText('Payment failed. Choose a method to retry.')).toBeInTheDocument();
  expect(confirm.mock.calls[0][1].outcome).toBe('FAILURE');
  fireEvent.click(screen.getByRole('checkbox', { name: 'Simulate a failed payment (demo)' }));
  fireEvent.click(screen.getByRole('button', { name: 'Kakao Pay' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
  await waitFor(() => expect(confirm).toHaveBeenCalledTimes(2));
  expect(confirm.mock.calls[0][0]).toBe(confirm.mock.calls[1][0]);
  expect(confirm.mock.calls[0][1].idempotencyKey).not.toBe(confirm.mock.calls[1][1].idempotencyKey);
});

test('after an interrupted response recovery retries using the same attempt key', async () => {
  const confirm = jest.spyOn(PaymentService.prototype, 'confirm').mockRejectedValue(new Error('network'));
  jest.spyOn(PaymentService.prototype, 'get').mockResolvedValue({ order, payment: null });
  render(<PaymentDialog order={order} memberId="member-1" onClose={jest.fn()} onPaid={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'PAYCO' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Check payment status' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Confirm payment' }));
  await waitFor(() => expect(confirm).toHaveBeenCalledTimes(2));
  expect(confirm.mock.calls[0][1].idempotencyKey).toBe(confirm.mock.calls[1][1].idempotencyKey);
});

test('refresh restores an unknown attempt and checks the server without resubmitting', async () => {
  localStorage.setItem('coffeeshop-payment-attempt:member-1:order-1', JSON.stringify({ key: 'attempt_saved', method: 'PAYCO' }));
  const result = { order: { ...order, orderStatus: OrderStatus.PROCESS }, payment: { _id: 'paid-1', orderId: order._id, paymentMethod: PaymentMethod.PAYCO, paymentStatus: PaymentStatus.PAID, paymentAmount: 9, paymentCurrency: 'USD', paymentReference: 'DEMO-1', paymentMode: 'DEMO' as const } };
  const get = jest.spyOn(PaymentService.prototype, 'get').mockResolvedValue(result);
  const confirm = jest.spyOn(PaymentService.prototype, 'confirm');
  const onPaid = jest.fn();
  render(<PaymentDialog order={order} memberId="member-1" onClose={jest.fn()} onPaid={onPaid} />);
  fireEvent.click(screen.getByRole('button', { name: 'Check payment status' }));
  await waitFor(() => expect(onPaid).toHaveBeenCalledWith(result));
  expect(get).toHaveBeenCalledWith('order-1');
  expect(confirm).not.toHaveBeenCalled();
});

test('a saved demo card sends only its identifier with the payment', async () => {
  jest.spyOn(PaymentService.prototype, 'listCards').mockResolvedValue([{ _id: 'saved-1', cardholderName: 'Demo User', cardBrand: 'VISA', cardLast4: '4242', expiryMonth: 12, expiryYear: 2035, isDefault: true }]);
  const confirm = jest.spyOn(PaymentService.prototype, 'confirm').mockRejectedValue(new Error('network'));
  render(<PaymentDialog order={order} memberId="member-1" onClose={jest.fn()} onPaid={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Card' }));
  fireEvent.click(await screen.findByRole('radio', { name: /4242/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
  await waitFor(() => expect(confirm).toHaveBeenCalledWith('order-1', expect.objectContaining({ paymentMethod: PaymentMethod.CARD, savedCardId: 'saved-1' })));
  expect(confirm.mock.calls[0][1]).not.toHaveProperty('cardNumber');
  expect(confirm.mock.calls[0][1]).not.toHaveProperty('cvv');
});

test('cancel does not execute a payment', () => {
  const close = jest.fn();
  const confirm = jest.spyOn(PaymentService.prototype, 'confirm');
  render(<PaymentDialog order={order} memberId="member-1" onClose={close} onPaid={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'PAYCO' }));
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(close).toHaveBeenCalledTimes(1);
  expect(confirm).not.toHaveBeenCalled();
});

test('repeated confirmation clicks do not create concurrent payment requests', async () => {
  let resolvePayment!: (result: import('../../../lib/types/payment').PaymentResult) => void;
  const confirm = jest.spyOn(PaymentService.prototype, 'confirm').mockImplementation(() => new Promise(resolve => { resolvePayment = resolve; }));
  render(<PaymentDialog order={order} memberId="member-1" onClose={jest.fn()} onPaid={jest.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'PAYCO' }));
  const button = screen.getByRole('button', { name: 'Confirm payment' });
  fireEvent.click(button); fireEvent.click(button);
  expect(confirm).toHaveBeenCalledTimes(1);
  await act(async () => { resolvePayment({ order, payment: null }); });
});
