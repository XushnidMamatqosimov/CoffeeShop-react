import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { useGlobals } from '../../hooks/useGlobal';
import PaymentService from '../../service/PaymentService';
import { DemoCardInput, SavedDemoCard } from '../../../lib/types/payment';
import DemoCardForm from './DemoCardForm';
import '../../../css/payment.css';

export default function SavedCards({ mode = 'manage' }: { mode?: 'manage' | 'summary' }) {
  const { t } = useTranslation();
  const { authMember } = useGlobals();
  const [cards, setCards] = useState<SavedDemoCard[]>([]);
  const [loadedFor, setLoadedFor] = useState<string>();
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const current = useRef(authMember?._id); current.current = authMember?._id;
  const loading = !!authMember?._id && loadedFor !== authMember._id;
  useEffect(() => {
    const owner = authMember?._id;
    let active = true;
    setCards([]); setLoadedFor(undefined); setAdding(false); setError(''); setPending(false); inFlight.current = false;
    if (owner) new PaymentService().listCards().then(data => {
      if (!Array.isArray(data)) throw new Error('Invalid saved cards response');
      if (active) { setCards(data); setLoadedFor(owner); }
    }).catch(() => { if (active) { setError('payment.load_error'); setLoadedFor(owner); } });
    return () => { active = false; };
  }, [authMember?._id]);
  const run = async (action: (service: PaymentService) => Promise<unknown>) => {
    const owner = authMember?._id;
    if (!owner || inFlight.current) return;
    inFlight.current = true; setPending(true); setError('');
    try {
      const service = new PaymentService(); await action(service);
      const updated = await service.listCards();
      if (!Array.isArray(updated)) throw new Error('Invalid saved cards response');
      if (current.current === owner) { setCards(updated); setAdding(false); }
    } catch { if (current.current === owner) setError('payment.save_error'); }
    finally { if (current.current === owner) { inFlight.current = false; setPending(false); } }
  };
  if (mode === 'summary') return <section className="saved-cards-summary" aria-label={t('payment.saved_cards')}>
    <div className="saved-cards-summary-heading"><span>{t('payment.saved_cards')}</span><Link to="/member-page">{t('payment.manage_cards')}</Link></div>
    {loading ? <p role="status">{t('common.loading')}</p> : error ? <p role="alert">{t(error)}</p> : cards.length === 0 ? <p>{t('payment.empty')}</p> : <div className="saved-cards-summary-list">{cards.map(card => <div className="saved-cards-summary-item" key={card._id}><span className="saved-cards-summary-icon"><CreditCardRoundedIcon aria-hidden="true" /></span><div><strong>{card.cardBrand} ···· {card.cardLast4}</strong><span>{card.cardholderName}</span></div>{card.isDefault && <span className="saved-cards-summary-default">{t('payment.default')}</span>}</div>)}</div>}
  </section>;
  return <section className="saved-demo-cards"><div className="saved-demo-heading"><span className="saved-demo-heading-icon"><CreditCardRoundedIcon aria-hidden="true" /></span><div><h2>{t('payment.title')}</h2>{!adding && <p className="demo-card-notice">{t('payment.notice')}</p>}</div></div>
    {loading ? <p role="status">{t('common.loading')}</p> : error ? <p role="alert">{t(error)}</p> : cards.length === 0 && <p className="saved-demo-empty">{t('payment.empty')}</p>}
    {!loading && cards.map(card => <div className="saved-demo-card" key={card._id}><div><strong>{card.cardBrand} ···· {card.cardLast4}</strong>{card.isDefault && <span className="saved-card-default">{t('payment.default')}</span>}<p>{card.cardholderName} · {String(card.expiryMonth).padStart(2, '0')}/{String(card.expiryYear).slice(-2)}</p></div><div className="saved-card-actions">{!card.isDefault && <button type="button" disabled={pending} onClick={() => run(service => service.setDefault(card._id))}>{t('payment.set_default')}</button>}<button type="button" disabled={pending} onClick={() => run(service => service.remove(card._id))}>{t('payment.remove')}</button></div></div>)}
    {adding ? <DemoCardForm pending={pending} onCancel={() => setAdding(false)} onSubmit={(card: DemoCardInput) => { void run(service => service.saveCard(card)); }} /> : <button type="button" disabled={pending || loading} className="demo-card-add" onClick={() => setAdding(true)}><AddRoundedIcon aria-hidden="true" />{t('payment.add')}</button>}
  </section>;
}
