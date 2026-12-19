// Plano por plano del short «El robo de Niza» (30 fps). Los planos se anclan a palabras de src/palabras.json.
import palabras from './palabras.json';
export const FPS = 30;
export const W = 1920;
export const H = 1080;
type Word = {w: string; s: number; e: number; f: number};
const WORDS = palabras as Word[];
// las primeras G palabras son el gancho: se indexan con números negativos (-G..-1); el cuerpo sigue en 0..
export const G = 58;
export const TOTAL = Math.round((WORDS[WORDS.length - 1].e + 1.6) * FPS);
// cuadro de la palabra i (un poquito antes, para que el corte caiga con la sílaba)
export const wf = (i: number) => Math.max(0, WORDS[i + G].f - 2);

// [palabra de inicio, escena, foco x inicial, foco x final, zoom inicial, zoom final, foco y, opciones]
type Opt = {rev?: boolean; nosplit?: boolean; fy1?: number; ga?: number};
type Raw = [number, string, number, number, number, number, number?, Opt?];
const RAW: Raw[] = [
  // 0. gancho (ga: la escena se muestra como si fuera ese momento del relato)
  [-58, 'MANHOLE', 0.5, 0.5, 1.0, 1.06, 0.5, {nosplit: true}],
  [-53, 'LOOT', 0.5, 0.5, 1.15, 1.35, 0.6, {ga: 904, nosplit: true}],
  [-49, 'INSIDE', 0.5, 0.55, 1.0, 1.2, 0.55, {ga: 830, nosplit: true}],
  [-45, 'DIG', 0.42, 0.4, 1.6, 2.0, 0.72, {ga: 660, nosplit: true}],
  [-39, 'DESCENT', 0.5, 0.5, 1.8, 1.8, 0.3, {fy1: 0.8, nosplit: true}],
  [-35, 'WALL', 0.5, 0.5, 1.0, 1.3, 0.45, {ga: 1001, nosplit: true}],
  [-26, 'LOOTGONE', 0.5, 0.5, 1.0, 1.25, 0.5],
  [-21, 'UNKNOWN', 0.5, 0.5, 1.0, 1.2, 0.5],
  [-13, 'WHO', 0.5, 0.5, 1.0, 1.25, 0.5],
  [-7, 'SPLIT', 0.5, 0.5, 1.15, 1.0, 0.5, {nosplit: true}],
  // 1. la escena
  [0, 'MAPNICE', 0.4, 0.45, 1.0, 1.2, 0.5],
  [25, 'FIESTA', 0.5, 0.5, 1.0, 1.15, 0.5],
  [35, 'BANK', 0.5, 0.5, 1.0, 1.2, 0.55],
  [54, 'VAULT', 0.5, 0.5, 1.0, 1.4, 0.6],
  [75, 'MONDAY', 0.4, 0.5, 1.0, 1.2, 0.6],
  [94, 'MONDAY', 0.55, 0.55, 1.3, 1.5, 0.5],
  [101, 'INTACT', 0.5, 0.5, 1.0, 1.15, 0.5],
  [115, 'DESCENT', 0.4, 0.4, 2.0, 2.0, 0.25, {fy1: 0.85, nosplit: true}],
  // 2. el hombre
  [127, 'INTRO', 0.5, 0.55, 1.0, 1.15, 0.5],
  [141, 'STUDIO', 0.5, 0.5, 1.0, 1.2, 0.55],
  [169, 'PARA', 0.5, 0.5, 1.0, 1.2, 0.5],
  [175, 'PATIENCE', 0.5, 0.55, 1.0, 1.2, 0.5],
  [201, 'THINK', 0.5, 0.5, 1.0, 1.15, 0.45],
  [233, 'LOOKBANK', 0.5, 0.55, 1.0, 1.2, 0.5],
  [259, 'DESCENT', 0.5, 0.4, 1.6, 1.8, 0.3, {fy1: 0.8, nosplit: true}],
  [269, 'SEWERMAP', 0.5, 0.6, 1.0, 1.35, 0.55],
  [300, 'IDEA', 0.4, 0.5, 1.0, 1.15, 0.5],
  // 3. el plan
  [334, 'DOOR', 0.5, 0.5, 1.0, 1.25, 0.48],
  [374, 'DOOR', 0.5, 0.5, 1.1, 1.0, 0.6],
  [382, 'TEAM', 0.5, 0.5, 1.0, 1.15, 0.55],
  [437, 'TALK', 0.5, 0.55, 1.0, 1.25, 0.45],
  [460, 'SPLIT', 0.5, 0.5, 1.0, 1.1, 0.5],
  [496, 'CALJUL', 0.4, 0.6, 1.0, 1.15, 0.5],
  // 4. la excavación
  [531, 'DESCENT', 0.3, 0.3, 2.0, 2.0, 0.25, {fy1: 0.85, nosplit: true}],
  [540, 'RAFT', 0.5, 0.5, 1.0, 1.2, 0.6],
  [585, 'CABLE', 0.75, 0.6, 1.3, 1.2, 0.4],
  [618, 'CABLE', 0.6, 0.5, 1.0, 1.1, 0.55],
  [633, 'DIG', 0.42, 0.4, 1.6, 2.2, 0.72],
  [683, 'SPLIT', 0.5, 0.5, 1.0, 1.1, 0.5],
  [727, 'ARRIVE', 0.5, 0.6, 1.0, 1.3, 0.45],
  // 5. el fin de semana en la bóveda
  [757, 'WEEKEND', 0.4, 0.5, 1.0, 1.2, 0.45],
  [784, 'DESCENT', 0.3, 0.3, 2.0, 2.0, 0.3, {fy1: 0.58, nosplit: true}],
  [797, 'INSIDE', 0.5, 0.5, 1.0, 1.2, 0.55],
  [843, 'FEAST', 0.5, 0.5, 1.0, 1.25, 0.65],
  [904, 'LOOT', 0.5, 0.5, 1.0, 1.2, 0.6],
  [930, 'UNKNOWN', 0.5, 0.5, 1.0, 1.15, 0.5],
  // 6. la nota
  [977, 'WALL', 0.5, 0.5, 1.0, 1.3, 0.45],
  [1033, 'CROWD', 0.5, 0.5, 1.0, 1.2, 0.6],
  // 7. la caída
  [1097, 'CHAIN', 0.5, 0.5, 1.0, 1.25, 0.47],
  [1122, 'TIP', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1169, 'ARREST', 0.5, 0.45, 1.0, 1.2, 0.5],
  [1223, 'SIX', 0.5, 0.5, 1.0, 1.15, 0.55],
  // 8. la fuga
  [1262, 'COURT', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1314, 'ESCAPE', 0.4, 0.6, 1.0, 1.1, 0.55],
  [1349, 'FUGITIVE', 0.5, 0.5, 1.0, 1.2, 0.55],
  // 9. el final y el misterio
  [1387, 'CHAIR', 0.4, 0.45, 1.0, 1.25, 0.5],
  [1409, 'LOOTGONE', 0.5, 0.5, 1.0, 1.2, 0.5],
  [1428, 'BOOK', 0.5, 0.6, 1.0, 1.15, 0.5],
  [1466, 'WHO', 0.5, 0.5, 1.0, 1.2, 0.5],
  [1492, 'SURE', 0.5, 0.5, 1.0, 1.1, 0.5],
  [1514, 'ASK', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1526, 'MANHOLE', 0.55, 0.55, 1.25, 1.15, 0.55],
  [1533, 'MANHOLE', 0.5, 0.5, 1.08, 1.0, 0.5, {rev: true, nosplit: true}],
];

