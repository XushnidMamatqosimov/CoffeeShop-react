import { Box, Container, Stack } from '@mui/material';
import FacebookIcon from '@mui/icons-material/Facebook';
import InstagramIcon from '@mui/icons-material/Instagram';
import TelegramIcon from '@mui/icons-material/Telegram';
import YouTubeIcon from '@mui/icons-material/YouTube';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { Redirect } from 'react-router-dom';
import { useGlobals } from '../../hooks/useGlobal';
import { serverApi } from '../../../lib/config';
import { MemberType } from '../../../lib/enums/memberTypeEnum';
import { Settings } from './Settings';
import '../../../css/userPage.css';

export default function UserPage() {
  const { authMember } = useGlobals();
  if (!authMember) return <Redirect to="/" />;
  const image = authMember.memberImage ? `${serverApi}/${authMember.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg';
  return <main className="user-page"><Container><Stack className="my-page-frame">
    <Stack className="my-page-left"><div><p className="profile-kicker">MENING HISOBIM</p><h1 className="menu-name">Mening profilim</h1><p className="profile-intro">Shaxsiy ma’lumotlaringizni yangilang.</p><Box className="menu-content"><Settings key={authMember._id} /></Box></div></Stack>
    <Stack className="my-page-right"><Box className="order-info-box"><div className="order-user-img"><img src={image} className="order-user-avatar" alt="Member profile" /><span className="order-user-icon-box" aria-label={authMember.memberType === MemberType.COFFEESHOP ? 'CoffeeShop' : 'User'}>{authMember.memberType === MemberType.COFFEESHOP ? <StorefrontOutlinedIcon aria-hidden="true" /> : <PersonOutlineIcon aria-hidden="true" />}</span></div>
      <span className="order-user-name">{authMember.memberNick}</span><span className="order-user-prof">{authMember.memberType}</span><span className="order-user-prof">{authMember.memberAddress || 'No Address'}</span>
      <Box className="user-media-box" aria-hidden="true"><FacebookIcon /><InstagramIcon /><TelegramIcon /><YouTubeIcon /></Box><p className="user-desc">{authMember.memberDesc || 'No description'}</p>
    </Box></Stack>
  </Stack></Container></main>;
}
