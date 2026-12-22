import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { rethrieveTopUsers } from './selector';
import { serverApi } from '../../../lib/config';
export default function ActiveUsers({ status = 'ready' }: { status?: string }) {
  const { t } = useTranslation();
  const members = useSelector(rethrieveTopUsers);
  return <section className="home-section community-section" aria-labelledby="community-title"><div className="home-container"><div className="home-section-heading"><div><p className="home-eyebrow">{t('home.our_coffee_community')}</p><h2 id="community-title">{t('home.top_customers')}<span className="heading-dot">.</span></h2><p>{t('home.meet_the_members_who_make_our_coffee_community_special')}</p></div><span className="community-note">{t('home.good_coffee_better_together')}</span></div><div className="community-grid">{status === 'loading' ? <p className="home-empty" role="status">{t('home.loading_customers')}</p> : status === 'error' ? <p className="home-empty" role="alert">{t('home.unable_to_load_customers')}</p> : members.length ? members.map(member => <article className="community-card" key={member._id}><div className="community-card-image"><img src={member.memberImage ? `${serverApi}/${member.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg'} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = '/icons/default-user.svg'; }} alt="" loading="lazy" /></div><h3>{member.memberNick}</h3>{typeof member.memberPoints === 'number' && <p>{member.memberPoints} {t('home.points')}</p>}</article>) : <p className="home-empty">{t('home.no_top_customers_to_show_yet')}</p>}</div></div></section>;
}
