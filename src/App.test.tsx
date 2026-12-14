import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import axios from 'axios';
import Cookies from 'universal-cookie';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { CssBaseline } from '@mui/material';
import { ThemeProvider, THEME_ID } from '@mui/material/styles';
import { CssVarsProvider } from '@mui/joy/styles';
import { store } from './app/store';
import theme from './app/MaterailTheme';
import ContextProvider from './app/context/ContextProvider';
import App from './App';
import { sweetErrorHandling, sweetTopSuccessAlert, sweetTopSmallSuccessAlert } from './lib/sweetAlert';
import { setPopularDishes, setNewDishes, setTopUsers } from './app/screen/homePage/slice';
import { setProducts } from './app/screen/productsPage/slice';

jest.mock('axios');
jest.mock('./lib/sweetAlert', () => ({ sweetErrorHandling: jest.fn(), sweetTopSuccessAlert: jest.fn(), sweetTopSmallSuccessAlert: jest.fn() }));
jest.mock('universal-cookie', () => jest.fn());
const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockCookies = Cookies as jest.MockedClass<typeof Cookies>;
const product = { _id: 'coffee-1', productName: 'Cappuccino', productCollection: 'COFFEE', productPrice: 12, productSize: 'NORMAL', productViews: 2, productImages: [] };
const member = { _id: 'member-1', memberNick: 'Coffee User', memberPhone: '12345', memberPassword: 'never-store' };

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(console, 'group').mockImplementation(() => {});
  jest.spyOn(console, 'groupEnd').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
  store.dispatch(setPopularDishes([]));
  store.dispatch(setNewDishes([]));
  store.dispatch(setTopUsers([]));
  store.dispatch(setProducts([]));
  (sweetErrorHandling as jest.Mock).mockResolvedValue(undefined);
  (sweetTopSuccessAlert as jest.Mock).mockResolvedValue(undefined);
  (sweetTopSmallSuccessAlert as jest.Mock).mockResolvedValue(undefined);
  Object.defineProperty(window, 'matchMedia', { writable: true, value: jest.fn().mockImplementation((query: string) => ({ matches: false, media: query, onchange: null, addListener: jest.fn(), removeListener: jest.fn(), addEventListener: jest.fn(), removeEventListener: jest.fn(), dispatchEvent: jest.fn() })) });
  mockCookies.mockImplementation(() => ({ get: jest.fn().mockReturnValue('test-cookie') } as unknown as Cookies));
  mockedAxios.get.mockImplementation((url) => Promise.resolve({ data: url.includes('/member/top-users') ? [] : url.includes('/member/coffeeshop') ? { memberNick: 'Test shop' } : url.includes('/product/') && !url.includes('/product/all') ? { result: product } : { products: [product] } }));
});
afterEach(() => jest.restoreAllMocks());

function renderApp(path = '/') {
  return render(<Provider store={store}><MemoryRouter initialEntries={[path]}><ContextProvider><App /></ContextProvider></MemoryRouter></Provider>);
}

test('home page shows backend products and visible login and signup buttons', async () => {
  renderApp();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Yaxshi kun');
  expect(screen.getByRole('button', { name: 'Kirish' })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Ro‘yxatdan o‘tish' })[0]).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Buyurtmalar' })).not.toBeInTheDocument();
  expect((await screen.findAllByText('Cappuccino')).length).toBeGreaterThan(0);
  expect(await screen.findByText('$12')).toBeInTheDocument();
});

