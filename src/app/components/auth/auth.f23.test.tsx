import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { GlobalContext } from '../../hooks/useGlobal';
import MemberService from '../../service/MemberService';
import { Member } from '../../../lib/types/member';
import AuthenticationModal from './index';

test('switches forms, toggles password visibility and signs in', async () => {
  const member = { _id: 'member', memberNick: 'Coffee' } as Member;
  const login = jest.spyOn(MemberService.prototype, 'login').mockResolvedValue(member);
  const setAuthMember = jest.fn();
  function Fixture() {
    const [signup, setSignup] = useState(false);
    const [signin, setSignin] = useState(true);
    return <GlobalContext.Provider value={{ authMember: null, setAuthMember, orderBuilder: new Date(), setOrderBuilder: jest.fn() }}>
      <AuthenticationModal signupOpen={signup} loginOpen={signin} handleSignupClose={() => setSignup(false)} handleLoginClose={() => setSignin(false)} switchMode={value => { setSignup(value); setSignin(!value); }} />
    </GlobalContext.Provider>;
  }
  render(<Fixture />);
  fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));
  expect(await screen.findByLabelText(/Phone number/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
  const password = await screen.findByLabelText(/Password/);
  expect(password).toHaveAttribute('type', 'password');
  fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
  expect(password).toHaveAttribute('type', 'text');
  fireEvent.change(screen.getByLabelText(/Username/), { target: { value: 'Coffee' } });
  fireEvent.change(password, { target: { value: 'secret' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
  await waitFor(() => expect(setAuthMember).toHaveBeenCalledWith(member));
  expect(login).toHaveBeenCalledWith({ memberNick: 'Coffee', memberPassword: 'secret' });
  login.mockRestore();
});
