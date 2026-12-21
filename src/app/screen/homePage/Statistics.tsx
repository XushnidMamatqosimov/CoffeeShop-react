import { useTranslation } from 'react-i18next';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
const highlights = [
  { title: 'home.crafted_title', text: 'home.crafted_text', Icon: CoffeeOutlinedIcon },
  { title: 'home.fresh_title', text: 'home.fresh_text', Icon: SpaOutlinedIcon },
  { title: 'home.thoughtful_title', text: 'home.thoughtful_text', Icon: AutoAwesomeOutlinedIcon },
  { title: 'home.everyday_title', text: 'home.everyday_text', Icon: WbSunnyOutlinedIcon },
];
export default function Statistics() { const { t } = useTranslation(); return <section className="experience-strip" aria-label={t('common.experience')}><div className="home-container experience-grid">{highlights.map(({ title, text, Icon }) => <div className="experience-item" key={title}><span className="experience-icon"><Icon aria-hidden="true" /></span><div><h2>{t(title)}</h2><p>{t(text)}</p></div></div>)}</div></section>; }
