import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LocalCafeOutlinedIcon from '@mui/icons-material/LocalCafeOutlined';
import Header, { NavbarProps } from './index';
import { useGlobals } from '../../hooks/useGlobal';

export default function HomeNavbar(props: NavbarProps) {
  const { authMember } = useGlobals();
  return <div className="home-navbar"><Header {...props} authMember={authMember} />
        <section className="hero header-frame" aria-labelledby="hero-title">
          <div className="hero__copy detail">
            <p className="eyebrow"><span aria-hidden="true" /> COFFEESHOP’GA XUSH KELIBSIZ</p>
            <h1 id="hero-title">Yaxshi kun <em>yaxshi qahvadan</em> boshlanadi.</h1>
            <p className="hero__description">Bir piyola qahva, bir lahza xotirjamlik. Sevimli ta’mingizni kashf eting va kuningizga iliqlik qo‘shing.</p>
            <a className="primary-link" href="#menu">Menyuni ko‘rish <ArrowForwardRoundedIcon fontSize="small" /></a>
            {!authMember && <button className="hero-signup signup-button" type="button" onClick={() => props.setSignupOpen(true)}>Ro‘yxatdan o‘tish</button>}
            <div className="hero__note"><span className="hero__note-icon"><LocalCafeOutlinedIcon /></span><span>Har bir lahzaga<br /><strong>bir oz iliqlik.</strong></span></div>
          </div>
          <div className="hero__visual">
            <img src="/img/latte-pour.jpg" alt="Tayyorlanayotgan latte qahvasi" />
            <div className="hero__visual-caption"><span>01 / COFFEE MOMENTS</span><span>Brewed with care.</span></div>
          </div>
        </section>
  </div>;
}
