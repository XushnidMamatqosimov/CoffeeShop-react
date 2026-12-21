import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ko from './locales/ko.json';
import uz from './locales/uz.json';

export const languageStorageKey = 'coffeeshop-language';
export const languages = ['en', 'ko', 'uz'] as const;
export type Language = typeof languages[number];
export const localeForLanguage = (language: string) => ({ en: 'en-US', ko: 'ko-KR', uz: 'uz-UZ' }[language] || 'en-US');
export const formatMoney = (amount: number) => new Intl.NumberFormat(localeForLanguage(i18n.resolvedLanguage || 'en'), { style: 'currency', currency: 'USD' }).format(amount);
export const isLanguage = (value: unknown): value is Language => typeof value === 'string' && languages.includes(value as Language);
export const getInitialLanguage = (): Language => {
  try {
    const saved = localStorage.getItem(languageStorageKey);
    return isLanguage(saved) ? saved : 'en';
  } catch {
    return 'en';
  }
};
const initialLanguage = getInitialLanguage();

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ko: { translation: ko }, uz: { translation: uz } },
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  initImmediate: false,
});

if (typeof document !== 'undefined') document.documentElement.lang = initialLanguage;
i18n.on('languageChanged', language => {
  if (!isLanguage(language)) return;
  if (typeof document !== 'undefined') document.documentElement.lang = language;
  try { localStorage.setItem(languageStorageKey, language); } catch { /* switching still works without storage */ }
});

export default i18n;
