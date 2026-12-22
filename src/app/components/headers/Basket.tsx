import { useTranslation } from 'react-i18next';
import { useRef, useState } from 'react';
import { Badge, Box, Button, IconButton, Menu, Stack } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CloseIcon from '@mui/icons-material/Close';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import { useHistory } from 'react-router-dom';
import { PaymentStatus } from '../../../lib/types/payment';
import { Order } from '../../../lib/types/order';
import { OrderType } from '../../../lib/enums/orderEnum';
import { CardItem } from '../../../lib/types/search';
import { formatMoney } from '../../../lib/i18n';
import { serverApi } from '../../../lib/config';
import { optionLabel } from '../../../lib/productOptions';
import { sweetErrorHandling } from '../../../lib/sweetAlert';
import { useGlobals } from '../../hooks/useGlobal';
import OrderService from '../../service/OrderService';
import { getAuthSessionVersion } from '../../service/MemberService';
import PaymentService from '../../service/PaymentService';
import { basketSnapshot } from '../../hooks/useBasket';
export interface BasketProps { orderType: OrderType | null; setOrderType: (type: OrderType | null) => void; cardItems: CardItem[]; onAdd: (item: CardItem) => void; onRemove: (item: CardItem) => void; onDelete: (item: CardItem) => void; onDeleteAll: () => void }
export default function Basket({ cardItems, onAdd, onRemove, onDelete, onDeleteAll, orderType, setOrderType }: BasketProps) {
  const { t } = useTranslation();
  const { authMember, setOrderBuilder } = useGlobals();
  const history = useHistory();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const currentMember = useRef(authMember?._id); currentMember.current = authMember?._id;
  const open = Boolean(anchorEl);
  const cents = cardItems.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0);
  const validOrderType = orderType === OrderType.DINE_IN || orderType === OrderType.TAKEAWAY;
  const needsSelection = cardItems.some(item => !item.selectionVerified);
  const atStockLimit = (item: CardItem) => item.stockLimit !== undefined && cardItems.filter(line => item.stockKey && line.stockKey === item.stockKey).reduce((sum, line) => sum + line.quantity, 0) >= item.stockLimit;
  async function proceedOrderHandler() {
    if (pendingRef.current || !cardItems.length || needsSelection || !validOrderType) return;
    if (!authMember) { await sweetErrorHandling(new Error('Please sign in to place an order.')); return; }
    pendingRef.current = true; setPending(true);
    const ownerId = authMember._id;
    const sessionVersion = getAuthSessionVersion();
    const currentSession = () => currentMember.current === ownerId && getAuthSessionVersion() === sessionVersion;
    const openOrder = async (order: Order) => {
      if (order.orderStatus === 'PROCESS') {
        try {
          const result = await new PaymentService().get(order._id);
          if (currentSession() && result.payment?.paymentStatus === PaymentStatus.PAID && result.order.orderStatus === 'PROCESS') window.dispatchEvent(new CustomEvent('coffeeshop:paid', { detail: { orderId: order._id, memberId: ownerId } }));
        } catch { /* The order remains available for status reconciliation. */ }
      }
      if (!currentSession()) return;
      setAnchorEl(null); setOrderBuilder(new Date()); history.push('/orders', { createdOrder: order, initialTab: order.orderStatus === 'PROCESS' ? '2' : '1' });
    };
    try {
      // Keep the request key with the same basket snapshot so an interrupted
      // creation request can be replayed without creating a second order.
      const storageKey = `coffeeshop-checkout-attempt:${authMember._id}`;
      const snapshot = JSON.stringify({ orderType, items: basketSnapshot() });
      let attempt: { snapshot: string; key: string; orderId?: string } | undefined;
      try { attempt = JSON.parse(localStorage.getItem(storageKey) || 'null') || undefined; } catch { /* invalid recovery data */ }
      const sameBasket = (left: string, right: string) => {
        try {
          const normalize = (raw: string) => { const value = JSON.parse(raw); return JSON.stringify({ orderType: value.orderType, items: value.items.map((item: { productId: string; variantId: string | null; quantity: number }) => ({ productId: item.productId, variantId: item.variantId, quantity: item.quantity })) }); };
          return normalize(left) === normalize(right);
        } catch { return false; }
      };
      if (attempt && attempt.snapshot !== snapshot && !sameBasket(attempt.snapshot, snapshot)) {
        let existingOrder;
        if (attempt.orderId) existingOrder = (await new PaymentService().get(attempt.orderId)).order;
        else {
          const previous = JSON.parse(attempt.snapshot);
          if (![OrderType.DINE_IN, OrderType.TAKEAWAY].includes(previous.orderType) || !Array.isArray(previous.items) || !previous.items.length || !previous.items.every((item: { productId?: unknown; variantId?: unknown; quantity?: unknown }) => typeof item.productId === 'string' && (item.variantId === null || typeof item.variantId === 'string') && Number.isSafeInteger(item.quantity) && Number(item.quantity) > 0)) throw new Error('Invalid checkout recovery state');
          const previousItems: CardItem[] = previous.items.map((item: { productId: string; variantId: string | null; quantity: number }) => ({ _id: item.productId, variantId: item.variantId || undefined, quantity: item.quantity, name: '', image: '', price: 0 }));
          existingOrder = await new OrderService().createOrder(previousItems, previous.orderType, attempt.key);
          localStorage.setItem(storageKey, JSON.stringify({ ...attempt, orderId: existingOrder._id }));
        }
        await openOrder(existingOrder);
        return;
      }
      if (!attempt || !/^[A-Za-z0-9_-]{8,128}$/.test(attempt.key)) {
        attempt = { snapshot, key: Array.from(window.crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('') };
        localStorage.setItem(storageKey, JSON.stringify(attempt));
      }
      const order = await new OrderService().createOrder(cardItems, orderType, attempt.key);
      localStorage.setItem(storageKey, JSON.stringify({ ...attempt, orderId: order._id }));
      // A created order is not a paid order. Keep the basket until payment is confirmed.
      await openOrder(order);
    }
    catch { if (currentSession()) await sweetErrorHandling(new Error('Your order could not be placed. Please check availability and try again.')); }
    finally { pendingRef.current = false; setPending(false); }
  }
  return <><IconButton aria-label={t('basket.basket_count', { count: cardItems.length })} aria-controls={open ? 'basket-menu' : undefined} aria-haspopup="true" aria-expanded={open} onClick={event => setAnchorEl(event.currentTarget)}><Badge badgeContent={cardItems.length} color="secondary"><ShoppingCartOutlinedIcon /></Badge></IconButton>
    <Menu id="basket-menu" anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)} classes={{ paper: 'basket-paper', list: 'basket-menu-list' }}><Stack className="basket-frame">
      <Box className="basket-header"><div><h2>{t('basket.shopping_basket')}</h2><span className="basket-count">{t('basket.item_count', { count: cardItems.length })}</span></div><IconButton className="basket-close" aria-label={t('basket.close_basket')} onClick={() => setAnchorEl(null)}><CloseIcon fontSize="small" /></IconButton></Box>
      {!cardItems.length ? <div className="basket-empty"><LocalMallOutlinedIcon aria-hidden="true" /><strong>{t('basket.your_basket_is_empty')}</strong><p>{t('basket.find_something_delicious_to_add_to_your_basket')}</p><Button onClick={() => { setAnchorEl(null); history.push('/products'); }}>{t('basket.explore_the_menu')}</Button></div> : <><div className="basket-list-heading"><Button onClick={() => { onDeleteAll(); setOrderType(null); }} disabled={pending}>{t('basket.clear_all')}</Button></div><Box className="orders-main-wrapper"><Box className="orders-wrapper">{cardItems.map(item => <Box className="basket-info-box" key={`${item._id}:${item.variantId || ''}`}>
        {item.image ? <img className="product-img" src={`${serverApi}/${item.image.replace(/^\/+/, '')}`} alt={item.name} /> : <span className="product-img basket-image-placeholder" role="img" aria-label={t('basket.product_image_unavailable')}><LocalMallOutlinedIcon aria-hidden="true" /></span>}
        <Box className="basket-item-details"><div className="basket-item-heading"><strong className="product-name">{item.name}</strong><IconButton className="cancel-btn" aria-label={t('common.remove_product', { name: item.name })} disabled={pending} onClick={() => onDelete(item)}><DeleteOutlineIcon fontSize="small" /></IconButton></div>{[optionLabel(item.size), optionLabel(item.type)].filter(Boolean).length > 0 && <p className="basket-item-options">{[optionLabel(item.size), optionLabel(item.type)].filter(Boolean).join(' · ')}</p>}
        {!item.selectionVerified && <p className="basket-selection-warning">{t('basket.please_remove_this_item_and_select_its_options_again')} <Button onClick={() => { setAnchorEl(null); history.push(`/products/${item._id}`); }}>{t('basket.view_product')}</Button></p>}
        <div className="basket-item-bottom"><Box className="col-2"><button className="remove" type="button" aria-label={t('common.decrease_product', { name: item.name })} disabled={pending} onClick={() => onRemove(item)}>−</button><span>{item.quantity}</span><button className="add" type="button" aria-label={t('common.increase_product', { name: item.name })} disabled={pending || atStockLimit(item)} onClick={() => onAdd(item)}>+</button></Box><span className="product-price">{formatMoney((Math.round(item.price * 100) * item.quantity) / 100)}</span></div></Box>
      </Box>)}</Box></Box><div className="basket-order"><div className="basket-summary-row basket-total"><strong>{t('basket.estimated_total')}</strong><strong>{formatMoney(cents / 100)}</strong></div><fieldset className="basket-order-type" disabled={pending}><legend>{t('basket.order_type_question')}</legend><div className="basket-type-grid">{[OrderType.DINE_IN, OrderType.TAKEAWAY].map(type => <label className={`basket-type-option ${orderType === type ? 'is-selected' : ''}`} key={type}><input type="radio" name="basket-order-type" value={type} checked={orderType === type} onChange={() => setOrderType(type)} /><span className="basket-type-icon">{type === OrderType.DINE_IN ? <CoffeeOutlinedIcon aria-hidden="true" /> : <LocalMallOutlinedIcon aria-hidden="true" />}</span><span className="basket-type-copy"><strong>{t(type === OrderType.DINE_IN ? 'orders.dine_in' : 'orders.takeaway')}</strong><small>{t(type === OrderType.DINE_IN ? 'basket.dine_in_description' : 'basket.takeaway_description')}</small></span>{orderType === type && <CheckCircleIcon className="basket-type-check" aria-hidden="true" />}</label>)}</div>{!validOrderType && <p className="basket-type-hint">{t('basket.select_order_type')}</p>}</fieldset><p className="basket-order-note">{t('basket.final_prices_and_availability_are_confirmed_when_you_pl')}</p><Button variant="contained" fullWidth disabled={pending || needsSelection || !validOrderType} onClick={proceedOrderHandler}>{pending ? t('basket.placing_order') : t('basket.place_order')}</Button></div></>}
    </Stack></Menu></>;
}
