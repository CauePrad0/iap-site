import type { Lang, TestimonialStatus } from '@iap/shared';

export interface TestimonialProps {
  id: string;
  createdAt: Date;
  name: string;
  relation: string | null;
  message: string;
  language: Lang;
  status: TestimonialStatus;
  reviewedAt: Date | null;
}

/**
 * Depoimento. Nasce sempre "pendente" e só pode ser publicado
 * por um administrador (approve). Escrito no idioma original — nunca traduzido.
 */
export class Testimonial {
  private constructor(private props: TestimonialProps) {}

  static submit(input: { id: string; name: string; relation: string | null; message: string; language: Lang }, now: Date) {
    return new Testimonial({ ...input, createdAt: now, status: 'pending', reviewedAt: null });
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

  get id() {
    return this.props.id;
  }
  get status() {
    return this.props.status;
  }
  get isPublic() {
    return this.props.status === 'approved';
  }

  toJSON(): TestimonialProps {
    return { ...this.props };
  }
}
