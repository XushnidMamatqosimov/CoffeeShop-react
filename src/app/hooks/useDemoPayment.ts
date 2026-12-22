import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Order } from '../../lib/types/order';
import { ConfirmDemoPayment, PaymentMethod, PaymentResult, PaymentStatus } from '../../lib/types/payment';
import PaymentService from '../service/PaymentService';
import { getAuthSessionVersion } from '../service/MemberService';

type Phase = 'idle' | 'processing' | 'unknown' | 'retryable' | 'price_changed' | 'failed' | 'paid';
type Attempt = { key: string; method: PaymentMethod; outcome?: 'SUCCESS' | 'FAILURE'; savedCardId?: string; previousPaymentId?: string; confirmedTotal?: number };
const newKey = () => Array.from(window.crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');

export default function useDemoPayment(order: Order, memberId: string, onPaid: (result: PaymentResult) => void) {
  const storageKey = `coffeeshop-payment-attempt:${memberId}:${order._id}`;
  const lastKey = `coffeeshop-payment-last:${memberId}:${order._id}`;
  const [phase, setPhase] = useState<Phase>(() => localStorage.getItem(storageKey) ? 'unknown' : 'idle');
  const [updatedTotal, setUpdatedTotal] = useState<number>();
  const busy = useRef(false);
  const lastPaymentId = useRef(localStorage.getItem(lastKey) || order.payments?.[0]?._id || undefined);
  const version = useRef(getAuthSessionVersion());
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const current = () => mounted.current && version.current === getAuthSessionVersion();
  const apply = useCallback((result: PaymentResult) => {
    if (!current()) return;
    if (result.payment?.paymentStatus === PaymentStatus.PAID && result.order.orderStatus === 'PROCESS') {
      localStorage.removeItem(storageKey); localStorage.removeItem(lastKey); setPhase('paid'); onPaid(result);
    } else if (result.payment?.paymentStatus === PaymentStatus.FAILED) {
      let pending: Attempt | null = null;
      try { pending = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch { /* malformed local recovery state */ }
      lastPaymentId.current = result.payment._id;
      localStorage.setItem(lastKey, result.payment._id);
      if (pending?.previousPaymentId === result.payment._id) setPhase('retryable');
      else { localStorage.removeItem(storageKey); setPhase('failed'); }
    } else if (result.payment?.paymentStatus === PaymentStatus.PENDING) {
      let pending: Attempt | null = null;
      try { pending = JSON.parse(localStorage.getItem(storageKey) || 'null'); } catch { /* malformed local recovery state */ }
      setPhase(pending && pending.previousPaymentId !== result.payment._id ? 'retryable' : 'unknown');
    } else if (!result.payment && result.order.orderStatus === 'PAUSE') setPhase('retryable');
    else setPhase('unknown');
  // The attempt is scoped to this mounted order and authenticated member.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, lastKey, onPaid]);
  const recover = async () => {
    if (busy.current) return; busy.current = true; setPhase('processing');
    try { apply(await new PaymentService().get(order._id)); } catch { if (current()) setPhase('unknown'); }
    finally { busy.current = false; }
  };
  const confirm = async (method: PaymentMethod, savedCardId?: string, outcome: 'SUCCESS' | 'FAILURE' = 'SUCCESS') => {
    if (busy.current || phase === 'unknown') return;
    busy.current = true; setPhase('processing');
    let attempt: Attempt;
    try { attempt = (phase === 'retryable' || phase === 'price_changed') ? JSON.parse(localStorage.getItem(storageKey) || 'null') : null; } catch { attempt = null as unknown as Attempt; }
    if (!attempt?.key || !attempt.method) attempt = { key: newKey(), method, outcome, ...(savedCardId ? { savedCardId } : {}), ...(lastPaymentId.current ? { previousPaymentId: lastPaymentId.current } : {}) };
    if (phase === 'price_changed' && updatedTotal !== undefined) attempt.confirmedTotal = updatedTotal;
    const input: ConfirmDemoPayment = { paymentMethod: attempt.method, outcome: attempt.outcome || 'SUCCESS', idempotencyKey: attempt.key, ...(attempt.confirmedTotal !== undefined ? { confirmedTotal: attempt.confirmedTotal } : {}), ...(attempt.savedCardId ? { savedCardId: attempt.savedCardId } : {}) };
    try {
      localStorage.setItem(storageKey, JSON.stringify(attempt));
      apply(await new PaymentService().confirm(order._id, input));
    } catch (error) {
      if (current()) {
        const total = axios.isAxiosError(error) ? error.response?.data?.currentTotal : undefined;
        if (typeof total === 'number' && Number.isFinite(total) && total >= 0) { setUpdatedTotal(total); setPhase('price_changed'); }
        else if (axios.isAxiosError(error) && error.response && error.response.status >= 400 && error.response.status < 500 && error.response.status !== 409) { localStorage.removeItem(storageKey); setPhase('failed'); }
        else setPhase('unknown');
      }
    } finally { busy.current = false; }
  };
  return { phase, confirm, recover, updatedTotal };
}
