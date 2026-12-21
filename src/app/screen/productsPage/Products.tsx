import { useTranslation } from 'react-i18next';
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
import { useDispatch, useSelector, useStore } from 'react-redux';
import { Link } from 'react-router-dom';
import { formatMoney } from '../../../lib/i18n';
import { optionLabel } from '../../../lib/productOptions';
import { serverApi } from '../../../lib/config';
import { ProductCollection } from '../../../lib/enums/productEnum';
import { basketItem, optionOrderable } from '../../../lib/productOptions';
import { Product, ProductInquiry } from '../../../lib/types/product';
import { CardItem } from '../../../lib/types/search';
import CoffeeDropdown from '../../components/dropdown/CoffeeDropdown';
import { useGlobals } from '../../hooks/useGlobal';
import ProductService from '../../service/ProductService';
import { retrieveProducts } from './selector';
import { beginEngagementRead, recordFetchedEngagement, setProducts } from './slice';
import { syncHomeEngagement } from '../homePage/slice';
import type { RootState } from '../../store';
import { getAuthSessionVersion } from '../../service/MemberService';
import { mergeConfirmedEngagement } from './engagement';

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

interface ProductsProps {
  onAdd: (item: CardItem) => void;
}

function MenuProductCard({ product, onAdd }: ProductsProps & { product: Product }) {
  const { t } = useTranslation();
  const [failedImage, setFailedImage] = useState<string>();
  const image = product.productImages?.[0]?.trim();
  const imageUrl = image ? `${serverApi.replace(/\/+$/, '')}/${image.replace(/^\/+/, '')}` : undefined;
  const productPath = `/products/${product._id}`;
  const name = product.productName.trim();
  const category = optionLabel(product.productCollection);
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
          <span className="menu-card-image-fallback" role="img" aria-label={t('common.image_unavailable', { name })}>
            <CoffeeOutlinedIcon aria-hidden="true" />
          </span>
        )}
        {!inStock && <span className="menu-stock-label">{t('menu.out_of_stock')}</span>}
      </div>
      <div className="menu-card-body">
        <p className="menu-card-category">{category}</p>
        <h2 className="menu-card-name"><Link className="menu-card-link" to={productPath}>{name}</Link></h2>
        <div className="menu-card-price">
          {optionPrices.size > 1 && <span>{t('menu.from')} </span>}
          {formatMoney(product.productPrice)}
        </div>
        <div className="menu-card-footer">
          <div className="menu-card-metrics">
            <span><RemoveRedEyeOutlinedIcon aria-hidden="true" /> {product.productViews} {t('menu.views')}</span>
            {product.productLikes != null && <span><FavoriteBorderIcon aria-hidden="true" /> {product.productLikes} {t('menu.likes')}</span>}
          </div>
          {canAddDirectly && (
            <button
              className="menu-card-action"
              type="button"
              aria-label={t('common.add_product', { name })}
              title={t('menu.add_to_basket')}
              onClick={() => onAdd(basketItem(product, orderable[0]))}
            >
              <ShoppingBagOutlinedIcon aria-hidden="true" />
            </button>
          )}
          {!canAddDirectly && inStock && (
            <Link className="menu-card-action" to={productPath} aria-label={t('common.choose_product', { name })} title={t('menu.choose_options')}>
              <ShoppingBagOutlinedIcon aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Products({ onAdd }: ProductsProps) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const products = useSelector(retrieveProducts);
  const { authMember, authLoading } = useGlobals();
  const signedIn = !!authMember;
  const store = useStore<RootState>();
  const [productSearch, setProductSearch] = useState<ProductInquiry>({ page: 1, limit: 8, order: 'createdAt', search: '' });
  const [searchText, setSearchText] = useState('');
  const [requestState, setRequestState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [hasNextPage, setHasNextPage] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    let current = true;
    dispatch(beginEngagementRead());
    const startedAt = store.getState().productsPage.engagementRevision;
    const sessionVersion = getAuthSessionVersion();
    const active = () => current && getAuthSessionVersion() === sessionVersion;
    setRequestState('loading');
    setHasNextPage(false);
    dispatch(setProducts([]));
    const service = new ProductService(store.getState().productsPage.engagementDataVersion);

    service.getProducts(productSearch).then(data => {
      if (!active()) return;
      const products = data.map(product => {
        const merged = mergeConfirmedEngagement(product, store.getState(), startedAt, sessionVersion);
        return signedIn ? merged : { ...merged, isLiked: false };
      });
      dispatch(recordFetchedEngagement({ products, startedAt, sessionVersion }));
      dispatch(syncHomeEngagement(products));
      dispatch(setProducts(products));
      setRequestState('ready');
      if (data.length < productSearch.limit) return;

      // The API has no total. Check the first result beyond this page.
      const nextOffset = productSearch.page * productSearch.limit;
      service.getProducts({ ...productSearch, page: nextOffset + 1, limit: 1 })
        .then(next => { if (active()) setHasNextPage(next.length > 0); })
        .catch(() => { if (active()) setHasNextPage(true); });
    }).catch(() => {
      if (active()) setRequestState('error');
    });

    return () => { current = false; };
  }, [dispatch, productSearch, authMember?._id, authLoading, signedIn, store]);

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
          <p className="menu-eyebrow">{t('menu.the_coffeeshop_collection')}</p>
          <h1>{t('menu.menu')}</h1>
          <p className="menu-intro">{t('menu.discover_your_favorite_coffee_tea_drinks_and_sweet_trea')}</p>
        </header>

        <form className="menu-search" onSubmit={submitSearch} role="search" aria-label={t('menu.menu')}>
          <input
            type="search"
            name="search"
            placeholder={t('menu.search_our_menu')}
            aria-label={t('menu.search_our_menu_2')}
            value={searchText}
            onChange={event => changeSearchText(event.target.value)}
          />
          {searchText && (
            <button className="menu-search-clear" type="button" aria-label={t('menu.clear_search')} onClick={() => changeSearchText('')}>
              <CloseIcon aria-hidden="true" />
            </button>
          )}
          <button className="menu-search-submit" type="submit" aria-label={t('menu.search')} title={t('menu.search')}>
            <SearchIcon aria-hidden="true" />
          </button>
        </form>

        <div className="menu-filters" role="group" aria-label={t('menu.product_categories')}>
          {categories.map(({ label, value }) => (
            <button
              type="button"
              key={label}
              aria-pressed={productSearch.productCollection === value}
              onClick={() => setProductSearch(current => ({ ...current, page: 1, productCollection: value }))}
            >
              {value ? optionLabel(value) : t('common.all')}
            </button>
          ))}
        </div>

        <div className="menu-toolbar">
          <CoffeeDropdown
            className="menu-sort"
            label={t('menu.sort_by')}
            value={productSearch.order}
            options={sorting.map(option => ({ ...option, label: t(option.value === 'createdAt' ? 'common.newest' : option.value === 'productPrice' ? 'common.price' : 'common.most_viewed') }))}
            onChange={order => setProductSearch(current => ({ ...current, page: 1, order }))}
          />
        </div>

        <div className="menu-grid" aria-busy={requestState === 'loading'}>
          {requestState === 'loading' && <p className="menu-feedback" role="status">{t('menu.loading_products')}</p>}
          {requestState === 'error' && (
            <div className="menu-feedback" role="alert">
              <p>{t('menu.unable_to_load_products_please_try_again')}</p>
              <button type="button" onClick={() => setProductSearch(current => ({ ...current }))}>{t('menu.try_again')}</button>
            </div>
          )}
          {requestState === 'ready' && (products.length
            ? products.map(product => <MenuProductCard key={product._id} product={product} onAdd={onAdd} />)
            : <p className="menu-feedback" role="status">{t('menu.no_products_available')}</p>)}
        </div>

        {pageCount > 1 && (
          <Pagination
            className="menu-pagination"
            aria-label={t('menu.menu_pages')}
            getItemAriaLabel={(type, page, selected) => type === 'page'
              ? t(selected ? 'menu.current_page' : 'menu.page_number', { page })
              : t(`menu.${type === 'previous' ? 'previous' : type === 'next' ? 'next' : type === 'first' ? 'first' : 'last'}_page`)}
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
