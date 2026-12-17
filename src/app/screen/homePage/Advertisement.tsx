import { useState } from 'react';
import { Link } from 'react-router-dom';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
export default function Advertisement({ videoAvailable = false }: { videoAvailable?: boolean }) {
  const [failed, setFailed] = useState(false);
  return <section className="ritual-section"><div className="home-container ritual-grid"><div className="ritual-image">{videoAvailable && !failed ? <video controls muted playsInline poster="/img/f21/coffee-craft.jpg" aria-label="CoffeeShop promotional video" onError={() => setFailed(true)}><source src="/video/coffeeshop-ads.mp4" type="video/mp4" onError={() => setFailed(true)} /></video> : <img src="/img/f21/coffee-craft.jpg" alt="A barista pouring milk into a cup of coffee" loading="lazy" />}</div><div className="ritual-copy"><p className="home-eyebrow">MORE THAN COFFEE</p><h2>Made for Your<br /><em>Everyday Ritual.</em></h2><p>From the first sip to the final moment, discover coffee that fits naturally into your day.</p><Link className="home-button" to="/products">Explore the Menu <ArrowForwardRoundedIcon fontSize="small" /></Link><span className="ritual-mark" aria-hidden="true">COFFEE / MOMENTS / YOU</span></div></div></section>;
}
