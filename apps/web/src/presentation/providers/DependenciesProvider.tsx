/**
 * Injeção de dependências para a camada de apresentação: as páginas pedem
 * os casos de uso por aqui, sem saber se a fonte é HTTP, teste etc.
 */
import { createContext, useContext, type ReactNode } from 'react';
import type { RegisterContributor, UnsubscribeContributor } from '../../application/contributors';
import type { ListApprovedTestimonials, ModerationService, SubmitTestimonial } from '../../application/testimonials';
import type { ServerInfoGateway } from '../../domain/ports';

export interface Dependencies {
  submitTestimonial: SubmitTestimonial;
  listApprovedTestimonials: ListApprovedTestimonials;
  moderation: ModerationService;
  registerContributor: RegisterContributor;
  unsubscribeContributor: UnsubscribeContributor;
  serverInfo: ServerInfoGateway;
}

const Ctx = createContext<Dependencies | null>(null);

export function DependenciesProvider({ value, children }: { value: Dependencies; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDependencies(): Dependencies {
  const deps = useContext(Ctx);
  if (!deps) throw new Error('DependenciesProvider ausente');
  return deps;
}
