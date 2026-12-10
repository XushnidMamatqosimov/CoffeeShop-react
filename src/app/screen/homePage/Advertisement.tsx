import { useState } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';

interface AdvertisementProps {
  /** Enable after public/video/coffeeshop-ads.mp4 is supplied. */
  videoAvailable?: boolean;
}

export default function Advertisement({ videoAvailable = false }: AdvertisementProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });
  const [failed, setFailed] = useState(false);
  const showVideo = videoAvailable && !failed;

  return <section className="ads-coffeeshop-frame" aria-label="CoffeeShop">
    {showVideo ? <video className="ads-video" autoPlay={!reducedMotion} loop muted playsInline controls poster="/img/latte-pour.jpg" aria-label="CoffeeShop reklama videosi">
      <source type="video/mp4" src="/video/coffeeshop-ads.mp4" onError={() => setFailed(true)} />
    </video> : <img className="ads-static" src="/img/latte-pour.jpg" alt="Tayyorlanayotgan latte qahvasi" />}
    {!showVideo && <div className="ads-caption" aria-hidden="true">Brewed with care.</div>}
  </section>;
}
