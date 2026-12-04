/**
 * <Grainient>: gradiente líquido animado com grão, desenhado em WebGL.
 *
 * Desempenho (60 fps também no celular):
 *  - o gradiente é suave, então é renderizado a ~1/2 da resolução e o
 *    navegador amplia; o grão fino vem por cima, em CSS (estático);
 *  - pausa quando sai da tela ou quando a aba fica em segundo plano;
 *  - com "reduzir movimento" desenha um único quadro parado;
 *  - sem WebGL, fica o gradiente em CSS do próprio contêiner.
 */
import { useEffect, useRef } from 'react';

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_c0, u_c1, u_c2, u_c3;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv * vec2(u_res.x / u_res.y, 1.0) * 1.25;
  float t = u_time * 0.045;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.0 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 3.0 * q + vec2(8.3, 2.8) - t));
  float f = fbm(p + 2.4 * r);
  vec3 col = mix(u_c0, u_c1, smoothstep(0.15, 0.75, f));
  col = mix(col, u_c2, smoothstep(0.45, 0.95, length(q) * 0.85));
  col = mix(col, u_c3, smoothstep(0.55, 0.95, r.x) * 0.85);
  gl_FragColor = vec4(col, 1.0);
}`;

const hex = (h: string) => {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Paletas prontas, todas tiradas das cores da casa */
export const GRAINIENT_PALETTES = {
  /** manhã ensolarada: creme, pêssego, dourado e folha (fundo claro, texto escuro) */
  aconchego: ['#fcf0e2', '#f7d6bb', '#efcf93', '#d5e0c4'],
  /** folhas da mangueira ao entardecer (fundo verde, texto claro) */
  folhas: ['#3e5535', '#4b6542', '#6c8352', '#a8834a'],
  /** pêssego suave */
  pessego: ['#fbe9db', '#f5cfb6', '#f8e2c4', '#ecc3a8'],
} as const;

type Props = {
  palette?: keyof typeof GRAINIENT_PALETTES;
  className?: string;
  /** velocidade relativa (1 = padrão) */
  speed?: number;
};

export default function Grainient({ palette = 'aconchego', className = '', speed = 1 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const colors = GRAINIENT_PALETTES[palette];

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    // Um <canvas> novo a cada montagem: um contexto WebGL perdido não pode ser reaproveitado
    const canvas = document.createElement('canvas');
    canvas.className = 'block h-full w-full opacity-0 transition-opacity duration-700';
    host.appendChild(canvas);
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
    if (!gl) {
      canvas.remove();
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.remove();
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    colors.forEach((c, i) => gl.uniform3fv(gl.getUniformLocation(prog, `u_c${i}`), hex(c)));

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SCALE = 0.5; // meia resolução: o gradiente é suave, o grão vem do CSS
    let raf = 0;
    let visible = true;
    const t0 = performance.now() - Math.random() * 60000; // cada instância começa num ponto diferente

    const resize = () => {
      const w = Math.max(1, Math.round(canvas.clientWidth * SCALE));
      const h = Math.max(1, Math.round(canvas.clientHeight * SCALE));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(uRes, w, h);
      }
    };
    const frame = (now: number) => {
      resize();
      gl.uniform1f(uTime, ((now - t0) / 1000) * speed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);
    const onVis = () => !document.hidden && visible && start();
    document.addEventListener('visibilitychange', onVis);
    const ro = new ResizeObserver(() => reduce && start());
    ro.observe(canvas);
    start();
    requestAnimationFrame(() => (canvas.style.opacity = '1'));

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    };
  }, [colors, speed]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 90% at 20% 10%, ${colors[2]}, transparent 60%), radial-gradient(90% 80% at 90% 90%, ${colors[3]}, transparent 55%), ${colors[0]}` }}
    >
    </div>
  );
}
