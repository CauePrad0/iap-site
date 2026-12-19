import type { Request, Response } from 'express';
import type { HttpDependencies } from '../container';

type UseCases = HttpDependencies['useCases'];

/** Cadastro de contribuidores recorrentes (público) e lista no /admin */
export class ContributorController {
  constructor(private readonly uc: UseCases) {}

  register = async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    // Honeypot (campo invisível): robô recebe "ok" e nada é salvo
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      res.status(202).json({ status: 'registered' });
      return;
    }
    const { name, channel, email, phone, amount, currency, startDate, frequencyMonths, language, consent } = body;
    await this.uc.registerContributor.execute({ name, channel, email, phone, amount, currency, startDate, frequencyMonths, language, consent });
    res.status(202).json({ status: 'registered' });
  };

  unsubscribe = async (req: Request, res: Response) => {
    await this.uc.unsubscribeContributor.execute(req.body);
    res.status(204).end();
  };

  list = async (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ contributors: await this.uc.listContributors.execute() });
  };

  remove = async (req: Request<{ id: string }>, res: Response) => {
    await this.uc.deleteContributor.execute(req.params.id);
    res.status(204).end();
  };

  reminded = async (req: Request<{ id: string }>, res: Response) => {
    await this.uc.markContributorReminded.execute(req.params.id);
    res.status(204).end();
  };
}
