import type { AuthenticateAdmin } from '../../application/use-cases/AuthenticateAdmin';
import type { ChangeAdminPassword } from '../../application/use-cases/ChangeAdminPassword';
import type {
  DeleteContributor,
  ListContributors,
  MarkContributorReminded,
  RegisterContributor,
  UnsubscribeContributor,
} from '../../application/use-cases/Contributors';
import type { DeleteTestimonial } from '../../application/use-cases/DeleteTestimonial';
import type { ListPublicTestimonials } from '../../application/use-cases/ListPublicTestimonials';
import type { ListTestimonialsForModeration } from '../../application/use-cases/ListTestimonialsForModeration';
import type { ModerateTestimonial } from '../../application/use-cases/ModerateTestimonial';
import type { SubmitTestimonial } from '../../application/use-cases/SubmitTestimonial';
import type { TokenService } from '../../domain/services';

/** Tudo que a camada HTTP precisa — montado no main.ts (composition root) */
export interface HttpDependencies {
  useCases: {
    submitTestimonial: SubmitTestimonial;
    listPublicTestimonials: ListPublicTestimonials;
    listForModeration: ListTestimonialsForModeration;
    moderateTestimonial: ModerateTestimonial;
    deleteTestimonial: DeleteTestimonial;
    authenticateAdmin: AuthenticateAdmin;
    changeAdminPassword: ChangeAdminPassword;
    registerContributor: RegisterContributor;
    unsubscribeContributor: UnsubscribeContributor;
    listContributors: ListContributors;
    deleteContributor: DeleteContributor;
    markContributorReminded: MarkContributorReminded;
  };
  tokens: TokenService;
  options: {
    secureCookies: boolean;
    sessionHours: number;
    trustProxy: number;
    /** Pasta do site compilado para servir junto (produção). Vazio = só API. */
    webDist?: string;
    /** Onde os dados ficam: 'memory' (demonstração) ou 'postgres' */
    storage?: 'memory' | 'postgres';
    /** Desliga os limites de envio (testes) */
    disableRateLimit?: boolean;
  };
}
