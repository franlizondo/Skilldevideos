// Plano por plano del short «Los cables submarinos» (30 fps). Los planos se anclan a palabras de src/palabras.json.
import palabras from './palabras.json';
export const FPS = 30;
export const W = 1080;
export const H = 1920;
type Word = {w: string; s: number; e: number; f: number};
const WORDS = palabras as Word[];
export const TOTAL = Math.round((WORDS[WORDS.length - 1].e + 1.6) * FPS);
// cuadro de la palabra i (un poquito antes, para que el corte caiga con la sílaba)
export const wf = (i: number) => Math.max(0, WORDS[i].f - 2);

// [palabra de inicio, escena, foco x inicial, foco x final, zoom inicial, zoom final, foco y, opciones]
type Opt = {rev?: boolean; nosplit?: boolean};
type Raw = [number, string, number, number, number, number, number?, Opt?];
const RAW: Raw[] = [
  // gancho
  [0, 'A1', 0.5, 0.5, 1.0, 1.18, 0.5, {nosplit: true}],
  [17, 'A4', 0.5, 0.5, 1.0, 1.15, 0.45],
  [20, 'A2', 0.5, 0.5, 1.0, 1.2, 0.45],
  [25, 'A2', 0.5, 0.5, 1.3, 1.4, 0.42],
  [27, 'A3', 0.5, 0.5, 1.0, 1.6, 0.35],
  [35, 'A5', 0.5, 0.5, 1.0, 1.25, 0.6],
  // el dato clave
  [43, 'B1', 0.45, 0.55, 1.0, 1.15, 0.5],
  [55, 'B1', 0.5, 0.5, 1.2, 1.35, 0.5],
  [62, 'B2', 0.5, 0.5, 1.7, 1.0, 0.47],
  // cómo funciona
  [73, 'C1', 0.5, 0.5, 1.0, 1.0, 0.5],
  [82, 'C2', 0.5, 0.5, 1.0, 1.15, 0.5],
  [95, 'C3', 0.5, 0.5, 1.0, 1.1, 0.5],
  [105, 'C4', 0.5, 0.5, 1.0, 1.15, 0.5],
  [117, 'C5', 0.5, 0.5, 1.0, 1.25, 0.5],
  // ¿y el satélite?
  [128, 'P1', 0.5, 0.5, 1.0, 1.15, 0.47],
  [133, 'D1', 0.5, 0.5, 1.0, 1.08, 0.5],
  [144, 'D1', 0.75, 0.75, 1.3, 1.45, 0.55, {nosplit: true}],
  // cómo los ponen
  [151, 'E1', 0.5, 0.5, 1.0, 1.1, 0.45],
  [160, 'E3', 0.5, 0.5, 1.0, 1.1, 0.5],
  [171, 'E2', 0.5, 0.55, 1.0, 1.5, 0.62],
  // la historia
  [187, 'F1', 0.5, 0.5, 1.0, 1.15, 0.47],
  [198, 'F5', 0.5, 0.5, 1.0, 1.15, 0.5],
  [203, 'F1', 0.6, 0.6, 1.4, 1.6, 0.55],
  [207, 'F2', 0.5, 0.5, 1.0, 1.35, 0.45],
  [212, 'F3', 0.5, 0.5, 1.0, 1.2, 0.55],
  [221, 'F4', 0.5, 0.5, 1.0, 1.15, 0.45],
  // lo frágil
  [236, 'P2', 0.5, 0.5, 1.0, 1.15, 0.47],
  [240, 'G1', 0.5, 0.5, 1.0, 1.15, 0.45],
  [247, 'G2', 0.5, 0.5, 1.0, 1.2, 0.6],
  [257, 'G3', 0.5, 0.5, 1.0, 1.15, 0.5],
  [271, 'G4', 0.55, 0.63, 1.0, 1.7, 0.4],
  // cierre
  [288, 'H1', 0.5, 0.5, 1.8, 1.0, 0.55],
  [302, 'A1', 0.5, 0.5, 1.35, 1.2, 0.45, {nosplit: true}],
  [308, 'A1', 0.5, 0.5, 1.25, 1.0, 0.5, {rev: true, nosplit: true}],
];

