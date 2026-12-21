import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import pt from './locales/pt.json';
import es from './locales/es.json';
import en from './locales/en.json';
import { LANGS, type Lang } from '@iap/shared/constants';
import { LOCALE } from '../../domain/types';

export { LANGS, LOCALE };
const STORAGE_KEY = 'iap-lang';

/** Escolha salva → idioma do aparelho (o primeiro que o site tem) → português */
function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && (LANGS as readonly string[]).includes(saved)) return saved as Lang;
  } catch {
    /* localStorage indisponível (modo privado etc.) */
  }
  for (const tag of navigator.languages ?? []) {
    const base = tag.toLowerCase().split('-')[0];
    const match = LANGS.find((l) => l === base);
    if (match) return match;
  }
  return 'pt';
}

i18n.use(initReactI18next).init({
  resources: { pt: { translation: pt }, es: { translation: es }, en: { translation: en } },
  lng: initialLang(),
  fallbackLng: 'pt',
  interpolation: { escapeValue: false }, // o React já protege contra XSS
});

// Lembra a escolha e atualiza o idioma do documento (leitores de tela, SEO)
i18n.on('languageChanged', (lng) => {
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    /* ignora */
  }
  document.documentElement.lang = LOCALE[lng as Lang] ?? 'pt-BR';
});
document.documentElement.lang = LOCALE[i18n.language as Lang] ?? 'pt-BR';

export default i18n;
