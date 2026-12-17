import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Link } from 'react-router-dom';
import Header, { NavbarProps } from './index';
import { useGlobals } from '../../hooks/useGlobal';

export default function HomeNavbar(props: NavbarProps) {
  const { authMember } = useGlobals();
  return <div className="home-navbar"><Header {...props} authMember={authMember} />
    <section className="hero" aria-labelledby="hero-title"><div className="hero__copy">
      <p className="home-eyebrow">SPECIALTY COFFEE EXPERIENCE</p>
      <h1 id="hero-title">Every Cup,<br /><em>A Moment to Savor.</em></h1>
      <p className="hero__description">Discover carefully crafted coffee, refreshing drinks, and delicious treats made for your everyday moments.</p>
      <div className="hero__actions"><Link className="home-button" to="/products">Explore Our Menu <ArrowForwardRoundedIcon fontSize="small" /></Link><a className="home-text-link" href="#menu">Discover More <span aria-hidden="true">↘</span></a></div>
      <div className="hero__note"><span className="hero__note-line" /> A LITTLE WARMTH IN EVERY MOMENT</div>
    </div><div className="hero__visual"><img src="/img/f21/coffee-ritual.jpg" alt="A cup of latte held at a wooden table" /><span className="hero__visual-caption">THE ART OF SLOWING DOWN <span>01 / 03</span></span></div></section>
  </div>;
}
