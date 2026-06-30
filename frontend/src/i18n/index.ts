import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import bg from './bg.json';
import en from './en.json';

const savedLanguage = localStorage.getItem('language') || 'bg';

i18n.use(initReactI18next).init({
  resources: {
    bg: { translation: bg },
    en: { translation: en },
  },
  lng: savedLanguage,
  fallbackLng: 'bg',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
