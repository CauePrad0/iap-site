/**
 * Entidades e tipos do domínio do site (sem React, sem HTTP).
 */
import type { Lang } from '@iap/shared';

export type { Lang, TestimonialDTO as Testimonial, TestimonialStatus, AdminDTO as Admin, ContributorDTO as Contributor } from '@iap/shared';

export type Localized = Record<Lang, string>;

/** Número de destaque (impacto ou financeiro) */
export interface Stat {
  /** Número exibido. Use número puro (ex.: 1200), sem pontos. */
  value: number;
  /** 'number' (padrão), 'currencyBRL' (R$) ou 'currencyUSD' (US$) */
  format?: 'number' | 'currencyBRL' | 'currencyUSD';
  /** Texto curto antes/depois do número (ex.: '+', ' kg') */
  prefix?: string;
  suffix?: string;
  label: Localized;
}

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

export interface Work {
  id: string;
  icon?: string;
  image?: string;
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
  text: WorkText;
}

/** Código usado em <html lang> e na formatação de números/datas */
export const LOCALE: Record<Lang, string> = { pt: 'pt-BR', es: 'es', en: 'en-US' };
