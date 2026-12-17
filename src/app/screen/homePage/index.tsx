import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Dispatch } from '@reduxjs/toolkit';
import { Product } from '../../../lib/types/product';
import { Member } from '../../../lib/types/member';
import ProductService from '../../service/ProductService';
import MemberService from '../../service/MemberService';
import { setNewDishes, setPopularDishes, setTopUsers } from './slice';
import Statistics from './Statistics';
import PopularDishes from './PopularDishes';
import NewDishes from './NewDishes';
import Advertisement from './Advertisement';
import ActiveUsers from './ActiveUsers';
import Events from './Events';
import { CardItem } from '../../../lib/types/search';
import Brands from './Brands';
import { useGlobals } from '../../hooks/useGlobal';
import '../../../css/home.css';

const actionDishpatch = (dispatch: Dispatch) => ({
  setPopularDishes: (data: Product[]) => dispatch(setPopularDishes(data)),
  setNewDishes: (data: Product[]) => dispatch(setNewDishes(data)),
  setTopUsers: (data: Member[]) => dispatch(setTopUsers(data)),
});

export default function HomePage({ onAdd }: { onAdd?: (item: CardItem) => void }) {
  const { authMember } = useGlobals();
  const [status, setStatus] = useState({ popular: 'loading', newMenu: 'loading', customers: 'loading' });
  const dispatchRef = useRef(useDispatch());

  useEffect(() => {
    let current = true;
    const { setPopularDishes, setNewDishes, setTopUsers } = actionDishpatch(dispatchRef.current);
    setPopularDishes([]); setNewDishes([]); setTopUsers([]);
    setStatus({ popular: 'loading', newMenu: 'loading', customers: 'loading' });
    const product = new ProductService();
    product.getProducts({ page: 1, limit: 4, order: 'productViews' })
      .then((data: Product[]) => { if (current) { setPopularDishes(data); setStatus(previous => ({ ...previous, popular: 'ready' })); } })
      .catch(() => { if (current) setStatus(previous => ({ ...previous, popular: 'error' })); });
    product.getProducts({ page: 1, limit: 4, order: 'createdAt' })
      .then((data: Product[]) => { if (current) { setNewDishes(data); setStatus(previous => ({ ...previous, newMenu: 'ready' })); } })
      .catch(() => { if (current) setStatus(previous => ({ ...previous, newMenu: 'error' })); });
    new MemberService().getTopUsers()
      .then((data: Member[]) => { if (current) { setTopUsers(data); setStatus(previous => ({ ...previous, customers: 'ready' })); } })
      .catch(() => { if (current) setStatus(previous => ({ ...previous, customers: 'error' })); });
    return () => { current = false; };
  }, [authMember?._id]);

  return <div className="coffee-page homepage" id="top">
    <a className="skip-link" href="#main">Skip to main content</a>
    <main id="main">
      <Statistics />
      <PopularDishes onAdd={onAdd} status={status.popular} />
      <NewDishes onAdd={onAdd} status={status.newMenu} />
      <Advertisement />
      <ActiveUsers status={status.customers} />
      <Events />
      <Brands />
    </main>
  </div>;
}
