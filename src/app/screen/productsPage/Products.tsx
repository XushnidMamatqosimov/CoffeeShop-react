import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { Box, Button, Container, Stack } from '@mui/material';
import Badge from '@mui/material/Badge';
import Pagination from '@mui/material/Pagination';
import PaginationItem from '@mui/material/PaginationItem';
import { ChangeEvent, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createSelector } from 'reselect';
import { useHistory } from 'react-router-dom';
import { serverApi } from '../../../lib/config';
import { Product, ProductInquiry } from '../../../lib/types/product';
import { CardItem } from '../../../lib/types/search';
import { ProductCollection } from '../../../lib/enums/productEnum';
import ProductService from '../../service/ProductService';
import { retrieveProducts } from './selector';
import { setProducts } from './slice';

const productRetriever = createSelector(retrieveProducts, (products) => ({ products }));
interface ProductsProps { onAdd: (item: CardItem) => void }

const categories = [
  { label: 'All', value: undefined },
  { label: 'Coffee', value: ProductCollection.COFFEE },
  { label: 'Tea', value: ProductCollection.TEA },
  { label: 'Dessert', value: ProductCollection.DESSERT },
  { label: 'Bakery', value: ProductCollection.BAKERY },
  { label: 'Cold drinks', value: ProductCollection.COLD_DRINKS },
  { label: 'Other', value: ProductCollection.OTHER },
  { label: 'Dessert (legacy)', value: ProductCollection.DESERT },
  { label: 'Drink', value: ProductCollection.DRINKS },
  { label: 'Salad', value: ProductCollection.SALAD },
  { label: 'Dish', value: ProductCollection.DISH },
];
const sorting = [{ label: 'New', value: 'createdAt' }, { label: 'Price', value: 'productPrice' }, { label: 'Views', value: 'productViews' }];

