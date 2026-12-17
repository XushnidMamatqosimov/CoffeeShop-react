import { useRef, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import AddIcon from '@mui/icons-material/Add';
import { Product } from '../../../lib/types/product';
import { CardItem } from '../../../lib/types/search';
import { basketItem, optionLabel, optionOrderable } from '../../../lib/productOptions';
import { serverApi } from '../../../lib/config';
import { useGlobals } from '../../hooks/useGlobal';
import ProductService from '../../service/ProductService';
import { updateHomeEngagement } from './slice';

export default function ProductCard({ product, onAdd }: { product: Product; onAdd?: (item: CardItem) => void }) {
  const { authMember } = useGlobals();
  const memberRef = useRef(authMember?._id); memberRef.current = authMember?._id;
  const history = useHistory(); const dispatch = useDispatch();
  const [pending, setPending] = useState(false); const [error, setError] = useState('');
  const [imageFailed, setImageFailed] = useState(false);
  const variants = product.productVariants || [];
  const available = variants.filter(v => optionOrderable(product, v));
  const inStock = variants.length ? available.length > 0 : product.productCount > 0;
  const image = product.productImages?.[0];
  const add = () => { if (available.length === 1 && onAdd) onAdd(basketItem(product, available[0])); else if (!variants.length && product.productCount > 0 && onAdd) onAdd(basketItem(product)); else history.push(`/products/${product._id}`); };
  const like = async () => {
    if (!authMember) { setError('Please sign in to like products.'); return; }
    const memberId = authMember._id; setPending(true); setError('');
    try { const result = await new ProductService().setLike(product._id, !product.isLiked); if (memberRef.current === memberId) dispatch(updateHomeEngagement(result)); }
    catch { if (memberRef.current === memberId) setError('Unable to update your like.'); }
    finally { setPending(false); }
  };
  return <article className="home-product-card"><div className="home-product-image">
    <Link to={`/products/${product._id}`} aria-label={`View ${product.productName}`}>
      {image && !imageFailed ? <img src={`${serverApi}/${image.replace(/^\/+/, '')}`} alt={product.productName} loading="lazy" onError={() => setImageFailed(true)} /> : <span className="home-product-placeholder"><CoffeeOutlinedIcon aria-hidden="true" /><span>Image unavailable</span></span>}
    </Link>
    <button className="home-like" type="button" onClick={like} disabled={pending} aria-pressed={!!product.isLiked} aria-label={`${product.isLiked ? 'Unlike' : 'Like'} ${product.productName}`}>{product.isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}</button>
  </div><div className="home-product-copy"><p className="home-product-category">{optionLabel(product.productCollection)}</p><div className="home-product-title"><h3><Link to={`/products/${product._id}`}>{product.productName}</Link></h3><strong>${product.productPrice.toFixed(2)}</strong></div>
    <div className="home-product-meta"><span className={inStock ? 'home-stock' : 'home-out'}>{inStock ? 'In Stock' : 'Out of Stock'}</span><span><VisibilityOutlinedIcon aria-hidden="true" /> {product.productViews}</span><span><FavoriteBorderIcon aria-hidden="true" /> {product.productLikes ?? 0}</span></div>
    <button className="home-product-add" type="button" onClick={add} disabled={!inStock}><AddIcon aria-hidden="true" /> {available.length > 1 ? 'Choose Options' : 'Add to Basket'}</button>{error && <p className="home-card-error" role="alert">{error}</p>}
  </div></article>;
}
