/**
 * Mapa de deslocamento do "vidro líquido".
 *
 * Para cada pixel calculamos a distância até a borda de um retângulo
 * arredondado (SDF). Perto da borda (no "bisel") o vidro curva e desvia a
 * luz para dentro — como uma lente. Codificamos esse desvio nos canais
 * R (x) e G (y) de uma imagem; o filtro SVG feDisplacementMap usa a imagem
 * para entortar o fundo por trás do elemento.
 *
 * Inspirado no shader do liquidglass.onemorethink.dev (perfil circular,
 * expoente de borda 1.6), reimplementado em canvas 2D.
 */

const cache = new Map<string, string>();
const MAX_SIDE = 256; // o mapa é suave: resolução baixa basta (o SVG estica)

export function displacementMap(width: number, height: number, radius: number, bevel: number): string {
  const key = [width, height, radius, bevel].map(Math.round).join('x');
  const hit = cache.get(key);
  if (hit) return hit;

  const k = Math.min(1, MAX_SIDE / Math.max(width, height));
  const w = Math.max(2, Math.round(width * k));
  const h = Math.max(2, Math.round(height * k));
  const r = Math.min(radius, width / 2, height / 2) * k;
  const b = Math.max(1, bevel * k);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const hx = w / 2;
  const hy = h / 2;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // coordenadas centradas
      const px = x + 0.5 - hx;
      const py = y + 0.5 - hy;
      const qx = Math.abs(px) - (hx - r);
      const qy = Math.abs(py) - (hy - r);

      // distância assinada até a borda (negativa dentro)
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outside = Math.hypot(ox, oy);
      const dist = outside + Math.min(Math.max(qx, qy), 0) - r;

      // direção da borda (gradiente da SDF), apontando para fora
      let gx: number;
      let gy: number;
      if (qx > 0 && qy > 0) {
        gx = (ox / outside) * Math.sign(px);
        gy = (oy / outside) * Math.sign(py);
      } else if (qx > qy) {
        gx = Math.sign(px);
        gy = 0;
      } else {
        gx = 0;
        gy = Math.sign(py);
      }

      // 0 na borda → 1 no miolo plano do vidro
      const t = Math.min(Math.max(-dist / b, 0), 1);
      // força: perfil circular, concentrada na borda (expoente 1.6)
      const m = dist > 0 ? 0 : Math.pow(1 - t, 1.6);

      const i = (y * w + x) * 4;
      // desvio para DENTRO (-gradiente); 128 = sem desvio
      img.data[i] = 128 - gx * m * 127;
      img.data[i + 1] = 128 - gy * m * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
}
