// Plano por plano del short «¿Cómo se llegó a Malvinas?» (30 fps). Los planos se anclan a palabras de src/palabras.json.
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
  [0, 'MAP0', 0.5, 0.5, 1.0, 1.08, 0.5, {nosplit: true}],
  [5, 'MAP0', 0.75, 0.82, 1.6, 2.0, 0.72],
  [11, 'MAP0', 0.5, 0.5, 1.15, 1.25, 0.6],
  [15, 'MAP0', 0.38, 0.36, 2.0, 2.6, 0.68],
  [20, 'MAP0', 0.6, 0.6, 1.3, 1.4, 0.78],
  // una disputa antigua
  [31, 'TIME', 0.5, 0.5, 1.0, 1.15, 0.5],
  [42, 'SHIP1833', 0.35, 0.6, 1.1, 1.25, 0.6],
  [58, 'SPLIT', 0.26, 0.26, 1.35, 1.5, 0.5],
  [75, 'SPLIT', 0.74, 0.74, 1.35, 1.5, 0.5],
  [88, 'SPLIT', 0.5, 0.5, 1.0, 1.1, 0.55],
  [97, 'UN', 0.5, 0.5, 1.0, 1.2, 0.45],
  [109, 'TABLE', 0.5, 0.5, 1.0, 1.25, 0.65],
  [122, 'TABLE', 0.5, 0.5, 1.5, 1.6, 0.35],
  // el contexto en 1982
  [130, 'GEN', 0.6, 0.6, 1.0, 1.15, 0.6],
  [141, 'GEN', 0.3, 0.3, 1.4, 1.7, 0.4],
  [148, 'GEN', 0.7, 0.7, 1.5, 1.7, 0.7],
  [159, 'CROWD', 0.5, 0.5, 1.0, 1.15, 0.6],
  [166, 'CLOUD', 0.5, 0.62, 1.0, 1.35, 0.45],
  // el detonante
  [177, 'MAPG', 0.6, 0.82, 1.2, 2.4, 0.72],
  [190, 'FACT', 0.4, 0.5, 1.0, 1.15, 0.6],
  [204, 'SHIPG', 0.3, 0.55, 1.2, 1.25, 0.65],
  [212, 'LAND', 0.4, 0.6, 1.1, 1.2, 0.7],
  [219, 'FLAGUP', 0.5, 0.55, 1.0, 1.35, 0.62],
  [224, 'SPLITW', 0.5, 0.5, 1.0, 1.08, 0.55],
  [230, 'SPLITW', 0.25, 0.25, 1.4, 1.5, 0.6],
  [241, 'SPLITW', 0.75, 0.75, 1.4, 1.5, 0.6],
  [257, 'LONDON', 0.5, 0.5, 1.0, 1.15, 0.45],
  // la invasión y la respuesta
  [263, 'INV', 0.42, 0.38, 1.1, 1.8, 0.55],
  [275, 'TOWN', 0.4, 0.6, 1.1, 1.2, 0.65],
  [282, 'FLEET', 0.5, 0.5, 1.4, 1.2, 0.45],
  [293, 'FLEET', 0.5, 0.5, 1.2, 1.0, 0.5],
  // el final
  [302, 'CAL74', 0.5, 0.5, 1.0, 1.25, 0.47],
  [317, 'MEMO', 0.36, 0.36, 1.6, 1.8, 0.66],
  [325, 'CHAIR', 0.5, 0.5, 1.0, 1.15, 0.65],
  [338, 'MAP0', 0.45, 0.45, 1.25, 1.15, 0.5],
  [345, 'MAP0', 0.55, 0.55, 1.4, 1.5, 0.8],
  [359, 'MAP0', 0.5, 0.5, 1.15, 1.0, 0.5, {rev: true, nosplit: true}],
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
// punch-in en cada año y en cada lugar
const PUNCH_W = [19, 43, 56, 58, 76, 98, 131, 140, 183, 187, 205, 230, 241, 257, 264, 268, 274, 285, 293, 310];
export const PUNCHES = PUNCH_W.map(wf);
// sacudón leve solo en las revelaciones
export const SHAKES: [number, number][] = [
  [wf(13), 14],
  [wf(220) + 6, 14],
  [wf(271), 14],
];
// whip pan entre épocas
export const WHIPS = [31, 97, 130, 177, 224, 263, 302].map(wf);
export const BLACK: [number, number][] = [];
export const SLOWMO: [number, number][] = [];

// palabras clave (en amarillo)
export const KEYWORDS = new Set([
  1, 11, 13, 14, 19, 29, 30, 40, 43, 46, 54, 58, 65, 72, 74, 76, 86, 92, 96, 98, 100, 106, 121, 128, 129, 131, 137, 140, 145, 146, 155, 157, 168, 178, 183, 187, 189,
  194, 202, 203, 205, 218, 222, 228, 234, 248, 257, 261, 264, 266, 268, 271, 274, 279, 280, 289, 293, 294, 297, 298, 302, 305, 310, 312, 315, 318, 320, 323, 331,
  334, 340, 342, 344, 362, 363, 364, 365,
]);
