import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import { Member } from '../../../lib/types/member';
import { GlobalContext, ProfileImagePreview } from '../../hooks/useGlobal';
import OtherNavbar from '../../components/headers/OtherNavbar';
import UserPage from './index';
import ContextProvider from '../../context/ContextProvider';
import MemberService from '../../service/MemberService';

jest.mock('axios');
jest.mock('../../../lib/sweetAlert', () => ({ sweetErrorHandling: jest.fn().mockResolvedValue(undefined), sweetTopSmallSuccessAlert: jest.fn().mockResolvedValue(undefined) }));
const request = axios as jest.MockedFunction<typeof axios>;
const member = { _id: 'member-a', memberNick: 'Alice', memberPhone: '010111', memberType: 'USER', memberImage: 'uploads/old.jpg' } as Member;
const other = { _id: 'member-b', memberNick: 'Bob', memberPhone: '010222', memberType: 'USER' } as Member;
const props = { orderType: null, setOrderType: jest.fn(), cardItems: [], onAdd: jest.fn(), onRemove: jest.fn(), onDelete: jest.fn(), onDeleteAll: jest.fn(), setSignupOpen: jest.fn(), setLoginOpen: jest.fn(), anchorEl: null, handleLogoutClick: jest.fn(), handleCloseLogout: jest.fn(), handleLogoutRequest: jest.fn() };

function setup() {
  localStorage.setItem('memberData', JSON.stringify(member));
  function Harness() {
    const [authMember, setAuthMember] = useState<Member | null>(member);
    const [profileImagePreview, setProfileImagePreview] = useState<ProfileImagePreview | null>(null);
    const [showProfile, setShowProfile] = useState(true);
    return <GlobalContext.Provider value={{ authMember, setAuthMember, profileImagePreview, setProfileImagePreview, orderBuilder: new Date(0), setOrderBuilder: jest.fn() }}><MemoryRouter><OtherNavbar {...props} /><button onClick={() => { localStorage.setItem('memberData', JSON.stringify(other)); setAuthMember(other); }}>Switch account</button><button onClick={() => setShowProfile(false)}>Leave profile</button>{showProfile && <UserPage />}</MemoryRouter></GlobalContext.Provider>;
  }
  return render(<Harness />);
}

beforeEach(() => {
  localStorage.clear(); request.mockReset();
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: jest.fn().mockReturnValue('blob:profile-preview') });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: jest.fn() });
});

test('selected image appears in the form, account card and header, then uses the confirmed backend image after saving', async () => {
  request.mockResolvedValueOnce({ data: { ...member, memberImage: 'uploads/new.jpg' } });
  setup();
  const file = new File(['image'], 'photo.jpg', { type: 'image/jpeg' });
  fireEvent.change(screen.getByLabelText('Upload profile image'), { target: { files: [file] } });
  for (const name of ['Profile', 'Member profile', 'Alice profile']) expect(screen.getByAltText(name)).toHaveAttribute('src', 'blob:profile-preview');
  expect(request).not.toHaveBeenCalled();
  expect(localStorage.getItem('memberData')).not.toContain('blob:');
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  await waitFor(() => expect(screen.getByAltText('Alice profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/new.jpg'));
  for (const name of ['Profile', 'Member profile']) expect(screen.getByAltText(name)).toHaveAttribute('src', 'http://localhost:5001/uploads/new.jpg');
  expect((request.mock.calls[0][1]?.data as FormData).get('memberImage')).toBe(file);
  expect(JSON.parse(localStorage.getItem('memberData')!).memberImage).toBe('uploads/new.jpg');
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:profile-preview');
});

test('leaving the page discards an unsaved preview and restores the saved header image', () => {
  setup();
  fireEvent.change(screen.getByLabelText('Upload profile image'), { target: { files: [new File(['image'], 'photo.png', { type: 'image/png' })] } });
  expect(screen.getByAltText('Alice profile')).toHaveAttribute('src', 'blob:profile-preview');
  fireEvent.click(screen.getByRole('button', { name: 'Leave profile' }));
  expect(screen.getByAltText('Alice profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/old.jpg');
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:profile-preview');
});

test('switching accounts never displays the prior account preview', () => {
  setup();
  fireEvent.change(screen.getByLabelText('Upload profile image'), { target: { files: [new File(['image'], 'photo.png', { type: 'image/png' })] } });
  fireEvent.click(screen.getByRole('button', { name: 'Switch account' }));
  expect(screen.getByAltText('Bob profile')).toHaveAttribute('src', '/icons/default-user.svg');
  expect(screen.getByAltText('Member profile')).toHaveAttribute('src', '/icons/default-user.svg');
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:profile-preview');
});

test('a refreshed session displays the image returned by the backend in both profile and header', async () => {
  const getMember = jest.spyOn(MemberService.prototype, 'getMemberDetails').mockResolvedValue({ ...member, memberImage: 'uploads/saved.jpg' });
  render(<ContextProvider><MemoryRouter><OtherNavbar {...props} /><UserPage /></MemoryRouter></ContextProvider>);
  await waitFor(() => expect(screen.getByAltText('Alice profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/saved.jpg'));
  expect(screen.getByAltText('Member profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/saved.jpg');
  getMember.mockRestore();
});
