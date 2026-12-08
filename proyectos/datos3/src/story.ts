// Plano por plano del short «3 datos de historia» (30 fps). Cuadros sacados de src/palabras.json.
import palabras from './palabras.json';
import viejas from './palabras_old.json';
// Los cuadros de abajo están escritos sobre la voz anterior; warp() los lleva a la voz actual palabra por palabra.
const OLD_TOTAL = 5640;
const OF = (viejas as {f: number}[]).map((w) => w.f);
const NF = (palabras as {f: number}[]).map((w) => w.f);
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL = Math.round(((palabras as {e: number}[])[palabras.length - 1].e + 1.6) * 30);

// [cuadro de inicio, imagen, foco x inicial, foco x final, zoom inicial, zoom final, foco y]
export const warp = (f: number) => {
  if (f <= 0) return 0;
  if (f >= OLD_TOTAL) return TOTAL;
  const xs = [0, ...OF, OLD_TOTAL];
  const ys = [0, ...NF, TOTAL];
  let i = 1;
  while (i < xs.length - 1 && xs[i] < f) i++;
  const x0 = xs[i - 1];
  const x1 = xs[i];
  return Math.round(ys[i - 1] + ((f - x0) / Math.max(1, x1 - x0)) * (ys[i] - ys[i - 1]));
};
type Raw = [number, string, number, number, number, number, number?];
const RAW: Raw[] = [
  // intro: la biblioteca
  [0, '01', 0.5, 0.5, 1.0, 1.45],
  [112, '02', 0.5, 0.5, 1.0, 1.2, 0.33],
  [245, '01', 0.5, 0.5, 1.6, 1.85, 0.53],
  // dato 1: la guillotina
  [348, '03', 0.45, 0.5, 1.0, 1.15, 0.5],
  [465, '13', 0.5, 0.5, 1.0, 1.15, 0.45],
  [578, '04', 0.5, 0.5, 1.0, 1.2, 0.47],
  [694, '05', 0.45, 0.55, 1.05, 1.15, 0.52],
  [767, '06', 0.5, 0.52, 1.0, 1.15, 0.55],
  [901, '07', 0.5, 0.5, 1.0, 1.2, 0.47],
  [983, '40', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1067, '40', 0.57, 0.57, 1.3, 1.5, 0.38],
  [1139, '13', 0.5, 0.5, 1.1, 1.35, 0.32],
  [1216, '10', 0.45, 0.55, 1.0, 1.15, 0.52],
  [1294, '11', 0.5, 0.5, 1.0, 1.15, 0.55],
  [1387, '12', 0.48, 0.48, 1.0, 1.25, 0.5],
  [1475, '13', 0.5, 0.5, 1.2, 1.4, 0.3],
  [1575, '14', 0.5, 0.5, 1.0, 1.1, 0.55],
  [1711, '14', 0.5, 0.5, 1.3, 1.4, 0.5],
  [1754, '15', 0.5, 0.5, 1.0, 1.18, 0.55],
  [1852, '16', 0.5, 0.5, 1.0, 1.12, 0.55],
  [1929, '17', 0.5, 0.5, 1.0, 1.25, 0.38],
  [2100, '18', 0.5, 0.5, 1.0, 1.3, 0.5],
  // dato 2: Pitágoras
  [2249, '19', 0.45, 0.55, 1.05, 1.15, 0.55],
  [2362, '20', 0.5, 0.5, 1.0, 1.2, 0.47],
  [2468, '19', 0.5, 0.5, 1.3, 1.4, 0.55],
  [2575, '21', 0.5, 0.5, 1.0, 1.15, 0.58],
  [2729, '20', 0.52, 0.52, 1.35, 1.5, 0.43],
  [2800, '24', 0.45, 0.42, 1.0, 1.15, 0.5],
  [2884, '21', 0.45, 0.5, 1.1, 1.4, 0.6],
  [3001, '22', 0.5, 0.5, 1.0, 1.2, 0.55],
  [3176, '20', 0.5, 0.5, 1.5, 1.7, 0.45],
  [3264, '23', 0.5, 0.5, 1.0, 1.2, 0.5],
  [3361, '24', 0.42, 0.42, 1.4, 1.55, 0.48],
  [3412, '25', 0.5, 0.5, 1.0, 1.2, 0.55],
  [3515, '26', 0.45, 0.55, 1.05, 1.15],
  [3589, '27', 0.5, 0.5, 1.35, 1.0, 0.55],
  [3728, '28', 0.5, 0.5, 1.0, 1.12, 0.52],
  // dato 3: el nombre secreto
  [3895, '29', 0.5, 0.5, 1.0, 1.2],
  [4012, '30', 0.45, 0.55, 1.0, 1.3],
  [4112, '29', 0.5, 0.5, 1.4, 1.7, 0.42],
  [4233, '31', 0.5, 0.5, 1.0, 1.15, 0.52],
  [4365, '32', 0.5, 0.48, 1.0, 1.3, 0.52],
  [4504, '31', 0.55, 0.55, 1.3, 1.4, 0.55],
  [4678, '33', 0.5, 0.5, 1.0, 1.2, 0.58],
  [4794, '34', 0.5, 0.5, 1.0, 1.08, 0.45],
  [4819, '35', 0.5, 0.5, 1.15, 1.3, 0.62],
  [4897, '36', 0.5, 0.5, 1.0, 1.2, 0.47],
  [4993, '37', 0.6, 0.6, 1.0, 1.3, 0.5],
  [5108, '38', 0.5, 0.5, 1.5, 1.0, 0.47],
  [5198, '30', 0.5, 0.5, 1.3, 1.45],
  // cierre
  [5272, '39', 0.5, 0.5, 1.0, 1.2, 0.33],
  [5408, '02', 0.5, 0.5, 1.2, 1.0, 0.33],
  [5510, '01', 0.5, 0.5, 1.45, 1.0],
];

