import { newTestimonialSchema, testimonialErrors } from '@iap/shared';
import { Testimonial } from '../../domain/entities/Testimonial';
import { ValidationError } from '../../domain/errors';
import type { TestimonialRepository } from '../../domain/repositories/TestimonialRepository';
import type { Clock, IdGenerator } from '../../domain/services';

/** Público envia um depoimento → fica "pendente" até a moderação */
export class SubmitTestimonial {
  constructor(
    private readonly repo: TestimonialRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(input: unknown): Promise<void> {
    const parsed = newTestimonialSchema.safeParse(input);
    if (!parsed.success) throw new ValidationError(testimonialErrors(parsed.error));
    const { name, relation, message, language } = parsed.data;
    await this.repo.save(Testimonial.submit({ id: this.ids.next(), name, relation, message, language }, this.clock.now()));
  }
}
