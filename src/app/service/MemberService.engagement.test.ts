import axios from 'axios';
import MemberService, { getAuthSessionVersion } from './MemberService';

jest.mock('axios');
const http = axios as jest.Mocked<typeof axios>;

beforeEach(() => { http.post.mockReset(); localStorage.clear(); });

test('failed sign-in does not invalidate in-flight requests from the current session', async () => {
  const version = getAuthSessionVersion();
  http.post.mockRejectedValueOnce(new Error('Sign in failed'));
  await expect(new MemberService().login({ memberNick: 'customer', memberPassword: 'wrong' })).rejects.toThrow('Sign in failed');
  expect(getAuthSessionVersion()).toBe(version);
});

test('successful sign-in and sign-out change the session version', async () => {
  const service = new MemberService();
  const version = getAuthSessionVersion();
  http.post.mockResolvedValueOnce({ data: { member: { _id: 'member-a', memberNick: 'Customer' } } });
  await service.login({ memberNick: 'customer', memberPassword: 'password' });
  expect(getAuthSessionVersion()).toBe(version + 1);
  http.post.mockResolvedValueOnce({ data: { logout: true } });
  await service.logout();
  expect(getAuthSessionVersion()).toBe(version + 2);
  expect(localStorage.getItem('memberData')).toBeNull();
});
