import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { Dispatch } from '@reduxjs/toolkit';
import { ProductCollection } from '../../../lib/enums/productEnum';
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
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import '../../../css/home.css';

const actionDishpatch = (dispatch: Dispatch) => ({
  setPopularDishes: (data: Product[]) => dispatch(setPopularDishes(data)),
  setNewDishes: (data: Product[]) => dispatch(setNewDishes(data)),
  setTopUsers: (data: Member[]) => dispatch(setTopUsers(data)),
});

export default function HomePage() {
  const dispatchRef = useRef(useDispatch());

  useEffect(() => {
    const { setPopularDishes, setNewDishes, setTopUsers } = actionDishpatch(dispatchRef.current);
    const product = new ProductService();
    product.getProducts({ page: 1, limit: 4, order: 'productViews', productCollection: ProductCollection.COFFEE })
      .then((data: Product[]) => setPopularDishes(data))
      .catch(() => { /* ProductService reports a sanitized failure. */ });
    product.getProducts({ page: 1, limit: 4, order: 'createdAt', productCollection: ProductCollection.COFFEE })
      .then((data: Product[]) => setNewDishes(data))
      .catch(() => { /* ProductService reports a sanitized failure. */ });
    new MemberService().getTopUsers()
      .then((data: Member[]) => setTopUsers(data))
      .catch(() => { /* MemberService reports a sanitized failure. */ });
  }, []);

  return <div className="coffee-page homepage" id="top">
    <a className="skip-link" href="#main">Asosiy tarkibga o‘tish</a>
    <main id="main">
      <Statistics />
      <PopularDishes />
      <NewDishes />
      <Advertisement />
      <ActiveUsers />
      <Events />
      <section className="about-section" id="about" aria-labelledby="about-title">
        <div className="about-section__mark"><SpaOutlinedIcon fontSize="large" /></div>
        <div><p className="eyebrow"><span aria-hidden="true" /> BIZ HAQIMIZDA</p><h2 id="about-title">Qahva — kichik lahzalardagi <em>katta zavq.</em></h2></div>
        <p>CoffeeShop — sevimli ta’mlaringizni topish va kunning oddiy lahzalaridan zavqlanish uchun joy.</p>
      </section>
    </main>
  </div>;
}
