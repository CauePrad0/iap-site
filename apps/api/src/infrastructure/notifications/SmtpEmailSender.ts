import nodemailer, { type Transporter } from 'nodemailer';
import type { ContributorProps } from '../../domain/entities/Contributor';
import type { ReminderMessage, ReminderSender } from '../../domain/services';

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  /** Remetente, ex.: "Instituição Ana Prado <contato@iaprado.org>" */
  from: string;
}

/** Lembretes por e-mail via SMTP (Resend, Brevo, Gmail, Zoho...) */
export class SmtpEmailSender implements ReminderSender {
  private readonly transport: Transporter;

  constructor(private readonly cfg: SmtpConfig) {
    this.transport = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465, // 465 = TLS direto; 587 = STARTTLS
      requireTLS: cfg.port !== 465,
      auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    });
  }

  async send(to: ContributorProps, message: ReminderMessage) {
    if (!to.email) throw new Error('cadastro sem e-mail');
    await this.transport.sendMail({
      from: this.cfg.from,
      to: { name: to.name, address: to.email },
      subject: message.subject,
      text: message.text,
      headers: {
        // Botão "cancelar inscrição" nativo do Gmail/Outlook
        'List-Unsubscribe': `<${message.params.unsubscribeUrl}>`,
      },
    });
  }
}
