import type { Lang } from '@iap/shared';
import type { ContributorProps } from '../../domain/entities/Contributor';
import type { ReminderMessage, ReminderSender } from '../../domain/services';

export interface WhatsAppConfig {
  /** Token permanente do app na Meta (WhatsApp Business Cloud API) */
  token: string;
  /** ID do número de telefone remetente (Phone number ID) */
  phoneNumberId: string;
  /** Nome do modelo de mensagem aprovado pela Meta */
  template: string;
  apiVersion: string;
}

/** Código de idioma do modelo na Meta (o modelo precisa existir nos três idiomas) */
const TEMPLATE_LANG: Record<Lang, string> = { pt: 'pt_BR', es: 'es', en: 'en_US' };

/**
 * Lembretes por WhatsApp (API oficial da Meta). Mensagens iniciadas pela
 * Instituição precisam usar um modelo aprovado, com 4 variáveis:
 * {{1}} nome · {{2}} valor · {{3}} frequência · {{4}} link para parar de receber.
 */
export class WhatsAppCloudSender implements ReminderSender {
  constructor(
    private readonly cfg: WhatsAppConfig,
    private readonly fetchFn: typeof fetch = fetch,
  ) {}

  async send(to: ContributorProps, message: ReminderMessage) {
    if (!to.phone) throw new Error('cadastro sem telefone');
    const { name, amount, frequency, unsubscribeUrl } = message.params;
    const res = await this.fetchFn(`https://graph.facebook.com/${this.cfg.apiVersion}/${encodeURIComponent(this.cfg.phoneNumberId)}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.cfg.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: to.phone,
        type: 'template',
        template: {
          name: this.cfg.template,
          language: { code: TEMPLATE_LANG[to.language] },
          components: [
            {
              type: 'body',
              parameters: [name, amount, frequency, unsubscribeUrl].map((text) => ({ type: 'text', text })),
            },
          ],
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`WhatsApp respondeu ${res.status}`);
  }
}
