import { useTranslation } from 'react-i18next';
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Container, Snackbar, Stack } from '@mui/material';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { useParams } from 'react-router-dom';
import { A11y, Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import '../../../css/products.css';
import { formatMoney } from '../../../lib/i18n';
import { serverApi } from '../../../lib/config';
import { ProductCollection } from '../../../lib/enums/productEnum';
import { basketItem, optionLabel, optionOrderable, optionStock } from '../../../lib/productOptions';
import { CardItem } from '../../../lib/types/search';
import useProductLike from '../../hooks/useProductLike';
import { useGlobals } from '../../hooks/useGlobal';
import ProductService from '../../service/ProductService';
import { retrieveChosenProduct } from './selector';
import { beginEngagementRead, recordFetchedEngagement, setChosenProduct } from './slice';
import { syncHomeEngagement } from '../homePage/slice';
import type { RootState } from '../../store';
import { getAuthSessionVersion } from '../../service/MemberService';
import { mergeConfirmedEngagement } from './engagement';

export default function ChosenProduct({ onAdd }: { onAdd: (item: CardItem) => boolean | void }) {
  const { t } = useTranslation();
  const { productId: routeProductId } = useParams<{ productId: string }>();
  const productId = /^[a-f\d]{24}$/i.test(routeProductId) ? routeProductId.toLowerCase() : routeProductId;
  const dispatch = useDispatch();
  const product = useSelector(retrieveChosenProduct);
  const { authMember, authLoading } = useGlobals();
  const signedIn = !!authMember;
  const store = useStore<RootState>();
  const previousProduct = useRef(productId);
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [size, setSize] = useState('');
  const [type, setType] = useState('');
  const [basketNotice, setBasketNotice] = useState<'success' | 'error' | null>(null);
  const like = useProductLike(product || { _id: productId } as import('../../../lib/types/product').Product);
  useEffect(() => {
    if (authLoading) return;
    let current = true;
    dispatch(beginEngagementRead());
    const startedAt = store.getState().productsPage.engagementRevision;
    const sessionVersion = getAuthSessionVersion();
    const active = () => current && getAuthSessionVersion() === sessionVersion;
    const changedProduct = previousProduct.current !== productId;
    previousProduct.current = productId;
    if (changedProduct) { setSize(''); setType(''); }
    dispatch(setChosenProduct(null)); setState('loading');
    const service = new ProductService(store.getState().productsPage.engagementDataVersion);
    service.getProduct(productId).then(response => {
      if (!active()) return;
      const merged = mergeConfirmedEngagement(response, store.getState(), startedAt, sessionVersion);
      const data = signedIn ? merged : { ...merged, isLiked: false };
      const enabled = (data.productVariants || []).filter(v => optionOrderable(data, v));
      const sizes = Array.from(new Set(enabled.map(v => v.variantSize).filter((v): v is string => !!v)));
      if (sizes.length === 1) setSize(sizes[0]);
      const types = Array.from(new Set(enabled.map(v => v.variantType).filter((v): v is string => !!v)));
      if (types.length === 1) setType(types[0]);
      dispatch(recordFetchedEngagement({ products: [data], startedAt, sessionVersion }));
      dispatch(syncHomeEngagement([data]));
      dispatch(setChosenProduct(data));
      setState('ready');
    }).catch(() => { if (active()) setState('error'); });
    return () => { current = false; };
  }, [dispatch, productId, authMember?._id, authLoading, signedIn, retry, store]);
  if (state === 'loading' || (product && product._id !== productId)) return <main className="chosen-product" role="status">{t('product.loading_product')}</main>;
  if (state === 'error' || !product) return <main className="chosen-product detail-load-error" role="alert"><p>{t('product.unable_to_load_this_product_please_try_again')}</p><Button variant="outlined" onClick={() => setRetry(value => value + 1)}>{t('product.try_again')}</Button></main>;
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
  const addToBasket = () => {
    try {
      if (onAdd(basketItem(product, selected)) === false) {
        setBasketNotice('error');
        return;
      }
      setSize('');
      setType('');
      setBasketNotice('success');
    } catch {
      setBasketNotice('error');
    }
  };
  return <main className="chosen-product">
    <Box component="h1" className="title">{t('product.product_details')}</Box>
    <Container className="product-container">
      <Stack className="chosen-product-slider">
        {images.length ? <Swiper key={product._id} slidesPerView={1} loop={images.length > 1} spaceBetween={10} navigation modules={[Navigation, A11y]} a11y={{ prevSlideMessage: t('product.previous_image'), nextSlideMessage: t('product.next_image') }} className="swiper-area">
          {images.map((image, index) => <SwiperSlide key={`${image}-${index}`}><img className="slider-image" src={`${serverApi.replace(/\/+$/, '')}/${image.replace(/^\/+/, '')}`} alt={`${product.productName} — ${index + 1}`} /></SwiperSlide>)}
        </Swiper> : <div className="product-image-empty" role="img" aria-label={t('product.product_image_unavailable')}><CoffeeOutlinedIcon aria-hidden="true" /><span>{t('product.image_unavailable')}</span></div>}
      </Stack>
      <Stack className="chosen-product-info"><Box className="info-box">
        <span className="detail-category">{optionLabel(product.productCollection)}</span>
        <strong className="product-name">{product.productName}</strong>
        <div className="evaluation-box">
          <span className="detail-views" aria-label={t('product.view_count', { count: product.productViews })}><RemoveRedEyeIcon aria-hidden="true" /> {product.productViews} {t('product.views')}</span>
          <Button className="detail-like" onClick={like.toggle} disabled={like.pending} aria-pressed={like.isLiked} startIcon={like.isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}>{product.productLikes} {t('product.likes')}</Button>
        </div>
        {like.error && <p className="detail-error" role="alert">{like.error}</p>}
        <div className="product-price"><span>{formatMoney(selected?.variantPrice ?? product.productPrice)}</span></div>
        <p className="product-desc">{product.productDesc || t('product.no_description_available')}</p>
        {!!variants.length && <div className="detail-options">
          <section className="detail-option-group" aria-labelledby="detail-size">
            <h2 id="detail-size">{t('product.select_size')}</h2>
            <div className="detail-option-buttons">{sizes.map(v => <Button key={v} variant={size === v ? 'contained' : 'outlined'} aria-pressed={size === v} disabled={!variants.some(option => option.variantSize === v && optionOrderable(product, option))} onClick={() => selectSize(v)}>{optionLabel(v)}</Button>)}</div>
          </section>
          {typed && <section className="detail-option-group" aria-labelledby="detail-type">
            <h2 id="detail-type">{t('product.select_type')}</h2>
            <div className="detail-option-buttons detail-type-buttons">{types.map(v => <Button key={v} variant={type === v ? 'contained' : 'outlined'} aria-pressed={type === v} disabled={!variants.some(option => (!size || option.variantSize === size) && option.variantType === v && optionOrderable(product, option))} onClick={() => setType(v)} startIcon={v === 'HOT' ? <LocalFireDepartmentOutlinedIcon /> : v === 'ICE' ? <AcUnitIcon /> : undefined}>{optionLabel(v)}</Button>)}</div>
          </section>}
        </div>}
        <p className="detail-availability">{canAdd ? selected && optionStock(product, selected) !== undefined ? t('product.stock_count', { count: optionStock(product, selected) }) : t('product.in_stock_label') : variants.length && !size ? t('product.please_select_a_size') : typed && !type ? t('product.please_select_a_type') : t('product.this_product_option_is_currently_unavailable')}</p>
        <div className="button-box"><Button variant="contained" disabled={!canAdd} startIcon={<ShoppingCartOutlinedIcon aria-hidden="true" />} onClick={addToBasket}>{t('product.add_to_basket')}</Button></div>
        {!!variants.length && <p className="detail-selected">{t('product.selected')} {[optionLabel(size), typed ? optionLabel(type) : ''].filter(Boolean).join(' · ') || t('product.choose_an_option')}</p>}
      </Box></Stack>
    </Container>
    <Snackbar open={basketNotice !== null} autoHideDuration={3500} onClose={() => setBasketNotice(null)} className="basket-notice" anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
      <Alert severity={basketNotice === 'success' ? 'success' : 'error'} onClose={() => setBasketNotice(null)} role={basketNotice === 'success' ? 'status' : 'alert'}>
        {basketNotice === 'success' ? t('product.added_to_basket') : t('product.basket_add_failed')}
      </Alert>
    </Snackbar>
  </main>;
}
