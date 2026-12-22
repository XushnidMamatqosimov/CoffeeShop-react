import '../../../css/payment.css';
import { useTranslation } from 'react-i18next';
import { DemoPayment, PaymentStatus } from '../../../lib/types/payment';
import { formatMoney } from '../../../lib/i18n';

export default function PaymentSummary({ payment }: { payment?: DemoPayment }) {
  const { t } = useTranslation();
  if (!payment) return <div className="payment-summary">{t('payment.no_payment')}</div>;
  return <div className="payment-summary"><span>{t('payment.method')}: <strong>{t(`payment.${payment.paymentMethod}`, { defaultValue: payment.paymentMethod })}</strong></span><span>{t('payment.status')}: <strong>{t(`payment.${payment.paymentStatus}`, { defaultValue: payment.paymentStatus })}</strong></span>{payment.paymentStatus === PaymentStatus.PAID && <span>{t('payment.amount')}: <strong>{formatMoney(payment.paymentAmount)}</strong></span>}{payment.paymentReference && <span>{t('payment.reference')}: <strong>{payment.paymentReference}</strong></span>}</div>;
}
