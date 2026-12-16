import type { TestimonialProps } from '../../../domain/entities/Testimonial';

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
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    createdAt: new Date('2025-05-02T12:00:00Z'),
    name: 'Lucía Fernández',
    relation: 'Voluntaria',
    message:
      '(Ejemplo) Participar en la distribución de carne me enseñó lo que significa servir con alegría. Cada familia nos recibe como si fuéramos parte de la suya.',
    language: 'es',
    status: 'approved',
    reviewedAt: new Date('2025-05-03T12:00:00Z'),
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
  },
];
