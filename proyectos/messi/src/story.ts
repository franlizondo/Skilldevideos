// Plano por plano del short «¿Y si Messi y Cristiano nunca hubieran jugado?» (30 fps). Los planos se anclan a palabras de src/palabras.json.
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
  [0, 'POD0', 0.5, 0.5, 1.0, 1.08, 0.5, {nosplit: true}],
  [5, 'POD0', 0.5, 0.5, 1.12, 1.2, 0.52],
  [10, 'POD0', 0.5, 0.5, 1.15, 1.3, 0.55],
  [17, 'POD0', 0.5, 0.5, 1.5, 2.1, 0.58],
  // el dominio
  [26, 'WALL', 0.5, 0.5, 1.0, 1.2, 0.5],
  [36, 'SPLIT', 0.5, 0.5, 1.0, 1.12, 0.55],
  [42, 'SPLIT', 0.5, 0.5, 1.2, 1.3, 0.62],
  [46, 'LONE', 0.5, 0.5, 1.0, 1.15, 0.5],
  [55, 'LONE', 0.73, 0.73, 1.5, 1.6, 0.5],
  // el experimento
  [58, 'EXP', 0.5, 0.5, 1.0, 1.1, 0.55],
  [62, 'EXP', 0.5, 0.5, 1.2, 1.3, 0.58],
  [72, 'Y2010', 0.5, 0.5, 1.0, 1.1, 0.55],
  [82, 'Y2010', 0.5, 0.5, 1.3, 1.45, 0.52],
  [85, 'Y2010', 0.5, 0.5, 1.6, 1.75, 0.5],
  [89, 'Y1517', 0.5, 0.5, 1.0, 1.15, 0.55],
  [98, 'Y1517', 0.5, 0.5, 1.4, 1.6, 0.52],
  [100, 'NEY2', 0.5, 0.5, 1.0, 1.2, 0.55],
  [106, 'PGR', 0.5, 0.5, 1.3, 1.5, 0.55],
  [108, 'PVD', 0.5, 0.5, 1.3, 1.5, 0.55],
  [111, 'PLE', 0.5, 0.5, 1.3, 1.5, 0.55],
  [113, 'PHA', 0.5, 0.5, 1.3, 1.5, 0.55],
  [115, 'PASS', 0.5, 0.5, 1.0, 1.08, 0.62],
  [124, 'THRONE', 0.5, 0.5, 1.0, 1.25, 0.55],
  // después de ellos
  [137, 'P24', 0.5, 0.5, 1.3, 1.5, 0.55],
  [139, 'P25', 0.5, 0.5, 1.3, 1.5, 0.55],
  [141, 'P26', 0.5, 0.5, 1.4, 1.5, 0.52],
  [146, 'P26', 0.5, 0.5, 1.05, 1.1, 0.6],
  [153, 'GOALS', 0.5, 0.5, 1.0, 1.15, 0.65],
  [161, 'TRIB', 0.5, 0.76, 1.0, 2.4, 0.45],
  // conclusión
  [167, 'QPOD', 0.5, 0.5, 1.0, 1.15, 0.55],
  [174, 'QPOD', 0.5, 0.5, 1.4, 1.5, 0.5],
  [178, 'GIANTS', 0.5, 0.5, 1.6, 1.15, 0.82],
  [188, 'GIANTS', 0.5, 0.5, 1.3, 1.0, 0.7],
  [195, 'GIANTS', 0.32, 0.68, 1.5, 1.5, 0.55],
  [203, 'GIANTS', 0.5, 0.5, 1.2, 1.0, 0.75],
  // cierre
  [208, 'POD0', 0.5, 0.5, 1.6, 1.35, 0.55],
  [216, 'POD0', 0.5, 0.5, 1.3, 1.2, 0.52],
  [225, 'POD0', 0.5, 0.5, 1.28, 1.2, 0.5],
  [232, 'POD0', 0.5, 0.5, 1.2, 1.0, 0.5, {rev: true, nosplit: true}],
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
// punch-in en cada nombre y cada año
const PUNCH_W = [2, 4, 27, 29, 32, 36, 38, 43, 45, 51, 53, 55, 57, 73, 79, 81, 85, 89, 91, 97, 106, 107, 108, 109, 111, 112, 113, 114, 137, 138, 139, 140, 141, 142, 148, 151, 156, 161, 163, 184, 196, 198];
export const PUNCHES = PUNCH_W.map(wf);
export const SHAKES: [number, number][] = [
  [wf(21), 30],
  [wf(41), 26],
  [wf(65) + 4, 22],
  [wf(102), 30],
  [wf(166), 24],
  [wf(206), 36],
];
// whip pan entre épocas
export const WHIPS = [26, 46, 58, 72, 89, 106, 108, 111, 113, 137, 139, 141, 161, 167].map(wf);
export const BLACK: [number, number][] = [];
export const SLOWMO: [number, number][] = [];

// palabras clave (en amarillo)
export const KEYWORDS = new Set([
  2, 4, 9, 14, 21, 27, 29, 32, 33, 35, 36, 38, 41, 42, 43, 44, 45, 47, 51, 53, 55, 57, 61, 65, 67, 71, 73, 79, 81, 83, 85, 88, 89, 91, 97, 100, 102, 103, 106, 107,
  108, 109, 110, 111, 112, 113, 114, 118, 122, 123, 133, 136, 137, 138, 139, 140, 141, 142, 143, 148, 151, 152, 156, 157, 161, 163, 166, 171, 174, 177, 182, 184,
  189, 192, 196, 198, 204, 206, 207, 215, 221, 226, 228, 234, 237,
]);
