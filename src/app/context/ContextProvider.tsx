import React, { ReactNode, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Member } from '../../lib/types/member';
import { GlobalContext, ProfileImagePreview } from '../hooks/useGlobal';
import MemberService, { getAuthSessionVersion } from '../service/MemberService';

const ContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authMember, setAuthMember] = useState<Member | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileImagePreview, setProfileImagePreview] = useState<ProfileImagePreview | null>(null);
  const memberRef = useRef(authMember);
  memberRef.current = authMember;
  const [orderBuilder, setOrderBuilder] = useState<Date>(new Date());
  useEffect(() => {
    const version = getAuthSessionVersion();
    let active = true;
    const current = () => active && !memberRef.current && getAuthSessionVersion() === version;
    new MemberService().getMemberDetails().then(member => {
      if (!current() || !member?._id) return;
      const safe: Member & { accessToken?: unknown } = { ...member };
      delete safe.memberPassword; delete safe.accessToken;
      localStorage.setItem('memberData', JSON.stringify(safe)); setAuthMember(safe);
    }).catch(error => {
      if (current() && axios.isAxiosError(error) && [401, 403].includes(error.response?.status || 0)) { localStorage.removeItem('memberData'); setAuthMember(null); }
    }).finally(() => { if (active) setAuthLoading(false); });
    return () => { active = false; };
  }, []);
  return <GlobalContext.Provider value={{ authMember, authLoading, setAuthMember, profileImagePreview, setProfileImagePreview, orderBuilder, setOrderBuilder }}>{children}</GlobalContext.Provider>;
};
export default ContextProvider;