test('login submits credentials, shows member navigation, opens profile and logs out', async () => {
  mockedAxios.post.mockResolvedValueOnce({ data: { member } }).mockResolvedValueOnce({ data: { logout: true } });
  renderApp();
  fireEvent.click(screen.getByRole('button', { name: 'Kirish' }));
  const dialog = screen.getByRole('dialog', { name: 'Hisobga kirish' });
  fireEvent.change(within(dialog).getByLabelText(/Foydalanuvchi nomi/), { target: { value: 'Coffee User' } });
  fireEvent.change(within(dialog).getByLabelText(/Parol/), { target: { value: 'password' } });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Kirish' }));

  expect(await screen.findByRole('link', { name: 'Buyurtmalar' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Mening profilim' })).toBeInTheDocument();
  expect(mockedAxios.post).toHaveBeenNthCalledWith(1, 'http://localhost:5001/member/login', { memberNick: 'Coffee User', memberPassword: 'password' }, { withCredentials: true });
  expect(localStorage.getItem('memberData')).not.toContain('never-store');
  fireEvent.click(screen.getByRole('link', { name: 'Mening profilim' }));
  expect(await screen.findByRole('heading', { name: 'Mening profilim' })).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: 'Phone' })).toHaveValue('12345');
  fireEvent.click(screen.getByRole('button', { name: 'Hisob menyusi' }));
  fireEvent.click(screen.getByRole('menuitem', { name: 'Chiqish' }));
  expect(await screen.findByRole('button', { name: 'Kirish' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Buyurtmalar' })).not.toBeInTheDocument();
  expect(localStorage.getItem('memberData')).toBeNull();
  expect((await screen.findAllByText('Cappuccino')).length).toBeGreaterThan(0);
  expect(mockedAxios.post).toHaveBeenNthCalledWith(2, 'http://localhost:5001/member/logout', {}, { withCredentials: true });
});

test('signup submits the required fields and signs the member in', async () => {
  mockedAxios.post.mockResolvedValueOnce({ data: { member } });
  renderApp();
  fireEvent.click(screen.getAllByRole('button', { name: 'Ro‘yxatdan o‘tish' })[0]);
  const dialog = screen.getByRole('dialog', { name: 'Ro‘yxatdan o‘tish' });
  fireEvent.change(within(dialog).getByLabelText(/Foydalanuvchi nomi/), { target: { value: 'Coffee User' } });
  fireEvent.change(within(dialog).getByLabelText(/Telefon raqami/), { target: { value: '12345' } });
  fireEvent.change(within(dialog).getByLabelText(/Parol/), { target: { value: 'password' } });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Ro‘yxatdan o‘tish' }));
  expect(await screen.findByRole('link', { name: 'Mening profilim' })).toBeInTheDocument();
  expect(mockedAxios.post).toHaveBeenCalledWith('http://localhost:5001/member/signup', { memberNick: 'Coffee User', memberPhone: '12345', memberPassword: 'password' }, { withCredentials: true });
});

test('failed login closes the dialog and reports the error', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockedAxios.isAxiosError.mockReturnValue(true);
  mockedAxios.post.mockRejectedValueOnce({ response: { status: 401 } });
  renderApp();
  fireEvent.click(screen.getByRole('button', { name: 'Kirish' }));
  const dialog = screen.getByRole('dialog', { name: 'Hisobga kirish' });
  fireEvent.change(within(dialog).getByLabelText(/Foydalanuvchi nomi/), { target: { value: 'wrong' } });
  fireEvent.change(within(dialog).getByLabelText(/Parol/), { target: { value: 'wrong' } });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Kirish' }));
  await screen.findAllByText('Cappuccino');
  await waitFor(() => expect(sweetErrorHandling).toHaveBeenCalledWith(expect.objectContaining({ response: { status: 401 } }))); 
  expect(screen.queryByRole('link', { name: 'Buyurtmalar' })).not.toBeInTheDocument();
});

test('signed-in order navigation loads the correct backend status', async () => {
  localStorage.setItem('memberData', JSON.stringify({ _id: 'member-1', memberNick: 'Coffee User', memberPhone: '12345' }));
  mockedAxios.get.mockImplementation((url) => Promise.resolve({ data: url.includes('/order/getAll') ? { ordersList: [] } : url.includes('/member/top-users') ? [] : { products: [product] } }));
  renderApp();
  fireEvent.click(screen.getByRole('link', { name: 'Buyurtmalar' }));
  expect(await screen.findByRole('heading', { name: 'Buyurtmalarim' })).toBeInTheDocument();
  expect(await screen.findByText('No paused orders')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('tab', { name: 'PROCESS ORDERS' }));
  expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:5001/order/getAll?page=1&limit=5&orderStatus=PROCESS', { withCredentials: true });
  expect(await screen.findByText('No orders in process')).toBeInTheDocument();
});

test('protected page redirects signed-out users home', async () => {
  renderApp('/member-page');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Yaxshi kun');
  expect((await screen.findAllByText('Cappuccino')).length).toBeGreaterThan(0);
});

test('profile save updates navbar and persists the confirmed member across a fresh app render', async () => {
  const initial = { _id: 'member-1', memberNick: 'Coffee User', memberPhone: '12345', memberType: 'USER', memberAddress: '', memberDesc: '' };
  const updated = { ...initial, memberNick: 'Updated User', memberImage: 'uploads/updated.png' };
  localStorage.setItem('memberData', JSON.stringify(initial));
  (axios as jest.MockedFunction<typeof axios>).mockResolvedValueOnce({ data: updated });
  const view = renderApp('/member-page');
  fireEvent.change(screen.getByRole('textbox', { name: 'Username' }), { target: { value: 'Updated User' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
  expect(await screen.findByAltText('Updated User profili')).toHaveAttribute('src', 'http://localhost:5001/uploads/updated.png');
  expect(screen.getByAltText('Member profile')).toHaveAttribute('src', 'http://localhost:5001/uploads/updated.png');
  expect(JSON.parse(localStorage.getItem('memberData') || '{}').memberNick).toBe('Updated User');
  view.unmount();
  renderApp('/member-page');
  expect(screen.getByRole('textbox', { name: 'Username' })).toHaveValue('Updated User');
  expect(screen.getByAltText('Updated User profili')).toHaveAttribute('src', 'http://localhost:5001/uploads/updated.png');
});

test('home page shows no-data states when requests fail', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockedAxios.get.mockReset();
  mockedAxios.get.mockRejectedValue(new Error('Network error'));
  renderApp();
  expect(await screen.findByText('Popular products are not available')).toBeInTheDocument();
  expect(screen.getByText('New Products not available')).toBeInTheDocument();
});

test('home page shows no-data states when backend has no COFFEE products', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  mockedAxios.isAxiosError.mockReturnValue(true);
  mockedAxios.get.mockReset();
  mockedAxios.get.mockImplementation((url) => url.includes('/member/top-users') ? Promise.resolve({ data: [] }) : Promise.reject({ response: { status: 404 } }));
  renderApp();
  expect(await screen.findByText('Popular products are not available')).toBeInTheDocument();
  expect(screen.getByText('New Products not available')).toBeInTheDocument();
});


test('login buttons render through the complete application provider hierarchy', async () => {
  render(<Provider store={store}><ContextProvider><ThemeProvider theme={{ [THEME_ID]: theme }}><CssVarsProvider><CssBaseline /><MemoryRouter><App /></MemoryRouter></CssVarsProvider></ThemeProvider></ContextProvider></Provider>);
  expect(screen.getByRole('button', { name: 'Kirish' })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'Ro‘yxatdan o‘tish' })[0]).toBeInTheDocument();
  expect((await screen.findAllByText('Cappuccino')).length).toBeGreaterThan(0);
});

test('routes use the appropriate navbar, nested product shell and shared footer', async () => {
  renderApp('/products');
  expect(screen.getByRole('heading', { name: 'CoffeeShop Menu' })).toBeInTheDocument();
  await screen.findByRole('button', { name: 'Cappuccino' });
  expect(document.querySelector('.other-navbar')).toBeInTheDocument();
  expect(document.querySelector('.home-navbar')).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Mahsulotlar', current: 'page' })).toHaveAttribute('href', '/products');
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  fireEvent.click(screen.getAllByRole('link', { name: 'Yordam' })[0]);
  expect(screen.getByRole('heading', { name: 'Yordam' })).toBeInTheDocument();
  fireEvent.click(screen.getAllByRole('link', { name: 'Bosh sahifa' })[0]);
  expect(document.querySelector('.home-navbar')).toBeInTheDocument();
  expect((await screen.findAllByText('Cappuccino')).length).toBeGreaterThan(0);
});

test('nested product route and divider retain the original layout', async () => {
  renderApp('/products/example');
  expect(await screen.findByRole('heading', { name: 'Product Detail' })).toBeInTheDocument();
  expect(document.querySelector('footer .divider')).toBeInTheDocument();
});

test('detail page adds the product to the existing app basket without another view request', async () => {
  const withImage = { ...product, productImages: ['uploads/coffee.jpg'] };
  mockedAxios.get.mockImplementation((url) => Promise.resolve({ data: url.includes('/member/coffeeshop') ? { memberNick: 'Test shop' } : { result: withImage } }));
  renderApp('/products/coffee-1');
  await screen.findByText('Test shop');
  const add = screen.getByRole('button', { name: 'Add To Basket' });
  fireEvent.click(add);
  fireEvent.click(add);
  expect(JSON.parse(localStorage.getItem('cardData') || 'null')).toEqual([{ _id: 'coffee-1', quantity: 2, name: 'Cappuccino', price: 12, image: 'uploads/coffee.jpg' }]);
  expect(screen.getByRole('button', { name: 'Savatcha, 1 mahsulot' })).toBeInTheDocument();
  expect(mockedAxios.get.mock.calls.filter(([url]) => url.endsWith('/product/coffee-1'))).toHaveLength(1);
});

test('catalog adds to the app basket and persists repeated additions without navigating', async () => {
  const withImage = { ...product, productImages: ['uploads/coffee.jpg'] };
  mockedAxios.get.mockResolvedValue({ data: { products: [withImage] } });
  renderApp('/products');
  const add = await screen.findByRole('button', { name: 'Add Cappuccino to basket' });
  fireEvent.click(add);
  expect(screen.getByRole('button', { name: 'Savatcha, 1 mahsulot' })).toBeInTheDocument();
  fireEvent.click(add);
  expect(JSON.parse(localStorage.getItem('cardData') || 'null')).toEqual([{ _id: 'coffee-1', quantity: 2, name: 'Cappuccino', price: 12, image: 'uploads/coffee.jpg' }]);
  expect(screen.getByRole('heading', { name: 'CoffeeShop Menu' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Savatcha, 1 mahsulot' }));
  expect(screen.getByText('$12 × 2')).toBeInTheDocument();
});

test('account avatar uses the backend image and opens its logout menu', () => {
  localStorage.setItem('memberData', JSON.stringify({ _id: 'member-1', memberNick: 'Coffee User', memberImage: 'uploads/member.png' }));
  renderApp('/help');
  expect(screen.getByAltText('Coffee User profili')).toHaveAttribute('src', 'http://localhost:5001/uploads/member.png');
  fireEvent.click(screen.getByRole('button', { name: 'Hisob menyusi' }));
  expect(screen.getByRole('menuitem', { name: 'Chiqish' })).toBeInTheDocument();
});

test('basket changes quantities, deletes and clears while preserving unrelated storage', async () => {
  localStorage.setItem('cardData', JSON.stringify([{ _id: 'p1', name: 'Latte', quantity: 2, price: 12, image: 'uploads/latte.jpg' }]));
  localStorage.setItem('other', 'keep');
  renderApp('/products');
  await screen.findByRole('button', { name: 'Cappuccino' });
  fireEvent.click(screen.getByRole('button', { name: 'Savatcha, 1 mahsulot' }));
  expect(screen.getByText('Latte')).toBeInTheDocument();
  expect(screen.getByText('Mahsulotlar: $24.0')).toBeInTheDocument();
  expect(screen.getByText('Yetkazish: $5.0')).toBeInTheDocument();
  expect(screen.getByText('Jami: $29.0')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Latte miqdorini oshirish' }));
  expect(screen.getByText('Mahsulotlar: $36.0')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Latte miqdorini kamaytirish' }));
  expect(screen.getByText('Mahsulotlar: $24.0')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Latteni o‘chirish' }));
  expect(screen.getByText('Savatcha bo‘sh.')).toBeInTheDocument();
  expect(localStorage.getItem('other')).toBe('keep');
});

test('basket applies free delivery at 100 and clears only cardData', async () => {
  localStorage.setItem('cardData', JSON.stringify([{ _id: 'p1', name: 'Latte', quantity: 2, price: 50, image: 'x' }]));
  localStorage.setItem('other', 'keep');
  renderApp('/products');
  await screen.findByRole('button', { name: 'Cappuccino' });
  fireEvent.click(screen.getByRole('button', { name: 'Savatcha, 1 mahsulot' }));
  expect(screen.getByText('Yetkazish: $0.0')).toBeInTheDocument();
  expect(screen.getByText('Jami: $100.0')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Tozalash' }));
  expect(localStorage.getItem('cardData')).toBeNull();
  expect(localStorage.getItem('other')).toBe('keep');
});

test('guest order is rejected without changing basket', async () => {
  localStorage.setItem('cardData', JSON.stringify([{ _id: 'p1', name: 'Latte', quantity: 1, price: 10, image: 'x' }]));
  renderApp('/products');
  await screen.findByRole('button', { name: 'Cappuccino' });
  fireEvent.click(screen.getByRole('button', { name: 'Savatcha, 1 mahsulot' }));
  fireEvent.click(screen.getByRole('button', { name: 'Buyurtma berish' }));
  expect(sweetErrorHandling).toHaveBeenCalledWith(expect.objectContaining({ message: 'You are not authenticated' }));
  expect(mockedAxios.post).not.toHaveBeenCalled();
  expect(localStorage.getItem('cardData')).not.toBeNull();
});

test('successful order clears the basket and opens orders', async () => {
  localStorage.setItem('memberData', JSON.stringify({ _id: 'm1', memberNick: 'User', memberPhone: '123' }));
  localStorage.setItem('cardData', JSON.stringify([{ _id: 'p1', name: 'Latte', quantity: 1, price: 10, image: 'x' }]));
  mockedAxios.post.mockResolvedValueOnce({ data: { order: { _id: 'order1' } } });
  mockedAxios.get.mockImplementation((url) => Promise.resolve({ data: url.includes('/order/getAll') ? { ordersList: [] } : { products: [product] } }));
  renderApp('/products');
  await screen.findByRole('button', { name: 'Cappuccino' });
  fireEvent.click(screen.getByRole('button', { name: 'Savatcha, 1 mahsulot' }));
  fireEvent.click(screen.getByRole('button', { name: 'Buyurtma berish' }));
  expect(await screen.findByRole('heading', { name: 'Buyurtmalarim' })).toBeInTheDocument();
  expect(await screen.findByText('No paused orders')).toBeInTheDocument();
  expect(mockedAxios.post).toHaveBeenCalledWith('http://localhost:5001/order/create', [{ productId: 'p1', itemPrice: 10, itemQuantity: 1 }], { withCredentials: true });
  expect(localStorage.getItem('cardData')).toBeNull();
});

test('failed order preserves basket and reports the error', async () => {
  localStorage.setItem('memberData', JSON.stringify({ _id: 'm1', memberNick: 'User', memberPhone: '123' }));
  localStorage.setItem('cardData', JSON.stringify([{ _id: 'p1', name: 'Latte', quantity: 1, price: 10, image: 'x' }]));
  mockedAxios.post.mockRejectedValueOnce(new Error('order failed'));
  jest.spyOn(console, 'error').mockImplementation(() => {});
  renderApp('/products');
  await screen.findByRole('button', { name: 'Cappuccino' });
  fireEvent.click(screen.getByRole('button', { name: 'Savatcha, 1 mahsulot' }));
  fireEvent.click(screen.getByRole('button', { name: 'Buyurtma berish' }));
  await screen.findByRole('heading', { name: 'CoffeeShop Menu' });
  await waitFor(() => expect(sweetErrorHandling).toHaveBeenCalledWith(expect.objectContaining({ message: 'order failed' })));
  expect(localStorage.getItem('cardData')).not.toBeNull();
});

test('login form masks password, supports one form submission and can be closed', async () => {
  mockedAxios.post.mockResolvedValueOnce({ data: { member } });
  renderApp('/products');
  await screen.findByRole('button', { name: 'Cappuccino' });
  fireEvent.click(screen.getByRole('button', { name: 'Kirish' }));
  let dialog = screen.getByRole('dialog', { name: 'Hisobga kirish' });
  expect(within(dialog).getByLabelText(/Parol/)).toHaveAttribute('type', 'password');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Yopish' }));
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Hisobga kirish' })).not.toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: 'Kirish' }));
  dialog = screen.getByRole('dialog', { name: 'Hisobga kirish' });
  fireEvent.change(within(dialog).getByLabelText(/Foydalanuvchi nomi/), { target: { value: 'Coffee User' } });
  fireEvent.change(within(dialog).getByLabelText(/Parol/), { target: { value: 'password' } });
  fireEvent.submit(within(dialog).getByLabelText(/Parol/).closest('form')!);
  expect(await screen.findByRole('link', { name: 'Mening profilim' })).toBeInTheDocument();
  expect(mockedAxios.post).toHaveBeenCalledTimes(1);
});

test('default avatar is used and basket badge counts distinct items', async () => {
  localStorage.setItem('memberData', JSON.stringify({ _id: 'm1', memberNick: 'User', memberPhone: '123' }));
  localStorage.setItem('cardData', JSON.stringify([{ _id: 'p1', name: 'Coffee', quantity: 3, price: 10, image: 'x' }, { _id: 'p2', name: 'Tea', quantity: 2, price: 4, image: 'y' }]));
  renderApp('/products');
  await screen.findByRole('button', { name: 'Cappuccino' });
  expect(screen.getByAltText('User profili')).toHaveAttribute('src', '/icons/default-user.svg');
  expect(screen.getByRole('button', { name: 'Savatcha, 2 mahsulot' })).toBeInTheDocument();
});


test('signup dialog has a masked password and can be closed', async () => {
  renderApp('/products');
  fireEvent.click(screen.getByRole('button', { name: 'Ro‘yxatdan o‘tish' }));
  const dialog = screen.getByRole('dialog', { name: 'Ro‘yxatdan o‘tish' });
  expect(within(dialog).getByLabelText(/Parol/)).toHaveAttribute('type', 'password');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Yopish' }));
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Ro‘yxatdan o‘tish' })).not.toBeInTheDocument());
});
