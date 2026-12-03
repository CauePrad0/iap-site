import { moderationSchema } from '@iap/shared';
import { NotFoundError, ValidationError } from '../../domain/errors';
import type { TestimonialRepository } from '../../domain/repositories/TestimonialRepository';
import type { Clock } from '../../domain/services';

/** Administrador aprova ou rejeita um depoimento */
export class ModerateTestimonial {
  constructor(
    private readonly repo: TestimonialRepository,
    private readonly clock: Clock,
  ) {}

  async execute(id: string, input: unknown): Promise<void> {
    const parsed = moderationSchema.safeParse(input);
    if (!parsed.success) throw new ValidationError({ status: 'invalid' });

    const testimonial = await this.repo.findById(id);
    if (!testimonial) throw new NotFoundError('Depoimento');

    if (parsed.data.status === 'approved') testimonial.approve(this.clock.now());
    else testimonial.reject(this.clock.now());
    await this.repo.save(testimonial);
  }
}
