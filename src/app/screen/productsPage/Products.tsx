import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CloseIcon from '@mui/icons-material/Close';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RemoveRedEyeOutlinedIcon from '@mui/icons-material/RemoveRedEyeOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import Pagination from '@mui/material/Pagination';
import PaginationItem from '@mui/material/PaginationItem';
import { FormEvent, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { serverApi } from '../../../lib/config';
import { ProductCollection } from '../../../lib/enums/productEnum';
import { basketItem, optionOrderable } from '../../../lib/productOptions';
import { Product, ProductInquiry } from '../../../lib/types/product';
import { CardItem } from '../../../lib/types/search';
import CoffeeDropdown from '../../components/dropdown/CoffeeDropdown';
import { useGlobals } from '../../hooks/useGlobal';
import ProductService from '../../service/ProductService';
import { retrieveProducts } from './selector';
import { setProducts } from './slice';

const categories = [
  { label: 'All', value: undefined },
  { label: 'Coffee', value: ProductCollection.COFFEE },
  { label: 'Tea', value: ProductCollection.TEA },
  { label: 'Cake', value: ProductCollection.CAKE },
  { label: 'Drink', value: ProductCollection.DRINK },
  { label: 'Other', value: ProductCollection.OTHER },
];
const sorting = [
  { label: 'Newest', value: 'createdAt' },
  { label: 'Price', value: 'productPrice' },
  { label: 'Most Viewed', value: 'productViews' },
];
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

interface ProductsProps {
  onAdd: (item: CardItem) => void;
}

function MenuProductCard({ product, onAdd }: ProductsProps & { product: Product }) {
  const [failedImage, setFailedImage] = useState<string>();
  const image = product.productImages?.[0]?.trim();
  const imageUrl = image ? `${serverApi.replace(/\/+$/, '')}/${image.replace(/^\/+/, '')}` : undefined;
  const productPath = `/products/${product._id}`;
  const name = product.productName.trim();
  const category = product.productCollection
    .toLowerCase()
    .replace(/_+/g, ' ')
    .replace(/\b\w/g, letter => letter.toUpperCase());
  const variants = product.productVariants || [];
  const orderable = variants.filter(variant => optionOrderable(product, variant));
  const inStock = variants.length ? orderable.length > 0 : product.productCount > 0;
  const canAddDirectly = orderable.length === 1 || (!variants.length && inStock);
  const optionPrices = new Set(variants.filter(variant => variant.variantAvailable).map(variant => variant.variantPrice));

  return (
    <article className="menu-card">
      <div className="menu-card-media">
        {imageUrl && failedImage !== imageUrl ? (
          <img src={imageUrl} alt={name} loading="lazy" onError={() => setFailedImage(imageUrl)} />
        ) : (
          <span className="menu-card-image-fallback" role="img" aria-label={`${name}: product image unavailable`}>
            <CoffeeOutlinedIcon aria-hidden="true" />
          </span>
        )}
        {!inStock && <span className="menu-stock-label">Out of stock</span>}
      </div>
      <div className="menu-card-body">
        <p className="menu-card-category">{category}</p>
        <h2 className="menu-card-name"><Link className="menu-card-link" to={productPath}>{name}</Link></h2>
        <div className="menu-card-price">
          {optionPrices.size > 1 && <span>From </span>}
          {currency.format(product.productPrice)}
        </div>
        <div className="menu-card-footer">
          <div className="menu-card-metrics">
            <span><RemoveRedEyeOutlinedIcon aria-hidden="true" /> {product.productViews} views</span>
            {product.productLikes != null && <span><FavoriteBorderIcon aria-hidden="true" /> {product.productLikes} likes</span>}
          </div>
          {canAddDirectly && (
            <button
              className="menu-card-action"
              type="button"
              aria-label={`Add ${name} to basket`}
              title="Add to Basket"
              onClick={() => onAdd(basketItem(product, orderable[0]))}
            >
              <ShoppingBagOutlinedIcon aria-hidden="true" />
            </button>
          )}
          {!canAddDirectly && inStock && (
            <Link className="menu-card-action" to={productPath} aria-label={`Choose options for ${name}`} title="Choose options">
              <ShoppingBagOutlinedIcon aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Products({ onAdd }: ProductsProps) {
  const dispatch = useDispatch();
  const products = useSelector(retrieveProducts);
  const { authMember } = useGlobals();
  const [productSearch, setProductSearch] = useState<ProductInquiry>({ page: 1, limit: 8, order: 'createdAt', search: '' });
  const [searchText, setSearchText] = useState('');
  const [requestState, setRequestState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [hasNextPage, setHasNextPage] = useState(false);

  useEffect(() => {
    let current = true;
    setRequestState('loading');
    setHasNextPage(false);
    dispatch(setProducts([]));
    const service = new ProductService();

    service.getProducts(productSearch).then(data => {
      if (!current) return;
      dispatch(setProducts(data));
      setRequestState('ready');
      if (data.length < productSearch.limit) return;

      // The API has no total. Check the first result beyond this page.
      const nextOffset = productSearch.page * productSearch.limit;
      service.getProducts({ ...productSearch, page: nextOffset + 1, limit: 1 })
        .then(next => { if (current) setHasNextPage(next.length > 0); })
        .catch(() => { if (current) setHasNextPage(true); });
    }).catch(() => {
      if (current) setRequestState('error');
    });

    return () => { current = false; };
  }, [dispatch, productSearch, authMember?._id]);

  function changeSearchText(value: string) {
    setSearchText(value);
    if (value === '') {
      setProductSearch(current => current.search ? { ...current, page: 1, search: '' } : current);
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProductSearch(current => ({ ...current, page: 1, search: searchText.trim() }));
  }

  const pageCount = productSearch.page + Number(hasNextPage);

  return (
    <main className="products menu-page">
      <div className="menu-banner">
        <img src="/img/coffee-menu.jpg" width="1920" height="912" alt="" />
      </div>

      <div className="menu-container">
        <header className="menu-header">
          <p className="menu-eyebrow">THE COFFEESHOP COLLECTION</p>
          <h1>Menu</h1>
          <p className="menu-intro">Discover your favorite coffee, tea, drinks, and sweet treats.</p>
        </header>

        <form className="menu-search" onSubmit={submitSearch} role="search" aria-label="Menu">
          <input
            type="search"
            name="search"
            placeholder="Search our menu..."
            aria-label="Search our menu"
            value={searchText}
            onChange={event => changeSearchText(event.target.value)}
          />
          {searchText && (
            <button className="menu-search-clear" type="button" aria-label="Clear search" onClick={() => changeSearchText('')}>
              <CloseIcon aria-hidden="true" />
            </button>
          )}
          <button className="menu-search-submit" type="submit" aria-label="Search" title="Search">
            <SearchIcon aria-hidden="true" />
          </button>
        </form>

        <div className="menu-filters" role="group" aria-label="Product categories">
          {categories.map(({ label, value }) => (
            <button
              type="button"
              key={label}
              aria-pressed={productSearch.productCollection === value}
              onClick={() => setProductSearch(current => ({ ...current, page: 1, productCollection: value }))}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="menu-toolbar">
          <CoffeeDropdown
            className="menu-sort"
            label="Sort by"
            value={productSearch.order}
            options={sorting}
            onChange={order => setProductSearch(current => ({ ...current, page: 1, order }))}
          />
        </div>

        <div className="menu-grid" aria-busy={requestState === 'loading'}>
          {requestState === 'loading' && <p className="menu-feedback" role="status">Loading products...</p>}
          {requestState === 'error' && (
            <div className="menu-feedback" role="alert">
              <p>Unable to load products. Please try again.</p>
              <button type="button" onClick={() => setProductSearch(current => ({ ...current }))}>Try again</button>
            </div>
          )}
          {requestState === 'ready' && (products.length
            ? products.map(product => <MenuProductCard key={product._id} product={product} onAdd={onAdd} />)
            : <p className="menu-feedback" role="status">No products available.</p>)}
        </div>

        {pageCount > 1 && (
          <Pagination
            className="menu-pagination"
            aria-label="Menu pages"
            count={pageCount}
            page={productSearch.page}
            onChange={(_, page) => setProductSearch(current => ({ ...current, page }))}
            renderItem={item => <PaginationItem slots={{ previous: ArrowBackIcon, next: ArrowForwardIcon }} {...item} />}
          />
        )}
      </div>
    </main>
  );
}
