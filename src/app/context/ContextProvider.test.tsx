import React, { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { CssBaseline } from '@mui/material';
import { ThemeProvider, THEME_ID, useTheme } from '@mui/material/styles';
import { CssVarsProvider } from '@mui/joy/styles';
import { store } from '../store';
import { useAppSelector } from '../hooks';
import theme from '../MaterailTheme';
import { Member } from '../../lib/types/member';
import ContextProvider from './ContextProvider';
import { GlobalContext, useGlobals } from '../hooks/useGlobal';
import MemberService, { invalidateAuthSession } from '../service/MemberService';

const wrapper = ({ children }: { children: ReactNode }) => <ContextProvider>{children}</ContextProvider>;
const fixture = { _id: 'fixture-member', memberNick: 'Fixture' } as Member;
beforeEach(() => { localStorage.clear(); });
afterEach(() => { jest.restoreAllMocks(); });

test('the context exposes the session and order state', async () => {
  expect(GlobalContext).toBeDefined();
  jest.spyOn(MemberService.prototype, 'getMemberDetails').mockResolvedValue(fixture);
  const { result } = renderHook(() => useGlobals(), { wrapper });
  await waitFor(() => expect(result.current.authMember).toEqual(fixture));
  const date = new Date('2024-02-03T00:00:00Z');
  act(() => { result.current.setAuthMember(null); result.current.setOrderBuilder(date); });
  expect(result.current.authMember).toBeNull();
  expect(result.current.orderBuilder).toBe(date);
});

test('an unauthenticated session removes stale member data without touching the basket', async () => {
  localStorage.setItem('memberData', JSON.stringify(fixture));
  localStorage.setItem('cardData', '[]');
  jest.spyOn(MemberService.prototype, 'getMemberDetails').mockRejectedValue({ isAxiosError: true, response: { status: 401 } });
  const { result } = renderHook(() => useGlobals(), { wrapper });
  await waitFor(() => expect(result.current.authLoading).toBe(false));
  expect(result.current.authMember).toBeNull();
  expect(localStorage.getItem('memberData')).toBeNull();
  expect(localStorage.getItem('cardData')).toBe('[]');
});

test('an older session restoration cannot replace a newly signed-in member', async () => {
  let finish!: (value: Member) => void;
  jest.spyOn(MemberService.prototype, 'getMemberDetails').mockReturnValue(new Promise(resolve => { finish = resolve; }));
  const { result } = renderHook(() => useGlobals(), { wrapper });
  const next = { _id: 'other-member', memberNick: 'Other' } as Member;
  act(() => { invalidateAuthSession(); result.current.setAuthMember(next); });
  await act(async () => { finish(fixture); });
  expect(result.current.authMember).toEqual(next);
});

test('context coexists with Redux, Material and Joy providers', async () => {
  jest.spyOn(MemberService.prototype, 'getMemberDetails').mockRejectedValue({ isAxiosError: true, response: { status: 401 } });
  Object.defineProperty(window, 'matchMedia', { writable: true, value: jest.fn().mockImplementation((query: string) => ({ matches: false, media: query, onchange: null, addListener: jest.fn(), removeListener: jest.fn(), addEventListener: jest.fn(), removeEventListener: jest.fn(), dispatchEvent: jest.fn() })) });
  const providers = ({ children }: { children: ReactNode }) => <Provider store={store}><ContextProvider><ThemeProvider theme={{ [THEME_ID]: theme }}><CssVarsProvider><CssBaseline />{children}</CssVarsProvider></ThemeProvider></ContextProvider></Provider>;
  const { result } = renderHook(() => ({ authMember: useGlobals().authMember, authLoading: useGlobals().authLoading, products: useAppSelector(state => state.productsPage.products), background: useTheme().palette.background.default }), { wrapper: providers });
  await waitFor(() => expect(result.current.authLoading).toBe(false));
  expect(result.current).toEqual({ authMember: null, authLoading: false, products: [], background: '#F7F3ED' });
});