export default function Products(props: ProductsProps) {
  const { onAdd } = props;
  const dispatch = useDispatch();
  const { products } = useSelector(productRetriever);
  const [productSearch, setProductSearch] = useState<ProductInquiry>({ page: 1, limit: 8, order: 'createdAt', search: '' });
  const [searchText, setSearchText] = useState<string>('');
  const history = useHistory();

  useEffect(() => {
    let current = true;
    const productService = new ProductService();
    productService.getProducts(productSearch)
      .then((data: Product[]) => { if (current) dispatch(setProducts(data)); })
      .catch(() => { if (current) dispatch(setProducts([])); });
    return () => { current = false; };
  }, [dispatch, productSearch]);
  useEffect(() => {
    if (searchText === '') setProductSearch((current) => current.search === '' ? current : { ...current, search: '' });
  }, [searchText]);

  const searchCollectionHandler = (collection: ProductCollection | undefined) => setProductSearch((current) => ({ ...current, page: 1, productCollection: collection }));
  const searchOrderHandler = (order: string) => setProductSearch((current) => ({ ...current, page: 1, order }));
  const searchProductHandler = () => setProductSearch((current) => ({ ...current, search: searchText }));
  const paginationHandler = (_event: ChangeEvent<unknown>, value: number) => setProductSearch((current) => ({ ...current, page: value }));
  const chooseDishHandler = (id: string) => { history.push(`/products/${id}`); };

  return <main className="products">
    <Container>
      <Stack className="avatar-big-box"><Stack className="top-text">
        <div><p className="catalog-kicker">THE COFFEESHOP COLLECTION</p><h1 className="catalog-heading">CoffeeShop Menu</h1><p className="catalog-intro">Find a little something to make your day.</p></div>
        <Stack className="catalog-search"><input type="search" className="single-search-input" name="singleResearch" placeholder="Search products..." aria-label="Search products" value={searchText} onChange={(e) => setSearchText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') searchProductHandler(); }} /><Button className="single-button-search" variant="contained" endIcon={<SearchIcon />} onClick={searchProductHandler}>Search</Button></Stack>
      </Stack></Stack>
      <Stack className="dishes-filter-section"><span>Explore the menu</span><Stack className="dishes-filter-box" aria-label="Sort products">
        {sorting.map(({ label, value }) => <Button key={value} variant="contained" color={productSearch.order === value ? 'primary' : 'secondary'} className="order" aria-pressed={productSearch.order === value} onClick={() => searchOrderHandler(value)}>{label}</Button>)}
      </Stack></Stack>
      <Stack className="list-category-section"><Stack className="product-category"><div className="category-main" aria-label="Product categories">
        {categories.map(({ label, value }) => <Button key={value ?? 'all'} variant="contained" color={productSearch.productCollection === value ? 'primary' : 'secondary'} aria-pressed={productSearch.productCollection === value} onClick={() => searchCollectionHandler(value)}>{label}</Button>)}
      </div></Stack>
      <Stack className="product-wrapper">
        {products.length !== 0 ? products.map((product: Product) => {
          const image = product.productImages?.[0];
          const imagePath = image ? `${serverApi}/${image.replace(/^\/+/, '')}` : undefined;
          const sizeVolume = product.productCollection === ProductCollection.DRINKS
            ? product.productVolume != null ? `${product.productVolume} L` : undefined
            : product.productSize ? `${product.productSize} size` : undefined;
          return <Stack key={product._id} className="product-card" onClick={() => chooseDishHandler(product._id)}>
            <Stack className="product-img">
              <Box className="product-image" role="img" aria-label={imagePath ? product.productName : `${product.productName}: product image unavailable`} sx={imagePath ? { backgroundImage: `url("${imagePath}")` } : undefined}>{!imagePath && <CoffeeOutlinedIcon className="product-fallback-icon" aria-hidden="true" />}</Box>
              {sizeVolume && <div className="product-sale">{sizeVolume}</div>}
              <Button className="shop-btn" aria-label={`Add ${product.productName} to basket`} onClick={(e) => { onAdd({ _id: product._id, quantity: 1, name: product.productName, price: product.productPrice, image }); e.stopPropagation(); }}><ShoppingCartIcon /></Button>
              <span className="view-btn" aria-label={`${product.productViews} views`}><Badge badgeContent={product.productViews} showZero color="secondary"><RemoveRedEyeIcon aria-hidden="true" /></Badge></span>
            </Stack>
            <Box className="product-desc"><button className="product-title" type="button" onClick={(e) => { e.stopPropagation(); chooseDishHandler(product._id); }}>{product.productName}</button><div className="product-price"><MonetizationOnIcon aria-hidden="true" />${product.productPrice}</div>{product.productLikes != null && <span className="product-likes">{product.productLikes} likes</span>}</Box>
          </Stack>;
        }) : <Box className="no-data">Products are not available!</Box>}
      </Stack></Stack>
      <Stack className="pagination-section"><Pagination count={products.length !== 0 ? productSearch.page + 1 : productSearch.page} page={productSearch.page} renderItem={(item) => <PaginationItem slots={{ previous: ArrowBackIcon, next: ArrowForwardIcon }} {...item} color="secondary" />} onChange={paginationHandler} /></Stack>
    </Container>
    <div className="brands-logo"><Container className="family-brands"><p className="catalog-kicker">A LITTLE MORE TO LOVE</p><h2 className="category-title">The CoffeeShop Experience</h2><Stack className="brand-list">{['Coffee', 'Fresh Bakes', 'Sweet Moments', 'Coffee Culture'].map((label) => <Box className="review-box" key={label} style={{ backgroundImage: "linear-gradient(0deg, rgba(56,39,31,.92), rgba(56,39,31,.18)), url('/img/latte-pour.jpg')" }}><span>{label}</span></Box>)}</Stack></Container></div>
    <div className="address"><Container><Stack className="address-area"><h2 className="title">Our address</h2><p>Location information has not been configured yet.</p></Stack></Container></div>
  </main>;
}
