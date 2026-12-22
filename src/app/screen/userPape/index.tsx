import { useTranslation } from 'react-i18next';
import { Box, Container, Stack } from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TelegramIcon from '@mui/icons-material/Telegram';
import YouTubeIcon from '@mui/icons-material/YouTube';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { Redirect } from 'react-router-dom';
import { useGlobals } from '../../hooks/useGlobal';
import { optionLabel } from '../../../lib/productOptions';
import { serverApi } from '../../../lib/config';
import { MemberType } from '../../../lib/enums/memberTypeEnum';
import SavedCards from '../../components/payment/SavedCards';
import { Settings } from './Settings';
import '../../../css/userPage.css';

export default function UserPage() {
  const { t } = useTranslation();
  const { authMember, profileImagePreview } = useGlobals();
  if (!authMember) return <Redirect to="/" />;
  const image = profileImagePreview?.memberId === authMember._id ? profileImagePreview.url : authMember.memberImage ? `${serverApi}/${authMember.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg';
  return <main className="user-page"><Container><Stack className="my-page-frame">
    <Stack className="my-page-left"><div><h1 className="menu-name">{t('member.my_account_2')}</h1><p className="profile-intro">{t('member.update_your_personal_information')}</p><Box className="menu-content"><Settings key={authMember._id} /><SavedCards key={`cards-${authMember._id}`} /></Box></div></Stack>
    <Stack className="my-page-right"><Box className="order-info-box"><div className="order-user-img"><img src={image} className="order-user-avatar" alt={t('member.member_profile')} /><span className="order-user-icon-box" aria-label={authMember.memberType === MemberType.COFFEESHOP ? 'CoffeeShop' : t('options.USER')}>{authMember.memberType === MemberType.COFFEESHOP ? <StorefrontOutlinedIcon aria-hidden="true" /> : <PersonOutlineIcon aria-hidden="true" />}</span></div>
      <span className="order-user-name">{authMember.memberNick}</span><span className="order-user-prof">{optionLabel(authMember.memberType)}</span><span className="order-user-prof">{authMember.memberPoints ?? 0} {t('member.points')}</span><span className="order-user-prof">{authMember.memberAddress || t('member.no_address')}</span>
      <Box className="user-media-box" aria-hidden="true"><FacebookIcon /><InstagramIcon /><TelegramIcon /><YouTubeIcon /></Box><p className="user-desc">{authMember.memberDesc || t('member.no_description')}</p>
    </Box></Stack>
  </Stack></Container></main>;
}
