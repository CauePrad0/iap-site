import { LANGS, type TestimonialTranslations } from '@iap/shared';
import type { Testimonial } from '../../domain/entities/Testimonial';
import type { TestimonialRepository } from '../../domain/repositories/TestimonialRepository';
import type { Translator } from '../../domain/services';

/**
 * Traduz automaticamente um depoimento para os idiomas que ainda faltam
 * (o original nunca é alterado). Sem tradutor configurado, não faz nada.
 * Se o serviço falhar, o depoimento continua aparecendo no idioma original.
 */
export class TranslateTestimonial {
  constructor(
    private readonly translator: Translator | null,
    private readonly log: (msg: string) => void = (msg) => console.warn(msg),
  ) {}

  /** Preenche as traduções que faltam. Devolve true se algo mudou. */
  async fillMissing(t: Testimonial): Promise<boolean> {
    if (!this.translator) return false;
    const missing = LANGS.filter((l) => l !== t.language && !t.translations[l]);
    if (!missing.length) return false;

    const texts = t.relation ? [t.message, t.relation] : [t.message];
    const next: TestimonialTranslations = { ...t.translations };
    for (const to of missing) {
      try {
        const [message, relation] = await this.translator.translate(texts, t.language, to);
        next[to] = { message: message!, relation: t.relation ? (relation ?? null) : null };
      } catch (err) {
        this.log(`[tradução] depoimento ${t.id} para ${to}: ${(err as Error).message}`);
      }
    }
    if (Object.keys(next).length === Object.keys(t.translations).length) return false;
    t.setTranslations(next);
    return true;
  }

  /** Ao iniciar: traduz os depoimentos já aprovados que ainda não têm tradução */
  async backfill(repo: TestimonialRepository) {
    if (!this.translator) return 0;
    let count = 0;
    for (const t of await repo.listByStatus('approved')) {
      if (await this.fillMissing(t)) {
        await repo.save(t);
        count++;
      }
    }
    return count;
  }
}
