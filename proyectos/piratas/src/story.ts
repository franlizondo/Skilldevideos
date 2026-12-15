// Plano por plano del short «¿Qué pasaría si mañana te hacés pirata?» (30 fps). Los planos se anclan a palabras de src/palabras.json.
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
  // gancho: el presentador se pone el sombrero en el puerto
  [0, 'HOOK', 0.4, 0.4, 1.0, 1.08, 0.55, {nosplit: true}],
  [5, 'HOOK', 0.4, 0.4, 1.7, 2.0, 0.66],
  [7, 'HOOK', 0.35, 0.3, 1.3, 1.5, 0.3],
  [11, 'HOOK', 0.65, 0.7, 1.3, 1.45, 0.38],
  [17, 'HOOK', 0.55, 0.6, 1.1, 1.25, 0.55],
  // paso 1: el contrato
  [26, 'SIGN', 0.5, 0.5, 1.0, 1.15, 0.55],
  [37, 'SIGN', 0.45, 0.42, 1.4, 1.9, 0.6],
  [44, 'QUEUE', 0.45, 0.55, 1.1, 1.25, 0.62],
  [54, 'SIGN', 0.5, 0.5, 1.0, 1.1, 0.42],
  [60, 'SIGN', 0.28, 0.28, 1.6, 1.8, 0.3],
  [65, 'SIGN', 0.72, 0.72, 1.6, 1.8, 0.3],
  // paso 2: quién manda
  [71, 'VOTE', 0.5, 0.5, 1.0, 1.1, 0.5],
  [81, 'VOTE', 0.5, 0.5, 1.15, 1.3, 0.68],
  [85, 'CAPT', 0.5, 0.5, 1.0, 1.4, 0.58],
  [95, 'CAPT', 0.5, 0.5, 1.6, 1.8, 0.55],
  [101, 'QM', 0.5, 0.45, 1.0, 1.15, 0.6],
  [108, 'QM', 0.32, 0.32, 1.4, 1.8, 0.66],
  [118, 'QM', 0.6, 0.65, 1.1, 1.25, 0.55],
  [124, 'QM', 0.65, 0.6, 1.4, 1.6, 0.62],
  // paso 3: la plata
  [129, 'COINS', 0.5, 0.5, 1.0, 1.1, 0.55],
  [142, 'COINS', 0.25, 0.25, 1.5, 1.7, 0.52],
  [154, 'COINS', 0.52, 0.52, 1.6, 1.8, 0.6],
  [161, 'COINS', 0.8, 0.8, 1.5, 1.7, 0.6],
  [168, 'ARM', 0.4, 0.4, 1.1, 1.3, 0.62],
  [179, 'ARM', 0.52, 0.52, 1.3, 1.8, 0.58],
  [187, 'ARM', 0.5, 0.5, 1.15, 1.05, 0.6],
  // mitos: película contra realidad
  [196, 'MYTH', 0.5, 0.5, 1.0, 1.05, 0.52],
  [204, 'MYTH', 0.25, 0.25, 1.5, 1.7, 0.52],
  [216, 'MYTH', 0.25, 0.25, 1.5, 1.7, 0.5],
  [228, 'MYTH', 0.25, 0.25, 1.5, 1.6, 0.6],
  [241, 'MYTH', 0.75, 0.75, 1.5, 1.7, 0.56],
  // el final
  [248, 'CHASE', 0.4, 0.6, 1.1, 1.25, 0.55],
  [259, 'ROPE', 0.55, 0.58, 1.0, 1.35, 0.5],
  [276, 'HATS', 0.28, 0.28, 1.5, 1.7, 0.6],
  [280, 'HATS', 0.72, 0.72, 1.5, 1.7, 0.5],
  [289, 'HATS', 0.72, 0.72, 1.6, 1.8, 0.62],
  [290, 'AGE', 0.5, 0.55, 1.0, 1.2, 0.58],
  // cierre (vuelve al primer plano: bucle)
  [301, 'HOOK', 0.4, 0.4, 1.3, 1.2, 0.5],
  [310, 'HOOK', 0.4, 0.4, 1.7, 1.9, 0.62],
  [315, 'HOOK', 0.5, 0.5, 1.2, 1.3, 0.45],
  [321, 'HOOK', 0.4, 0.4, 1.08, 1.0, 0.55, {rev: true, nosplit: true}],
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
export const NUMBERS: [number, string][] = [
  [wf(26), '1'],
  [wf(71), '2'],
  [wf(129), '3'],
];
// punch-in en cada número y palabra clave
const PUNCH_W = [6, 43, 57, 60, 68, 80, 88, 110, 150, 180, 195, 207, 222, 236, 251, 279, 285, 289, 310, 311, 314];
export const PUNCHES = PUNCH_W.map(wf);
// sacudón en las revelaciones
export const SHAKES: [number, number][] = [
  [wf(21), 14],
  [wf(208), 14],
  [wf(223), 14],
  [wf(251), 16],
];
// whip pan entre escenas
export const WHIPS = [26, 44, 54, 71, 85, 101, 129, 168, 196, 248, 259, 276, 290, 301].map(wf);
export const BLACK: [number, number][] = [];
export const SLOWMO: [number, number][] = [];

// palabras clave (en amarillo)
export const KEYWORDS = new Set([
  6, 10, 13, 21, 26, 29, 37, 43, 57, 60, 65, 68, 70, 71, 76, 79, 80, 83, 85, 98, 100, 110, 114, 121, 126, 128, 129, 131, 145, 148, 150, 151, 155, 158, 163, 164, 167,
  171, 174, 179, 180, 181, 189, 195, 198, 204, 207, 208, 210, 217, 219, 222, 224, 236, 240, 243, 246, 251, 255, 259, 261, 263, 274, 275, 277, 279, 282, 285, 286,
  289, 293, 296, 300, 307, 310, 311, 314, 316, 325, 326, 327,
]);
