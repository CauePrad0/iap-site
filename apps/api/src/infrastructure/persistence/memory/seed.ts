import { INSTITUTION_TIME_ZONE } from '@iap/shared';
import type { ContributorProps } from '../../../domain/entities/Contributor';
import type { TestimonialProps } from '../../../domain/entities/Testimonial';
import { addDays, localDateTime } from '../../../domain/values/dates';

/** Depoimentos de exemplo do modo memória */
export const exampleTestimonials: TestimonialProps[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    createdAt: new Date('2025-03-10T12:00:00Z'),
    name: 'Maria das Graças',
    relation: 'Vizinha de Ana Prado',
    message:
      '(Exemplo) Ana Prado nunca deixava ninguém sair da casa dela sem um prato de comida e uma palavra de carinho. Ver esse trabalho continuar é uma bênção para Pau Amarelo.',
    language: 'pt',
    status: 'approved',
    reviewedAt: new Date('2025-03-11T12:00:00Z'),
    translations: {},
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    createdAt: new Date('2025-05-02T12:00:00Z'),
    name: 'Lucía Fernández',
    relation: 'Voluntaria',
    message:
      '(Ejemplo) Participar en la distribución de alimentos me enseñó lo que significa servir con alegría. Cada familia nos recibe como si fuéramos parte de la suya.',
    language: 'es',
    status: 'approved',
    reviewedAt: new Date('2025-05-03T12:00:00Z'),
    // Exemplo de como fica a tradução automática (com DEEPL_API_KEY ela é feita ao aprovar)
    translations: {
      pt: {
        message:
          '(Exemplo) Participar da distribuição de alimentos me ensinou o que significa servir com alegria. Cada família nos recebe como se fôssemos parte da sua.',
        relation: 'Voluntária',
      },
      en: {
        message:
          '(Example) Taking part in the food distribution taught me what it means to serve with joy. Every family welcomes us as if we were part of their own.',
        relation: 'Volunteer',
      },
    },
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    createdAt: new Date('2025-07-21T12:00:00Z'),
    name: 'John Miller',
    relation: 'Supporter',
    message:
      '(Example) I met Ana years ago and never forgot her kindness. Contributing to the Institution from abroad is my way of saying thank you.',
    language: 'en',
    status: 'approved',
    reviewedAt: new Date('2025-07-22T12:00:00Z'),
    translations: {},
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    createdAt: new Date('2025-09-01T12:00:00Z'),
    name: 'José Carlos',
    relation: null,
    message: '(Exemplo pendente) Este depoimento aparece apenas no /admin até ser aprovado.',
    language: 'pt',
    status: 'pending',
    reviewedAt: null,
    translations: {},
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    createdAt: new Date('2025-10-12T12:00:00Z'),
    name: null,
    relation: 'Família atendida',
    message: '(Exemplo anônimo) A carne que chegou naquele dezembro foi a nossa ceia de Natal. Obrigado por lembrarem da gente.',
    language: 'pt',
    status: 'approved',
    reviewedAt: new Date('2025-10-13T12:00:00Z'),
    translations: {},
  },
];

/** Contribuidores de exemplo do modo memória (um com lembrete para hoje) */
export function exampleContributors(now: Date): ContributorProps[] {
  const today = localDateTime(now, INSTITUTION_TIME_ZONE).date;
  return [
    {
      id: '00000000-0000-4000-8000-00000000c001',
      createdAt: now,
      name: '(Exemplo) Joana Lima',
      channel: 'whatsapp',
      email: null,
      phone: '5581999990000',
      amountCents: 5000,
      currency: 'BRL',
      startDate: today,
      frequencyMonths: 1,
      language: 'pt',
      nextReminderOn: today,
      lastRemindedAt: null,
    },
    {
      id: '00000000-0000-4000-8000-00000000c002',
      createdAt: now,
      name: '(Example) Mark Davis',
      channel: 'email',
      email: 'mark@example.com',
      phone: null,
      amountCents: 2500,
      currency: 'USD',
      startDate: addDays(today, 12),
      frequencyMonths: 3,
      language: 'en',
      nextReminderOn: addDays(today, 12),
      lastRemindedAt: null,
    },
  ];
}
