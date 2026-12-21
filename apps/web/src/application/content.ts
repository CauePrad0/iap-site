/**
 * Casos de uso de conteúdo: entregam os textos (src/content/*.json) e as
 * obras no idioma pedido. Funções puras — sem React.
 */
import type { Lang, LocalizedWork, PageContent, Work } from '../domain/types';
import pt from '../content/pt.json';
import es from '../content/es.json';
import en from '../content/en.json';
import worksData from '../content/works.json';

const content: Record<Lang, PageContent> = { pt, es, en };
const works = worksData as Work[];

export function getPageContent(lang: Lang): PageContent {
  return content[lang];
}

/** Obras visíveis, no idioma pedido (cai para PT se faltar tradução) */
export function getVisibleWorks(lang: Lang): LocalizedWork[] {
  return works
    .filter((w) => !w.hidden)
    .map((w) => ({ id: w.id, icon: w.icon, image: w.image || undefined, photos: w.photos ?? [], text: w[lang]?.title ? w[lang] : w.pt }));
}
