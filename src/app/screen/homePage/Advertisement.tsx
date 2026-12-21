import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
export default function Advertisement({ videoAvailable = false }: { videoAvailable?: boolean }) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);
  return <section className="ritual-section"><div className="home-container ritual-grid"><div className="ritual-image">{videoAvailable && !failed ? <video controls muted playsInline poster="/img/f21/coffee-craft.jpg" aria-label={t('home.coffeeshop_promotional_video')} onError={() => setFailed(true)}><source src="/video/coffeeshop-ads.mp4" type="video/mp4" onError={() => setFailed(true)} /></video> : <img src="/img/f21/coffee-craft.jpg" alt={t('home.a_barista_pouring_milk_into_a_cup_of_coffee')} loading="lazy" />}</div><div className="ritual-copy"><p className="home-eyebrow">{t('home.more_than_coffee')}</p><h2>{t('home.made_for_your')}<br /><em>{t('home.everyday_ritual')}</em></h2><p>{t('home.from_the_first_sip_to_the_final_moment_discover_coffee_')}</p><Link className="home-button" to="/products">{t('home.explore_the_menu')} <ArrowForwardRoundedIcon fontSize="small" /></Link><span className="ritual-mark" aria-hidden="true">{t('home.coffee_moments_you')}</span></div></div></section>;
}
