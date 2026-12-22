export enum PaymentMethod { CARD = 'CARD', PAYCO = 'PAYCO', KAKAO_PAY = 'KAKAO_PAY' }
export enum PaymentStatus { PENDING = 'PENDING', PAID = 'PAID', FAILED = 'FAILED', REFUNDED = 'REFUNDED' }
export type CardBrand = 'VISA' | 'MASTERCARD' | 'AMEX' | 'DISCOVER';
export interface DemoCardInput { cardholderName: string; cardBrand: CardBrand; cardLast4: string; expiryMonth: number; expiryYear: number; }
export interface SavedDemoCard extends DemoCardInput { _id: string; isDefault: boolean; }
export interface DemoPayment { _id: string; orderId: string; paymentMethod: PaymentMethod; paymentStatus: PaymentStatus; paymentAmount: number; paymentCurrency: string; paymentReference: string; paymentMode: 'DEMO'; }
export interface ConfirmDemoPayment { paymentMethod: PaymentMethod; outcome: 'SUCCESS' | 'FAILURE'; idempotencyKey: string; savedCardId?: string; confirmedTotal?: number; }
export interface PaymentResult { payment: DemoPayment | null; order: import('./order').Order; }
