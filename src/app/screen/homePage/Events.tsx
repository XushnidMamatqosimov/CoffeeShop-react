import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { A11y, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { plans } from '../../../lib/data/plans';
export default function Events() { return <section className="home-section events-section" aria-labelledby="events-title"><div className="home-container"><div className="home-section-heading"><div><p className="home-eyebrow">BEYOND THE CUP</p><h2 id="events-title">Upcoming Events<span className="heading-dot">.</span></h2><p>Discover moments, experiences, and stories from the world of coffee.</p></div><span className="events-notice">Sample announcements · not confirmed events</span></div>
  <Swiper className="events-carousel" modules={[Navigation, Pagination, A11y]} slidesPerView={1.08} spaceBetween={18} breakpoints={{ 600: { slidesPerView: 2, spaceBetween: 24 }, 1000: { slidesPerView: 3, spaceBetween: 24 } }} navigation={{ nextEl: '.events-next', prevEl: '.events-prev' }} pagination={{ el: '.events-pagination', clickable: true }} a11y={{ prevSlideMessage: 'Previous event', nextSlideMessage: 'Next event', paginationBulletMessage: 'Go to event {{index}}' }}>
    {plans.map((event, index) => <SwiperSlide key={event.title}><article className="event-card"><div className="event-image"><img src={index % 2 ? '/img/f21/coffee-ritual.jpg' : event.img} alt="" loading="lazy" /><span>COFFEE CULTURE</span></div><div className="event-copy"><p className="home-eyebrow">SAMPLE ANNOUNCEMENT</p><h3>{event.title}</h3><p>{event.desc}</p><span>{event.date} · {event.location}</span></div></article></SwiperSlide>)}
  </Swiper><div className="events-controls"><button className="events-prev" type="button" aria-label="Previous event"><KeyboardArrowLeftIcon /></button><div className="events-pagination" /><button className="events-next" type="button" aria-label="Next event"><KeyboardArrowRightIcon /></button></div></div></section>; }
