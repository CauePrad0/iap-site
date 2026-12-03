import type { TestimonialDTO } from '@iap/shared';
import type { TestimonialRepository } from '../../domain/repositories/TestimonialRepository';
import { toTestimonialDTO } from '../mappers';

/** Só depoimentos aprovados são públicos */
export class ListPublicTestimonials {
  constructor(private readonly repo: TestimonialRepository) {}

  async execute(): Promise<TestimonialDTO[]> {
    const list = await this.repo.listByStatus('approved', 200);
    return list.map(toTestimonialDTO);
  }
}
