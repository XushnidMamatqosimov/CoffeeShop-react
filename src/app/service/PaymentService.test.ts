import axios from 'axios';
import PaymentService from './PaymentService';
import { PaymentMethod } from '../../lib/types/payment';

jest.mock('axios');
const http = axios as jest.Mocked<typeof axios>;
beforeEach(() => jest.resetAllMocks());
test('confirms only the supported backend fields', async () => {
  const payment = { paymentStatus: 'PAID' };
  const order = { orderStatus: 'PROCESS' };
  http.post.mockResolvedValueOnce({ data: { payment, order } });
  expect(await new PaymentService().confirm('order-1', { paymentMethod: PaymentMethod.PAYCO, outcome: 'SUCCESS', idempotencyKey: 'attempt_123' })).toEqual({ payment, order });
  expect(http.post).toHaveBeenCalledWith('http://localhost:5001/order/order-1/payment', { paymentMethod: 'PAYCO', outcome: 'SUCCESS', idempotencyKey: 'attempt_123' }, { withCredentials: true });
});
test('saving a card sends only metadata even if extra properties are supplied', async () => {
  http.post.mockResolvedValueOnce({ data: { card: {} } });
  const input = { cardholderName: 'Demo', cardBrand: 'VISA' as const, cardLast4: '4242', expiryMonth: 12, expiryYear: 2030, number: '4242424242424242', cvv: '123' };
  await new PaymentService().saveCard(input);
  expect(http.post).toHaveBeenCalledWith('http://localhost:5001/payment/cards', { cardholderName: 'Demo', cardBrand: 'VISA', cardLast4: '4242', expiryMonth: 12, expiryYear: 2030 }, { withCredentials: true });
});
