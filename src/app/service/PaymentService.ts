import axios from 'axios';
import { serverApi } from '../../lib/config';
import { ConfirmDemoPayment, DemoCardInput, PaymentResult, SavedDemoCard } from '../../lib/types/payment';

// Card numbers and security codes are deliberately not accepted by this service.
export default class PaymentService {
  async confirm(orderId: string, input: ConfirmDemoPayment): Promise<PaymentResult> {
    const payload: ConfirmDemoPayment = { paymentMethod: input.paymentMethod, outcome: input.outcome, idempotencyKey: input.idempotencyKey, ...(input.confirmedTotal !== undefined ? { confirmedTotal: input.confirmedTotal } : {}), ...(input.savedCardId ? { savedCardId: input.savedCardId } : {}) };
    const { data } = await axios.post<PaymentResult>(`${serverApi}/order/${encodeURIComponent(orderId)}/payment`, payload, { withCredentials: true });
    return data;
  }
  async get(orderId: string): Promise<PaymentResult> {
    const { data } = await axios.get<PaymentResult>(`${serverApi}/order/${encodeURIComponent(orderId)}/payment`, { withCredentials: true });
    return data;
  }
  async listCards(): Promise<SavedDemoCard[]> {
    const { data } = await axios.get<{ cards: SavedDemoCard[] }>(`${serverApi}/payment/cards`, { withCredentials: true });
    return data.cards;
  }
  async saveCard(input: DemoCardInput): Promise<SavedDemoCard> {
    const payload: DemoCardInput = { cardholderName: input.cardholderName, cardBrand: input.cardBrand, cardLast4: input.cardLast4, expiryMonth: input.expiryMonth, expiryYear: input.expiryYear };
    const { data } = await axios.post<{ card: SavedDemoCard }>(`${serverApi}/payment/cards`, payload, { withCredentials: true });
    return data.card;
  }
  async setDefault(cardId: string): Promise<SavedDemoCard[]> {
    const { data } = await axios.post<{ cards: SavedDemoCard[] }>(`${serverApi}/payment/cards/${encodeURIComponent(cardId)}/default`, {}, { withCredentials: true });
    return data.cards;
  }
  async remove(cardId: string): Promise<void> {
    await axios.delete(`${serverApi}/payment/cards/${encodeURIComponent(cardId)}`, { withCredentials: true });
  }
}
