import { useTranslation } from 'react-i18next';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Link } from 'react-router-dom';
import Header, { NavbarProps } from './index';
import { useGlobals } from '../../hooks/useGlobal';

export default function HomeNavbar(props: NavbarProps) {
  const { t } = useTranslation();
  const { authMember, profileImagePreview } = useGlobals();
  return <div className="home-navbar"><Header {...props} authMember={authMember} profileImagePreview={authMember && profileImagePreview?.memberId === authMember._id ? profileImagePreview.url : undefined} />
    <section className="hero" aria-labelledby="hero-title"><div className="hero__copy">
      <p className="home-eyebrow">{t('navigation.specialty_coffee_experience')}</p>
      <h1 id="hero-title">{t('navigation.every_cup')}<br /><em>{t('navigation.a_moment_to_savor')}</em></h1>
      <p className="hero__description">{t('navigation.discover_carefully_crafted_coffee_refreshing_drinks_and')}</p>
      <div className="hero__actions"><Link className="home-button" to="/products">{t('navigation.explore_our_menu')} <ArrowForwardRoundedIcon fontSize="small" /></Link><a className="home-text-link" href="#menu">{t('navigation.discover_more')} <span aria-hidden="true">↘</span></a></div>
      <div className="hero__note"><span className="hero__note-line" /> {t('navigation.a_little_warmth_in_every_moment')}</div>
    </div><div className="hero__visual"><img src="/img/f21/coffee-ritual.jpg" alt={t('navigation.a_cup_of_latte_held_at_a_wooden_table')} /><span className="hero__visual-caption">{t('navigation.the_art_of_slowing_down')} <span>01 / 03</span></span></div></section>
  </div>;
}
