import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { GlobalContext } from '../../hooks/useGlobal';
import Header from './index';
import Footer from '../footer';
import HelpPage from '../../screen/helpPage';

const props = { orderType: null, setOrderType: jest.fn(), cardItems: [], onAdd: jest.fn(), onRemove: jest.fn(), onDelete: jest.fn(), onDeleteAll: jest.fn(), setSignupOpen: jest.fn(), setLoginOpen: jest.fn(), anchorEl: null, handleLogoutClick: jest.fn(), handleCloseLogout: jest.fn(), handleLogoutRequest: jest.fn(), authMember: null };
const context = { authMember: null, setAuthMember: jest.fn(), orderBuilder: new Date(), setOrderBuilder: jest.fn() };
test('mobile navigation exposes links and closes after navigation', () => {
  render(<GlobalContext.Provider value={context}><MemoryRouter><Header {...props} /></MemoryRouter></GlobalContext.Provider>);
  const toggle = screen.getByRole('button', { name: 'Open navigation' });
  fireEvent.click(toggle); expect(screen.getByRole('button', { name: 'Close navigation' })).toHaveAttribute('aria-expanded', 'true');
  fireEvent.click(screen.getByRole('link', { name: 'Menu' }));
  expect(screen.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
});
test('footer help links select the corresponding existing help tab', () => {
  render(<GlobalContext.Provider value={context}><MemoryRouter initialEntries={['/help#faq']}><Footer /><HelpPage /></MemoryRouter></GlobalContext.Provider>);
  expect(screen.getByRole('tab', { name: 'FAQ' })).toHaveAttribute('aria-selected', 'true');
  fireEvent.click(screen.getByRole('link', { name: 'Contact' }));
  expect(screen.getByRole('tab', { name: 'CONTACT' })).toHaveAttribute('aria-selected', 'true');
});
