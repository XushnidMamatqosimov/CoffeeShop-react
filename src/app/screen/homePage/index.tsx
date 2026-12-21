import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useStore } from 'react-redux';
import { Dispatch } from '@reduxjs/toolkit';
import { Product } from '../../../lib/types/product';
import { Member } from '../../../lib/types/member';
import ProductService from '../../service/ProductService';
import { getBestSellers } from './bestSellers';
import MemberService, { getAuthSessionVersion } from '../../service/MemberService';
import { setNewDishes, setPopularDishes, setTopUsers, syncHomeEngagement } from './slice';
import { beginEngagementRead, recordFetchedEngagement } from '../productsPage/slice';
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
import type { RootState } from '../../store';
import { mergeConfirmedEngagement } from '../productsPage/engagement';

const actionDishpatch = (dispatch: Dispatch) => ({
  setPopularDishes: (data: Product[]) => dispatch(setPopularDishes(data)),
  setNewDishes: (data: Product[]) => dispatch(setNewDishes(data)),
  setTopUsers: (data: Member[]) => dispatch(setTopUsers(data)),
});

export default function HomePage({ onAdd }: { onAdd?: (item: CardItem) => void }) {
  const { t } = useTranslation();
  const { authMember, authLoading } = useGlobals();
  const signedIn = !!authMember;
  const [status, setStatus] = useState({ popular: 'loading', newMenu: 'loading', customers: 'loading' });
  const dispatchRef = useRef(useDispatch());
  const store = useStore<RootState>();

  useEffect(() => {
    if (authLoading) return;
    let current = true;
    const sessionVersion = getAuthSessionVersion();
    const active = () => current && getAuthSessionVersion() === sessionVersion;
    const begin = () => { dispatchRef.current(beginEngagementRead()); return store.getState().productsPage.engagementRevision; };
    const publish = (data: Product[], startedAt: number) => {
      const products = data.map(product => {
        const merged = mergeConfirmedEngagement(product, store.getState(), startedAt, sessionVersion);
        return signedIn ? merged : { ...merged, isLiked: false };
      });
      dispatchRef.current(recordFetchedEngagement({ products, startedAt, sessionVersion }));
      dispatchRef.current(syncHomeEngagement(products));
      return products;
    };
    const { setPopularDishes, setNewDishes, setTopUsers } = actionDishpatch(dispatchRef.current);
    setPopularDishes([]); setNewDishes([]); setTopUsers([]);
    setStatus({ popular: 'loading', newMenu: 'loading', customers: 'loading' });
    const product = new ProductService(store.getState().productsPage.engagementDataVersion);
    const popularStartedAt = begin();
    getBestSellers(product)
      .then((data: Product[]) => { if (active()) { setPopularDishes(publish(data, popularStartedAt)); setStatus(previous => ({ ...previous, popular: 'ready' })); } })
      .catch(() => { if (active()) setStatus(previous => ({ ...previous, popular: 'error' })); });
    const newStartedAt = begin();
    product.getProducts({ page: 1, limit: 4, order: 'createdAt' })
      .then((data: Product[]) => { if (active()) { setNewDishes(publish(data, newStartedAt)); setStatus(previous => ({ ...previous, newMenu: 'ready' })); } })
      .catch(() => { if (active()) setStatus(previous => ({ ...previous, newMenu: 'error' })); });
    new MemberService().getTopUsers()
      .then((data: Member[]) => { if (active()) { setTopUsers(data); setStatus(previous => ({ ...previous, customers: 'ready' })); } })
      .catch(() => { if (active()) setStatus(previous => ({ ...previous, customers: 'error' })); });
    return () => { current = false; };
  }, [authMember?._id, authLoading, signedIn, store]);

  return <div className="coffee-page homepage" id="top">
    <a className="skip-link" href="#main">{t('home.skip_to_main_content')}</a>
    <main id="main">
      <Statistics />
      <PopularDishes status={status.popular} />
      <NewDishes onAdd={onAdd} status={status.newMenu} />
      <Advertisement />
      <ActiveUsers status={status.customers} />
      <Events />
      <Brands />
    </main>
  </div>;
}
