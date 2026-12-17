import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
const highlights = [
  { title: 'Crafted Coffee', text: 'Made with care, cup by cup.', Icon: CoffeeOutlinedIcon },
  { title: 'Fresh Ingredients', text: 'Thoughtfully chosen flavors.', Icon: SpaOutlinedIcon },
  { title: 'Thoughtful Selection', text: 'Something for every taste.', Icon: AutoAwesomeOutlinedIcon },
  { title: 'Everyday Moments', text: 'A little pause, just for you.', Icon: WbSunnyOutlinedIcon },
];
export default function Statistics() { return <section className="experience-strip" aria-label="The CoffeeShop experience"><div className="home-container experience-grid">{highlights.map(({ title, text, Icon }) => <div className="experience-item" key={title}><span className="experience-icon"><Icon aria-hidden="true" /></span><div><h2>{title}</h2><p>{text}</p></div></div>)}</div></section>; }
