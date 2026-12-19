import express from 'express';
import helmet from 'helmet';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { HttpDependencies } from './container';
import { AdminController } from './controllers/AdminController';
import { ContributorController } from './controllers/ContributorController';
import { TestimonialController } from './controllers/TestimonialController';
import { errorBody, errorHandler, rateLimit, requireAdmin, requireJson, requirePasswordChanged } from './middlewares';

/** Monta o app Express (sem abrir porta — facilita os testes) */
export function createApp(deps: HttpDependencies) {
  const app = express();
  const { options } = deps;
  app.set('trust proxy', options.trustProxy);
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:', 'blob:'],
          'style-src': ["'self'", "'unsafe-inline'"],
        },
      },
    }),
  );

  // O site não usa câmera, microfone, localização nem pagamentos no navegador
  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    next();
  });

  // ---------------- API ----------------
  const api = express.Router();
  api.use(express.json({ limit: '16kb' }));
  api.use(requireJson);

  api.get('/health', (_req, res) => {
    res.json({ ok: true, storage: options.storage ?? 'memory' });
  });

  const testimonials = new TestimonialController(deps.useCases);
  api.get('/testimonials', testimonials.list);
  api.post(
    '/testimonials',
    rateLimit({ windowMs: 15 * 60_000, max: 5, disabled: options.disableRateLimit }),
    testimonials.submit,
  );

  const contributors = new ContributorController(deps.useCases);
  api.post(
    '/contributors',
    rateLimit({ windowMs: 15 * 60_000, max: 5, disabled: options.disableRateLimit }),
    contributors.register,
  );
  api.post(
    '/contributors/unsubscribe',
    rateLimit({ windowMs: 15 * 60_000, max: 20, disabled: options.disableRateLimit }),
    contributors.unsubscribe,
  );

  const admin = new AdminController(deps);
  const auth = requireAdmin(deps.tokens);
  api.post('/admin/session', rateLimit({ windowMs: 15 * 60_000, max: 10, disabled: options.disableRateLimit }), admin.login);
  api.get('/admin/session', auth, admin.me);
  api.delete('/admin/session', admin.logout);
  api.post('/admin/password', rateLimit({ windowMs: 15 * 60_000, max: 10, disabled: options.disableRateLimit }), auth, admin.changePassword);
  const moderator = [auth, requirePasswordChanged];
  api.get('/admin/testimonials', ...moderator, admin.list);
  api.patch('/admin/testimonials/:id', ...moderator, admin.moderate);
  api.delete('/admin/testimonials/:id', ...moderator, admin.remove);
  api.get('/admin/contributors', ...moderator, contributors.list);
  api.delete('/admin/contributors/:id', ...moderator, contributors.remove);
  api.post('/admin/contributors/:id/reminded', ...moderator, contributors.reminded);

  api.use((_req, res) => {
    res.status(404).json(errorBody('not_found', 'Rota não encontrada'));
  });
  api.use(errorHandler);
  app.use('/api', api);

  // ------------- Site (produção) -------------
  if (options.webDist && existsSync(path.join(options.webDist, 'index.html'))) {
    const dist = path.resolve(options.webDist);
    app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }));
    app.use(express.static(dist, { maxAge: '1h', index: false }));
    // SPA: qualquer outra rota entrega o index.html
    app.get('/{*path}', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  return app;
}
