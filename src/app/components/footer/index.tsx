import { Link } from 'react-router-dom';
import styled from 'styled-components';
import Divider from '../divider';
import '../../../css/footer.css';

const FooterSurface = styled.footer`width: 100%;`;

export default function Footer() {
  return (
    <FooterSurface className="site-footer footer-layout">
      <div className="footer-columns">
        <div><img className="footer-logo" src="/img/coffeeshop-logo.svg" alt="CoffeeShop" /><p className="foot-desc-txt">Brewed with care. Bir piyola qahva va yoqimli lahzalar.</p><div className="sns-context" aria-label="Ijtimoiy tarmoqlar" /></div>
        <div><h2 className="foot-category-title">Bo‘limlar</h2><nav className="foot-category-link" aria-label="Pastki navigatsiya"><Link to="/">Bosh sahifa</Link><Link to="/products">Mahsulotlar</Link><Link to="/help">Yordam</Link></nav></div>
        <div className="find-us"><h2 className="foot-category-title">Bog‘lanish</h2><p>Ma’lumotlar keyinroq e’lon qilinadi.</p></div>
      </div>
      <Divider bg="#795E4C" />
      <p className="copyright-txt">© {new Date().getFullYear()} CoffeeShop. Barcha huquqlar himoyalangan.</p>
    </FooterSurface>
  );
}
