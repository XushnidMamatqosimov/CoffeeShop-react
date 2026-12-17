import { useState } from 'react';
import { Badge, Box, Button, IconButton, Menu, Stack } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useHistory } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';
import { serverApi } from '../../../lib/config';
import { optionLabel } from '../../../lib/productOptions';
import { sweetErrorHandling } from '../../../lib/sweetAlert';
import { useGlobals } from '../../hooks/useGlobal';
import OrderService from '../../service/OrderService';
export interface BasketProps { cardItems: CardItem[]; onAdd: (item: CardItem) => void; onRemove: (item: CardItem) => void; onDelete: (item: CardItem) => void; onDeleteAll: () => void }
export default function Basket({ cardItems, onAdd, onRemove, onDelete, onDeleteAll }: BasketProps) {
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
  return <><IconButton aria-label={`Shopping Basket, ${cardItems.length} items`} aria-controls={open ? 'basket-menu' : undefined} aria-haspopup="true" aria-expanded={open} onClick={event => setAnchorEl(event.currentTarget)}><Badge badgeContent={cardItems.length} color="secondary"><ShoppingCartOutlinedIcon /></Badge></IconButton>
    <Menu id="basket-menu" anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)} slotProps={{ paper: { sx: { width: 380, maxWidth: 'calc(100vw - 32px)', maxHeight: '80vh' } } }}><Stack className="basket-frame">
      <Box className="all-check-box"><strong>Shopping Basket</strong>{!!cardItems.length && <Button onClick={onDeleteAll} disabled={pending}>Clear</Button>}</Box>
      {!cardItems.length ? <p>Your basket is empty.</p> : <><Box className="orders-main-wrapper"><Box className="orders-wrapper">{cardItems.map(item => <Box className="basket-info-box" key={`${item._id}:${item.variantId || ''}`}>
        {item.image ? <img className="product-img" src={`${serverApi}/${item.image.replace(/^\/+/, '')}`} alt={item.name} /> : <span className="product-img" aria-label="Product image unavailable" />}
        <Box><strong className="product-name">{item.name}</strong><p>{[optionLabel(item.size), optionLabel(item.type)].filter(Boolean).join(' · ')}</p><p className="product-price">${item.price.toFixed(2)} × {item.quantity}</p>{!item.selectionVerified && <p>Please remove this item and select its options again. <Button onClick={() => { setAnchorEl(null); history.push(`/products/${item._id}`); }}>View product</Button></p>}
        <Box className="col-2"><button className="remove" type="button" aria-label={`Decrease ${item.name} quantity`} disabled={pending} onClick={() => onRemove(item)}>−</button><span>{item.quantity}</span><button className="add" type="button" aria-label={`Increase ${item.name} quantity`} disabled={pending || atStockLimit(item)} onClick={() => onAdd(item)}>+</button><IconButton className="cancel-btn" aria-label={`Remove ${item.name}`} disabled={pending} onClick={() => onDelete(item)}><DeleteOutlineIcon fontSize="small" /></IconButton></Box></Box>
      </Box>)}</Box></Box><div className="basket-order"><p>Subtotal: ${(cents / 100).toFixed(2)}</p><p>Delivery: ${(shipping / 100).toFixed(2)}</p><p><strong>Estimated total: ${((cents + shipping) / 100).toFixed(2)}</strong></p><p>Final prices and availability are confirmed when you place your order.</p><Button variant="contained" fullWidth disabled={pending || needsSelection} onClick={proceedOrderHandler}>{pending ? 'Placing order...' : 'Place Order'}</Button></div></>}
    </Stack></Menu></>;
}
