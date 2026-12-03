import { Divider, FlowerCorner } from './Ornaments';
import { Glass } from '../glass/Glass';

/** Título de página num painel de vidro, com ornamentos discretos */
export default function PageHeading({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-4 pt-8 sm:pt-12">
      <Glass variant="panel" className="rounded-[32px] px-6 py-8 text-center sm:px-10">
        <FlowerCorner className="pointer-events-none absolute -left-3 -top-3 hidden w-24 opacity-80 sm:block" />
        <FlowerCorner position="top-right" className="pointer-events-none absolute -right-3 -top-3 hidden w-24 opacity-80 sm:block" />
        <h1 className="page-title">{title}</h1>
        <Divider className="mt-4" />
        {intro && <p className="mt-5 text-lg text-ink-soft">{intro}</p>}
      </Glass>
    </div>
  );
}
