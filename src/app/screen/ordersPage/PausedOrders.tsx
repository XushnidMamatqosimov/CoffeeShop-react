import PaymentDialog from '../../components/payment/PaymentDialog';
import { PaymentStatus } from '../../../lib/types/payment';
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
import Button from '@mui/material/Button';
import { MouseEvent, useEffect, useRef, useState } from 'react';
import { OrderStatus } from '../../../lib/enums/orderEnum';
import { OrderUpdateInput } from '../../../lib/types/order';
import { sweetErrorHandling, sweetTopSuccessAlert } from '../../../lib/sweetAlert';
import { useGlobals } from '../../hooks/useGlobal';
import OrderService from '../../service/OrderService';
import { acquireOrderAction, releaseOrderAction } from './orderActionLock';
import { retrievePausedOrders } from './selector';

const pausedOrdersRetriever = createSelector(retrievePausedOrders, (pausedOrders) => ({ pausedOrders }));

interface PausedOrdersProps { setValue: (input: string) => void; openOrderId?: string }

export default function PausedOrders({ setValue, openOrderId }: PausedOrdersProps) {
  const { t } = useTranslation();
  const { authMember, setOrderBuilder } = useGlobals();
  const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);
  const openedOrderId = useRef<string | undefined>(undefined);
  const [pendingOrders, setPendingOrders] = useState<string[]>([]);
  const currentMember = useRef(authMember?._id);
  currentMember.current = authMember?._id;
  useEffect(() => {
    currentMember.current = authMember?._id;
    setPendingOrders([]);
    setPaymentOrder(null);
    openedOrderId.current = undefined;
    return () => { currentMember.current = undefined; };
  }, [authMember?._id]);
  const { pausedOrders } = useSelector(pausedOrdersRetriever);
  const runOrderAction = async (input: OrderUpdateInput, nextTab?: string) => {
    const memberId = authMember?._id;
    if (!memberId || !acquireOrderAction(memberId, input.orderId)) return;
    setPendingOrders((previous) => [...previous, input.orderId]);
    try {
      await new OrderService().updateOrder(input);
      if (currentMember.current === memberId) {
        if (nextTab) setValue(nextTab);
        setOrderBuilder(new Date());
      }
    } finally {
      releaseOrderAction(memberId, input.orderId);
      if (currentMember.current === memberId) setPendingOrders((previous) => previous.filter((id) => id !== input.orderId));
    }
  };
  const deleteOrderHandler = async (e: MouseEvent<HTMLButtonElement>) => {
    try {
      if (!authMember) throw new Error('Please Login First');
      const input: OrderUpdateInput = { orderId: e.currentTarget.value, orderStatus: OrderStatus.DELETE };
      if (window.confirm(t('orders.confirm_delete'))) await runOrderAction(input);
    } catch (err) { if (currentMember.current === authMember?._id) sweetErrorHandling(err).then(); }
  };
  useEffect(() => {
    if (openOrderId && openedOrderId.current !== openOrderId) {
      const found = pausedOrders.find(order => order._id === openOrderId);
      if (found) { openedOrderId.current = openOrderId; setPaymentOrder(found); }
    }
  }, [openOrderId, pausedOrders]);
  return <TabPanel value="1" className="orders-tab-panel"><Stack className="order-list">
    {pausedOrders.length ? pausedOrders.map((order: Order) => <Box key={order._id} className="order-main-box" component="article">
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
          <div className="order-actions"><Button value={order._id} variant="contained" color="secondary" className="cancel-button" disabled={pendingOrders.includes(order._id)} onClick={deleteOrderHandler}>{t('orders.cancel')}</Button>{order.payments?.[0]?.paymentStatus !== PaymentStatus.PAID && <Button variant="contained" className="pay-button" disabled={pendingOrders.includes(order._id)} onClick={() => setPaymentOrder(order)}>{t('payment.resume')}</Button>}</div>
          </Box>
        </Box>) : <Box className="orders-empty">{t('orders.no_pending_orders')}</Box>}
  {paymentOrder && authMember && <PaymentDialog order={paymentOrder} memberId={authMember._id} onClose={() => setPaymentOrder(null)} onPaid={(result) => { window.dispatchEvent(new CustomEvent('coffeeshop:paid', { detail: { orderId: result.order._id, memberId: authMember._id } })); setPaymentOrder(null); setValue('2'); setOrderBuilder(new Date()); void sweetTopSuccessAlert(t('payment.paid_message')); }} />}
  </Stack></TabPanel>;
}
