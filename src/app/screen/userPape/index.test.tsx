import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter, Route, Switch } from 'react-router-dom';
import UserPage from './index';
import { GlobalContext } from '../../hooks/useGlobal';
import { Member } from '../../../lib/types/member';
import axios from 'axios';
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../../lib/sweetAlert';

jest.mock('axios');
const request = axios as jest.MockedFunction<typeof axios>;
jest.mock('../../../lib/sweetAlert', () => ({ sweetErrorHandling: jest.fn(), sweetTopSmallSuccessAlert: jest.fn() }));
const memberA = { _id: 'member-a', memberNick: 'Alice', memberPhone: '010111', memberType: 'USER', memberAddress: 'Seoul', memberDesc: 'Hello', memberImage: 'uploads/alice.jpg' } as Member;
const memberB = { _id: 'member-b', memberNick: 'Bob', memberPhone: '010222', memberType: 'COFFEESHOP', memberAddress: '', memberDesc: '' } as Member;
function setup(initialMember: Member | null = memberA) {
  if (initialMember) localStorage.setItem('memberData', JSON.stringify(initialMember));
  function Harness() {
    const [authMember, setAuthMember] = useState<Member | null>(initialMember);
    const [orderBuilder, setOrderBuilder] = useState(new Date());
    return <GlobalContext.Provider value={{ authMember, setAuthMember, orderBuilder, setOrderBuilder }}><MemoryRouter initialEntries={['/member-page']}><button onClick={() => { localStorage.setItem('memberData', JSON.stringify(memberB)); setAuthMember(memberB); }}>Switch account</button><button onClick={() => { const refreshed = { ...memberA, memberNick: 'Refreshed Alice' }; localStorage.setItem('memberData', JSON.stringify(refreshed)); setAuthMember(refreshed); }}>Refresh account</button><button onClick={() => { localStorage.removeItem('memberData'); setAuthMember(null); }}>Log out</button><Switch><Route path="/member-page"><UserPage /></Route><Route path="/"><p>Home redirect</p></Route></Switch></MemoryRouter></GlobalContext.Provider>;
  }
  return render(<Harness />);
}
beforeEach(() => { localStorage.clear(); request.mockReset(); (sweetErrorHandling as jest.Mock).mockResolvedValue(undefined); (sweetTopSmallSuccessAlert as jest.Mock).mockResolvedValue(undefined); Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: jest.fn().mockReturnValue('blob:preview') }); Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: jest.fn() }); });

