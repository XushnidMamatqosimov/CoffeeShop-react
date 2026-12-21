import { useTranslation } from 'react-i18next';
const brands = [
  { name: 'Starbucks', image: 'starbucks.svg' },
  { name: 'Costa Coffee', image: 'costa.png' },
  { name: 'Lavazza', image: 'lavazza.svg' },
  { name: 'illy', image: 'illy.svg' },
  { name: 'Blue Bottle Coffee', image: 'blue-bottle.jpg' },
];

export default function Brands() {
  const { t } = useTranslation();
  return <section className="brands-section" aria-labelledby="brands-title">
    <div className="home-container">
      <div className="brands-heading">
        <p className="home-eyebrow">{t('home.the_world_of_coffee')}</p>
        <h2 id="brands-title">{t('home.iconic_coffee_brands')}<span className="heading-dot">.</span></h2>
        <p>{t('home.celebrating_the_brands_that_shaped_global_coffee_cultur')}</p>
      </div>
      <div className="brands-list">
        {brands.map(brand => <div className="brand-item" key={brand.name}>
          <div className="brand-image"><img src={`${process.env.PUBLIC_URL}/img/brands/${brand.image}`} alt="" loading="lazy" /></div>
          <span>{brand.name}</span>
        </div>)}
      </div>
      <p className="brands-disclaimer">{t('home.an_independent_tribute_to_global_coffee_culture_brand_n')}</p>
    </div>
  </section>;
}
