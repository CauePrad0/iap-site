import type { TestimonialStatus } from '@iap/shared';
import type { Testimonial } from '../entities/Testimonial';

/** Porta de persistência dos depoimentos (implementada em infrastructure/) */
export interface TestimonialRepository {
  save(testimonial: Testimonial): Promise<void>;
  findById(id: string): Promise<Testimonial | null>;
  listByStatus(status: TestimonialStatus, limit?: number): Promise<Testimonial[]>;
  delete(id: string): Promise<boolean>;
}
