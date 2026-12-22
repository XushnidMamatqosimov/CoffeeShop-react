import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import { useTranslation } from 'react-i18next';
import { OrderType } from '../../../lib/enums/orderEnum';

export default function OrderTypeBadge({ type }: { type?: OrderType }) {
  const { t } = useTranslation();
  const dineIn = type === OrderType.DINE_IN;
  const takeaway = type === OrderType.TAKEAWAY;
  return <div className="order-type-badge"><span className="order-type-label">{t('orders.order_type')}</span><span className="order-type-value">{dineIn ? <CoffeeOutlinedIcon aria-hidden="true" /> : takeaway ? <LocalMallOutlinedIcon aria-hidden="true" /> : null}{t(dineIn ? 'orders.dine_in' : takeaway ? 'orders.takeaway' : 'orders.unspecified_type')}</span></div>;
}