export type Shot = {a: number; b: number; img: string; fx0: number; fx1: number; z0: number; z1: number; fy: number};
const WORD_F: number[] = (palabras as {f: number}[]).map((w) => w.f);

// los planos de más de 3,5 s se parten en dos (cambio de encuadre sobre la misma imagen)
const build = (): Shot[] => {
  const out: Shot[] = [];
  RAW.forEach((r, i) => {
    const a = warp(r[0]);
    const b = i + 1 < RAW.length ? warp(RAW[i + 1][0]) : TOTAL;
    const s: Shot = {a, b, img: r[1], fx0: r[2], fx1: r[3], z0: r[4], z1: r[5], fy: r[6] ?? 0.5};
    if (b - a > 105 && i !== RAW.length - 1 && i !== 0) {
      const mid = (a + b) / 2;
      const m = WORD_F.filter((f) => f > a + 40 && f < b - 40).sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid))[0] ?? Math.round(mid);
      const fxm = (s.fx0 + s.fx1) / 2;
      out.push({...s, b: m, fx1: fxm, z1: (s.z0 + s.z1) / 2});
      const alt = fxm > 0.5 ? fxm - 0.12 : fxm + 0.12;
      out.push({...s, a: m, fx0: alt, fx1: alt + (s.fx1 - s.fx0) / 2, z0: s.z1 * 1.18, z1: s.z1 * 1.3});
    } else out.push(s);
  });
  return out;
};
export const SHOTS = build();

// efectos de cámara
export const NUMBERS: [number, string][] = (
  [
    [348, '1'],
    [2249, '2'],
    [3895, '3'],
  ] as [number, string][]
).map(([f, n]) => [warp(f), n]);
export const PUNCHES_OLD = [119, 136, 172, 320, 348, 623, 828, 881, 1082, 1130, 1267, 1356, 1405, 1486, 1609, 1822, 1993, 2080, 2140, 2249, 2362, 2503, 2777, 2947, 2984, 3064, 3113, 3286, 3412, 3754, 3841, 3895, 3938, 4097, 4147, 4339, 4481, 4601, 4699, 4819, 5004, 5069, 5095, 5166, 5251, 5341, 5455, 5525];
const SHAKES_OLD: [number, number][] = [
  [320, 30],
  [1267, 22],
  [1405, 16],
  [1486, 34],
  [2002, 20],
  [3412, 40],
  [3433, 26],
  [4819, 44],
  [5166, 20],
];
export const WHIPS_OLD = [348, 2249, 3412, 3728, 3895];
export const PUNCHES = PUNCHES_OLD.map(warp);
export const SHAKES: [number, number][] = SHAKES_OLD.map(([f, a]) => [warp(f), a]);
export const WHIPS = WHIPS_OLD.map(warp);
export const BLACK: [number, number][] = [[warp(2002), warp(2100)]];
export const SLOWMO: [number, number][] = [[warp(4819), warp(4897)]];

// palabras clave (en amarillo)
export const KEYWORDS = new Set([
  3, 12, 15, 18, 34, 35, 36, 39, 43, 53, 56, 72, 74, 81, 89, 98, 103, 118, 127, 132, 142, 143, 149, 150, 154, 159, 171, 172, 175, 190, 199, 200, 202,
  207, 213, 217, 218, 223, 225, 239, 247, 258, 259, 265, 276, 285, 287, 289, 299, 304, 321, 324, 333, 342, 352, 362, 366, 370, 378, 381, 382, 383, 386,
  390, 395, 405, 411, 418, 429, 441, 453, 464, 472, 477, 487, 494, 500, 512, 519, 530, 542, 547, 552, 554,
]);
