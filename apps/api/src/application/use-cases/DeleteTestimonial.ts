import { NotFoundError } from '../../domain/errors';
import type { TestimonialRepository } from '../../domain/repositories/TestimonialRepository';

export class DeleteTestimonial {
  constructor(private readonly repo: TestimonialRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.repo.delete(id))) throw new NotFoundError('Depoimento');
  }
}
