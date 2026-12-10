import { useEffect, useRef, useState } from 'react';
import { Box, Container, Stack } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import RecordVoiceOverOutlinedIcon from '@mui/icons-material/RecordVoiceOverOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SwiperCore from 'swiper';
import type { Swiper as SwiperInstance } from 'swiper';
import { Autoplay, Navigation, Pagination, A11y } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { plans } from '../../../lib/data/plans';

SwiperCore.use([Autoplay, Navigation, Pagination, A11y]);

export default function Events() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [playing, setPlaying] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) { swiperRef.current?.autoplay.stop(); setPlaying(false); }
  }, [reducedMotion]);

  function toggleAutoplay() {
    const swiper = swiperRef.current;
    if (!swiper) return;
    if (playing) swiper.autoplay.stop(); else swiper.autoplay.start();
    setPlaying(!playing);
  }

  return <section className="events-frame" aria-labelledby="events-title"><Container><Stack className="events-main">
    <Box className="events-text"><h2 className="category-title" id="events-title">Events</h2><p>Namuna ma’lumotlari — tasdiqlangan tadbirlar emas.</p></Box>
    <Swiper className="events-info" slidesPerView="auto" centeredSlides spaceBetween={30}
      navigation={{ nextEl: '.events-frame .swiper-button-next', prevEl: '.events-frame .swiper-button-prev' }}
      pagination={{ el: '.events-frame .swiper-pagination', clickable: true }}
      a11y={{ prevSlideMessage: 'Oldingi tadbir', nextSlideMessage: 'Keyingi tadbir', paginationBulletMessage: '{{index}}-tadbirga o‘tish' }}
      autoplay={reducedMotion ? false : { delay: 2000, disableOnInteraction: true }}
      onSwiper={(swiper: SwiperInstance) => { swiperRef.current = swiper; if (reducedMotion) swiper.autoplay.stop(); }}
      onAutoplayStart={() => setPlaying(true)} onAutoplayStop={() => setPlaying(false)}>
      {plans.map((value) => <SwiperSlide key={value.title} className="events-info-frame">
        <div className="events-img"><img src={value.img} alt={value.title} loading="lazy" /></div>
        <Box className="events-desc"><Box className="events-bott"><Box className="bott-left">
          <div className="event-title-speaker"><strong>{value.title}</strong><div className="event-organizator"><RecordVoiceOverOutlinedIcon aria-hidden="true" /><p className="spec-text-author">{value.author}</p></div></div>
          <p className="text-desc">{value.desc}</p>
          <div className="bott-info"><div className="bott-info-main"><EventOutlinedIcon aria-hidden="true" />{value.date}</div><div className="bott-info-main"><LocationOnOutlinedIcon aria-hidden="true" />{value.location}</div></div>
        </Box></Box></Box>
      </SwiperSlide>)}
    </Swiper>
    <Box className="prev-next-frame"><button type="button" className="swiper-button-prev" aria-label="Oldingi tadbir"><KeyboardArrowLeftIcon /></button><div className="dot-frame-pagination swiper-pagination" /><button type="button" className="swiper-button-next" aria-label="Keyingi tadbir"><KeyboardArrowRightIcon /></button></Box>
    <button type="button" className="events-autoplay-control" onClick={toggleAutoplay} disabled={reducedMotion}>{reducedMotion ? 'Avtomatik aylantirish o‘chirilgan' : playing ? 'Avtomatik aylantirishni to‘xtatish' : 'Avtomatik aylantirishni boshlash'}</button>
  </Stack></Container></section>;
}
