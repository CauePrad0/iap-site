import type { CookieOptions, Request, Response } from 'express';
import type { HttpDependencies } from '../container';
import { SESSION_COOKIE } from '../middlewares';

/** Login e moderação (todas as rotas, exceto o login, exigem sessão) */
export class AdminController {
  constructor(private readonly deps: HttpDependencies) {}

  private cookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'strict',
      secure: this.deps.options.secureCookies,
      path: '/api',
    };
  }

  private setSession(res: Response, token: string) {
    res.cookie(SESSION_COOKIE, token, { ...this.cookieOptions(), maxAge: this.deps.options.sessionHours * 3600_000 });
  }

  login = async (req: Request, res: Response) => {
    const { token, admin } = await this.deps.useCases.authenticateAdmin.execute(req.body);
    this.setSession(res, token);
    res.json({ admin });
  };

  me = (req: Request, res: Response) => {
    res.json({ admin: { email: req.admin!.email, mustChangePassword: !!req.admin!.mcp } });
  };

  changePassword = async (req: Request, res: Response) => {
    const { token, admin } = await this.deps.useCases.changeAdminPassword.execute(req.admin!.sub, req.body);
    this.setSession(res, token);
    res.json({ admin });
  };

  logout = (_req: Request, res: Response) => {
    res.clearCookie(SESSION_COOKIE, this.cookieOptions());
    res.status(204).end();
  };

  list = async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ testimonials: await this.deps.useCases.listForModeration.execute(req.query.status ?? 'pending') });
  };

  moderate = async (req: Request<{ id: string }>, res: Response) => {
    await this.deps.useCases.moderateTestimonial.execute(req.params.id, req.body);
    res.status(204).end();
  };

  remove = async (req: Request<{ id: string }>, res: Response) => {
    await this.deps.useCases.deleteTestimonial.execute(req.params.id);
    res.status(204).end();
  };
}
