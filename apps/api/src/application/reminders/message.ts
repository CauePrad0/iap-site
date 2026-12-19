import type { ContributionCurrency, Lang, ReminderFrequency } from '@iap/shared';
import type { ContributorProps } from '../../domain/entities/Contributor';
import type { ReminderMessage } from '../../domain/services';

/**
 * Dados de pagamento que vão no lembrete. São os mesmos da página Contribuir
 * (apps/web/src/config/site.ts): mudou lá, mude aqui também.
 */
export const PAYMENT_INFO = {
  pix: { key: '05.564.028/0001-75', keyType: 'CNPJ', bank: 'Banco do Brasil', holder: 'Instituição Família de Deus' },
  zelle: { contact: 'contributions@iaprado.org' },
} as const;

const LOCALE: Record<Lang, string> = { pt: 'pt-BR', es: 'es', en: 'en-US' };

const FREQUENCY: Record<Lang, Record<ReminderFrequency, string>> = {
  pt: { 1: 'mensal', 2: 'bimestral', 3: 'trimestral', 6: 'semestral', 12: 'anual' },
  es: { 1: 'mensual', 2: 'bimestral', 3: 'trimestral', 6: 'semestral', 12: 'anual' },
  en: { 1: 'monthly', 2: 'bimonthly', 3: 'quarterly', 6: 'semiannual', 12: 'annual' },
};

export function formatAmount(cents: number, currency: ContributionCurrency, lang: Lang) {
  return new Intl.NumberFormat(LOCALE[lang], { style: 'currency', currency }).format(cents / 100);
}

function paymentLines(currency: ContributionCurrency, lang: Lang, siteUrl: string): string[] {
  const { pix, zelle } = PAYMENT_INFO;
  const more = `${siteUrl}/contribuir`;
  if (currency === 'USD') {
    return {
      pt: [`Zelle: ${zelle.contact}`, `Mais formas de contribuir: ${more}`],
      es: [`Zelle: ${zelle.contact}`, `Otras formas de contribuir: ${more}`],
      en: [`Zelle: ${zelle.contact}`, `More ways to contribute: ${more}`],
    }[lang];
  }
  const pixLine = `Pix (${pix.keyType}): ${pix.key} · ${pix.bank} · ${pix.holder}`;
  return {
    pt: [pixLine, `Mais formas de contribuir: ${more}`],
    es: [pixLine, `Otras formas de contribuir: ${more}`],
    en: [pixLine, `More ways to contribute: ${more}`],
  }[lang];
}

/** Monta o lembrete no idioma que a pessoa usou no cadastro */
export function buildReminder(c: ContributorProps, opts: { siteUrl: string; unsubscribeUrl: string }): ReminderMessage {
  const lang = c.language;
  const amount = formatAmount(c.amountCents, c.currency, lang);
  const frequency = FREQUENCY[lang][c.frequencyMonths];
  const payment = paymentLines(c.currency, lang, opts.siteUrl).join('\n');
  const u = opts.unsubscribeUrl;

  const t = {
    pt: {
      subject: 'Lembrete da sua contribuição · Instituição Ana Prado',
      text: `Olá, ${c.name}!

Este é o lembrete que você pediu: chegou o dia da sua contribuição ${frequency} de ${amount} para a Instituição Ana Prado.

${payment}

Muito obrigado por caminhar com a gente. Cada contribuição vira cuidado com as famílias de Pau Amarelo.

Para não receber mais estes lembretes: ${u}`,
    },
    es: {
      subject: 'Recordatorio de tu contribución · Institución Ana Prado',
      text: `¡Hola, ${c.name}!

Este es el recordatorio que pediste: llegó el día de tu contribución ${frequency} de ${amount} para la Institución Ana Prado.

${payment}

Muchas gracias por caminar con nosotros. Cada contribución se convierte en cuidado para las familias de Pau Amarelo.

Para dejar de recibir estos recordatorios: ${u}`,
    },
    en: {
      subject: 'Your contribution reminder · Ana Prado Institution',
      text: `Hello, ${c.name}!

This is the reminder you asked for: today is the day for your ${frequency} contribution of ${amount} to the Ana Prado Institution.

${payment}

Thank you so much for walking with us. Every contribution becomes care for the families of Pau Amarelo.

To stop receiving these reminders: ${u}`,
    },
  }[lang];

  return { ...t, params: { name: c.name, amount, frequency, unsubscribeUrl: u } };
}
