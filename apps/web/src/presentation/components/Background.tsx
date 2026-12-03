import { site } from '../../config/site';

/**
 * Foto de fundo fixa, atrás de todo o site. A imagem é usada exatamente
 * como está no arquivo (sem recompressão nem filtros), na resolução original.
 * É decorativa aqui; a capa a descreve para leitores de tela.
 */
export default function Background() {
  const img = site.backgroundImage;
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-cream">
      <img
        src={img.src}
        width={img.width}
        height={img.height}
        alt=""
        fetchPriority="high"
        decoding="auto"
        className="h-full w-full object-cover"
        style={{ objectPosition: img.focus }}
      />
    </div>
  );
}
