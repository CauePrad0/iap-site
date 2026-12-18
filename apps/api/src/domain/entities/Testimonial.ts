import type { Lang, TestimonialStatus, TestimonialTranslations } from '@iap/shared';

export interface TestimonialProps {
  id: string;
  createdAt: Date;
  /** null = anônimo */
  name: string | null;
  relation: string | null;
  message: string;
  language: Lang;
  status: TestimonialStatus;
  reviewedAt: Date | null;
  /** Traduções automáticas para os outros idiomas */
  translations: TestimonialTranslations;
}

/**
 * Depoimento. Nasce sempre "pendente" e só pode ser publicado
 * por um administrador (approve). O texto original nunca muda; as traduções
 * automáticas ficam guardadas à parte (translations).
 */
export class Testimonial {
  private constructor(private props: TestimonialProps) {}

  static submit(input: { id: string; name: string | null; relation: string | null; message: string; language: Lang }, now: Date) {
    return new Testimonial({ ...input, createdAt: now, status: 'pending', reviewedAt: null, translations: {} });
  }

  /** Recria a partir do banco (sem regras de criação) */
  static restore(props: TestimonialProps) {
    return new Testimonial({ ...props });
  }

  approve(now: Date) {
    this.props.status = 'approved';
    this.props.reviewedAt = now;
  }

  reject(now: Date) {
    this.props.status = 'rejected';
    this.props.reviewedAt = now;
  }

  /** Guarda as traduções (nunca a do próprio idioma original) */
  setTranslations(translations: TestimonialTranslations) {
    const next = { ...translations };
    delete next[this.props.language];
    this.props.translations = next;
  }

  get id() {
    return this.props.id;
  }
  get language() {
    return this.props.language;
  }
  get message() {
    return this.props.message;
  }
  get relation() {
    return this.props.relation;
  }
  get translations() {
    return this.props.translations;
  }
  get status() {
    return this.props.status;
  }
  get isPublic() {
    return this.props.status === 'approved';
  }

  toJSON(): TestimonialProps {
    return { ...this.props, translations: { ...this.props.translations } };
  }
}