export type Shot = {a: number; b: number; img: string; fx0: number; fx1: number; z0: number; z1: number; fy: number; rev?: boolean; t0: number};
const WORD_F = WORDS.map((w) => w.f - 2);

// cada ~2 s cambia el encuadre: los planos largos se parten en palabras, alternando foco y zoom (la escena sigue su tiempo)
const MAXLEN = 56;
const build = (): Shot[] => {
  const out: Shot[] = [];
  RAW.forEach((r, i) => {
    const a = r[0] === 0 ? 0 : wf(r[0]);
    const b = i + 1 < RAW.length ? wf(RAW[i + 1][0]) : TOTAL;
    const base: Shot = {a, b, img: r[1], fx0: r[2], fx1: r[3], z0: r[4], z1: r[5], fy: r[6] ?? 0.5, rev: r[7]?.rev, t0: a};
    if (r[7]?.nosplit || b - a <= MAXLEN * 1.3) {
      out.push(base);
      return;
    }
    const n = Math.round((b - a) / MAXLEN);
    const cuts = [a];
    for (let k = 1; k < n; k++) {
      const ideal = a + ((b - a) * k) / n;
      const m = WORD_F.filter((f) => f > cuts[cuts.length - 1] + 36 && f < b - 36).sort((p, q) => Math.abs(p - ideal) - Math.abs(q - ideal))[0];
      if (m !== undefined) cuts.push(m);
    }
    cuts.push(b);
    for (let k = 0; k < cuts.length - 1; k++) {
      const u0 = k / (cuts.length - 1);
      const u1 = (k + 1) / (cuts.length - 1);
      const z0 = base.z0 + (base.z1 - base.z0) * u0;
      const z1 = base.z0 + (base.z1 - base.z0) * u1;
      const alt = k % 2 === 1;
      out.push({
        ...base,
        a: cuts[k],
        b: cuts[k + 1],
        fx0: alt ? base.fx0 + (k % 4 === 1 ? 0.1 : -0.1) : base.fx0,
        fx1: alt ? base.fx1 + (k % 4 === 1 ? 0.06 : -0.06) : base.fx1,
        z0: alt ? z0 * 1.22 : z0,
        z1: alt ? z1 * 1.3 : z1,
        fy: alt ? base.fy - 0.03 : base.fy,
      });
    }
  });
  return out;
};
export const SHOTS = build();

// efectos de cámara (índices de palabras)
export const NUMBERS: [number, string][] = [];
const PUNCH_W = [3, 16, 40, 45, 58, 69, 81, 90, 101, 104, 116, 124, 132, 143, 158, 170, 180, 190, 197, 204, 208, 223, 229, 245, 249, 256, 261, 270, 281, 287, 297, 307, 316];
export const PUNCHES = PUNCH_W.map(wf);
export const SHAKES: [number, number][] = [
  [wf(26), 30],
  [wf(125), 18],
  [wf(137), 26],
  [wf(216), 28],
  [wf(256) + 6, 36],
  [wf(273), 26],
];
export const WHIPS = [43, 73, 128, 151, 187, 221, 257, 288].map(wf);
export const BLACK: [number, number][] = [];
export const SLOWMO: [number, number][] = [];

// palabras clave (en amarillo)
export const KEYWORDS = new Set([
  19, 24, 26, 30, 32, 35, 40, 45, 53, 54, 58, 69, 72, 75, 77, 81, 87, 89, 90, 101, 104, 116, 124, 125, 132, 137, 143, 147, 154, 158, 159, 170, 176, 180, 181, 190,
  193, 196, 197, 204, 208, 209, 216, 223, 228, 229, 239, 245, 246, 248, 249, 254, 256, 259, 261, 270, 272, 273, 276, 277, 281, 285, 287, 299, 301, 307, 316, 318,
  324, 327,
]);
