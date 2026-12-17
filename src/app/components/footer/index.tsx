import { Link } from 'react-router-dom';
import { useGlobals } from '../../hooks/useGlobal';
import '../../../css/footer.css';
export default function Footer() {
  const { authMember } = useGlobals();
  return <footer className="site-footer footer-layout"><div className="footer-inner"><div className="footer-columns"><div className="footer-brand"><Link to="/" aria-label="CoffeeShop home"><img className="footer-logo" src="/img/coffeeshop-logo.svg" alt="CoffeeShop" /></Link><p>Thoughtfully crafted coffee and everyday moments, brought together in one place.</p></div><div><h2>Explore</h2><nav aria-label="Explore"><Link to="/">Home</Link><Link to="/products">Menu</Link>{authMember && <><Link to="/orders">My Orders</Link><Link to="/member-page">My Account</Link></>}</nav></div><div><h2>Customer Care</h2><nav aria-label="Customer care"><Link to="/help">Help Center</Link><Link to="/help#faq">FAQ</Link><Link to="/help#terms">Terms and Conditions</Link><Link to="/help#contact">Contact</Link></nav></div><div><h2>Stay Connected</h2><p>Have a question? We are here to help.</p><Link className="footer-contact" to="/help#contact">Visit our Help Center <span aria-hidden="true">↗</span></Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} CoffeeShop. All rights reserved.</span><span>MADE FOR EVERYDAY MOMENTS</span></div></div></footer>;
}
