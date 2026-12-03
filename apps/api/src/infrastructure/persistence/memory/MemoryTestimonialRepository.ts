import type { TestimonialStatus } from '@iap/shared';
import { Testimonial, type TestimonialProps } from '../../../domain/entities/Testimonial';
import type { TestimonialRepository } from '../../../domain/repositories/TestimonialRepository';

/** Depoimentos em memória (modo de desenvolvimento). Somem ao reiniciar a API. */
export class MemoryTestimonialRepository implements TestimonialRepository {
  private readonly items = new Map<string, TestimonialProps>();

  constructor(seed: TestimonialProps[] = []) {
    for (const s of seed) this.items.set(s.id, { ...s });
  }

  async save(t: Testimonial) {
    this.items.set(t.id, t.toJSON());
  }

  async findById(id: string) {
    const p = this.items.get(id);
    return p ? Testimonial.restore(p) : null;
  }

  async listByStatus(status: TestimonialStatus, limit = 500) {
    return [...this.items.values()]
      .filter((p) => p.status === status)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
      .map((p) => Testimonial.restore(p));
  }

  async delete(id: string) {
    return this.items.delete(id);
  }
}
