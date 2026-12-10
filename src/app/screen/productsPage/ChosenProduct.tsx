import { useEffect } from 'react';
import { Box, Button, Container, Rating, Stack } from '@mui/material';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import { Dispatch, createSelector } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { FreeMode, Navigation, Thumbs, A11y } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import '../../../css/products.css';
import { serverApi } from '../../../lib/config';
import { Member } from '../../../lib/types/member';
import { Product } from '../../../lib/types/product';
import { CardItem } from '../../../lib/types/search';
import Divider from '../../components/divider';
import MemberService from '../../service/MemberService';
import ProductService from '../../service/ProductService';
import { retrieveChosenProduct, retrieveCoffeeShop } from './selector';
import { setChosenProduct, setCoffeeShop } from './slice';

const actionDispatch = (dispatch: Dispatch) => ({
  setCoffeeShop: (data: Member) => dispatch(setCoffeeShop(data)),
  setChosenProduct: (data: Product) => dispatch(setChosenProduct(data)),
});
const chosenProductRetriever = createSelector(retrieveChosenProduct, (chosenProduct) => ({ chosenProduct }));
const coffeeShopRetriever = createSelector(retrieveCoffeeShop, (coffeeShop) => ({ coffeeShop }));

interface ChosenProductProps { onAdd: (item: CardItem) => void }

export default function ChosenProduct(props: ChosenProductProps) {
  const { onAdd } = props;
  const { productId } = useParams<{ productId: string }>();
  const { setCoffeeShop, setChosenProduct } = actionDispatch(useDispatch());
  const { chosenProduct } = useSelector(chosenProductRetriever);
  const { coffeeShop } = useSelector(coffeeShopRetriever);

  useEffect(() => {
    const product = new ProductService();
    product.getProduct(productId).then((data) => setChosenProduct(data)).catch(() => { /* ProductService reports a sanitized failure. */ });
    const member = new MemberService();
    member.getCoffeeShop().then((data) => setCoffeeShop(data)).catch(() => { /* MemberService reports a sanitized failure. */ });
  }, []);

  if (!chosenProduct) return null;
  const productImages = Array.isArray(chosenProduct.productImages) ? chosenProduct.productImages.filter((image) => typeof image === 'string' && image.trim() !== '') : [];
  const firstImage = Array.isArray(chosenProduct.productImages) && typeof chosenProduct.productImages[0] === 'string' && chosenProduct.productImages[0].trim() ? chosenProduct.productImages[0] : undefined;

  return <main className="chosen-product">
    <Box component="h1" className="title">Product Detail</Box>
    <Container className="product-container">
      <Stack className="chosen-product-slider">
        {productImages.length ? <Swiper key={chosenProduct._id} slidesPerView={1} loop={productImages.length > 1} spaceBetween={10} navigation modules={[FreeMode, Navigation, Thumbs, A11y]} a11y={{ prevSlideMessage: 'Oldingi rasm', nextSlideMessage: 'Keyingi rasm' }} className="swiper-area">
          {productImages.map((image, index) => <SwiperSlide key={`${image}-${index}`}><img className="slider-image" src={`${serverApi.replace(/\/+$/, '')}/${image.replace(/^\/+/, '')}`} alt={`${chosenProduct.productName} — ${index + 1}`} /></SwiperSlide>)}
        </Swiper> : <div className="product-image-empty" role="img" aria-label="Mahsulot rasmi mavjud emas"><CoffeeOutlinedIcon aria-hidden="true" /><span>Rasm mavjud emas</span></div>}
      </Stack>
      <Stack className="chosen-product-info"><Box className="info-box">
        <strong className="product-name">{chosenProduct.productName}</strong>
        {coffeeShop?.memberNick && <span className="resto-name">{coffeeShop.memberNick}</span>}
        <Box className="rating-box"><div className="demo-rating"><span>Namuna reyting</span><Rating name="half-rating" value={2.5} precision={0.5} readOnly aria-label="Namuna reyting: 5 dan 2.5" /></div>
          <div className="evaluation-box"><div className="product-view" aria-label={`${chosenProduct.productViews} views`}><RemoveRedEyeIcon aria-hidden="true" /><span>{chosenProduct.productViews}</span></div>{chosenProduct.productLikes != null && <span className="product-likes">{chosenProduct.productLikes} likes</span>}</div>
        </Box>
        <p className="product-desc">{chosenProduct.productDesc ? chosenProduct.productDesc : 'No Description'}</p>
        <Divider height="1" width="100%" bg="#C9B8A8" />
        <div className="product-price"><span>Price:</span><span>${chosenProduct.productPrice}</span></div>
        <div className="button-box"><Button variant="contained" disabled={!firstImage} startIcon={<ShoppingCartOutlinedIcon aria-hidden="true" />} onClick={(e) => { if (firstImage) onAdd({ _id: chosenProduct._id, quantity: 1, name: chosenProduct.productName, price: chosenProduct.productPrice, image: firstImage }); e.stopPropagation(); }}>Add To Basket</Button>{!firstImage && <p>Mahsulot rasmi mavjud emas, savatga qo‘shib bo‘lmaydi.</p>}</div>
      </Box></Stack>
    </Container>
  </main>;
}
