/**
 * Entidades e tipos do domínio do site (sem React, sem HTTP).
 */
import type { Lang } from '@iap/shared';

export type { Lang, TestimonialDTO as Testimonial, TestimonialStatus, AdminDTO as Admin, ContributorDTO as Contributor } from '@iap/shared';

export type Localized = Record<Lang, string>;

export interface HistorySection {
  title: string;
  paragraphs: string[];
  /** Frase em destaque no fim do capítulo (opcional) */
  quote?: string;
  image?: { src: string; alt: string; caption?: string };
}

export interface PageContent {
  home: { intro: string[] };
  history: { intro: string; sections: HistorySection[] };
}

export interface WorkText {
  title: string;
  summary: string;
  details: string[];
  facts: string[];
}

/** Foto de uma obra. `small` é a versão leve, usada no celular. */
export interface WorkPhoto {
  src: string;
  small: string;
  width: number;
  height: number;
  /** Parte da foto que fica visível no quadro quadrado (CSS object-position) */
  focus?: string;
  alt: Localized;
  caption: Localized;
}

export interface Work {
  id: string;
  icon?: string;
  image?: string;
  photos?: WorkPhoto[];
  hidden?: boolean;
  pt: WorkText;
  es: WorkText;
  en: WorkText;
}

/** Obra já resolvida no idioma atual */
export interface LocalizedWork {
  id: string;
  icon?: string;
  image?: string;
  photos: WorkPhoto[];
  text: WorkText;
}

/** Código usado em <html lang> e na formatação de números/datas */
export const LOCALE: Record<Lang, string> = { pt: 'pt-BR', es: 'es', en: 'en-US' };
