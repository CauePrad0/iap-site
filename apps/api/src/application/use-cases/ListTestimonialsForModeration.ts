import { TESTIMONIAL_STATUSES, type TestimonialDTO, type TestimonialStatus } from '@iap/shared';
import { ValidationError } from '../../domain/errors';
import type { TestimonialRepository } from '../../domain/repositories/TestimonialRepository';
import { toTestimonialDTO } from '../mappers';

export class ListTestimonialsForModeration {
  constructor(private readonly repo: TestimonialRepository) {}

  async execute(status: unknown): Promise<TestimonialDTO[]> {
    if (!TESTIMONIAL_STATUSES.includes(status as TestimonialStatus)) {
      throw new ValidationError({ status: 'invalid' });
    }
    const list = await this.repo.listByStatus(status as TestimonialStatus);
    return list.map(toTestimonialDTO);
  }
}
