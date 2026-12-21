import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useGlobals } from '../../hooks/useGlobal';
import '../../../css/footer.css';
export default function Footer() {
  const { t } = useTranslation();
  const { authMember } = useGlobals();
  return <footer className="site-footer footer-layout"><div className="footer-inner"><div className="footer-columns"><div className="footer-brand"><Link to="/" aria-label={t('footer.coffeeshop_home')}><img className="footer-logo" src="/img/coffeeshop-logo.svg" alt="CoffeeShop" /></Link><p>{t('footer.thoughtfully_crafted_coffee_and_everyday_moments_brough')}</p></div><div><h2>{t('footer.explore')}</h2><nav aria-label={t('footer.explore')}><Link to="/">{t('footer.home')}</Link><Link to="/products">{t('footer.menu')}</Link>{authMember && <><Link to="/orders">{t('footer.my_orders')}</Link><Link to="/member-page">{t('footer.my_account')}</Link></>}</nav></div><div><h2>{t('footer.customer_care')}</h2><nav aria-label={t('footer.customer_care_2')}><Link to="/help">{t('footer.help_center')}</Link><Link to="/help#faq">{t('footer.faq')}</Link><Link to="/help#terms">{t('footer.terms_and_conditions')}</Link><Link to="/help#contact">{t('footer.contact')}</Link></nav></div><div><h2>{t('footer.stay_connected')}</h2><p>{t('footer.have_a_question_we_are_here_to_help')}</p><Link className="footer-contact" to="/help#contact">{t('footer.visit_our_help_center')} <span aria-hidden="true">↗</span></Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {t('footer.coffeeshop_all_rights_reserved')}</span><span>{t('footer.made_for_everyday_moments')}</span></div></div></footer>;
}
