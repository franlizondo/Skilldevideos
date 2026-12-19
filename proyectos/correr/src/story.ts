// Plano por plano del video «Qué le pasa a tu cuerpo cuando corres» (30 fps). Los planos se anclan a palabras de src/palabras.json.
import palabras from './palabras.json';
export const FPS = 30;
export const W = 1920;
export const H = 1080;
type Word = {w: string; s: number; e: number; f: number};
const WORDS = palabras as Word[];
// las primeras G palabras son el gancho: se indexan con números negativos (-G..-1); el cuerpo sigue en 0..
export const G = 0;
export const TOTAL = Math.round((WORDS[WORDS.length - 1].e + 1.6) * FPS);
// cuadro de la palabra i (un poquito antes, para que el corte caiga con la sílaba)
export const wf = (i: number) => Math.max(0, WORDS[i + G].f - 2);

// [palabra de inicio, escena, foco x inicial, foco x final, zoom inicial, zoom final, foco y, opciones]
type Opt = {rev?: boolean; nosplit?: boolean; fy1?: number; ga?: number};
type Raw = [number, string, number, number, number, number, number?, Opt?];
const RAW: Raw[] = [
  // 1. gancho
  [0, 'START', 0.5, 0.5, 1.0, 1.06, 0.5, {nosplit: true}],
  [4, 'STREET', 0.5, 0.5, 1.0, 1.15, 0.55],
  [12, 'XRAY', 0.5, 0.5, 1.0, 1.7, 0.3, {nosplit: true}],
  [25, 'MUSCLE', 0.5, 0.5, 1.1, 1.3, 0.45, {nosplit: true}],
  [29, 'HEART', 0.5, 0.5, 1.1, 1.3, 0.45, {nosplit: true}],
  [32, 'LUNGS', 0.5, 0.5, 1.1, 1.3, 0.45, {nosplit: true}],
  [36, 'STOPWATCH', 0.45, 0.45, 1.0, 1.25, 0.45],
  [41, 'CHATTER', 0.5, 0.5, 1.0, 1.15, 0.4],
  [55, 'KNEEBAD', 0.5, 0.5, 1.0, 1.25, 0.45],
  [60, 'FAST', 0.5, 0.5, 1.0, 1.15, 0.55],
  [70, 'BRAINJOY', 0.5, 0.5, 1.0, 1.2, 0.45],
  [78, 'PRESQ', 0.5, 0.55, 1.0, 1.15, 0.45],
  [86, 'TWOWAYS', 0.5, 0.55, 1.0, 1.1, 0.5],
  [103, 'STAMPTOOL', 0.55, 0.55, 1.0, 1.2, 0.5],
  // 2. el viaje por tu cuerpo
  [111, 'INTRO', 0.5, 0.5, 1.0, 1.15, 0.5],
  [118, 'XRAY', 0.5, 0.5, 1.0, 2.2, 0.3, {nosplit: true}],
  [132, 'SPLITM', 0.5, 0.5, 1.0, 1.08, 0.5],
  [145, 'MUSCLE', 0.5, 0.5, 1.0, 1.25, 0.45],
  [150, 'ATP', 0.5, 0.5, 1.0, 1.3, 0.42],
  [155, 'CELLPAY', 0.5, 0.5, 1.0, 1.15, 0.45],
  [167, 'PIGGY', 0.5, 0.5, 1.0, 1.2, 0.48],
  [184, 'GLYCO', 0.45, 0.45, 1.0, 1.4, 0.45],
  [192, 'STORE', 0.5, 0.5, 1.0, 1.25, 0.47],
  [206, 'GLYCO', 0.45, 0.5, 1.2, 1.5, 0.45],
  [215, 'STREET', 0.5, 0.5, 1.0, 1.15, 0.55],
  [224, 'HEART', 0.5, 0.5, 1.0, 1.35, 0.45],
  [239, 'SPLITH', 0.5, 0.5, 1.0, 1.08, 0.5],
  [244, 'FLOWMAP', 0.5, 0.5, 1.0, 1.3, 0.5],
  [259, 'STOMACH', 0.5, 0.5, 1.0, 1.2, 0.45],
  [280, 'FLOWMAP', 0.5, 0.5, 1.3, 1.6, 0.75],
  [288, 'LUNGS', 0.5, 0.5, 1.0, 1.3, 0.45],
  [307, 'SPLITL', 0.5, 0.5, 1.0, 1.08, 0.5],
  [314, 'VESSEL', 0.4, 0.6, 1.0, 1.2, 0.45],
  [327, 'TIRED', 0.5, 0.5, 1.0, 1.2, 0.55],
  [353, 'SLOW', 0.5, 0.5, 1.0, 1.15, 0.55],
  [363, 'GEARS', 0.5, 0.5, 1.0, 1.2, 0.45],
  [383, 'ENGINE', 0.5, 0.5, 1.0, 1.2, 0.55],
  [394, 'GEARS', 0.5, 0.5, 1.15, 1.0, 0.45],
  [402, 'ADAPT', 0.5, 0.5, 1.0, 1.15, 0.5],
  [406, 'SPLITCALM', 0.5, 0.5, 1.0, 1.08, 0.5],
  [416, 'ADAPT', 0.45, 0.5, 1.1, 1.25, 0.6],
  [426, 'FINISH', 0.5, 0.5, 1.0, 1.15, 0.55],
  [439, 'LUNGSCALM', 0.5, 0.5, 1.0, 1.2, 0.45],
  [448, 'HEARTSLOW', 0.5, 0.5, 1.0, 1.2, 0.45],
  [453, 'HAPPY', 0.5, 0.5, 1.0, 1.15, 0.5],
  [466, 'BRAINCLEAR', 0.5, 0.5, 1.0, 1.2, 0.5],
  [473, 'BRAINQ', 0.5, 0.5, 1.0, 1.2, 0.47],
  [478, 'BOARD', 0.55, 0.55, 1.0, 1.1, 0.45],
  [500, 'STAMPTOOL', 0.55, 0.55, 1.0, 1.2, 0.5],
  // 3. mitos: 1 rodillas
  [505, 'CARD1', 0.5, 0.5, 1.0, 1.12, 0.45, {nosplit: true}],
  [512, 'KNEEHIT', 0.5, 0.5, 1.0, 1.15, 0.47],
  [536, 'PRES', 0.5, 0.5, 1.0, 1.15, 0.5],
  [539, 'KNEE', 0.5, 0.5, 1.0, 1.3, 0.45],
  [564, 'KNEEWORN', 0.5, 0.5, 1.0, 1.25, 0.45],
  [578, 'PRES', 0.45, 0.5, 1.1, 1.25, 0.5],
  [584, 'COHORT', 0.5, 0.5, 1.0, 1.15, 0.47],
  [605, 'BARS', 0.5, 0.5, 1.0, 1.06, 0.45, {nosplit: true}],
  [620, 'BARS', 0.42, 0.45, 1.05, 1.12, 0.5, {nosplit: true}],
  [631, 'BARS', 0.5, 0.52, 1.08, 1.0, 0.48, {nosplit: true}],
  [645, 'BARS', 0.58, 0.6, 1.0, 1.1, 0.45, {nosplit: true}],
  [654, 'BARS', 0.42, 0.45, 1.08, 1.12, 0.45, {nosplit: true}],
  [668, 'BARS', 0.5, 0.48, 1.12, 1.02, 0.47, {nosplit: true}],
  [677, 'SURVEY', 0.5, 0.5, 1.0, 1.15, 0.47],
  [698, 'NOREL', 0.5, 0.5, 1.0, 1.1, 0.5],
  [707, 'SCALE', 0.5, 0.55, 1.0, 1.15, 0.45],
  [710, 'MAGNIFY', 0.5, 0.5, 1.0, 1.2, 0.55],
  [722, 'BARS', 0.55, 0.58, 1.05, 1.12, 0.45, {nosplit: true}],
  [734, 'BARS', 0.6, 0.6, 1.1, 1.02, 0.47, {nosplit: true}],
  [740, 'KNEEOK', 0.5, 0.5, 1.0, 1.15, 0.47],
  // 2 euforia
  [761, 'CARD2', 0.5, 0.5, 1.0, 1.12, 0.45, {nosplit: true}],
  [771, 'PRES', 0.5, 0.5, 1.0, 1.15, 0.5],
  [776, 'BRAINJOY', 0.5, 0.5, 1.0, 1.2, 0.45],
  [784, 'CLOUDS', 0.5, 0.5, 1.0, 1.15, 0.55],
  [795, 'MICE', 0.55, 0.55, 1.0, 1.15, 0.5],
  [807, 'RECEPT', 0.5, 0.5, 1.0, 1.15, 0.5],
  [815, 'BODYNET', 0.5, 0.5, 1.0, 1.25, 0.45],
  [832, 'TRIAL', 0.5, 0.5, 1.0, 1.15, 0.5],
  [849, 'BLOCK', 0.5, 0.5, 1.0, 1.15, 0.5],
  [867, 'BRAINQ', 0.5, 0.5, 1.0, 1.2, 0.47],
  [876, 'MAGNIFY', 0.5, 0.5, 1.1, 1.25, 0.55],
  [889, 'HAPPY', 0.5, 0.5, 1.0, 1.15, 0.5],
  // 3 mucho y rápido
  [902, 'CARD3', 0.5, 0.5, 1.0, 1.12, 0.45, {nosplit: true}],
  [914, 'COUCH', 0.5, 0.5, 1.0, 1.15, 0.5],
  [931, 'STOPWATCH5', 0.45, 0.5, 1.0, 1.15, 0.47],
  [952, 'SPEEDO', 0.5, 0.5, 1.0, 1.2, 0.5],
  [967, 'JOG', 0.5, 0.5, 1.0, 1.15, 0.55],
  // 4 más es mejor
  [982, 'CARD4', 0.5, 0.5, 1.0, 1.12, 0.45, {nosplit: true}],
  [989, 'PRESQ', 0.5, 0.55, 1.0, 1.15, 0.45],
  [1003, 'LEVELS', 0.5, 0.5, 1.0, 1.1, 0.5],
  [1021, 'SAMEFIN', 0.5, 0.5, 1.0, 1.1, 0.5],
  [1041, 'OVERUSE', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1058, 'SCALE', 0.55, 0.55, 1.1, 1.25, 0.45],
  // 5 el mejor ejercicio
  [1072, 'CARD5', 0.5, 0.5, 1.0, 1.12, 0.45, {nosplit: true}],
  [1082, 'MEDAL', 0.5, 0.5, 1.0, 1.15, 0.45],
  [1089, 'PRESQ', 0.5, 0.55, 1.0, 1.15, 0.45],
  [1102, 'STREET', 0.5, 0.5, 1.0, 1.1, 0.55],
  [1108, 'SPORTS', 0.5, 0.5, 1.0, 1.06, 0.45, {nosplit: true}],
  [1117, 'SPORTS', 0.55, 0.5, 1.04, 1.1, 0.47, {nosplit: true}],
  [1129, 'SWIM', 0.5, 0.5, 1.0, 1.15, 0.55],
  [1142, 'JOG', 0.5, 0.5, 1.0, 1.15, 0.55],
  // teoría
  [1154, 'CARD6', 0.5, 0.5, 1.0, 1.12, 0.45, {nosplit: true}],
  [1171, 'TIRED', 0.5, 0.5, 1.0, 1.2, 0.55],
  [1183, 'QUIT', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1196, 'PRES', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1205, 'GEARS', 0.5, 0.5, 1.0, 1.2, 0.45],
  [1223, 'ADAPT', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1232, 'HAPPY', 0.5, 0.5, 1.0, 1.15, 0.5],
  // 4. a largo plazo
  [1253, 'PRES', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1259, 'YEARS', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1278, 'BIGCROWD', 0.5, 0.5, 1.0, 1.25, 0.45],
  [1300, 'COMPARE', 0.5, 0.5, 1.0, 1.12, 0.5],
  [1309, 'RISK30', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1324, 'RISK45', 0.5, 0.5, 1.0, 1.15, 0.5],
  [1338, 'PLUS3', 0.5, 0.5, 1.0, 1.15, 0.47],
  [1348, 'STOPWATCH5', 0.45, 0.5, 1.0, 1.15, 0.47],
  [1367, 'LEVELS', 0.5, 0.5, 1.0, 1.1, 0.5],
  [1384, 'WARN', 0.55, 0.55, 1.0, 1.15, 0.45],
  [1389, 'ASSOC', 0.5, 0.5, 1.0, 1.15, 0.47],
  [1405, 'ASSOC', 0.5, 0.45, 1.15, 1.3, 0.4],
  // 5. cierre
  [1427, 'DOCTOR', 0.5, 0.55, 1.0, 1.15, 0.5],
  [1455, 'ASK', 0.55, 0.55, 1.0, 1.15, 0.45],
  [1465, 'STREET', 0.5, 0.5, 1.0, 1.1, 0.55],
  [1472, 'START', 0.5, 0.5, 1.06, 1.0, 0.5, {rev: true, nosplit: true}],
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
// sellos de veredicto: [palabra, texto, color, subtítulo del sello]
export const STAMPS: [number, string, string, string?][] = [
  [757, 'FALSO', '#C8322A', 'CON MATICES'],
  [900, 'EN DEBATE', '#E0A800'],
  [981, 'FALSO', '#C8322A'],
  [1071, 'FALSO', '#C8322A'],
  [1152, 'EN DEBATE', '#E0A800'],
  [1252, 'FALSO', '#C8322A'],
];
const startAfter = (i: number) => {
  const r = RAW.find((x) => x[0] > i);
  return r ? wf(r[0]) : TOTAL;
};
export const STAMP_SPANS = STAMPS.map(([i, txt, c, sub]) => ({a: wf(i), b: startAfter(i), txt, c, sub}));
// punch-in en cada cifra
const PUNCH_W = [507, 620, 631, 645, 681, 763, 797, 904, 946, 948, 956, 961, 984, 1074, 1290, 1313, 1325, 1341, 1357];
export const PUNCHES = PUNCH_W.map(wf);
// sacudón: golpe de sello y latidos en los planos del corazón
const BEAT_SHOTS = ['HEART', 'SPLITH'];
const beats: [number, number][] = [];
SHOTS.filter((s) => BEAT_SHOTS.includes(s.img)).forEach((s) => {
  const per = 30 / 1.9;
  for (let k = 0; s.a + k * per < s.b - 4; k++) beats.push([Math.round(s.a + k * per), 5]);
});
SHOTS.filter((s) => s.img === 'HEARTSLOW').forEach((s) => {
  const per = 30 / 1.1;
  for (let k = 0; s.a + k * per < s.b - 4; k++) beats.push([Math.round(s.a + k * per), 3]);
});
export const SHAKES: [number, number][] = [...STAMP_SPANS.map((x): [number, number] => [x.a + 4, 22]), ...beats];
// whip pan entre escenas (órganos y mitos)
export const WHIPS = RAW.filter((r, i) => i > 0 && r[0] > 0 && !r[7]?.rev && RAW[i - 1][1] !== r[1] && r[0] !== 118).map((r) => wf(r[0])).filter((f, i, arr) => i === 0 || f - arr[i - 1] > 40);
export const BLACK: [number, number][] = [];
export const SLOWMO: [number, number][] = [];

// palabras clave (en amarillo): cifras y conceptos
const KEYLEMMAS = new Set(['músculos', 'corazón', 'pulmones', 'rodillas', 'euforia', 'endorfinas', 'veredicto', 'atp', 'glucógeno', 'azúcar', 'sangre', 'digestión', 'piernas', 'oxígeno', 'cuestan', 'despacio', 'ajustando', 'adapta', 'parejo', 'energía', 'ánimo', 'mito', 'artrosis', 'cartílago', 'observación', 'asociaciones', 'competitivos', 'recreativos', 'ratones', 'cannabinoides', 'endocannabinoides', 'doble', 'ciego', 'opioides', 'definitiva', 'tranquilo', 'lesiones', 'sobreuso', 'comparables', 'sostener', 'normal', 'asociación', 'hábitos', 'médico', 'comentarios', 'falso', 'debate', 'club', 'dato', 'mitos', 'maratón', 'cardiovasculares', 'esperanza']);
const norm = (w: string) => w.toLowerCase().replace(/[¿¡.,:;?!…]/g, '');
export const KEYWORDS = new Set(WORDS.map((w, i) => (KEYLEMMAS.has(norm(w.w)) || /\d/.test(w.w) ? i : -1)).filter((i) => i >= 0));
