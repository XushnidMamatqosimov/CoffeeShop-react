import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import Advertisement from './Advertisement';
import ActiveUsers from './ActiveUsers';
import Events from './Events';
import HomePageReducer, { setTopUsers } from './slice';
import { Member } from '../../../lib/types/member';
import { plans } from '../../../lib/data/plans';

function mediaPreference(reduced: boolean) {
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: jest.fn().mockImplementation((query: string) => ({ matches: reduced && query.includes('prefers-reduced-motion'), media: query, onchange: null, addListener: jest.fn(), removeListener: jest.fn(), addEventListener: jest.fn(), removeEventListener: jest.fn(), dispatchEvent: jest.fn() })) });
}

beforeEach(() => mediaPreference(false));

test('advertisement uses the existing image until a video is supplied and falls back on error', () => {
  const { container, rerender } = render(<Advertisement />);
  expect(screen.getByAltText('Tayyorlanayotgan latte qahvasi')).toHaveAttribute('src', '/img/latte-pour.jpg');
  expect(container.querySelector('video')).not.toBeInTheDocument();
  rerender(<Advertisement videoAvailable />);
  const video = screen.getByLabelText('CoffeeShop reklama videosi') as HTMLVideoElement;
  expect(video).toHaveAttribute('autoplay');
  expect(video).toHaveAttribute('loop');
  expect(video).toHaveAttribute('playsinline');
  expect(video).toHaveAttribute('controls');
  expect(video.muted).toBe(true);
  const source = video.querySelector('source')!;
  expect(source).toHaveAttribute('src', '/video/coffeeshop-ads.mp4');
  fireEvent.error(source);
  expect(screen.getByAltText('Tayyorlanayotgan latte qahvasi')).toBeInTheDocument();
});

test('reduced motion prevents automatic video playback', () => {
  mediaPreference(true);
  render(<Advertisement videoAvailable />);
  expect(screen.getByLabelText('CoffeeShop reklama videosi')).not.toHaveAttribute('autoplay');
});

test('active users use Redux, show avatar fallback and keep private fields off the page', () => {
  const store = configureStore({ reducer: { homePage: HomePageReducer } });
  const { rerender } = render(<Provider store={store}><ActiveUsers /></Provider>);
  expect(screen.getByText('No Active Users!')).toBeInTheDocument();
  act(() => store.dispatch(setTopUsers([
    { _id: '1', memberNick: 'Alice', memberImage: '/uploads/alice.jpg', memberPhone: 'private-phone', memberAddress: 'private-address' } as Member,
    { _id: '2', memberNick: 'Bob' } as Member,
  ])));
  rerender(<Provider store={store}><ActiveUsers /></Provider>);
  expect(screen.getByAltText('Alice')).toHaveAttribute('src', 'http://localhost:5001/uploads/alice.jpg');
  expect(screen.getByAltText('Bob')).toHaveAttribute('src', '/icons/default-user.svg');
  expect(screen.queryByText('private-phone')).not.toBeInTheDocument();
  expect(screen.queryByText('private-address')).not.toBeInTheDocument();
});

test('events render all demonstration entries and expose slider controls', async () => {
  const { container } = render(<Events />);
  expect(screen.getByText('Namuna ma’lumotlari — tasdiqlangan tadbirlar emas.')).toBeInTheDocument();
  plans.forEach((plan) => expect(screen.getByAltText(plan.title)).toHaveAttribute('src', '/img/latte-pour.jpg'));
  expect(screen.getByRole('button', { name: 'Oldingi tadbir' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Keyingi tadbir' })).toBeInTheDocument();
  await waitFor(() => expect(container.querySelectorAll('.swiper-pagination-bullet')).toHaveLength(plans.length));
  const pause = screen.getByRole('button', { name: 'Avtomatik aylantirishni to‘xtatish' });
  fireEvent.click(pause);
  expect(screen.getByRole('button', { name: 'Avtomatik aylantirishni boshlash' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Avtomatik aylantirishni boshlash' }));
  expect(screen.getByRole('button', { name: 'Avtomatik aylantirishni to‘xtatish' })).toBeInTheDocument();
});

test('reduced motion disables slider autoplay', () => {
  mediaPreference(true);
  render(<Events />);
  expect(screen.getByRole('button', { name: 'Avtomatik aylantirish o‘chirilgan' })).toBeDisabled();
});

test('carousel controls navigate between slides', () => {
  mediaPreference(true);
  const width = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(800);
  const styles = document.createElement('style');
  styles.textContent = '* { padding: 0px; margin: 0px; border: 0px; } .swiper-slide { width: 400px; box-sizing: border-box; }';
  document.head.appendChild(styles);
  const { container, unmount } = render(<Events />);
  const activeSlide = () => container.querySelector('.swiper-slide-active');
  expect(activeSlide()).toHaveAttribute('aria-label', '1 / 4');
  fireEvent.click(screen.getByRole('button', { name: 'Keyingi tadbir' }));
  expect(activeSlide()).toHaveAttribute('aria-label', '2 / 4');
  fireEvent.click(screen.getByRole('button', { name: 'Oldingi tadbir' }));
  expect(activeSlide()).toHaveAttribute('aria-label', '1 / 4');
  fireEvent.click(screen.getByRole('button', { name: '3-tadbirga o‘tish' }));
  expect(activeSlide()).toHaveAttribute('aria-label', '3 / 4');
  unmount();
  styles.remove();
  width.mockRestore();
});
