import Header, { NavbarProps } from './index';
import { useGlobals } from '../../hooks/useGlobal';

export default function OtherNavbar(props: NavbarProps) {
  const { authMember } = useGlobals();
  return <div className="other-navbar"><Header {...props} authMember={authMember} /></div>;
}
