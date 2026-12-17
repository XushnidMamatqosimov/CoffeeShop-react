import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { CardItem } from '../../../lib/types/search';
import { rethrieveNewDishes } from './selector';
import ProductCard from './ProductCard';
export default function NewDishes({ onAdd, status = 'ready' }: { onAdd?: (item: CardItem) => void; status?: string }) {
  const products = useSelector(rethrieveNewDishes);
  return <section className="home-section new-menu-section" aria-labelledby="fresh-title"><div className="home-container"><div className="home-section-heading"><div><p className="home-eyebrow">FRESHLY INTRODUCED</p><h2 id="fresh-title">New Menu<span className="heading-dot">.</span></h2><p>Explore the latest additions to our coffee collection.</p></div><Link className="home-section-link" to="/products">View Full Menu <span aria-hidden="true">↗</span></Link></div><div className="home-product-grid">{status === 'loading' ? <p className="home-empty" role="status">Loading products...</p> : status === 'error' ? <p className="home-empty" role="alert">Unable to load products. Please try again.</p> : products.length ? products.map(product => <ProductCard key={product._id} product={product} onAdd={onAdd} />) : <p className="home-empty">No new products available right now.</p>}</div></div></section>;
}
