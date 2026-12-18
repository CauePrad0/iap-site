import type { TestimonialDTO } from '@iap/shared';
import type { Testimonial } from '../domain/entities/Testimonial';

export function toTestimonialDTO(t: Testimonial): TestimonialDTO {
  const p = t.toJSON();
  return {
    id: p.id,
    createdAt: p.createdAt.toISOString(),
    name: p.name,
    relation: p.relation,
    message: p.message,
    language: p.language,
    status: p.status,
    translations: p.translations,
  };
}
