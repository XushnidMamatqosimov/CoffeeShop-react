import { useTranslation } from 'react-i18next';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { A11y, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { plans } from '../../../lib/data/plans';
export default function Events() {
  const { t } = useTranslation(); const eventText = t('home.event_items', { returnObjects: true }) as { title: string; desc: string }[]; return <section className="home-section events-section" aria-labelledby="events-title"><div className="home-container"><div className="home-section-heading"><div><p className="home-eyebrow">{t('home.beyond_the_cup')}</p><h2 id="events-title">{t('home.upcoming_events')}<span className="heading-dot">.</span></h2><p>{t('home.discover_moments_experiences_and_stories_from_the_world')}</p></div><span className="events-notice">{t('home.sample_announcements_not_confirmed_events')}</span></div>
  <Swiper className="events-carousel" modules={[Navigation, Pagination, A11y]} slidesPerView={1.08} spaceBetween={18} breakpoints={{ 600: { slidesPerView: 2, spaceBetween: 24 }, 1000: { slidesPerView: 3, spaceBetween: 24 } }} navigation={{ nextEl: '.events-next', prevEl: '.events-prev' }} pagination={{ el: '.events-pagination', clickable: true }} a11y={{ prevSlideMessage: t('home.previous_event'), nextSlideMessage: t('home.next_event'), paginationBulletMessage: t('home.go_to_event_index') }}>
    {plans.map((event, index) => <SwiperSlide key={event.title}><article className="event-card"><div className="event-image"><img src={index % 2 ? '/img/f21/coffee-ritual.jpg' : event.img} alt="" loading="lazy" /><span>{t('home.coffee_culture')}</span></div><div className="event-copy"><p className="home-eyebrow">{t('home.sample_announcement')}</p><h3>{eventText[index].title}</h3><p>{eventText[index].desc}</p><span>{t('home.demonstration')} · {t('home.online')}</span></div></article></SwiperSlide>)}
  </Swiper><div className="events-controls"><button className="events-prev" type="button" aria-label={t('home.previous_event')}><KeyboardArrowLeftIcon /></button><div className="events-pagination" /><button className="events-next" type="button" aria-label={t('home.next_event')}><KeyboardArrowRightIcon /></button></div></div></section>; }
