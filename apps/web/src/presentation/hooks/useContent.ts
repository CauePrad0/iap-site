import { useTranslation } from 'react-i18next';
import { getPageContent, getVisibleWorks } from '../../application/content';
import type { Lang } from '../../domain/types';

export function useLang(): Lang {
  const { i18n } = useTranslation();
  const lng = i18n.resolvedLanguage ?? i18n.language;
  return lng === 'es' || lng === 'en' ? lng : 'pt';
}

export const useContent = () => getPageContent(useLang());
export const useWorks = () => getVisibleWorks(useLang());
