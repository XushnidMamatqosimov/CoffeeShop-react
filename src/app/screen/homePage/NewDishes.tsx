import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';
import { rethrieveNewDishes } from './selector';
import ProductCard from './ProductCard';
export default function NewDishes({ onAdd, status = 'ready' }: { onAdd?: (item: CardItem) => void; status?: string }) {
  const { t } = useTranslation();
  const products = useSelector(rethrieveNewDishes);
  return <section className="home-section new-menu-section" aria-labelledby="fresh-title"><div className="home-container"><div className="home-section-heading"><div><p className="home-eyebrow">{t('home.freshly_introduced')}</p><h2 id="fresh-title">{t('home.new_menu')}<span className="heading-dot">.</span></h2><p>{t('home.explore_the_latest_additions_to_our_coffee_collection')}</p></div><Link className="home-section-link" to="/products">{t('home.view_full_menu')} <span aria-hidden="true">↗</span></Link></div><div className="home-product-grid">{status === 'loading' ? <p className="home-empty" role="status">{t('home.loading_products')}</p> : status === 'error' ? <p className="home-empty" role="alert">{t('home.unable_to_load_products_please_try_again')}</p> : products.length ? products.map(product => <ProductCard key={product._id} product={product} onAdd={onAdd} />) : <p className="home-empty">{t('home.no_new_products_available_right_now')}</p>}</div></div></section>;
}
