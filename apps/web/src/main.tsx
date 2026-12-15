/**
 * Composition root do site: cria as implementações (HTTP), monta os casos
 * de uso e entrega tudo para a camada de apresentação.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Fraunces "macia" (títulos) + Nunito (texto, redonda e fácil de ler) + Caveat (bilhetes à mão)
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/nunito/index.css';
import '@fontsource-variable/caveat/index.css';
import './infrastructure/i18n';
import './presentation/styles/index.css';
import { ListApprovedTestimonials, ModerationService, SubmitTestimonial } from './application/testimonials';
import { HttpAdminGateway, HttpServerInfoGateway, HttpTestimonialGateway } from './infrastructure/gateways/HttpGateways';
import App from './presentation/App';
import { DependenciesProvider, type Dependencies } from './presentation/providers/DependenciesProvider';

const testimonials = new HttpTestimonialGateway();
const deps: Dependencies = {
  submitTestimonial: new SubmitTestimonial(testimonials),
  listApprovedTestimonials: new ListApprovedTestimonials(testimonials),
  moderation: new ModerationService(new HttpAdminGateway()),
  serverInfo: new HttpServerInfoGateway(),
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DependenciesProvider value={deps}>
      <App />
    </DependenciesProvider>
  </StrictMode>,
);
