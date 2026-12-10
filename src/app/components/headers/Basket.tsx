import { useState } from 'react';
import { Badge, Box, Button, IconButton, Menu, Stack } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useHistory } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';
import { serverApi } from '../../../lib/config';
import { sweetErrorHandling } from '../../../lib/sweetAlert';
import { useGlobals } from '../../hooks/useGlobal';
import OrderService from '../../service/OrderService';

export interface BasketProps {
  cardItems: CardItem[];
  onAdd: (item: CardItem) => void;
  onRemove: (item: CardItem) => void;
  onDelete: (item: CardItem) => void;
  onDeleteAll: () => void;
}

export default function Basket({ cardItems, onAdd, onRemove, onDelete, onDeleteAll }: BasketProps) {
  const { authMember, setOrderBuilder } = useGlobals();
  const history = useHistory();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);
  const itemsPrice = cardItems.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const shippingCost = itemsPrice < 100 ? 5 : 0;
  const totalPrice = (itemsPrice + shippingCost).toFixed(1);

  async function proceedOrderHandler() {
    try {
      setAnchorEl(null);
      if (!authMember) throw new Error('You are not authenticated');
      await new OrderService().createOrder(cardItems);
      onDeleteAll();
      setOrderBuilder(new Date());
      history.push('/orders');
    } catch (err) {
      sweetErrorHandling(err).then();
    }
  }

  return <>
    <IconButton aria-label={`Savatcha, ${cardItems.length} mahsulot`} aria-controls={open ? 'basket-menu' : undefined} aria-haspopup="true" aria-expanded={open} onClick={(event) => setAnchorEl(event.currentTarget)}>
      <Badge badgeContent={cardItems.length} color="secondary"><ShoppingCartOutlinedIcon /></Badge>
    </IconButton>
    <Menu id="basket-menu" anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)} slotProps={{ paper: { sx: { width: 380, maxWidth: 'calc(100vw - 32px)', maxHeight: '80vh' } } }}>
      <Stack className="basket-frame">
        <Box className="all-check-box"><strong>Savatcha</strong>{cardItems.length > 0 && <Button onClick={onDeleteAll}>Tozalash</Button>}</Box>
        {cardItems.length === 0 ? <p>Savatcha bo‘sh.</p> : <>
          <Box className="orders-main-wrapper"><Box className="orders-wrapper">{cardItems.map((item) => <Box className="basket-info-box" key={item._id}>
            <img className="product-img" src={`${serverApi}/${item.image.replace(/^\/+/, '')}`} alt={item.name} />
            <Box><strong className="product-name">{item.name}</strong><p className="product-price">${item.price} × {item.quantity}</p><Box className="col-2"><button className="remove" type="button" aria-label={`${item.name} miqdorini kamaytirish`} onClick={() => onRemove(item)}>−</button><span>{item.quantity}</span><button className="add" type="button" aria-label={`${item.name} miqdorini oshirish`} onClick={() => onAdd(item)}>+</button><IconButton className="cancel-btn" aria-label={`${item.name}ni o‘chirish`} onClick={() => onDelete(item)}><DeleteOutlineIcon fontSize="small" /></IconButton></Box></Box>
          </Box>)}</Box></Box>
          <div className="basket-order"><p className="price">Mahsulotlar: ${itemsPrice.toFixed(1)}</p><p>Yetkazish: ${shippingCost.toFixed(1)}</p><p><strong>Jami: ${totalPrice}</strong></p><Button variant="contained" fullWidth onClick={proceedOrderHandler}>Buyurtma berish</Button></div>
        </>}
      </Stack>
    </Menu>
  </>;
}
