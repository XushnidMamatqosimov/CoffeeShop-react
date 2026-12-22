import PaymentSummary from './PaymentSummary';
import OrderTypeBadge from './OrderTypeBadge';
import { useTranslation } from 'react-i18next';
import { Box, Stack } from '@mui/material';
import TabPanel from '@mui/lab/TabPanel';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import { useSelector } from 'react-redux';
import { createSelector } from 'reselect';
import { optionLabel } from '../../../lib/productOptions';
import { formatMoney } from '../../../lib/i18n';
import { serverApi } from '../../../lib/config';
import { Order, OrderItem } from '../../../lib/types/order';
import { Product } from '../../../lib/types/product';
import { retrieveFinishedOrders } from './selector';

const finishedOrdersRetriever = createSelector(retrieveFinishedOrders, (finishedOrders) => ({ finishedOrders }));

export default function FinishedOrders() {
  const { t } = useTranslation();
  const { finishedOrders } = useSelector(finishedOrdersRetriever);
  return <TabPanel value="3" className="orders-tab-panel"><Stack className="order-list">
    {finishedOrders.length ? finishedOrders.map((order: Order) => <Box key={order._id} className="order-main-box" component="article">
          <OrderTypeBadge type={order.orderType} /><PaymentSummary payment={order.payments?.[0]} /><Box className="order-box-scroll">{order.orderItems?.map((item: OrderItem) => {
            const product = order.productData?.filter((entry: Product) => item.productId === entry._id)[0];
            const image = product?.productImages?.[0];
            const imagePath = image ? `${serverApi}/${image.replace(/^\/+/, '')}` : undefined;
            return <Box key={item._id} className="orders-name-price">
              {imagePath ? <img src={imagePath} alt={product?.productName || t('orders.product_image')} className="order-dish-img" /> : <span className="order-dish-img order-image-empty" role="img" aria-label={t('orders.product_image_unavailable')}><CoffeeOutlinedIcon aria-hidden="true" /></span>}
              <p className="title-dish">{item.productName || product?.productName || t('orders.product_unavailable')}{(item.variantSize || item.variantType) && <span> — {[optionLabel(item.variantSize), optionLabel(item.variantType)].filter(Boolean).join(' · ')}</span>}</p>
              <Box className="price-box"><span>{formatMoney(item.itemPrice)}</span><span aria-hidden="true">×</span><span>{item.itemQuantity}</span><span aria-hidden="true">=</span><strong>{formatMoney(item.itemQuantity * item.itemPrice)}</strong></Box>
            </Box>;
          })}</Box>
          <Box className="total-price-box"><Box className="box-total"><div><span>{t('orders.product_price')}</span><strong>{formatMoney(order.orderTotal - order.orderDelivery)}</strong></div><div><span>{t('orders.delivery_cost')}</span><strong>{formatMoney(order.orderDelivery)}</strong></div><div><span>{t('orders.total')}</span><strong>{formatMoney(order.orderTotal)}</strong></div></Box>
          
          </Box>
        </Box>) : <Box className="orders-empty">{t('orders.no_completed_orders')}</Box>}
  </Stack></TabPanel>;
}
