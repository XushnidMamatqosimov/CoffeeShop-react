import React, { ReactNode, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import Cookies from 'universal-cookie';
import { Member } from '../../lib/types/member';
import { GlobalContext } from '../hooks/useGlobal';
import MemberService, { getAuthSessionVersion } from '../service/MemberService';

function readMember(): Member | null {
  if (!new Cookies().get('accessToken')) { localStorage.removeItem('memberData'); return null; }
  try { const value = JSON.parse(localStorage.getItem('memberData') || 'null') as Member | null; return value && typeof value._id === 'string' ? value : null; }
  catch { localStorage.removeItem('memberData'); return null; }
}
const ContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authMember, setAuthMember] = useState<Member | null>(readMember);
  const memberRef = useRef(authMember);
  memberRef.current = authMember;
  const [orderBuilder, setOrderBuilder] = useState<Date>(new Date());
  useEffect(() => {
    const memberId = memberRef.current?._id;
    if (!memberId) return;
    const version = getAuthSessionVersion();
    let active = true;
    const current = () => active && memberRef.current?._id === memberId && getAuthSessionVersion() === version;
    new MemberService().getMemberDetails().then(member => {
      if (!current() || !member?._id) return;
      const safe: Member & { accessToken?: unknown } = { ...member };
      delete safe.memberPassword; delete safe.accessToken;
      localStorage.setItem('memberData', JSON.stringify(safe)); setAuthMember(safe);
    }).catch(error => {
      if (current() && axios.isAxiosError(error) && error.response?.status === 401) { localStorage.removeItem('memberData'); setAuthMember(null); }
    });
    return () => { active = false; };
  }, []);
  return <GlobalContext.Provider value={{ authMember, setAuthMember, orderBuilder, setOrderBuilder }}>{children}</GlobalContext.Provider>;
};
export default ContextProvider;
