import type { ContributorProps } from '../../domain/entities/Contributor';
import type { ReminderMessage, ReminderSender } from '../../domain/services';

/** Desenvolvimento: mostra o lembrete no terminal em vez de enviar */
export class ConsoleReminderSender implements ReminderSender {
  async send(to: ContributorProps, message: ReminderMessage) {
    const contact = to.channel === 'email' ? to.email : `+${to.phone}`;
    console.log(`\n[lembrete simulado · ${to.channel} → ${contact}]\n${message.subject}\n\n${message.text}\n`);
  }
}
