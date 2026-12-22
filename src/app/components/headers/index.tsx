import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import { Button, IconButton, Menu, MenuItem } from '@mui/material';
import { NavLink } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';
import { Member } from '../../../lib/types/member';
import { serverApi } from '../../../lib/config';
import Basket from './Basket';
import { OrderType } from '../../../lib/enums/orderEnum';
import LanguageSwitcher from './LanguageSwitcher';

export interface NavbarProps {
  orderType: OrderType | null;
  setOrderType: (type: OrderType | null) => void;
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

export default function Header(props: NavbarProps & { authMember: Member | null; profileImagePreview?: string }) {
  const { t } = useTranslation();
  const { authMember, anchorEl, handleLogoutClick, handleCloseLogout, handleLogoutRequest, setLoginOpen, setSignupOpen } = props;
  const [mobileOpen, setMobileOpen] = useState(false);
  const image = props.profileImagePreview || (authMember?.memberImage ? `${serverApi}/${authMember.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg');
  return <header className="site-header"><div className="site-header__inner navbar-container menu">
    <NavLink className="brand" to="/" exact aria-label={t('navigation.coffeeshop_home')}><img className="brand-logo" src="/img/coffeeshop-logo.svg" alt="CoffeeShop" /></NavLink>
    <nav id="main-navigation" className={`site-nav links ${mobileOpen ? 'site-nav--open' : ''}`} aria-label={t('navigation.main_navigation')} onClick={() => setMobileOpen(false)}>
      <NavLink className="hover-line" activeClassName="underline" exact to="/">{t('navigation.home')}</NavLink>
      <NavLink className="hover-line" activeClassName="underline" to="/products">{t('navigation.menu')}</NavLink>
      {authMember && <><NavLink className="hover-line" activeClassName="underline" to="/orders">{t('navigation.my_orders')}</NavLink><NavLink className="hover-line" activeClassName="underline" to="/member-page">{t('navigation.my_account')}</NavLink></>}
      <NavLink className="hover-line" activeClassName="underline" to="/help">{t('navigation.help')}</NavLink>
    </nav>
    <div className="header-auth"><LanguageSwitcher /><Basket orderType={props.orderType} setOrderType={props.setOrderType} cardItems={props.cardItems} onAdd={props.onAdd} onRemove={props.onRemove} onDelete={props.onDelete} onDeleteAll={props.onDeleteAll} />
      {!authMember ? <><Button className="login-button" onClick={() => setLoginOpen(true)}>{t('navigation.sign_in')}</Button><Button className="signup-button" variant="contained" onClick={() => setSignupOpen(true)}>{t('navigation.sign_up')}</Button></> : <>
        <IconButton aria-label={t('navigation.account_menu')} aria-controls={anchorEl ? 'account-menu' : undefined} aria-haspopup="true" aria-expanded={Boolean(anchorEl)} onClick={handleLogoutClick}><img className="user-avatar" src={image} alt={`${authMember.memberNick} profile`} /></IconButton>
        <Menu id="account-menu" anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseLogout}><MenuItem onClick={handleLogoutRequest}>{t('navigation.sign_out')}</MenuItem></Menu>
      </>}
    </div>
    <IconButton className="mobile-menu-toggle" aria-label={mobileOpen ? t('navigation.close_navigation') : t('navigation.open_navigation')} aria-expanded={mobileOpen} aria-controls="main-navigation" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <CloseIcon /> : <MenuIcon />}</IconButton>
  </div></header>;
}
