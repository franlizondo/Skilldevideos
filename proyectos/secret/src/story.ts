// Plano por plano del short «Secret Wars: la historieta que nació para vender juguetes» (30 fps). Los planos se anclan a palabras de src/palabras.json.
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
  [0, 'START', 0.5, 0.5, 1.0, 1.06, 0.6, {nosplit: true}],
  [5, 'START', 0.4, 0.42, 1.35, 1.5, 0.62],
  [13, 'START', 0.66, 0.66, 1.25, 1.4, 0.66],
  [17, 'TOWER', 0.5, 0.55, 1.0, 1.15, 0.5],
  [32, 'RIVAL', 0.5, 0.5, 1.0, 1.12, 0.55],
  [47, 'RIVAL', 0.62, 0.66, 1.3, 1.5, 0.58],
  [53, 'DEAL', 0.5, 0.5, 1.0, 1.1, 0.6],
  [73, 'IDEA', 0.5, 0.5, 1.0, 1.12, 0.5],
  [88, 'BLUEPRINT', 0.5, 0.5, 1.0, 1.15, 0.45],
  [105, 'BOARD', 0.5, 0.5, 1.0, 1.1, 0.5],
  [123, 'BOARD', 0.5, 0.5, 1.0, 1.08, 0.4, {nosplit: true}],
  [131, 'BOARD', 0.5, 0.5, 1.0, 1.1, 0.4],
  [136, 'SURVEY', 0.5, 0.5, 1.0, 1.2, 0.45],
  [146, 'EDITOR', 0.5, 0.5, 1.0, 1.12, 0.55],
  [160, 'EDITOR', 0.62, 0.62, 1.2, 1.4, 0.5],
  [174, 'EVENT', 0.5, 0.5, 1.0, 1.15, 0.6],
  [187, 'PLANET', 0.5, 0.55, 1.0, 1.2, 0.45],
  [203, 'SUIT', 0.5, 0.5, 1.0, 1.1, 0.45],
  [213, 'SUIT', 0.62, 0.66, 1.2, 1.35, 0.55],
  [219, 'WRITERS', 0.5, 0.5, 1.0, 1.15, 0.6],
  [233, 'RANK', 0.5, 0.5, 1.0, 1.1, 0.5],
  [245, 'RANK', 0.68, 0.7, 1.3, 1.45, 0.4],
  [248, 'SEQUEL', 0.5, 0.5, 1.0, 1.15, 0.47],
  [260, 'CRITIC', 0.5, 0.5, 1.0, 1.1, 0.6],
  [264, 'CRITIC', 0.55, 0.6, 1.2, 1.35, 0.5],
  [274, 'VERSUS', 0.5, 0.5, 1.0, 1.08, 0.6],
  [278, 'FLOP', 0.5, 0.5, 1.0, 1.15, 0.55],
  [288, 'Y2015', 0.5, 0.5, 1.0, 1.12, 0.45],
  [297, 'Y2015', 0.5, 0.5, 1.2, 1.35, 0.5],
  [304, 'THRONE', 0.5, 0.5, 1.0, 1.1, 0.5],
  [314, 'PUZZLE', 0.5, 0.5, 1.0, 1.15, 0.47],
  [338, 'RESET', 0.5, 0.5, 1.0, 1.12, 0.5],
  [350, 'CINEMA', 0.5, 0.5, 1.0, 1.1, 0.45],
  [363, 'CAL', 0.5, 0.5, 1.0, 1.1, 0.45],
  [373, 'BIG', 0.5, 0.5, 1.0, 1.1, 0.45],
  [387, 'PILLAR', 0.5, 0.5, 1.0, 1.12, 0.5],
  [399, 'ASK', 0.5, 0.5, 1.0, 1.12, 0.5],
  [412, 'START', 0.5, 0.5, 1.2, 1.12, 0.6],
  [419, 'START', 0.5, 0.5, 1.1, 1.0, 0.6, {rev: true, nosplit: true}],
];

export type Shot = {a: number; b: number; img: string; fx0: number; fx1: number; z0: number; z1: number; fy: number; rev?: boolean; t0: number};
const WORD_F = WORDS.map((w) => w.f - 2);

// cada ~2 s cambia el encuadre: los planos largos se parten en palabras, alternando foco y zoom (la escena sigue su tiempo)
const MAXLEN = 75;
const build = (): Shot[] => {
  const out: Shot[] = [];
  let sceneA = 0;
  RAW.forEach((r, i) => {
    const a = r[0] === 0 ? 0 : wf(r[0]);
    // el tiempo de la escena corre desde su primer plano (las animaciones siguen entre planos de la misma escena)
    if (i === 0 || RAW[i - 1][1] !== r[1]) sceneA = a;
    const b = i + 1 < RAW.length ? wf(RAW[i + 1][0]) : TOTAL;
    const base: Shot = {a, b, img: r[1], fx0: r[2], fx1: r[3], z0: r[4], z1: r[5], fy: r[6] ?? 0.5, rev: r[7]?.rev, t0: sceneA};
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
const PUNCH_W = [14, 33, 48, 93, 125, 127, 132, 145, 160, 189, 211, 218, 246, 263, 277, 281, 290, 294, 309, 327, 360, 366, 396, 407];
export const PUNCHES = PUNCH_W.map(wf);
export const SHAKES: [number, number][] = [
  [wf(132), 14],
  [wf(263), 14],
  [wf(281), 16],
  [wf(309), 14],
  [wf(360), 12],
];
export const WHIPS = RAW.map((r) => r[0]).filter((w, i) => w > 0 && RAW[i - 1][1] !== RAW[i][1]).map(wf);
export const BLACK: [number, number][] = [];
export const SLOWMO: [number, number][] = [];

// palabras clave (en amarillo)
export const KEYWORDS = new Set([
  7, 12, 14, 16, 31, 33, 34, 35, 36, 37, 48, 52, 69, 87, 93, 95, 104, 110, 125, 127, 132, 133, 145, 154, 155, 160, 166, 168, 186, 189, 196, 207, 211, 218, 232, 239,
  246, 258, 263, 268, 277, 281, 287, 290, 294, 295, 296, 300, 309, 312, 313, 321, 327, 344, 355, 360, 361, 362, 366, 368, 370, 371, 372, 385, 386, 396, 407, 411, 416,
  418, 427,
]);
