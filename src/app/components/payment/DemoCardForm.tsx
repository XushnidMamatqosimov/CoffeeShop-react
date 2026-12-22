import { FormEvent, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { validateDemoCard, CardValidationError } from '../../../lib/demoCard';
import { DemoCardInput } from '../../../lib/types/payment';

export default function DemoCardForm({ onSubmit, onCancel, pending }: { onSubmit: (card: DemoCardInput) => void; onCancel: () => void; pending: boolean }) {
  const { t } = useTranslation();
  const errorId = useId();
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState<CardValidationError>();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateDemoCard(name, number, expiry, cvv);
    if (!result.card) { setError(result.error); return; }
    setNumber(''); setCvv(''); setExpiry(''); setName(''); setError(undefined);
    onSubmit(result.card);
  };
  const fieldError = (field: CardValidationError) => ({ 'aria-invalid': error === field || undefined, 'aria-describedby': error === field ? errorId : undefined });
  return <form className="demo-card-form" onSubmit={submit} autoComplete="off">
    <div className="demo-card-form-heading"><span className="demo-card-form-icon"><CreditCardRoundedIcon aria-hidden="true" /></span><div><strong>{t('payment.add')}</strong><span>{t('payment.demo_form_subtitle')}</span></div></div>
    <p className="demo-card-form-notice"><LockOutlinedIcon aria-hidden="true" /> <span>{t('payment.notice')}</span></p>
    <div className="demo-card-fields"><label>{t('payment.name')}<input {...fieldError('name')} value={name} onChange={e => setName(e.target.value)} autoComplete="off" maxLength={80} disabled={pending} /></label>
      <label>{t('payment.number')}<input {...fieldError('number')} value={number} onChange={e => setNumber(e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})(?=.)/g, '$1 '))} inputMode="numeric" autoComplete="off" disabled={pending} placeholder="4242 4242 4242 4242" /></label>
      <div className="demo-card-row"><label>{t('payment.expiry')}<input {...fieldError('expiry')} value={expiry} onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); setExpiry(v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v); }} inputMode="numeric" placeholder="MM/YY" autoComplete="off" disabled={pending} /></label><label>{t('payment.cvv')}<input {...fieldError('cvv')} type="password" value={cvv} onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))} inputMode="numeric" autoComplete="off" disabled={pending} placeholder="•••" /></label></div>
    </div>
    {error && <p className="demo-card-error" id={errorId} role="alert">{t(`payment.invalid_${error}`)}</p>}
    <div className="demo-card-actions"><button className="demo-card-submit" type="submit" disabled={pending}>{t('payment.save')}</button><button type="button" disabled={pending} onClick={onCancel}>{t('payment.cancel')}</button></div>
  </form>;
}
