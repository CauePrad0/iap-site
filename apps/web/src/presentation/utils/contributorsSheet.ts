import type { TFunction } from 'i18next';
import { LOCALE, type Contributor, type Lang } from '../../domain/types';
import { mailto } from './mailto';

/**
 * Planilha dos contribuidores recorrentes (CSV que abre no Excel, Google
 * Planilhas e Numbers). Separador ";" e BOM UTF-8: é o que o Excel em
 * português espera para abrir com acentos e colunas certas.
 */

const SEP = ';';

/**
 * Célula segura: entre aspas, e sem virar fórmula quando abrir no Excel
 * (um nome começando com "=" ou "+" poderia executar algo).
 */
function cell(value: string | number | null | undefined): string {
  let s = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/** 5581988887777 → 55 (81) 98888-7777 · outros países: código + número */
export function formatPhone(digits: string | null): string {
  if (!digits) return '';
  const br = /^55(\d{2})(\d{4,5})(\d{4})$/.exec(digits);
  if (br) return `55 (${br[1]}) ${br[2]}-${br[3]}`;
  return digits.replace(/^(1|\d{2,3})(\d{6,})$/, '$1 $2');
}

/** Link que abre a conversa (ou o e-mail) com a mensagem pronta */
export function sendLink(c: Contributor): string {
  return c.channel === 'email' ? mailto(c.email ?? '', c.reminder.subject, c.reminder.text) : `https://wa.me/${c.phone}?text=${encodeURIComponent(c.reminder.text)}`;
}

export function buildContributorsCsv(items: Contributor[], t: TFunction, lang: Lang): string {
  const locale = LOCALE[lang];
  const day = (iso: string) => new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeZone: 'UTC' }).format(new Date(`${iso.slice(0, 10)}T12:00:00Z`));
  const amount = (c: Contributor) => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(c.amountCents / 100);
  const h = (k: string) => t(`admin.contributors.sheet.${k}`);

  const header = ['name', 'channel', 'whatsapp', 'email', 'amount', 'currency', 'frequency', 'nextReminder', 'status', 'lastReminder', 'firstReminder', 'signedUp', 'language', 'link', 'message'].map(h);
  const rows = items.map((c) => [
    c.name,
    t(`admin.contributors.channel.${c.channel}`),
    formatPhone(c.phone),
    c.email ?? '',
    amount(c),
    c.currency === 'BRL' ? 'R$ (Pix)' : 'US$ (Zelle)',
    t(`contribute.recurring.frequencies.${c.frequencyMonths}`),
    day(c.nextReminderOn),
    c.due ? t('admin.contributors.due') : '',
    c.lastRemindedAt ? day(c.lastRemindedAt) : '',
    day(c.startDate),
    day(c.createdAt),
    t(`languages.${c.language}`),
    sendLink(c),
    c.reminder.text,
  ]);

  return '\uFEFF' + [header, ...rows].map((r) => r.map(cell).join(SEP)).join('\r\n') + '\r\n';
}

/** Baixa a planilha no aparelho (sem enviar os dados para nenhum outro lugar) */
export function downloadCsv(csv: string, filename: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
