import Header, { NavbarProps } from './index';
import { useGlobals } from '../../hooks/useGlobal';

export default function OtherNavbar(props: NavbarProps) {
  const { authMember, profileImagePreview } = useGlobals();
  return <div className="other-navbar"><Header {...props} authMember={authMember} profileImagePreview={authMember && profileImagePreview?.memberId === authMember._id ? profileImagePreview.url : undefined} /></div>;
}
