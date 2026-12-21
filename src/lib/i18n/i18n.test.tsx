import { act, fireEvent, render, screen } from '@testing-library/react';
import { useTranslation } from 'react-i18next';
import i18n, { getInitialLanguage, isLanguage, languageStorageKey, localeForLanguage } from './index';
import en from './locales/en.json';
import ko from './locales/ko.json';
import uz from './locales/uz.json';
import LanguageSwitcher from '../../app/components/headers/LanguageSwitcher';

function Example() {
  const { t } = useTranslation();
  return <><LanguageSwitcher /><p>{t('menu.menu')}</p><p>{t('options.SMALL')}</p></>;
}

function keys(value: any, prefix = ''): string[] {
  if (Array.isArray(value)) return value.flatMap((item, index) => keys(item, `${prefix}.${index}`));
  if (value && typeof value === 'object') return Object.keys(value).sort().flatMap(key => keys(value[key], prefix ? `${prefix}.${key}` : key));
  return [prefix];
}

afterEach(async () => { await act(async () => { await i18n.changeLanguage('en'); }); localStorage.clear(); });

test('locale dictionaries have identical complete keys', () => {
  expect(keys(ko)).toEqual(keys(en));
  expect(keys(uz)).toEqual(keys(en));
  expect(keys(en).every(key => key.length > 0)).toBe(true);
});

test('switches English to Korean to Uzbek and back without reloading', async () => {
  await act(async () => { await i18n.changeLanguage('en'); });
  render(<Example />);
  expect(screen.getByText('Menu')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Language' }));
  fireEvent.click(screen.getByRole('menuitem', { name: /한국어/ }));
  expect(await screen.findByText('메뉴')).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('ko');
  expect(localStorage.getItem(languageStorageKey)).toBe('ko');
  fireEvent.click(screen.getByRole('button', { name: '언어' }));
  fireEvent.click(screen.getByRole('menuitem', { name: /O‘zbekcha/ }));
  expect(await screen.findByText('Menyu')).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('uz');
  expect(localStorage.getItem(languageStorageKey)).toBe('uz');
  fireEvent.click(screen.getByRole('button', { name: 'Til' }));
  fireEvent.click(screen.getByRole('menuitem', { name: /English/ }));
  expect(await screen.findByText('Menu')).toBeInTheDocument();
  expect(localStorage.getItem(languageStorageKey)).toBe('en');
});

test('validates stored language and uses the expected number locale', () => {
  expect(isLanguage('ko')).toBe(true);
  expect(isLanguage('unsupported')).toBe(false);
  expect(localeForLanguage('uz')).toBe('uz-UZ');
  expect(localeForLanguage('unsupported')).toBe('en-US');
});


test('first visit, refresh and invalid saved values choose the correct language', () => {
  localStorage.removeItem(languageStorageKey);
  expect(getInitialLanguage()).toBe('en');
  localStorage.setItem(languageStorageKey, 'ko');
  expect(getInitialLanguage()).toBe('ko');
  localStorage.setItem(languageStorageKey, 'uz');
  expect(getInitialLanguage()).toBe('uz');
  localStorage.setItem(languageStorageKey, 'invalid');
  expect(getInitialLanguage()).toBe('en');
});
