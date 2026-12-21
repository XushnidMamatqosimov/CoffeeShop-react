import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Badge, Box, Button, IconButton, Menu, Stack } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CloseIcon from '@mui/icons-material/Close';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import { useHistory } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';
import { formatMoney } from '../../../lib/i18n';
import { serverApi } from '../../../lib/config';
import { optionLabel } from '../../../lib/productOptions';
import { sweetErrorHandling } from '../../../lib/sweetAlert';
import { useGlobals } from '../../hooks/useGlobal';
import OrderService from '../../service/OrderService';
export interface BasketProps { cardItems: CardItem[]; onAdd: (item: CardItem) => void; onRemove: (item: CardItem) => void; onDelete: (item: CardItem) => void; onDeleteAll: () => void }
export default function Basket({ cardItems, onAdd, onRemove, onDelete, onDeleteAll }: BasketProps) {
  const { t } = useTranslation();
  const { authMember, setOrderBuilder } = useGlobals();
  const history = useHistory();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [pending, setPending] = useState(false);
  const open = Boolean(anchorEl);
  const cents = cardItems.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0);
  const shipping = cents < 10000 ? 500 : 0;
  const needsSelection = cardItems.some(item => !item.selectionVerified);
  const atStockLimit = (item: CardItem) => item.stockLimit !== undefined && cardItems.filter(line => item.stockKey && line.stockKey === item.stockKey).reduce((sum, line) => sum + line.quantity, 0) >= item.stockLimit;
  async function proceedOrderHandler() {
    if (pending || !cardItems.length || needsSelection) return;
    if (!authMember) { await sweetErrorHandling(new Error('Please sign in to place an order.')); return; }
    setPending(true);
    try { await new OrderService().createOrder(cardItems); onDeleteAll(); setAnchorEl(null); setOrderBuilder(new Date()); history.push('/orders'); }
    catch { await sweetErrorHandling(new Error('Your order could not be placed. Please check availability and try again.')); }
    finally { setPending(false); }
  }
  return <><IconButton aria-label={t('basket.basket_count', { count: cardItems.length })} aria-controls={open ? 'basket-menu' : undefined} aria-haspopup="true" aria-expanded={open} onClick={event => setAnchorEl(event.currentTarget)}><Badge badgeContent={cardItems.length} color="secondary"><ShoppingCartOutlinedIcon /></Badge></IconButton>
    <Menu id="basket-menu" anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)} classes={{ paper: 'basket-paper', list: 'basket-menu-list' }}><Stack className="basket-frame">
      <Box className="basket-header"><div><span className="basket-eyebrow">{t('basket.your_selection')}</span><h2>{t('basket.shopping_basket')}</h2><span className="basket-count">{t('basket.item_count', { count: cardItems.length })}</span></div><IconButton className="basket-close" aria-label={t('basket.close_basket')} onClick={() => setAnchorEl(null)}><CloseIcon fontSize="small" /></IconButton></Box>
      {!cardItems.length ? <div className="basket-empty"><LocalMallOutlinedIcon aria-hidden="true" /><strong>{t('basket.your_basket_is_empty')}</strong><p>{t('basket.find_something_delicious_to_add_to_your_basket')}</p><Button onClick={() => { setAnchorEl(null); history.push('/products'); }}>{t('basket.explore_the_menu')}</Button></div> : <><div className="basket-list-heading"><span>{t('basket.your_items')}</span><Button onClick={onDeleteAll} disabled={pending}>{t('basket.clear_all')}</Button></div><Box className="orders-main-wrapper"><Box className="orders-wrapper">{cardItems.map(item => <Box className="basket-info-box" key={`${item._id}:${item.variantId || ''}`}>
        {item.image ? <img className="product-img" src={`${serverApi}/${item.image.replace(/^\/+/, '')}`} alt={item.name} /> : <span className="product-img basket-image-placeholder" role="img" aria-label={t('basket.product_image_unavailable')}><LocalMallOutlinedIcon aria-hidden="true" /></span>}
        <Box className="basket-item-details"><div className="basket-item-heading"><strong className="product-name">{item.name}</strong><IconButton className="cancel-btn" aria-label={t('common.remove_product', { name: item.name })} disabled={pending} onClick={() => onDelete(item)}><DeleteOutlineIcon fontSize="small" /></IconButton></div>{[optionLabel(item.size), optionLabel(item.type)].filter(Boolean).length > 0 && <p className="basket-item-options">{[optionLabel(item.size), optionLabel(item.type)].filter(Boolean).join(' · ')}</p>}
        {!item.selectionVerified && <p className="basket-selection-warning">{t('basket.please_remove_this_item_and_select_its_options_again')} <Button onClick={() => { setAnchorEl(null); history.push(`/products/${item._id}`); }}>{t('basket.view_product')}</Button></p>}
        <div className="basket-item-bottom"><Box className="col-2"><button className="remove" type="button" aria-label={t('common.decrease_product', { name: item.name })} disabled={pending} onClick={() => onRemove(item)}>−</button><span>{item.quantity}</span><button className="add" type="button" aria-label={t('common.increase_product', { name: item.name })} disabled={pending || atStockLimit(item)} onClick={() => onAdd(item)}>+</button></Box><span className="product-price">{formatMoney(item.price)} <span>× {item.quantity}</span></span></div></Box>
      </Box>)}</Box></Box><div className="basket-order"><div className="basket-summary-row"><span>{t('basket.subtotal')}</span><span>{formatMoney(cents / 100)}</span></div><div className="basket-summary-row"><span>{t('basket.delivery')}</span><span>{formatMoney(shipping / 100)}</span></div><div className="basket-summary-row basket-total"><strong>{t('basket.estimated_total')}</strong><strong>{formatMoney((cents + shipping) / 100)}</strong></div><p className="basket-order-note">{t('basket.final_prices_and_availability_are_confirmed_when_you_pl')}</p><Button variant="contained" fullWidth disabled={pending || needsSelection} onClick={proceedOrderHandler}>{pending ? t('basket.placing_order') : t('basket.place_order')}</Button></div></>}
    </Stack></Menu></>;
}
