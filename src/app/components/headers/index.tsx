import { Button, IconButton, Menu, MenuItem } from '@mui/material';
import { NavLink } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';
import { Member } from '../../../lib/types/member';
import { serverApi } from '../../../lib/config';
import Basket from './Basket';

export interface NavbarProps {
  cardItems: CardItem[];
  onAdd: (item: CardItem) => void;
  onRemove: (item: CardItem) => void;
  onDelete: (item: CardItem) => void;
  onDeleteAll: () => void;
  setSignupOpen: (isOpen: boolean) => void;
  setLoginOpen: (isOpen: boolean) => void;
  anchorEl: HTMLElement | null;
  handleLogoutClick: (event: React.MouseEvent<HTMLElement>) => void;
  handleCloseLogout: () => void;
  handleLogoutRequest: () => void;
}

export default function Header(props: NavbarProps & { authMember: Member | null }) {
  const { authMember, anchorEl, handleLogoutClick, handleCloseLogout, handleLogoutRequest, setLoginOpen, setSignupOpen } = props;
  const image = authMember?.memberImage ? `${serverApi}/${authMember.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg';
  return <header className="site-header"><div className="site-header__inner navbar-container menu">
    <NavLink className="brand" to="/" exact aria-label="CoffeeShop bosh sahifa"><img className="brand-logo" src="/img/coffeeshop-logo.svg" alt="CoffeeShop" /></NavLink>
    <nav className="site-nav links" aria-label="Asosiy navigatsiya">
      <NavLink className="hover-line" activeClassName="underline" exact to="/">Bosh sahifa</NavLink>
      <NavLink className="hover-line" activeClassName="underline" to="/products">Mahsulotlar</NavLink>
      {authMember && <><NavLink className="hover-line" activeClassName="underline" to="/orders">Buyurtmalar</NavLink><NavLink className="hover-line" activeClassName="underline" to="/member-page">Mening profilim</NavLink></>}
      <NavLink className="hover-line" activeClassName="underline" to="/help">Yordam</NavLink>
    </nav>
    <div className="header-auth"><Basket cardItems={props.cardItems} onAdd={props.onAdd} onRemove={props.onRemove} onDelete={props.onDelete} onDeleteAll={props.onDeleteAll} />
      {!authMember ? <><Button className="login-button" onClick={() => setLoginOpen(true)}>Kirish</Button><Button className="signup-button" variant="contained" onClick={() => setSignupOpen(true)}>Ro‘yxatdan o‘tish</Button></> : <>
        <IconButton aria-label="Hisob menyusi" aria-controls={anchorEl ? 'account-menu' : undefined} aria-haspopup="true" aria-expanded={Boolean(anchorEl)} onClick={handleLogoutClick}><img className="user-avatar" src={image} alt={`${authMember.memberNick} profili`} /></IconButton>
        <Menu id="account-menu" anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseLogout}><MenuItem onClick={handleLogoutRequest}>Chiqish</MenuItem></Menu>
      </>}
    </div>
  </div></header>;
}
