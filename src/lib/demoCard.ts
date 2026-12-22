import { DemoCardInput } from './types/payment';

// This exact synthetic fixture is the only accepted card. Never accept real PANs.
export const DEMO_CARD_NUMBER = '4242424242424242';
export const DEMO_CARD_CVV = '123';
export type CardValidationError = 'name' | 'number' | 'expiry' | 'cvv';
export function validateDemoCard(name: string, number: string, expiry: string, cvv: string, now = new Date()): { card?: DemoCardInput; error?: CardValidationError } {
  const cardholderName = name.trim();
  if (!/^[\p{L} .'-]{1,80}$/u.test(cardholderName)) return { error: 'name' };
  if (number.replace(/\s/g, '') !== DEMO_CARD_NUMBER) return { error: 'number' };
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry);
  if (!match) return { error: 'expiry' };
  const expiryMonth = Number(match[1]);
  const expiryYear = 2000 + Number(match[2]);
  if (expiryYear < now.getFullYear() || (expiryYear === now.getFullYear() && expiryMonth < now.getMonth() + 1)) return { error: 'expiry' };
  if (cvv !== DEMO_CARD_CVV) return { error: 'cvv' };
  return { card: { cardholderName, cardBrand: 'VISA', cardLast4: DEMO_CARD_NUMBER.slice(-4), expiryMonth, expiryYear } };
}
