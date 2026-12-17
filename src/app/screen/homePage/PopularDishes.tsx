import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import { serverApi } from '../../../lib/config';
import { optionLabel } from '../../../lib/productOptions';
import { Product } from '../../../lib/types/product';
import type { RootState } from '../../store';
import { BEST_SELLER_IDS } from './bestSellers';

function sizesFor(product: Product): string[] {
  const sizes = product.availableSizes?.length
    ? product.availableSizes
    : product.productVariants?.length
      ? product.productVariants.filter(option => option.variantAvailable).map(option => option.variantSize).filter((size): size is string => !!size)
      : product.productSize ? [product.productSize] : [];
  return Array.from(new Set(sizes)).map(optionLabel);
}

export default function PopularDishes({ status = 'ready' }: { status?: string }) {
  const products = useSelector((state: RootState) => state.homePage.popularDishes);
  return <section className="home-section favorites-section" id="menu" aria-labelledby="popular-title"><div className="home-container">
    <div className="home-section-heading"><div><p className="home-eyebrow">CUSTOMER FAVORITES</p><h2 id="popular-title">Best Seller<span className="heading-dot">.</span></h2><p>Discover a few of our favorite coffee moments.</p></div><Link className="home-section-link" to="/products">View the menu <span aria-hidden="true">↗</span></Link></div>
    {status === 'loading' ? <p className="home-empty" role="status">Loading products...</p> : status === 'error' ? <p className="home-empty" role="alert">Unable to load products. Please try again.</p> : <>
      {products.length < BEST_SELLER_IDS.length && <p className="home-empty">Some featured products are currently unavailable.</p>}
      <div className="best-seller-grid">{products.map(product => {
        const image = product.productImages?.[0];
        const sizes = sizesFor(product);
        const prices = new Set((product.productVariants || []).filter(option => option.variantAvailable).map(option => option.variantPrice));
        return <Link className="best-seller-card" to={`/products/${product._id}`} key={product._id}>
          <span className="best-seller-description">{product.productDesc || ' '}</span>
          <span className="best-seller-image">{image ? <img src={`${serverApi.replace(/\/+$/, '')}/${image.replace(/^\/+/, '')}`} alt="" loading="lazy" /> : <CoffeeOutlinedIcon aria-label="Product image unavailable" />}</span>
          <span className="best-seller-details"><span className="best-seller-name-price"><span className="best-seller-name">{product.productName.trim()}</span><span className="best-seller-price">{prices.size > 1 && <small>From </small>}${product.productPrice.toFixed(2)}</span></span>{sizes.length > 0 && <span className="best-seller-sizes">{sizes.join(' · ')}</span>}</span>
        </Link>;
      })}</div>
    </>}
  </div></section>;
}
