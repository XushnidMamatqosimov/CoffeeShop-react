import { useTranslation } from 'react-i18next';
import { useEffect, useLayoutEffect, useState } from 'react';
import { Redirect, Route, Switch, useLocation } from 'react-router-dom';
import HomeNavbar from './components/headers/HomeNavbar';
import OtherNavbar from './components/headers/OtherNavbar';
import Footer from './components/footer';
import AuthenticationModal from './components/auth';
import useBasket from './hooks/useBasket';
import { useGlobals } from './hooks/useGlobal';
import { useDispatch } from 'react-redux';
import { clearHomePersonalizedLikes } from './screen/homePage/slice';
import { clearPersonalizedLikes } from './screen/productsPage/slice';
import MemberService from './service/MemberService';
import i18n from '../lib/i18n';
import { sweetErrorHandling, sweetTopSuccessAlert } from '../lib/sweetAlert';
import HomePage from './screen/homePage';
import ProductsPage from './screen/productsPage';
import OrdersPage from './screen/ordersPage';
import UserPage from './screen/userPape';
import HelpPage from './screen/helpPage';
import '../css/navbar.css';

export default function App() {
  const { t } = useTranslation();
  const location = useLocation();
  const { authMember, authLoading, setAuthMember } = useGlobals();
  const dispatch = useDispatch();
  const { cardItems, onAdd, onRemove, onDelete, onDeleteAll } = useBasket();
  const [signupOpen, setSignupOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  useEffect(() => {
    const openSignIn = () => { setSignupOpen(false); setLoginOpen(true); };
    window.addEventListener('coffeeshop:signin', openSignIn);
    return () => window.removeEventListener('coffeeshop:signin', openSignIn);
  }, []);
  useLayoutEffect(() => {
    dispatch(clearHomePersonalizedLikes());
    dispatch(clearPersonalizedLikes());
  }, [dispatch, authMember?._id]);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const handleSignupClose = () => setSignupOpen(false);
  const handleLoginClose = () => setLoginOpen(false);
  const handleLogoutClick = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleCloseLogout = () => setAnchorEl(null);
  const handleLogoutRequest = async () => {
    try {
      const loggedOut = await new MemberService().logout();
      if (!loggedOut) throw new Error('Unable to sign out.');
      handleCloseLogout();
      setAuthMember(null);
      await sweetTopSuccessAlert(i18n.t('success.signed_out'), 1500);
    } catch (err) {
      sweetErrorHandling(err).then();
    }
  };
  const navbarProps = { cardItems, onAdd, onRemove, onDelete, onDeleteAll, setSignupOpen, setLoginOpen, anchorEl, handleLogoutClick, handleCloseLogout, handleLogoutRequest };

  return <div className="app-shell">
    {location.pathname === '/' ? <HomeNavbar {...navbarProps} /> : <OtherNavbar {...navbarProps} />}
    <Switch>
      <Route path="/products"><ProductsPage onAdd={onAdd} /></Route>
      <Route path="/orders" render={() => authLoading ? <main role="status">{t('common.loading')}</main> : authMember ? <OrdersPage /> : <Redirect to="/" />} />
      <Route path="/member-page" render={() => authLoading ? <main role="status">{t('common.loading')}</main> : authMember ? <UserPage /> : <Redirect to="/" />} />
      <Route path="/help"><HelpPage /></Route>
      <Route path="/"><HomePage onAdd={onAdd} /></Route>
    </Switch>
    <Footer />
    <AuthenticationModal signupOpen={signupOpen} loginOpen={loginOpen} handleSignupClose={handleSignupClose} handleLoginClose={handleLoginClose} switchMode={(signup) => { setSignupOpen(signup); setLoginOpen(!signup); }} />
  </div>;
}
