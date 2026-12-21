import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import useProductLike from '../../hooks/useProductLike';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import { formatMoney } from '../../../lib/i18n';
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

function LikeButton({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { toggle, pending, error, isLiked } = useProductLike(product);
  return <><button className="best-seller-like" type="button" disabled={pending} onClick={toggle} aria-pressed={isLiked} aria-label={t(isLiked ? 'common.unlike_product' : 'common.like_product', { name: product.productName.trim() })}>{isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}</button>{error && <span role="alert">{error}</span>}</>;
}

export default function PopularDishes({ status = 'ready' }: { status?: string }) {
  const { t } = useTranslation();
  const products = useSelector((state: RootState) => state.homePage.popularDishes);
  return <section className="home-section favorites-section" id="menu" aria-labelledby="popular-title"><div className="home-container">
    <div className="home-section-heading"><div><p className="home-eyebrow">{t('home.customer_favorites')}</p><h2 id="popular-title">{t('home.best_seller')}<span className="heading-dot">.</span></h2><p>{t('home.discover_a_few_of_our_favorite_coffee_moments')}</p></div><Link className="home-section-link" to="/products">{t('home.view_the_menu')} <span aria-hidden="true">↗</span></Link></div>
    {status === 'loading' ? <p className="home-empty" role="status">{t('home.loading_products')}</p> : status === 'error' ? <p className="home-empty" role="alert">{t('home.unable_to_load_products_please_try_again')}</p> : <>
      {products.length < BEST_SELLER_IDS.length && <p className="home-empty">{t('home.some_featured_products_are_currently_unavailable')}</p>}
      <div className="best-seller-grid">{products.map(product => {
        const image = product.productImages?.[0];
        const sizes = sizesFor(product);
        const prices = new Set((product.productVariants || []).filter(option => option.variantAvailable).map(option => option.variantPrice));
        return <article className="best-seller-item" key={product._id}><Link className="best-seller-card" to={`/products/${product._id}`}>
          <span className="best-seller-description">{product.productDesc || ' '}</span>
          <span className="best-seller-image">{image ? <img src={`${serverApi.replace(/\/+$/, '')}/${image.replace(/^\/+/, '')}`} alt="" loading="lazy" /> : <CoffeeOutlinedIcon aria-label={t('home.product_image_unavailable')} />}</span>
          <span className="best-seller-details"><span className="best-seller-name-price"><span className="best-seller-name">{product.productName.trim()}</span><span className="best-seller-price">{prices.size > 1 && <small>{t('home.from')} </small>}{formatMoney(product.productPrice)}</span></span>{sizes.length > 0 && <span className="best-seller-sizes">{sizes.join(' · ')}</span>}</span>
        </Link><LikeButton product={product} /></article>;
      })}</div>
    </>}
  </div></section>;
}
