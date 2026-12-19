/**
 * Configuração da API (variáveis de ambiente / arquivo .env na raiz).
 * Veja .env.example para a explicação de cada uma.
 */
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import path from 'node:path';

// Carrega o .env da raiz do repositório (quando existir)
for (const file of [path.resolve(process.cwd(), '.env'), path.resolve(process.cwd(), '../../.env')]) {
  if (existsSync(file)) {
    process.loadEnvFile(file);
    break;
  }
}

const isProduction = process.env.NODE_ENV === 'production';
const driver = (process.env.DATA_DRIVER || 'memory').toLowerCase();
if (driver !== 'memory' && driver !== 'postgres') throw new Error(`DATA_DRIVER inválido: ${driver}`);

let sessionSecret = process.env.SESSION_SECRET || '';
// Segredos fracos ou de exemplo deixariam qualquer um forjar o login do /admin
const KNOWN_PLACEHOLDERS = ['segredo-local-apenas-para-teste-troque-em-producao'];
if (isProduction && sessionSecret && (sessionSecret.length < 32 || KNOWN_PLACEHOLDERS.includes(sessionSecret))) {
  throw new Error('SESSION_SECRET fraco ou de exemplo. Gere um novo com: openssl rand -hex 32');
}
if (!sessionSecret) {
  if (isProduction) throw new Error('Defina SESSION_SECRET em produção (ex.: openssl rand -hex 32).');
  sessionSecret = randomBytes(32).toString('hex'); // dev: novo a cada início (logins expiram ao reiniciar)
}

export const env = {
  isProduction,
  port: Number(process.env.PORT || 3000),
  dataDriver: driver as 'memory' | 'postgres',
  databaseUrl: process.env.DATABASE_URL || '',
  databaseSsl: process.env.DATABASE_SSL === 'true',
  sessionSecret,
  sessionHours: Number(process.env.SESSION_HOURS || 8),
  adminEmail: process.env.ADMIN_EMAIL || (isProduction ? '' : 'admin@iap.local'),
  adminPassword: process.env.ADMIN_PASSWORD || (isProduction ? '' : 'admin12345'),
  /**
   * Administradores convidados (separados por vírgula). São criados ao iniciar a
   * API, se ainda não existirem, com a senha provisória ADMIN_INVITE_PASSWORD,
   * e precisam criar a própria senha no primeiro acesso.
   */
  adminInvites: (process.env.ADMIN_INVITES || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  adminInvitePassword: process.env.ADMIN_INVITE_PASSWORD || '',
  /**
   * Chave da API do DeepL para traduzir os depoimentos aprovados para os outros
   * idiomas. Vazio = sem tradução (cada depoimento aparece no idioma original).
   */
  deeplApiKey: process.env.DEEPL_API_KEY || '',
  /** Endereço público do site (links dos lembretes) */
  siteUrl: (process.env.SITE_URL || (isProduction ? 'https://iaprado.org' : 'http://localhost:5173')).replace(/\/$/, ''),
  /**
   * Lembretes de contribuição por e-mail (SMTP). Sem SMTP_HOST: em produção os
   * lembretes por e-mail ficam no /admin para envio manual; em desenvolvimento
   * aparecem no terminal.
   */
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || '',
  },
  /** Lembretes por WhatsApp (API oficial da Meta). Sem token: envio manual pelo /admin. */
  whatsapp: {
    token: process.env.WHATSAPP_TOKEN || '',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    template: process.env.WHATSAPP_TEMPLATE || 'lembrete_contribuicao',
    apiVersion: process.env.WHATSAPP_API_VERSION || 'v23.0',
  },
  /** A partir de que hora (horário de Pernambuco) os lembretes do dia são enviados */
  reminderHour: Number(process.env.REMINDER_HOUR || 9),
  /** Pasta do site compilado (apps/web/dist). Em produção a API também serve o site. */
  webDist: process.env.WEB_DIST || '',
  /** Quantos proxies confiáveis existem na frente (para pegar o IP real no limite de envios) */
  trustProxy: Number(process.env.TRUST_PROXY || 1),
};
