import { useEffect, useState } from 'react';
import axios from 'axios';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CoffeeRoundedIcon from '@mui/icons-material/CoffeeRounded';
import LocalCafeOutlinedIcon from '@mui/icons-material/LocalCafeOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import { serverApi } from '../../../lib/config';
import { Product } from '../../../lib/types/product';
import '../../../css/home.css';

type MenuState = 'loading' | 'ready' | 'error';

function productImage(path?: string): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  return `${serverApi.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<MenuState>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    axios.get<{ products: Product[] }>(`${serverApi}/product/all`, {
      params: { order: 'createdAt', page: 1, limit: 4 },
      signal: controller.signal,
      timeout: 8000,
    }).then(({ data }) => {
      if (!Array.isArray(data.products)) throw new Error('Invalid product response');
      setProducts(data.products);
      setStatus('ready');
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        setProducts([]);
        setStatus('ready');
      } else {
        setStatus('error');
      }
    });

    return () => controller.abort();
  }, [attempt]);

  return (
    <div className="coffee-page" id="top">
      <a className="skip-link" href="#main">Asosiy tarkibga o‘tish</a>
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand" href="#top" aria-label="CoffeeShop bosh sahifa">
            <img src="/img/coffeeshop-logo.svg" alt="CoffeeShop" />
          </a>
          <nav className="site-nav" aria-label="Asosiy navigatsiya">
            <a href="#menu">Menyu</a>
            <a href="#about">Biz haqimizda</a>
          </nav>
          <a className="header-link" href="#menu">Menyuni ko‘rish <ArrowForwardRoundedIcon fontSize="small" /></a>
        </div>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <p className="eyebrow"><span aria-hidden="true" /> COFFEESHOP’GA XUSH KELIBSIZ</p>
            <h1 id="hero-title">Yaxshi kun <em>yaxshi qahvadan</em> boshlanadi.</h1>
            <p className="hero__description">Bir piyola qahva, bir lahza xotirjamlik. Sevimli ta’mingizni kashf eting va kuningizga iliqlik qo‘shing.</p>
            <a className="primary-link" href="#menu">Menyuni ko‘rish <ArrowForwardRoundedIcon fontSize="small" /></a>
            <div className="hero__note"><span className="hero__note-icon"><LocalCafeOutlinedIcon /></span><span>Har bir lahzaga<br /><strong>bir oz iliqlik.</strong></span></div>
          </div>
          <div className="hero__visual">
            <img src="/img/latte-pour.jpg" alt="Tayyorlanayotgan latte qahvasi" />
            <div className="hero__visual-caption"><span>01 / COFFEE MOMENTS</span><span>Brewed with care.</span></div>
          </div>
        </section>

        <section className="menu-section" id="menu" aria-labelledby="menu-title">
          <div className="section-heading">
            <div><p className="eyebrow"><span aria-hidden="true" /> MENYUDAN</p><h2 id="menu-title">O‘zingizga yoqqanini <em>tanlang.</em></h2></div>
            <p>Har bir tanlovingiz uchun bir piyola zavq.</p>
          </div>
          {status === 'loading' && <p className="menu-notice" role="status">Menyu yuklanmoqda...</p>}
          {status === 'error' && <div className="menu-notice" role="alert"><p>Hozircha menyuni yuklab bo‘lmadi. Backend ishlayotganini tekshirib, qayta urinib ko‘ring.</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>Qayta urinish</button></div>}
          {status === 'ready' && products.length === 0 && <p className="menu-notice">Hozircha menyuda mahsulotlar mavjud emas.</p>}
          {status === 'ready' && products.length > 0 && (
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product._id}>
                  <div className="product-card__image">
                    {productImage(product.productImages?.[0]) ? <img src={productImage(product.productImages?.[0])} alt={product.productName} loading="lazy" /> : <CoffeeRoundedIcon aria-hidden="true" />}
                  </div>
                  <div className="product-card__body"><p className="product-card__category">{product.productCollection.replace(/_/g, ' ')}</p><h3>{product.productName}</h3>{product.productDesc && <p className="product-card__description">{product.productDesc}</p>}<p className="product-card__price">Narx: {new Intl.NumberFormat().format(product.productPrice)}</p></div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="about-section__mark"><SpaOutlinedIcon fontSize="large" /></div>
          <div><p className="eyebrow"><span aria-hidden="true" /> BIZ HAQIMIZDA</p><h2 id="about-title">Qahva — kichik lahzalardagi <em>katta zavq.</em></h2></div>
          <p>CoffeeShop — sevimli ta’mlaringizni topish va kunning oddiy lahzalaridan zavqlanish uchun joy.</p>
        </section>
      </main>

      <footer className="site-footer"><div><strong>CoffeeShop<span>.</span></strong><p>Brewed with care.</p></div><a href="#top">Yuqoriga ↑</a></footer>
    </div>
  );
}
