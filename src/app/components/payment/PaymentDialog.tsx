import { useEffect, useRef, useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Order } from '../../../lib/types/order';
import { DemoCardInput, PaymentMethod, PaymentResult, SavedDemoCard } from '../../../lib/types/payment';
import { formatMoney } from '../../../lib/i18n';
import PaymentService from '../../service/PaymentService';
import useDemoPayment from '../../hooks/useDemoPayment';
import DemoCardForm from './DemoCardForm';
import '../../../css/payment.css';

export default function PaymentDialog({ order, memberId, onClose, onPaid }: { order: Order; memberId: string; onClose: () => void; onPaid: (result: PaymentResult) => void }) {
  const { t } = useTranslation();
  const [method, setMethod] = useState<PaymentMethod | undefined>(() => {
    try { const value = JSON.parse(localStorage.getItem(`coffeeshop-payment-attempt:${memberId}:${order._id}`) || 'null')?.method; return Object.values(PaymentMethod).includes(value) ? value : undefined; } catch { return undefined; }
  });
  const [cards, setCards] = useState<SavedDemoCard[]>([]);
  const [cardError, setCardError] = useState('');
  const [cardId, setCardId] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`coffeeshop-payment-attempt:${memberId}:${order._id}`) || 'null')?.savedCardId || ''; } catch { return ''; }
  });
  const [adding, setAdding] = useState(false);
  const [newCard, setNewCard] = useState<DemoCardInput>();
  const submitting = useRef(false);
  const [savingCard, setSavingCard] = useState(false);
  const [save, setSave] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(() => { try { return JSON.parse(localStorage.getItem(`coffeeshop-payment-attempt:${memberId}:${order._id}`) || 'null')?.outcome === 'FAILURE'; } catch { return false; } });
  const { phase, confirm, recover, updatedTotal } = useDemoPayment(order, memberId, onPaid);
  useEffect(() => { if (method !== PaymentMethod.CARD) return; let active = true; setCardError(''); new PaymentService().listCards().then(value => { if (active) setCards(value); }).catch(() => { if (active) setCardError('payment.load_error'); }); return () => { active = false; }; }, [memberId, method]);
  const submit = async () => {
    if (!method || submitting.current) return;
    submitting.current = true; setSavingCard(true);
    try {
    let selectedCard = cardId || undefined;
    if (method === PaymentMethod.CARD && !selectedCard && !newCard && phase !== 'retryable' && phase !== 'price_changed') return;
    if (method === PaymentMethod.CARD && !selectedCard && newCard && save) {
      try { selectedCard = (await new PaymentService().saveCard(newCard))._id; setCardId(selectedCard); }
      catch { setCardError('payment.save_error'); return; }
    }
    await confirm(method, selectedCard, simulateFailure ? 'FAILURE' : 'SUCCESS');
    } finally { submitting.current = false; setSavingCard(false); }
  };
  const busy = phase === 'processing' || savingCard;
  return <Dialog className={`payment-dialog payment-dialog--${method || 'none'}`} open onClose={busy ? undefined : onClose} fullWidth maxWidth="xs" aria-labelledby="demo-payment-title"><DialogTitle id="demo-payment-title">{method && method !== PaymentMethod.CARD && <img className="payment-title-logo" src={method === PaymentMethod.PAYCO ? '/img/payment/payco.svg' : '/img/payment/kakaopay.svg'} alt="" />}{method ? t(`payment.${method}`) : t('payment.choose_method')} <small>DEMO</small></DialogTitle><DialogContent><p>{t('payment.demo_only')}</p><p>{t('payment.merchant')}: CoffeeShop · {t('payment.order_number')}: {order._id}</p><p>{t('orders.order_type')}: {t(order.orderType === 'DINE_IN' ? 'orders.dine_in' : order.orderType === 'TAKEAWAY' ? 'orders.takeaway' : 'orders.unspecified_type')}</p><ul>{order.orderItems?.map(item => <li key={item._id}>{item.productName || t('orders.product_unavailable')} × {item.itemQuantity}</li>)}</ul><p><strong>{formatMoney(updatedTotal ?? order.orderTotal)}</strong></p>{cardError && method === PaymentMethod.CARD && <p role="alert">{t(cardError)}</p>}
    <div role="group" aria-label={t('payment.choose_method')} className="payment-methods">{Object.values(PaymentMethod).map(value => <button key={value} type="button" aria-pressed={method === value} onClick={() => setMethod(value)} disabled={busy || phase === 'unknown' || phase === 'retryable' || phase === 'price_changed'}>{value !== PaymentMethod.CARD && <img className="payment-provider-logo" src={value === PaymentMethod.PAYCO ? '/img/payment/payco.svg' : '/img/payment/kakaopay.svg'} alt="" />}<span>{t(`payment.${value}`)}</span></button>)}</div>
    {method === PaymentMethod.CARD && <fieldset disabled={busy || phase === 'unknown' || phase === 'retryable' || phase === 'price_changed'}>{cards.map(card => <label key={card._id}><input type="radio" name="demo-card" checked={cardId === card._id} onChange={() => { setCardId(card._id); setNewCard(undefined); }} />{card.cardBrand} ···· {card.cardLast4} · {card.cardholderName} · {String(card.expiryMonth).padStart(2, '0')}/{String(card.expiryYear).slice(-2)}{card.isDefault ? ` (${t('payment.default')})` : ''}</label>)}<button type="button" onClick={() => { setAdding(true); setCardId(''); }}>{t('payment.new_card')}</button>{adding && <DemoCardForm pending={busy} onCancel={() => setAdding(false)} onSubmit={card => { setNewCard(card); setAdding(false); }} />}{newCard && <><p>{t('payment.card_ready')}</p><label><input type="checkbox" checked={save} onChange={event => setSave(event.target.checked)} />{t('payment.save')}</label></>}</fieldset>}
    <label><input type="checkbox" checked={simulateFailure} disabled={busy || phase === 'unknown' || phase === 'retryable' || phase === 'price_changed'} onChange={event => setSimulateFailure(event.target.checked)} />{t('payment.simulate_failure')}</label>
    {phase === 'price_changed' && <p role="alert">{t('payment.price_changed')}</p>}{phase === 'failed' && <p role="alert">{t('payment.failed_message')}</p>}{phase === 'unknown' && <p role="alert">{t('payment.unknown_message')}</p>}{phase === 'paid' && <p role="status">{t('payment.paid_message')}</p>}
  </DialogContent><DialogActions>{phase === 'unknown' ? <Button onClick={recover}>{t('payment.check_status')}</Button> : <Button onClick={submit} disabled={busy || !method || (method === PaymentMethod.CARD && !cardId && !newCard && phase !== 'retryable' && phase !== 'price_changed')}>{busy ? t('payment.processing') : t('payment.confirm')}</Button>}<Button onClick={onClose} disabled={busy}>{t('payment.cancel')}</Button></DialogActions></Dialog>;
}