test('profile displays the authenticated member and initializes all settings', () => {
  setup();
  expect(screen.getByRole('heading', { name: 'Mening profilim' })).toBeInTheDocument();
  expect(screen.getByText('Alice')).toBeInTheDocument();
  expect(screen.getByText('USER')).toBeInTheDocument();
  expect(screen.getByText('Seoul')).toBeInTheDocument();
  expect(screen.getByText('Hello', { selector: '.user-desc' })).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Username' })).toHaveValue('Alice');
  expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveValue('010111');
  expect(screen.getByRole('textbox', { name: 'Address' })).toHaveValue('Seoul');
  expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue('Hello');
  expect(screen.getByAltText('Member profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/alice.jpg');
  expect(screen.getByLabelText('User')).toBeInTheDocument();
});

test('switching accounts resets settings and shows defaults without the old profile', () => {
  setup();
  fireEvent.change(screen.getByRole('textbox', { name: 'Username' }), { target: { value: 'Unsaved change' } });
  fireEvent.click(screen.getByRole('button', { name: 'Switch account' }));
  expect(screen.getByRole('textbox', { name: 'Username' })).toHaveValue('Bob');
  expect(screen.getByText('No Address')).toBeInTheDocument();
  expect(screen.getByText('No description')).toBeInTheDocument();
  expect(screen.getByAltText('Member profile')).toHaveAttribute('src', '/icons/default-user.svg');
  expect(screen.getByLabelText('CoffeeShop')).toBeInTheDocument();
  expect(screen.queryByText('Alice')).not.toBeInTheDocument();
});

test('unauthenticated member is redirected', () => {
  setup(null);
  expect(screen.getByText('Home redirect')).toBeInTheDocument();
});

test.each(['image/png', 'image/jpeg', 'image/jpg'])('%s is previewed locally and URLs are released', (type) => {
  const { unmount } = setup();
  const input = screen.getByLabelText('Upload profile image');
  const file = new File(['image'], 'photo.jpg', { type });
  fireEvent.change(input, { target: { files: [file] } });
  expect(URL.createObjectURL).toHaveBeenCalledWith(file);
  expect(screen.getByAltText('Profil rasmi')).toHaveAttribute('src', 'blob:preview');
  expect(screen.getByAltText('Member profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/alice.jpg');
  unmount();
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
});

test('invalid image is rejected and cancelling selection does not crash', () => {
  setup();
  const input = screen.getByLabelText('Upload profile image');
  fireEvent.change(input, { target: { files: [] } });
  fireEvent.change(input, { target: { files: [new File(['x'], 'x.svg', { type: 'image/svg+xml' })] } });
  expect(sweetErrorHandling).toHaveBeenCalled();
  expect(URL.createObjectURL).not.toHaveBeenCalled();
  expect(screen.getByAltText('Profil rasmi')).toHaveAttribute('src', 'http://localhost:5001/uploads/alice.jpg');
});


test('save uses a credentialed multipart request and synchronizes confirmed profile and image', async () => {
  const updated = { ...memberA, memberNick: 'Alice updated', memberPhone: '010999', memberAddress: '', memberDesc: '', memberImage: 'uploads/updated.png', memberPassword: 'must-not-cache', accessToken: 'must-not-cache' };
  request.mockResolvedValueOnce({ data: updated });
  setup();
  fireEvent.change(screen.getByRole('textbox', { name: 'Username' }), { target: { value: 'Alice updated' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Phone' }), { target: { value: '010999' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Address' }), { target: { value: '' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Description' }), { target: { value: '' } });
  const file = new File(['image'], 'updated.png', { type: 'image/png' });
  fireEvent.change(screen.getByLabelText('Upload profile image'), { target: { files: [file] } });
  expect(request).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  await screen.findByText('Alice updated');
  const [url, config] = request.mock.calls[0];
  expect(url).toBe('http://localhost:5001/member/update');
  expect(config).toEqual(expect.objectContaining({ method: 'POST', withCredentials: true }));
  expect(config?.headers).toBeUndefined();
  const form = config?.data as FormData;
  expect(form.get('memberNick')).toBe('Alice updated');
  expect(form.get('memberPhone')).toBe('010999');
  expect(form.get('memberAddress')).toBe('');
  expect(form.get('memberDesc')).toBe('');
  expect(form.get('memberImage')).toBe(file);
  expect(form.has('memberPassword')).toBe(false);
  expect(form.has('memberId')).toBe(false);
  expect(form.has('memberType')).toBe(false);
  expect(form.has('memberStatus')).toBe(false);
  expect(form.has('memberPoints')).toBe(false);
  expect(screen.getByAltText('Member profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/updated.png');
  expect(screen.getByAltText('Profil rasmi')).toHaveAttribute('src', 'http://localhost:5001/uploads/updated.png');
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  const saved = JSON.parse(localStorage.getItem('memberData') || '{}');
  expect(saved.memberNick).toBe('Alice updated');
  expect(saved.memberPassword).toBeUndefined();
  expect(saved.accessToken).toBeUndefined();
  expect(sweetTopSmallSuccessAlert).toHaveBeenCalled();
});

test('a missing required username or phone does not send a request', () => {
  setup();
  fireEvent.change(screen.getByRole('textbox', { name: 'Username' }), { target: { value: '   ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  expect(request).not.toHaveBeenCalled();
  expect(sweetErrorHandling).toHaveBeenCalled();
});

test('image-only changes work when optional profile fields are empty', async () => {
  const initial = { ...memberA, memberAddress: '', memberDesc: '' };
  request.mockResolvedValueOnce({ data: { ...initial, memberImage: 'uploads/new.jpg' } });
  setup(initial);
  const image = new File(['image'], 'new.jpg', { type: 'image/jpeg' });
  fireEvent.change(screen.getByLabelText('Upload profile image'), { target: { files: [image] } });
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  await waitFor(() => expect(screen.getByAltText('Member profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/new.jpg'));
  expect((request.mock.calls[0][1]?.data as FormData).get('memberImage')).toBe(image);
});

test('a failed or wrong-member response never replaces the confirmed cached profile', async () => {
  request.mockResolvedValueOnce({ data: memberB });
  setup();
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  await waitFor(() => expect(sweetErrorHandling).toHaveBeenCalled());
  expect(screen.getByText('Alice')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('memberData') || '{}')._id).toBe('member-a');
  expect(sweetTopSmallSuccessAlert).not.toHaveBeenCalled();
});

test('a failed upload keeps the confirmed profile and cache intact', async () => {
  request.mockRejectedValueOnce(new Error('network failed'));
  setup();
  fireEvent.change(screen.getByLabelText('Upload profile image'), { target: { files: [new File(['x'], 'new.png', { type: 'image/png' })] } });
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  await waitFor(() => expect(sweetErrorHandling).toHaveBeenCalled());
  expect(screen.getByAltText('Member profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/alice.jpg');
  expect(JSON.parse(localStorage.getItem('memberData') || '{}').memberImage).toBe('uploads/alice.jpg');
  expect(sweetTopSmallSuccessAlert).not.toHaveBeenCalled();
});

test('a malformed image response does not persist a browser preview URL', async () => {
  request.mockResolvedValueOnce({ data: { ...memberA, memberImage: 'blob:invalid-server-image' } });
  setup();
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  await waitFor(() => expect(sweetErrorHandling).toHaveBeenCalled());
  expect(JSON.parse(localStorage.getItem('memberData') || '{}').memberImage).toBe('uploads/alice.jpg');
});

test('duplicate saves are blocked and old responses cannot overwrite a new account', async () => {
  let finish!: (value: unknown) => void;
  request.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
  setup();
  const save = screen.getByRole('button', { name: 'Save Changes' });
  fireEvent.click(save);
  fireEvent.click(save);
  expect(request).toHaveBeenCalledTimes(1);
  expect(save).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Switch account' }));
  await act(async () => finish({ data: { ...memberA, memberNick: 'Late Alice' } }));
  expect(screen.getByRole('textbox', { name: 'Username' })).toHaveValue('Bob');
  expect(JSON.parse(localStorage.getItem('memberData') || '{}')._id).toBe('member-b');
  expect(screen.queryByText('Late Alice')).not.toBeInTheDocument();
  expect(sweetTopSmallSuccessAlert).not.toHaveBeenCalled();
});

test('a pending update cannot restore the profile after logout', async () => {
  let finish!: (value: unknown) => void;
  request.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
  setup();
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
  await act(async () => finish({ data: memberA }));
  expect(screen.getByText('Home redirect')).toBeInTheDocument();
  expect(localStorage.getItem('memberData')).toBeNull();
});

test('an updated session for the same account resets the form and rejects its old response', async () => {
  let finish!: (value: unknown) => void;
  request.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
  setup();
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  fireEvent.click(screen.getByRole('button', { name: 'Refresh account' }));
  expect(screen.getByRole('textbox', { name: 'Username' })).toHaveValue('Refreshed Alice');
  await act(async () => finish({ data: { ...memberA, memberNick: 'Old response' } }));
  expect(screen.getByRole('textbox', { name: 'Username' })).toHaveValue('Refreshed Alice');
  expect(JSON.parse(localStorage.getItem('memberData') || '{}').memberNick).toBe('Refreshed Alice');
});
