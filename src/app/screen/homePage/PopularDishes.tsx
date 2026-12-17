import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';
import type { RootState } from '../../store';
import ProductCard from './ProductCard';
export default function PopularDishes({ onAdd, status = 'ready' }: { onAdd?: (item: CardItem) => void; status?: string }) {
  const products = useSelector((state: RootState) => state.homePage.popularDishes);
  return <section className="home-section favorites-section" id="menu" aria-labelledby="popular-title"><div className="home-container">
    <div className="home-section-heading"><div><p className="home-eyebrow">CUSTOMER FAVORITES</p><h2 id="popular-title">Best Seller<span className="heading-dot">.</span></h2><p>Discover the favorites our coffee community keeps coming back to.</p></div><div className="home-heading-aside"><span>Most viewed favorites</span><Link to="/products">View the menu <span aria-hidden="true">↗</span></Link></div></div>
    <div className="home-product-grid">{status === 'loading' ? <p className="home-empty" role="status">Loading products...</p> : status === 'error' ? <p className="home-empty" role="alert">Unable to load products. Please try again.</p> : products.length ? products.map(product => <ProductCard key={product._id} product={product} onAdd={onAdd} />) : <p className="home-empty">No popular products available right now.</p>}</div>
  </div></section>;
}
