import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import AddIcon from '@mui/icons-material/Add';
import { Product } from '../../../lib/types/product';
import { CardItem } from '../../../lib/types/search';
import { basketItem, optionLabel, optionOrderable } from '../../../lib/productOptions';
import { formatMoney } from '../../../lib/i18n';
import { serverApi } from '../../../lib/config';
import useProductLike from '../../hooks/useProductLike';

export default function ProductCard({ product, onAdd }: { product: Product; onAdd?: (item: CardItem) => void }) {
  const { t } = useTranslation();
  const history = useHistory();
  const { toggle: like, pending, error, isLiked } = useProductLike(product);
  const [imageFailed, setImageFailed] = useState(false);
  const variants = product.productVariants || [];
  const available = variants.filter(v => optionOrderable(product, v));
  const inStock = variants.length ? available.length > 0 : product.productCount > 0;
  const image = product.productImages?.[0];
  const add = () => { if (available.length === 1 && onAdd) onAdd(basketItem(product, available[0])); else if (!variants.length && product.productCount > 0 && onAdd) onAdd(basketItem(product)); else history.push(`/products/${product._id}`); };
  return <article className="home-product-card"><div className="home-product-image">
    <Link to={`/products/${product._id}`} aria-label={t('common.view_product', { name: product.productName })}>
      {image && !imageFailed ? <img src={`${serverApi}/${image.replace(/^\/+/, '')}`} alt={product.productName} loading="lazy" onError={() => setImageFailed(true)} /> : <span className="home-product-placeholder"><CoffeeOutlinedIcon aria-hidden="true" /><span>{t('home.image_unavailable')}</span></span>}
    </Link>
    <button className="home-like" type="button" onClick={like} disabled={pending} aria-pressed={isLiked} aria-label={t(isLiked ? 'common.unlike_product' : 'common.like_product', { name: product.productName })}>{isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}</button>
  </div><div className="home-product-copy"><p className="home-product-category">{optionLabel(product.productCollection)}</p><div className="home-product-title"><h3><Link to={`/products/${product._id}`}>{product.productName}</Link></h3><strong>{formatMoney(product.productPrice)}</strong></div>
    <div className="home-product-meta"><span className={inStock ? 'home-stock' : 'home-out'}>{inStock ? t('home.in_stock') : t('home.out_of_stock')}</span><span><VisibilityOutlinedIcon aria-hidden="true" /> {product.productViews}</span></div>
    <button className="home-product-add" type="button" onClick={add} disabled={!inStock}><AddIcon aria-hidden="true" /> {available.length > 1 ? t('home.choose_options') : t('home.add_to_basket')}</button>{error && <p className="home-card-error" role="alert">{error}</p>}
  </div></article>;
}
