import { act, render, screen, waitFor } from '@testing-library/react';
import ContextProvider from './ContextProvider';
import { useGlobals } from '../hooks/useGlobal';
import MemberService from '../service/MemberService';
import { Member } from '../../lib/types/member';

function Session() {
  const { authMember, authLoading } = useGlobals();
  return <span>{authLoading ? 'Loading session' : authMember?.memberNick || 'Guest'}</span>;
}

afterEach(() => { jest.restoreAllMocks(); localStorage.clear(); });

test('restores an HttpOnly cookie session from the backend', async () => {
  let finish!: (member: Member) => void;
  jest.spyOn(MemberService.prototype, 'getMemberDetails').mockReturnValue(new Promise(resolve => { finish = resolve; }));
  render(<ContextProvider><Session /></ContextProvider>);
  expect(screen.getByText('Loading session')).toBeInTheDocument();
  await act(async () => { finish({ _id: 'm1', memberNick: 'Customer' } as Member); });
  expect(await screen.findByText('Customer')).toBeInTheDocument();
});

test('an invalid session does not restore a cached member', async () => {
  localStorage.setItem('memberData', JSON.stringify({ _id: 'old', memberNick: 'Old user' }));
  jest.spyOn(MemberService.prototype, 'getMemberDetails').mockRejectedValue({ isAxiosError: true, response: { status: 401 } });
  render(<ContextProvider><Session /></ContextProvider>);
  await waitFor(() => expect(screen.getByText('Guest')).toBeInTheDocument());
  expect(localStorage.getItem('memberData')).toBeNull();
});
