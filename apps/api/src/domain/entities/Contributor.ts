import type { ContributionCurrency, Lang, ReminderChannel, ReminderFrequency } from '@iap/shared';
import { addMonths } from '../values/dates';

export interface ContributorProps {
  id: string;
  createdAt: Date;
  name: string;
  channel: ReminderChannel;
  email: string | null;
  phone: string | null;
  amountCents: number;
  currency: ContributionCurrency;
  /** Primeira data (AAAA-MM-DD). As próximas seguem o mesmo dia do mês. */
  startDate: string;
  frequencyMonths: ReminderFrequency;
  language: Lang;
  /** Próximo lembrete (AAAA-MM-DD, no fuso da Instituição) */
  nextReminderOn: string;
  lastRemindedAt: Date | null;
}

/**
 * Pessoa que pediu para ser lembrada de contribuir de tempos em tempos.
 * O site não cobra nada: só envia o lembrete com os dados do Pix ou do Zelle.
 */
export class Contributor {
  private constructor(private props: ContributorProps) {}

  static register(input: Omit<ContributorProps, 'createdAt' | 'nextReminderOn' | 'lastRemindedAt'>, now: Date) {
    return new Contributor({ ...input, createdAt: now, nextReminderOn: input.startDate, lastRemindedAt: null });
  }

  static restore(props: ContributorProps) {
    return new Contributor({ ...props });
  }

  /** O dia do lembrete já chegou (ou passou) */
  isDue(today: string) {
    return this.props.nextReminderOn <= today;
  }

  /**
   * Lembrete enviado: agenda o próximo para a primeira data depois de hoje.
   * Se o servidor ficou parado alguns dias, não manda vários de uma vez.
   */
  markReminded(now: Date, today: string) {
    const { startDate, frequencyMonths } = this.props;
    let k = 1;
    let next = addMonths(startDate, frequencyMonths * k);
    while (next <= today) next = addMonths(startDate, frequencyMonths * ++k);
    this.props.nextReminderOn = next;
    this.props.lastRemindedAt = now;
  }

  get id() {
    return this.props.id;
  }
  get channel() {
    return this.props.channel;
  }
  get nextReminderOn() {
    return this.props.nextReminderOn;
  }

  toJSON(): ContributorProps {
    return { ...this.props };
  }
}
