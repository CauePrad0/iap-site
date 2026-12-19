import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Cover from './pages/Cover';
import Home from './pages/Home';

/*
 * Celular primeiro: a Capa e a Inicial vêm no pacote principal (são as
 * primeiras telas). As outras páginas são baixadas sob demanda e, assim que
 * o celular fica ocioso, já são buscadas em segundo plano para a navegação
 * continuar instantânea.
 */
const loadHistory = () => import('./pages/History');
const loadWorks = () => import('./pages/Works');
const loadTestimonials = () => import('./pages/Testimonials');
const loadContribute = () => import('./pages/Contribute');
const loadNotFound = () => import('./pages/NotFound');

const History = lazy(loadHistory);
const Works = lazy(loadWorks);
const Testimonials = lazy(loadTestimonials);
const Contribute = lazy(loadContribute);
const NotFound = lazy(loadNotFound);
// O /admin é carregado só quando acessado (não pesa para o público)
const Admin = lazy(() => import('./pages/Admin'));
// Link "parar de receber" dos lembretes de contribuição
const Unsubscribe = lazy(() => import('./pages/Unsubscribe'));

function Page({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>{children}</Suspense>;
}

/** Pré-carrega as páginas públicas quando o navegador estiver ocioso */
function usePrefetchPages() {
  useEffect(() => {
    const run = () => [loadHistory, loadWorks, loadTestimonials, loadContribute].forEach((load) => load().catch(() => {}));
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(run, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 2500);
    return () => clearTimeout(id);
  }, []);
}

export default function App() {
  usePrefetchPages();
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout showFooter={false} overlayHeader />}>
          <Route path="/" element={<Cover />} />
        </Route>
        <Route element={<Layout />}>
          <Route path="/inicio" element={<Home />} />
          <Route path="/historia" element={<Page><History /></Page>} />
          <Route path="/obras" element={<Page><Works /></Page>} />
          <Route path="/depoimentos" element={<Page><Testimonials /></Page>} />
          <Route path="/contribuir" element={<Page><Contribute /></Page>} />
          <Route path="/admin" element={<Page><Admin /></Page>} />
          <Route path="/lembretes/cancelar" element={<Page><Unsubscribe /></Page>} />
          <Route path="*" element={<Page><NotFound /></Page>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
