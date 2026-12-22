import { validateDemoCard } from './demoCard';

const now = new Date(2026, 0, 1);
test('accepts only the synthetic demo fixture and returns safe metadata', () => {
  expect(validateDemoCard('Demo User', '4242 4242 4242 4242', '12/30', '123', now)).toEqual({ card: { cardholderName: 'Demo User', cardBrand: 'VISA', cardLast4: '4242', expiryMonth: 12, expiryYear: 2030 } });
  expect(validateDemoCard('Demo User', '5555555555554444', '12/30', '123', now).error).toBe('number');
  expect(validateDemoCard('Demo User', '4242424242424242', '12/30', '999', now).error).toBe('cvv');
  expect(validateDemoCard('Demo User', '4242424242424242', '12/25', '123', now).error).toBe('expiry');
  expect(validateDemoCard('', '4242424242424242', '12/30', '123', now).error).toBe('name');
});
