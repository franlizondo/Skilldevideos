// Plano por plano del short «¿Qué pasaría si mañana te convertís en narco?» (30 fps). Los planos se anclan a palabras de src/palabras.json.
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
  // gancho: la valija y el reloj de arena
  [0, 'HOOK', 0.45, 0.45, 1.0, 1.06, 0.6, {nosplit: true}],
  [4, 'HOOK', 0.55, 0.58, 1.8, 2.1, 0.74],
  [7, 'HOOK', 0.72, 0.72, 1.5, 1.7, 0.7],
  [12, 'HOOK', 0.5, 0.5, 1.2, 1.4, 0.42],
  [15, 'HOOK', 0.5, 0.5, 1.05, 1.15, 0.55],
  // el sueño
  [21, 'DREAM', 0.5, 0.55, 1.0, 1.15, 0.6],
  [29, 'DREAM', 0.6, 0.7, 1.3, 1.5, 0.55],
  [35, 'DREAM', 0.4, 0.45, 1.5, 1.7, 0.6],
  [42, 'FORT', 0.5, 0.5, 1.1, 1.3, 0.5],
  [50, 'FORT', 0.5, 0.5, 1.5, 1.8, 0.52],
  [55, 'LIST', 0.5, 0.5, 1.0, 1.1, 0.5],
  [62, 'LIST', 0.45, 0.45, 1.4, 1.7, 0.44],
  [68, 'LIST', 0.5, 0.5, 1.2, 1.3, 0.72],
  [71, 'BANDS', 0.5, 0.5, 1.0, 1.15, 0.6],
  [76, 'BANDS', 0.4, 0.45, 1.5, 1.8, 0.64],
  [84, 'BANDS', 0.6, 0.55, 1.3, 1.5, 0.66],
  [90, 'RATS', 0.5, 0.5, 1.0, 1.1, 0.6],
  [95, 'RATS', 0.3, 0.3, 1.6, 1.9, 0.6],
  [100, 'RATS', 0.5, 0.5, 1.4, 1.7, 0.7],
  // el precio
  [106, 'MAPCO', 0.5, 0.5, 1.0, 1.12, 0.45],
  [112, 'MAPCO', 0.4, 0.42, 1.3, 1.5, 0.42],
  [120, 'MAPCO', 0.4, 0.4, 1.6, 1.8, 0.4],
  [126, 'PODIUM', 0.5, 0.5, 1.0, 1.15, 0.6],
  [131, 'PODIUM', 0.5, 0.45, 1.3, 1.5, 0.62],
  [139, 'CLOCK', 0.5, 0.5, 1.0, 1.2, 0.47],
  [147, 'CLOCK', 0.5, 0.5, 1.3, 1.5, 0.47],
  // el final de Escobar
  [153, 'CELL', 0.5, 0.5, 1.0, 1.15, 0.6],
  [169, 'CELL', 0.6, 0.85, 1.2, 1.3, 0.62],
  [172, 'HUNT', 0.4, 0.4, 1.0, 1.3, 0.45],
  [176, 'HUNT', 0.5, 0.5, 1.2, 1.4, 0.75],
  [180, "CAL", 0.5, 0.5, 1.0, 1.1, 0.55],
  [186, "CAL", 0.7, 0.7, 1.4, 1.6, 0.74],
  [191, "CAL", 0.3, 0.3, 1.5, 1.8, 0.38],
  [200, 'ROOF', 0.5, 0.55, 1.0, 1.3, 0.55],
  // otro final
  [212, 'TUNNEL', 0.5, 0.5, 1.0, 1.1, 0.5],
  [225, 'TUNNEL', 0.5, 0.5, 1.4, 1.8, 0.7],
  [235, 'JUST', 0.5, 0.5, 1.0, 1.15, 0.6],
  [245, 'JUST', 0.4, 0.4, 1.3, 1.5, 0.58],
  [253, 'JUST', 0.3, 0.3, 1.5, 1.8, 0.6],
  [259, 'CELLW', 0.5, 0.5, 1.0, 1.25, 0.55, {nosplit: true}],
  [270, 'CELLW', 0.4, 0.45, 1.3, 1.5, 0.66],
  [279, 'CELLW', 0.5, 0.5, 1.4, 2.4, 0.34, {nosplit: true}],
  // los que ponen el cuerpo
  [294, 'MAPMX', 0.5, 0.5, 1.0, 1.1, 0.5],
  [303, 'MAPMX', 0.45, 0.45, 1.3, 1.5, 0.45],
  [311, 'MAPMX', 0.55, 0.55, 1.5, 1.7, 0.45],
  [318, 'MAPMX', 0.5, 0.5, 1.2, 1.3, 0.48],
  [327, 'JOB', 0.5, 0.5, 1.0, 1.15, 0.55],
  [332, 'JOB', 0.5, 0.5, 1.2, 1.4, 0.52],
  [336, 'JOB', 0.45, 0.5, 1.3, 1.5, 0.55],
  // cierre
  [339, 'THREE', 0.5, 0.5, 1.0, 1.1, 0.6],
  [346, 'EMPTY', 0.4, 0.4, 1.2, 1.4, 0.75],
  [348, 'EMPTY', 0.5, 0.5, 1.3, 1.5, 0.45],
  [351, 'HOOK', 0.5, 0.5, 1.3, 1.2, 0.5],
  [355, 'HOOK', 0.45, 0.45, 1.1, 1.0, 0.6, {rev: true, nosplit: true}],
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
// punch-in en cada número y palabra clave
const PUNCH_W = [4, 35, 51, 68, 76, 102, 121, 154, 182, 186, 218, 236, 248, 253, 273, 306, 311, 318, 342, 343, 345];
export const PUNCHES = PUNCH_W.map(wf);
// sacudón en las revelaciones
export const SHAKES: [number, number][] = [
  [wf(13), 14],
  [wf(95), 14],
  [wf(196), 15],
  [wf(332), 14],
];
// whip pan entre escenas
export const WHIPS = [12, 21, 42, 55, 71, 90, 106, 126, 139, 153, 172, 180, 200, 212, 235, 259, 294, 327, 339, 346, 351].map(wf);
export const BLACK: [number, number][] = [];
export const SLOWMO: [number, number][] = [];

// palabras clave (en amarillo)
export const KEYWORDS = new Set([
  6, 7, 10, 11, 12, 14, 23, 28, 32, 35, 36, 37, 41, 51, 52, 53, 57, 68, 70, 76, 77, 78, 84, 95, 96, 97, 102, 108, 111, 117, 121, 122, 123, 124, 125, 131, 145, 154, 155,
  156, 157, 158, 171, 174, 179, 182, 184, 186, 187, 188, 189, 190, 196, 197, 198, 200, 208, 214, 222, 224, 226, 229, 231, 236, 237, 238, 245, 246, 248, 253, 254, 255,
  256, 264, 269, 271, 273, 275, 281, 284, 293, 298, 302, 306, 307, 308, 311, 312, 313, 314, 318, 319, 320, 322, 326, 332, 333, 338, 342, 343, 345, 346, 347, 350,
  359, 360, 361,
]);
