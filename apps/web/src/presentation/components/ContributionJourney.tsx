import { useTranslation } from 'react-i18next';
import { BasketIcon, HandsIcon, HeartIcon } from '../icons';
import { Reveal, SplitTitle } from '../motion';
import { HeartDoodle, Squiggle } from './Doodles';

/** Cor e ícone de cada passo, na ordem dos textos */
const STEPS = [
  { Icon: HeartIcon, tint: 'bg-peach-light', bubble: 'bg-peach' },
  { Icon: BasketIcon, tint: 'bg-gold-light', bubble: 'bg-gold/60' },
  { Icon: HandsIcon, tint: 'bg-leaf', bubble: 'bg-sage-light/70' },
] as const;

/**
 * "O caminho da sua contribuição": três passos (você contribui → vira cuidado
 * → chega às famílias). Mostra para onde vai a contribuição sem números.
 */
export default function ContributionJourney() {
  const { t } = useTranslation();
  const steps = t('contribute.journey.steps', { returnObjects: true }) as { title: string; text: string }[];

  return (
    <section aria-labelledby="journey-title">
      <SplitTitle as="h2" id="journey-title" onView text={t('contribute.journey.title')} className="h-section" />
      <Squiggle className="mt-2 h-4 w-40 text-gold" />

      <ol className="relative mt-10 grid gap-5 md:grid-cols-3">
        {/* Fio tracejado ligando os passos (vertical no celular, horizontal no computador) */}
        <span aria-hidden="true" className="absolute bottom-10 left-[2.4rem] top-10 border-l-[3px] border-dashed border-gold md:hidden" />
        <span aria-hidden="true" className="absolute left-[16%] right-[16%] top-[3.4rem] hidden border-t-[3px] border-dashed border-gold md:block" />

        {steps.map((step, i) => {
          const { Icon, tint, bubble } = STEPS[i % STEPS.length]!;
          return (
            <Reveal as="li" key={step.title} delay={i * 0.12} className={`relative flex gap-5 rounded-[30px] px-5 py-6 md:flex-col md:items-center md:px-7 md:py-8 md:text-center ${tint}`}>
              <span className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-forest ring-4 ring-white ${bubble}`}>
                <Icon size={28} />
                <span aria-hidden="true" className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white font-display text-base font-bold text-terracotta shadow-sm">
                  {i + 1}
                </span>
              </span>
              <div>
                <h3 className="font-display text-2xl font-bold leading-tight text-forest" style={{ fontVariationSettings: "'SOFT' 100" }}>
                  {step.title}
                </h3>
                <p className="mt-1 text-lg text-ink-soft">{step.text}</p>
              </div>
            </Reveal>
          );
        })}
      </ol>

      <Reveal as="p" className="hand mt-8 flex items-center justify-center gap-2 text-center text-[1.9rem] leading-tight text-terracotta sm:text-[2.2rem]">
        {t('contribute.journey.note')}
        <HeartDoodle className="h-8 w-9 shrink-0" />
      </Reveal>
    </section>
  );
}
