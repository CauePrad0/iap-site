/**
 * Composition root do site: cria as implementações (HTTP), monta os casos
 * de uso e entrega tudo para a camada de apresentação.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/lato/400.css';
import '@fontsource/lato/700.css';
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
