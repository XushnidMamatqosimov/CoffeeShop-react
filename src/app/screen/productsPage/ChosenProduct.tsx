import { useEffect, useState } from 'react';
import { Box, Button, Container, Stack } from '@mui/material';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { A11y, Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import '../../../css/products.css';
import { serverApi } from '../../../lib/config';
import { ProductCollection } from '../../../lib/enums/productEnum';
import { basketItem, optionLabel, optionOrderable, optionStock } from '../../../lib/productOptions';
import { CardItem } from '../../../lib/types/search';
import { useGlobals } from '../../hooks/useGlobal';
import ProductService from '../../service/ProductService';
import { retrieveChosenProduct } from './selector';
import { setChosenProduct } from './slice';

export default function ChosenProduct({ onAdd }: { onAdd: (item: CardItem) => void }) {
  const { productId } = useParams<{ productId: string }>();
  const dispatch = useDispatch();
  const product = useSelector(retrieveChosenProduct);
  const { authMember } = useGlobals();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [size, setSize] = useState('');
  const [type, setType] = useState('');
  const [likePending, setLikePending] = useState(false);
  const [likeError, setLikeError] = useState('');
  useEffect(() => {
    let current = true;
    dispatch(setChosenProduct(null)); setState('loading'); setSize(''); setType('');
    new ProductService().getProduct(productId).then(data => {
      if (!current) return;
      const enabled = (data.productVariants || []).filter(v => optionOrderable(data, v));
      const sizes = Array.from(new Set(enabled.map(v => v.variantSize).filter((v): v is string => !!v)));
      if (sizes.length === 1) setSize(sizes[0]);
      const types = Array.from(new Set(enabled.map(v => v.variantType).filter((v): v is string => !!v)));
      if (types.length === 1) setType(types[0]);
      dispatch(setChosenProduct(data)); setState('ready');
    }).catch(() => { if (current) setState('error'); });
    return () => { current = false; };
  }, [dispatch, productId, authMember?._id]);
  if (state === 'loading' || (product && product._id !== productId)) return <main className="chosen-product" role="status">Loading product...</main>;
  if (state === 'error' || !product) return <main className="chosen-product" role="alert">Unable to load this product. Please try again.</main>;
  const variants = product.productVariants || [];
  const typed = product.productCollection === ProductCollection.COFFEE || product.productCollection === ProductCollection.TEA;
  const sizes = Array.from(new Set(variants.filter(v => v.variantAvailable).map(v => v.variantSize).filter((v): v is string => !!v)));
  const types = Array.from(new Set(variants.filter(v => v.variantAvailable && (!size || v.variantSize === size)).map(v => v.variantType).filter((v): v is string => !!v)));
  const selected = variants.find(v => v.variantSize === size && (typed ? v.variantType === type : !v.variantType) && optionOrderable(product, v));
  const legacy = variants.length === 0;
  const canAdd = legacy ? product.productCount > 0 : !!selected;
  const images = (product.productImages || []).filter(image => !!image?.trim());
  const selectSize = (next: string) => {
    setSize(next);
    const availableTypes = Array.from(new Set(variants.filter(v => v.variantSize === next && optionOrderable(product, v)).map(v => v.variantType).filter((v): v is string => !!v)));
    setType(availableTypes.includes(type) ? type : availableTypes.length === 1 ? availableTypes[0] : '');
  };
  const toggleLike = async () => {
    if (!authMember) { setLikeError('Please sign in to like products.'); return; }
    setLikePending(true); setLikeError('');
    try { const result = await new ProductService().setLike(product._id, !product.isLiked); dispatch(setChosenProduct({ ...product, ...result })); }
    catch { setLikeError('Unable to update your like. Please try again.'); }
    finally { setLikePending(false); }
  };
  return <main className="chosen-product">
    <Box component="h1" className="title">Product Details</Box>
    <Container className="product-container">
      <Stack className="chosen-product-slider">
        {images.length ? <Swiper key={product._id} slidesPerView={1} loop={images.length > 1} spaceBetween={10} navigation modules={[Navigation, A11y]} a11y={{ prevSlideMessage: 'Previous image', nextSlideMessage: 'Next image' }} className="swiper-area">
          {images.map((image, index) => <SwiperSlide key={`${image}-${index}`}><img className="slider-image" src={`${serverApi.replace(/\/+$/, '')}/${image.replace(/^\/+/, '')}`} alt={`${product.productName} — ${index + 1}`} /></SwiperSlide>)}
        </Swiper> : <div className="product-image-empty" role="img" aria-label="Product image unavailable"><CoffeeOutlinedIcon aria-hidden="true" /><span>Image unavailable</span></div>}
      </Stack>
      <Stack className="chosen-product-info"><Box className="info-box">
        <span className="detail-category">{optionLabel(product.productCollection)}</span>
        <strong className="product-name">{product.productName}</strong>
        <div className="evaluation-box">
          <span className="detail-views" aria-label={`${product.productViews} views`}><RemoveRedEyeIcon aria-hidden="true" /> {product.productViews} views</span>
          <Button className="detail-like" onClick={toggleLike} disabled={likePending} aria-pressed={!!product.isLiked} startIcon={product.isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}>{product.productLikes ?? 0} likes</Button>
        </div>
        {likeError && <p className="detail-error" role="alert">{likeError}</p>}
        <div className="product-price"><span>${(selected?.variantPrice ?? product.productPrice).toFixed(2)}</span></div>
        <p className="product-desc">{product.productDesc || 'No description available.'}</p>
        {!!variants.length && <div className="detail-options">
          <section className="detail-option-group" aria-labelledby="detail-size">
            <h2 id="detail-size">Select Size</h2>
            <div className="detail-option-buttons">{sizes.map(v => <Button key={v} variant={size === v ? 'contained' : 'outlined'} aria-pressed={size === v} disabled={!variants.some(option => option.variantSize === v && optionOrderable(product, option))} onClick={() => selectSize(v)}>{optionLabel(v)}</Button>)}</div>
          </section>
          {typed && <section className="detail-option-group" aria-labelledby="detail-type">
            <h2 id="detail-type">Select Type</h2>
            <div className="detail-option-buttons detail-type-buttons">{types.map(v => <Button key={v} variant={type === v ? 'contained' : 'outlined'} aria-pressed={type === v} disabled={!variants.some(option => (!size || option.variantSize === size) && option.variantType === v && optionOrderable(product, option))} onClick={() => setType(v)} startIcon={v === 'HOT' ? <LocalFireDepartmentOutlinedIcon /> : v === 'ICE' ? <AcUnitIcon /> : undefined}>{optionLabel(v)}</Button>)}</div>
          </section>}
        </div>}
        <p className="detail-availability">{canAdd ? `In Stock${selected && optionStock(product, selected) !== undefined ? `: ${optionStock(product, selected)}` : ''}` : variants.length && !size ? 'Please select a size.' : typed && !type ? 'Please select a type.' : 'This product option is currently unavailable.'}</p>
        <div className="button-box"><Button variant="contained" disabled={!canAdd} startIcon={<ShoppingCartOutlinedIcon aria-hidden="true" />} onClick={() => onAdd(basketItem(product, selected))}>Add to Basket</Button></div>
        {!!variants.length && <p className="detail-selected">Selected: {[optionLabel(size), typed ? optionLabel(type) : ''].filter(Boolean).join(' · ') || 'Choose an option'}</p>}
      </Box></Stack>
    </Container>
  </main>;
}
