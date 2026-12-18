import type { Request, Response } from 'express';
import type { HttpDependencies } from '../container';

type UseCases = HttpDependencies['useCases'];

/** Rotas públicas de depoimentos */
export class TestimonialController {
  constructor(private readonly uc: Pick<UseCases, 'submitTestimonial' | 'listPublicTestimonials'>) {}

  list = async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.json({ testimonials: await this.uc.listPublicTestimonials.execute() });
  };

  submit = async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    // Honeypot: campo invisível para pessoas. Se veio preenchido, é robô:
    // respondemos "ok" sem salvar, para não ensinar o robô a contornar.
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      res.status(202).json({ status: 'pending' });
      return;
    }
    const { anonymous, name, relation, message, language } = body;
    await this.uc.submitTestimonial.execute({ anonymous, name, relation, message, language });
    res.status(202).json({ status: 'pending' });
  };
}