export type Shot = {a: number; b: number; img: string; fx0: number; fx1: number; z0: number; z1: number; fy: number; fy1?: number; rev?: boolean; t0: number; gs?: number};
const WORD_F = WORDS.map((w) => w.f - 2);

// cada ~2 s cambia el encuadre: los planos largos se parten en palabras, alternando foco y zoom (la escena sigue su tiempo)
const MAXLEN = 100;
const build = (): Shot[] => {
  const out: Shot[] = [];
  RAW.forEach((r, i) => {
    const a = r[0] === -G ? 0 : wf(r[0]);
    const b = i + 1 < RAW.length ? wf(RAW[i + 1][0]) : TOTAL;
    const base: Shot = {a, b, img: r[1], fx0: r[2], fx1: r[3], z0: r[4], z1: r[5], fy: r[6] ?? 0.5, fy1: r[7]?.fy1, rev: r[7]?.rev, t0: a, gs: r[7]?.ga !== undefined ? wf(r[7].ga) - a : 0};
    if (r[7]?.nosplit || b - a <= MAXLEN * 1.3) {
      out.push(base);
      return;
    }
    const n = Math.round((b - a) / MAXLEN);
    const cuts = [a];
    for (let k = 1; k < n; k++) {
      const ideal = a + ((b - a) * k) / n;
      const m = WORD_F.filter((f) => f > cuts[cuts.length - 1] + 75 && f < b - 75).sort((p, q) => Math.abs(p - ideal) - Math.abs(q - ideal))[0];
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
// punch-in en cada cifra y fecha
const PUNCH_W = [-53, -41, 4, 16, 97, 126, 401, 403, 442, 541, 648, 657, 673, 733, 767, 771, 917, 926, 1111, 1125, 1227, 1232, 1263, 1391, 1395, 1413, 1436, 1488];
export const PUNCHES = PUNCH_W.map(wf);
// sacudón en las revelaciones
export const SHAKES: [number, number][] = [
  [wf(-53), 10],
  [wf(-22), 14],
  [wf(-8), 10],
  [wf(97), 12],
  [wf(122), 12],
  [wf(1007), 12],
  [wf(1206), 12],
  [wf(1317), 16],
  [wf(1463), 12],
];
// whip pan entre escenas
export const WHIPS = [-53, -49, -45, -35, -26, -21, -13, -7, 0, 25, 35, 54, 75, 101, 127, 141, 169, 201, 233, 269, 300, 334, 382, 437, 460, 496, 540, 585, 633, 683, 727, 757, 797, 843, 904, 930, 977, 1033, 1097, 1122, 1169, 1223, 1262, 1314, 1349, 1387, 1409, 1428, 1466, 1492, 1514].map(wf);
export const BLACK: [number, number][] = [];
export const SLOWMO: [number, number][] = [];

// palabras clave (en amarillo)
export const KEYWORDS = new Set([
  -53, -52, -51, -50, -48, -46, -41, -40, -30, -24, -22, -8, -1,
  4, 5, 6, 7, 8, 16, 60, 63, 85, 95, 97, 126, 140, 153, 160, 171, 174, 236, 277, 281, 286, 289, 293, 306, 314, 335, 342, 350, 351, 352, 401, 403, 436, 442, 459, 539, 541, 552, 564, 598, 603, 608, 614, 640, 645, 648, 657, 673, 733, 749, 767, 771, 772, 773, 774, 775, 790, 804, 854, 897, 908, 917, 918, 919, 922, 926, 929, 940, 1000, 1003, 1005, 1007, 1032, 1089, 1096, 1111, 1125, 1126, 1127, 1128, 1129, 1138, 1139, 1159, 1168, 1190, 1206, 1227, 1232, 1234, 1244, 1251, 1263, 1264, 1265, 1266, 1267, 1273, 1293, 1320, 1325, 1358, 1363, 1370, 1388, 1391, 1395, 1396, 1397, 1398, 1399, 1403, 1413, 1414, 1415, 1419, 1421, 1436, 1437, 1438, 1442, 1445, 1456, 1462, 1488, 1510, 1516, 1521, 1530, 1531, 1532,
]);
