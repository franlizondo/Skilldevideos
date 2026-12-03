// Escenas 11-19: el ataque y el giro.
import React from 'react';
import {Cam, CamFx, Layer, bump, camera, clamp, lerp, rand, smoother, track} from './cam';
import {INK, WHITE, YEL, YEL2, Pose} from './draw';
import {SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {Person} from './person';
import {reach, handAt, reachP, handAtP} from './rig';
import {
  AFRICA, AUS, Atom, AtomLab, BRICK, Bench, BrickUni, CRT, CRTBack, Calendar, CourtWall, DataRiver, EURASIA, Fingerprint, GREEN, Gavel, GreenText, House,
  JAPAN, LightPath, Magnifier, MapGrid, NAM, NIGHT, NavalBase, Orb, PW, PhoneCentral, Pin, Pole, RED, RocketBase, SAM, SCR, Trampoline, UK, crtCenter,
} from './art';

// punto a lo largo de una polilínea (fracción de su longitud)
export const along = (pts: [number, number][], t: number): [number, number] => {
  const seg: number[] = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    seg.push(d);
    L += d;
  }
  let r = clamp(t) * L;
  for (let i = 0; i < seg.length; i++) {
    if (r <= seg[i] || i === seg.length - 1) {
      const u = seg[i] ? Math.min(1, r / seg[i]) : 0;
      return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)];
    }
    r -= seg[i];
  }
  return pts[pts.length - 1];
};
const polyPath = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
const qPath = (a: [number, number], c: [number, number], b: [number, number]) => `M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`;
const qAt = (a: [number, number], c: [number, number], b: [number, number], t: number): [number, number] => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};

// =====================================================================================================
// 11 · 899-1475 · La línea de luz: casa -> central telefónica -> universidad de ladrillo -> trampolín -> bases
// =====================================================================================================
const HOUSE = {x: 200, y: 4300};
const CENTRAL = {x: 1500, y: 4300};
const UNI = {x: 850, y: 2750};
const TRAMP = {x: 1050, y: 2405};
const APEX: [number, number] = [1000, 1900];
const NAVAL = {x: 80, y: 1500};
const ROCKET = {x: 860, y: 1250};
const ALAMOS = {x: 1720, y: 1500};
const P1: [number, number][] = [
  [HOUSE.x - 65, 4165],
  [HOUSE.x, 3930],
  [500, 3905],
  [800, 3905],
  [1100, 3905],
  [CENTRAL.x - 30, 3790],
];
const J_A: [number, number] = [CENTRAL.x + 20, 3760];
const J_C: [number, number] = [1900, 2700];
const J_B: [number, number] = [UNI.x, 2080];
const N_C: [number, number] = [300, 1500];
const N_B: [number, number] = [NAVAL.x - 200, 1250];
const R_C: [number, number] = [900, 1600];
const R_B: [number, number] = [ROCKET.x - 150, 1040];
const A_C: [number, number] = [1600, 1600];
const A_B: [number, number] = [ALAMOS.x, 1000];

const FX11: CamFx = {
  start: 899,
  keys: [
    {f: 899, x: HOUSE.x + 60, y: 4060, z: 1.35},
    {f: 901, x: HOUSE.x + 40, y: 4080, z: 1.5, d: 28},
    {f: 929, x: 400, y: 3980, z: 1.1, d: 10},
    {f: 940, x: CENTRAL.x - 100, y: 3950, z: 1.0, d: 30, e: 'inout'},
    {f: 971, x: CENTRAL.x, y: 4020, z: 1.2, d: 14},
    {f: 1012, x: 1300, y: 3100, z: 0.62, d: 26, e: 'inout'},
    {f: 1040, x: UNI.x + 40, y: 2420, z: 0.95, d: 22, e: 'inout'},
    {f: 1091, x: UNI.x, y: 2500, z: 1.55, d: 0},
    {f: 1092, x: UNI.x + 60, y: 2520, z: 1.3, d: 60},
    {f: 1168, x: TRAMP.x, y: TRAMP.y - 120, z: 1.6, d: 0},
    {f: 1169, x: TRAMP.x, y: TRAMP.y - 200, z: 1.35, d: 30},
    {f: 1203, x: APEX[0], y: 2050, z: 0.9, d: 20, e: 'out'},
    {f: 1226, x: NAVAL.x + 80, y: 1350, z: 1.0, d: 32, e: 'inout'},
    {f: 1318, x: ROCKET.x + 60, y: 1180, z: 0.95, d: 26, e: 'inout'},
    {f: 1362, x: ALAMOS.x - 60, y: 1250, z: 1.0, d: 30, e: 'inout'},
    {f: 1408, x: 900, y: 2700, z: 0.47, d: 44, e: 'inout'},
  ],
  punches: [
    {f: 971, a: 0.16},
    {f: 1072, a: 0.14},
    {f: 1200, a: 0.2},
    {f: 1260, a: 0.14},
    {f: 1345, a: 0.14},
    {f: 1406, a: 0.12},
  ],
  shakes: [{f: 1200, a: 22}],
  push: 0.0006,
};
const Island: React.FC<{x0: number; x1: number; y: number}> = ({x0, x1, y}) => (
  <g>
    <path d={`M${x0},${y} L${x1},${y} L${x1 - 80},${y + 160} Q${(x0 + x1) / 2},${y + 260} ${x0 + 80},${y + 160} Z`} fill="#1B2340" stroke={GREEN} strokeWidth={6} />
    <rect x={x0} y={y - 6} width={x1 - x0} height={22} fill="#2A3352" stroke={INK} strokeWidth={6} />
  </g>
);
const Loot: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${(k % 3) * 20 - 20})`}>
    {k % 3 === 0 ? (
      <g>
        <circle cx={-30} cy={0} r={26} fill={YEL} stroke={INK} strokeWidth={8} />
        <circle cx={-30} cy={0} r={9} fill={INK} />
        <path d="M-4,0 L56,0 L56,22 M36,0 L36,18" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <path d="M-4,0 L56,0 L56,22 M36,0 L36,18" fill="none" stroke={YEL} strokeWidth={7} strokeLinecap="round" />
      </g>
    ) : k % 3 === 1 ? (
      <g>
        <rect x={-60} y={-40} width={120} height={80} rx={10} fill={WHITE} stroke={INK} strokeWidth={8} />
        <circle cx={-28} cy={-6} r={16} fill={INK} />
        <path d="M-46,26 Q-28,6 -10,26" fill={INK} />
        <rect x={4} y={-18} width={42} height={8} rx={4} fill={INK} />
        <rect x={4} y={4} width={30} height={8} rx={4} fill={INK} />
      </g>
    ) : (
      <g>
        <rect x={-70} y={-26} width={140} height={52} rx={26} fill={WHITE} stroke={INK} strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={-39 + i * 26} cy={0} r={9} fill={INK} />
        ))}
      </g>
    )}
  </g>
);
export const Scene11: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX11, f));
  const p1 = smoother((f - 929) / 44);
  const pj = smoother((f - 1016) / 36);
  const fall = clamp((f - 1176) / 24);
  const bounce = clamp((f - 1200) / 20);
  const pn = smoother((f - 1226) / 32);
  const pr = smoother((f - 1318) / 26);
  const pa = smoother((f - 1362) / 38);
  const web = smoother((f - 1408) / 30);
  let orb: [number, number] | null = null;
  if (p1 > 0 && p1 < 1) orb = along(P1, p1);
  else if (pj > 0 && pj < 1) orb = qAt(J_A, J_C, J_B, pj);
  else if (f >= 1176 && f < 1200) orb = [TRAMP.x, lerp(TRAMP.y - 700, TRAMP.y - 20, fall * fall)];
  else if (f >= 1200 && f < 1226) orb = [lerp(TRAMP.x, APEX[0], bounce), lerp(TRAMP.y - 20, APEX[1], 1 - (1 - bounce) * (1 - bounce))];
  const press = f >= 1194 && f < 1208 ? bump(f, 1194, 1208) : 0;
  const branchOrb = (a: [number, number], c: [number, number], b: [number, number], p: number) =>
    p > 0 && p < 1 ? <Orb x={qAt(a, c, b, p)[0]} y={qAt(a, c, b, p)[1]} r={18} f={f} /> : null;
  const loot: React.ReactNode[] = [];
  for (let k = 0; k < 9; k++) {
    const u = (f - 1094 - k * 7) / 34;
    if (u < 0 || u > 1) continue;
    const sx = UNI.x - 300 + (k % 5) * 140;
    const sy = 2500 + (k % 2) * 120;
    loot.push(<Loot key={k} k={k} x={lerp(sx, sx + 500 + k * 30, u)} y={sy - 260 * Math.sin(u * Math.PI) + u * 500} s={0.9 + 0.8 * u} />);
  }
  const extra: [number, number][][] = [
    [J_B, [NAVAL.x, 1250]],
    [[NAVAL.x, 1250], [ROCKET.x, 1040]],
    [[ROCKET.x, 1040], [ALAMOS.x, 1000]],
    [[CENTRAL.x, 3790], [ALAMOS.x, 1000]],
    [[HOUSE.x, 3930], [NAVAL.x, 1250]],
  ];
  return (
    <g>
      <ScreenRect fill="#0A1230" />
      <Layer cam={cam} p={0.35}>
        {Array.from({length: 80}).map((_, i) => (
          <circle key={i} cx={-1200 + rand(i, 41) * 3600} cy={-1500 + rand(i, 42) * 5200} r={3 + rand(i, 43) * 3} fill={WHITE} opacity={0.5} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        {/* calle de Buenos Aires */}
        <Island x0={-300} x1={1900} y={4300} />
        <House x={HOUSE.x} y={HOUSE.y} s={1} f={f} />
        {[500, 800, 1100].map((px) => (
          <Pole key={px} x={px} y={4300} />
        ))}
        <path d={polyPath(P1.slice(1))} fill="none" stroke={INK} strokeWidth={5} />
        <PhoneCentral x={CENTRAL.x} y={CENTRAL.y} f={f} lit={f >= 971 ? 1 : 0} />
        {/* universidad */}
        <Island x0={200} x1={1500} y={2750} />
        <BrickUni x={UNI.x} y={UNI.y} f={f} lit={f >= 1072 ? clamp((f - 1072) / 20) : 0} />
        <Trampoline x={TRAMP.x} y={TRAMP.y} s={0.8} press={press} />
        {/* bases */}
        <Island x0={-450} x1={500} y={1500} />
        <NavalBase x={NAVAL.x} y={NAVAL.y - 4} s={0.85} f={f} lit={f >= 1258 ? 1 : 0} />
        <Island x0={420} x1={1320} y={1250} />
        <RocketBase x={ROCKET.x} y={ROCKET.y} s={0.85} f={f} lit={f >= 1342 ? 1 : 0} />
        <Island x0={1280} x1={2150} y={1500} />
        <AtomLab x={ALAMOS.x} y={ALAMOS.y} s={0.85} f={f} lit={f >= 1400 ? 1 : 0} />
        {/* líneas */}
        {extra.map(([a, b], i) => (
          <LightPath key={i} d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} prog={smoother((f - 1410 - i * 4) / 16)} color={GREEN} w={6} dash />
        ))}
        <LightPath d={polyPath(P1)} prog={p1} />
        <LightPath d={qPath(J_A, J_C, J_B)} prog={pj} />
        <LightPath d={`M${TRAMP.x},${TRAMP.y - 20} L${APEX[0]},${APEX[1]}`} prog={f >= 1200 ? bounce : 0} w={8} />
        <LightPath d={qPath(APEX, N_C, N_B)} prog={pn} />
        <LightPath d={qPath(APEX, R_C, R_B)} prog={pr} />
        <LightPath d={qPath(APEX, A_C, A_B)} prog={pa} />
        {orb && <Orb x={orb[0]} y={orb[1]} r={20} f={f} />}
        {branchOrb(APEX, N_C, N_B, pn)}
        {branchOrb(APEX, R_C, R_B, pr)}
        {branchOrb(APEX, A_C, A_B, pa)}
        {f >= 1222 && <Pin x={APEX[0]} y={APEX[1]} on={1} f={f} color={YEL} s={0.8} />}
        {loot}
        {web > 0 &&
          [J_B, N_B, R_B, A_B, [CENTRAL.x, 3790] as [number, number], [HOUSE.x - 65, 4165] as [number, number]].map((p, i) => (
            <Pin key={i} x={p[0]} y={p[1]} on={web} f={f + i * 5} color={i === 5 ? GREEN : YEL} s={1.6} />
          ))}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 12 · 1475-1613 · Mapa mundial que se enciende: Brasil, Chile, México, Corea, Taiwán
// =====================================================================================================
const HV = PW(-71, 42);
const PTS12: {p: [number, number]; f: number}[] = [
  {p: PW(-47, -15), f: 1513},
  {p: PW(-71, -33), f: 1537},
  {p: PW(-99, 19), f: 1554},
  {p: PW(127, 37), f: 1562},
  {p: PW(121, 24), f: 1592},
];
const FX12: CamFx = {
  start: 1475,
  keys: [
    {f: 1475, x: 1250, y: 900, z: 0.62},
    {f: 1477, x: 1300, y: 950, z: 0.7, d: 30},
    {f: 1510, x: 1450, y: 1150, z: 0.95, d: 12},
    {f: 1534, x: 1350, y: 1250, z: 0.95, d: 12},
    {f: 1551, x: 1150, y: 850, z: 0.95, d: 8},
    {f: 1558, x: 0, y: 700, z: 0.85, d: 8, e: 'inout'},
    {f: 1588, x: -120, y: 760, z: 1.1, d: 14},
  ],
  punches: PTS12.map((p) => ({f: p.f, a: 0.1})),
  push: 0.0006,
};
export const Scene12: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX12, f));
  const usaLit = PW(-77, 39);
  return (
    <g>
      <Layer cam={cam} p={1}>
        <MapGrid P={PW} land={[NAM, SAM, EURASIA, AFRICA, AUS, JAPAN, UK]} />
        {[usaLit, PW(-118, 34), PW(-106, 35.9), PW(-87, 41)].map((p, i) => (
          <Pin key={i} x={p[0]} y={p[1]} on={1} f={f + i * 6} color={RED} s={0.8} />
        ))}
        {PTS12.map((q, i) => {
          const pr = smoother((f - q.f + 10) / 12);
          const mid: [number, number] = [(HV[0] + q.p[0]) / 2, Math.min(HV[1], q.p[1]) - 240];
          return (
            <g key={i}>
              <LightPath d={qPath(HV, mid, q.p)} prog={pr} w={7} />
              <Pin x={q.p[0]} y={q.p[1]} on={f >= q.f ? back((f - q.f) / 8, 2) : 0} f={f} s={1.3} />
            </g>
          );
        })}
        <Pin x={HV[0]} y={HV[1]} on={1} f={f} color={YEL2} s={1} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 13 · 1613-1691 · En la universidad, un técnico frunce el ceño. «Algo raro»: cámara lenta (se cae el café)
// =====================================================================================================
const T13 = {x: 540, y: 1300, s: 1.75};
const slow13 = (f: number) => (f < 1655 ? f : 1655 + (f - 1655) * 0.22);
const FX13: CamFx = {
  start: 1613,
  keys: [
    {f: 1613, x: 540, y: 1000, z: 0.9},
    {f: 1615, x: 520, y: 980, z: 1.0, d: 30},
    {f: 1648, x: 540, y: T13.y - 296 * T13.s + 120, z: 2.1, d: 0},
    {f: 1649, x: 540, y: T13.y - 296 * T13.s + 110, z: 2.25, d: 50, e: 'out'},
  ],
  push: 0.0006,
  drift: 10,
};
export const Scene13: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX13, f));
  const g = slow13(f);
  const mugFall = clamp((g - 1652) / 14);
  const pose: Pose =
    g < 1650
      ? {la: [20, 30], ra: reachP(T13.x, T13.y, T13.s, 1, 700, 1060, -1), ll: [6, 0], rl: [6, 0], tilt: 2 * Math.sin(g * 0.1)}
      : {la: [20, 30], ra: reachP(T13.x, T13.y, T13.s, 1, 720, 960, -1), ll: [6, 0], rl: [6, 0], tilt: -6};
  const hand = handAtP(T13.x, T13.y, T13.s, 1, pose.ra);
  const mug = {x: hand.x + 20 + mugFall * 40, y: hand.y - 30 + mugFall * mugFall * 520, r: mugFall * 140};
  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < 30; r++)
    for (let c = 0; c < 12; c++) bricks.push(<rect key={`${r}_${c}`} x={-300 + c * 140 + (r % 2) * 70} y={-200 + r * 70} width={130} height={60} fill="#A33E2A" opacity={0.6} />);
  return (
    <g>
      <ScreenRect fill={BRICK} />
      <Layer cam={cam} p={0.6}>
        {bricks}
        <path d="M720,320 L720,180 Q820,80 920,180 L920,320 Z" fill="#0A1230" stroke={INK} strokeWidth={12} />
        <circle cx={860} cy={190} r={22} fill="#FFF6C8" />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1500} width={2400} height={1000} fill="#3A2A1E" />
        <Person x={T13.x} y={T13.y} s={T13.s} outfit="shirt" glasses pose={pose} face={g >= 1645 ? 'frown' : 'think'} blink={blinkAt(f, 21)} talk={0} tint={GREEN} tintO={0.18} noLegs />
        {mug.y < 1500 && (
          <g transform={`translate(${mug.x} ${mug.y}) rotate(${mug.r})`}>
            <rect x={-30} y={-40} width={60} height={70} rx={8} fill={WHITE} stroke={INK} strokeWidth={8} />
            <path d="M30,-24 Q54,-10 30,10" fill="none" stroke={INK} strokeWidth={8} />
            {mugFall > 0 && <circle cx={-10} cy={-56 - mugFall * 30} r={10} fill="#6B3E1E" stroke={INK} strokeWidth={4} />}
          </g>
        )}
        <CRTBack x={420} y={1480} s={1.25} />
        <rect x={-600} y={1590} width={2400} height={30} fill="#5B4030" stroke={INK} strokeWidth={9} />
        {f >= 1661 &&
          [0, 1, 2].map((i) => {
            const u = ((f - 1661 + i * 10) % 30) / 30;
            return <circle key={i} cx={T13.x + 130} cy={T13.y - 296 * T13.s - 60} r={20 + u * 50} fill="none" stroke={RED} strokeWidth={7} opacity={1 - u} />;
          })}
      </Layer>
      {f >= 1655 && <rect x={-200} y={-200} width={1480} height={2320} fill="#0A1230" opacity={0.18 * smoother((f - 1655) / 10)} />}
    </g>
  );
};

// =====================================================================================================
// 14 · 1691-1772 · Los investigadores siguen el rastro (puntos de luz en los cables)
// =====================================================================================================
const FX14: CamFx = {
  start: 1691,
  keys: [
    {f: 1691, x: 400, y: 1050, z: 0.9},
    {f: 1693, x: 640, y: 1050, z: 0.95, d: 40},
    {f: 1733, x: 780, y: 1150, z: 1.45, d: 0},
    {f: 1734, x: 900, y: 1170, z: 1.55, d: 38},
  ],
  punches: [{f: 1714, a: 0.08}],
  push: 0.0006,
};
export const Scene14: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX14, f));
  const walk = (f - 1691) * 3.2;
  const inv = [
    {x: 200 + walk, s: 1.75},
    {x: 450 + walk, s: 1.7},
  ];
  const lit = (x: number) => clamp((x - 300 - walk * 1.0) / -200 + 1);
  return (
    <g>
      <ScreenRect fill="#0F1428" />
      <Layer cam={cam} p={0.6}>
        {Array.from({length: 10}).map((_, i) => (
          <g key={i}>
            <rect x={-300 + i * 220} y={400} width={160} height={520} fill="#1A2140" stroke={INK} strokeWidth={6} />
            {Array.from({length: 6}).map((_, j) => (
              <circle key={j} cx={-270 + i * 220 + (j % 2) * 60} cy={460 + Math.floor(j / 2) * 60} r={8} fill={rand(i * 6 + j, Math.floor(f / 6)) < 0.5 ? GREEN : '#2A3352'} />
            ))}
          </g>
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1300} width={3200} height={1300} fill="#1A1F33" />
        <path d="M-600,1450 C0,1400 400,1500 900,1440 S1800,1460 2400,1420" fill="none" stroke={INK} strokeWidth={30} />
        <path d="M-600,1450 C0,1400 400,1500 900,1440 S1800,1460 2400,1420" fill="none" stroke="#3A4466" strokeWidth={16} />
        {Array.from({length: 22}).map((_, i) => {
          const x = -400 + i * 120;
          const on = lit(x);
          return <circle key={i} cx={x} cy={1446 + 12 * Math.sin(i)} r={14} fill={GREEN} opacity={0.25 + 0.75 * on} />;
        })}
        {inv.map((v, i) => {
          const y = 1300;
          const pose: Pose = {
            la: [20 + 20 * Math.sin(f * 0.25 + i), 10],
            ra: reachP(v.x, y, v.s, 1, v.x + 110 * v.s, y - 170 * v.s, -1),
            ll: [10 + 18 * Math.sin(f * 0.25 + i), 0],
            rl: [10 - 18 * Math.sin(f * 0.25 + i), 0],
            bob: -4 * Math.abs(Math.sin(f * 0.25 + i)),
          };
          const h = handAtP(v.x, y, v.s, 1, pose.ra);
          return (
            <g key={i}>
              <path d={`M${h.x},${h.y} L${h.x + 420},${1400} L${h.x + 180},${1520} Z`} fill={YEL} opacity={0.28} />
              <Person x={v.x} y={y} s={v.s} outfit="coat" glasses pose={pose} face="think" blink={blinkAt(f, 30 + i)} />
              <rect x={h.x - 12} y={h.y - 18} width={44} height={26} rx={6} fill={INK} transform={`rotate(20 ${h.x} ${h.y})`} />
            </g>
          );
        })}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 15 · 1772-1918 · Una huella digital hecha de líneas de código: la forma única del intruso
// =====================================================================================================
const FPC = {x: 540, y: 720};
const FX15: CamFx = {
  start: 1772,
  keys: [
    {f: 1772, x: FPC.x, y: FPC.y + 220, z: 0.82},
    {f: 1774, x: FPC.x, y: FPC.y + 200, z: 0.9, d: 30},
    {f: 1814, x: FPC.x + 160, y: FPC.y - 120, z: 2.2, d: 0, r: -8},
    {f: 1815, x: FPC.x + 60, y: FPC.y - 60, z: 2.4, r: 4, d: 40},
    {f: 1856, x: FPC.x, y: FPC.y + 260, z: 1.0, d: 0, r: 0},
    {f: 1857, x: FPC.x, y: FPC.y + 280, z: 0.95, d: 60},
  ],
  punches: [
    {f: 1780, a: 0.24},
    {f: 1856, a: 0.1},
  ],
  shakes: [{f: 1780, a: 16}],
  push: 0.0009,
};
export const Scene15: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX15, f));
  const build = smoother((f - 1770) / 22);
  const sil = f >= 1856 ? smoother((f - 1856) / 10) : 0;
  const mons = f >= 1884 ? 1 : 0;
  return (
    <g>
      <ScreenRect fill={SCR} />
      <Layer cam={cam} p={0.5}>
        {Array.from({length: 30}).map((_, i) => (
          <line key={'h' + i} x1={-600} y1={-400 + i * 100} x2={1700} y2={-400 + i * 100} stroke={GREEN} strokeWidth={2} opacity={0.12} />
        ))}
        {Array.from({length: 24}).map((_, i) => (
          <line key={'v' + i} x1={-600 + i * 100} y1={-400} x2={-600 + i * 100} y2={2600} stroke={GREEN} strokeWidth={2} opacity={0.12} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <defs>
          <filter id="silh15" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 0.02  0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 1 0" />
          </filter>
        </defs>
        <Fingerprint x={FPC.x} y={FPC.y} s={1.05} f={f} build={build} color={f >= 1814 ? YEL : GREEN} />
        {sil > 0 && (
          <g opacity={sil} filter="url(#silh15)">
            <Person x={FPC.x - 30} y={FPC.y + 200} s={0.85} outfit="hoodie" hair="julio" pose={{la: [50, 50], ra: [55, 45], ll: [6, 0], rl: [6, 0]}} />
          </g>
        )}
        {sil > 0 && <CRT x={FPC.x + 120} y={FPC.y + 110} s={0.34} f={f} id="c15" glow={0.5} />}
        {mons > 0 &&
          [0, 1, 2, 3].map((i) => {
            const u = back((f - 1884 - i * 4) / 8, 2);
            if (u <= 0) return null;
            const a = (i / 4) * Math.PI * 2 + 0.6;
            return <CRT key={i} x={FPC.x + Math.cos(a) * 420} y={FPC.y + 80 + Math.sin(a) * 520} s={0.3 * u} f={f + i * 9} id={`m15${i}`} seed={i + 4} glow={0.4} />;
          })}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 16 · 1918-2006 · Un juez autoriza: martillazo
// =====================================================================================================
const JD = {x: 540, y: 1330, s: 1.7};
const FX16: CamFx = {
  start: 1918,
  keys: [
    {f: 1918, x: 540, y: 1000, z: 0.86},
    {f: 1920, x: 560, y: 1000, z: 0.96, d: 26},
    {f: 1948, x: 640, y: 1080, z: 1.15, d: 6, e: 'out'},
    {f: 1970, x: 540, y: JD.y - 296 * JD.s + 100, z: 2.3, d: 0},
    {f: 1971, x: 540, y: JD.y - 296 * JD.s + 90, z: 2.5, d: 30},
    {f: 1992, x: 540, y: 980, z: 1.0, d: 12, e: 'out'},
  ],
  punches: [{f: 1948, a: 0.2}],
  shakes: [{f: 1948, a: 40}],
  push: 0.0008,
};
export const Scene16: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX16, f));
  const raise = track(f, [
    [1918, 0],
    [1936, 1],
    [1946, 1],
    [1948, 0],
  ]);
  const hx = 700;
  const hy = lerp(1230, 1020, raise);
  const pose: Pose = {la: [20, 30], ra: reachP(JD.x, JD.y, JD.s, 1, hx, hy, -1), ll: [6, 0], rl: [6, 0], tilt: raise * -5};
  const rings = f >= 1948 && f < 1975;
  return (
    <g>
      <Layer cam={cam} p={0.6}>
        <CourtWall f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1600} width={2700} height={1000} fill="#3E2A1A" />
        <Person x={JD.x} y={JD.y} s={JD.s} outfit="robe" hair="gray" pose={pose} face={f >= 1960 ? 'wow' : 'frown'} blink={blinkAt(f, 40)} talk={talkAt(f) * 0.4} noLegs />
        <Bench x={540} y={1255} w={860} />
        <rect x={hx - 50} y={1220} width={100} height={30} rx={8} fill="#5B3519" stroke={INK} strokeWidth={7} />
        <Gavel x={hx + 10} y={hy - 30} s={1.1} rot={-70 + raise * -40} />
        {rings &&
          [0, 1].map((i) => {
            const u = (f - 1948 - i * 5) / 20;
            if (u < 0 || u > 1) return null;
            return <ellipse key={i} cx={hx} cy={1235} rx={60 + u * 240} ry={20 + u * 60} fill="none" stroke={YEL} strokeWidth={10} opacity={1 - u} />;
          })}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 17 · 2006-2125 · La primera intervención judicial de una red: el agente engancha la pinza al cable
// =====================================================================================================
const CABLE = 1650;
const AG17 = {x: 430, y: 1900, s: 1.6};
const CLAMP = {x: 650, y: CABLE};
const FX17: CamFx = {
  start: 2006,
  keys: [
    {f: 2006, x: 560, y: 1700, z: 1.9},
    {f: 2008, x: 580, y: 1720, z: 2.05, d: 30},
    {f: 2040, x: 500, y: 1500, z: 1.1, d: 0},
    {f: 2053, x: 540, y: 1300, z: 0.56, d: 22, e: 'inout'},
    {f: 2090, x: 560, y: 1300, z: 0.62, d: 34},
  ],
  punches: [
    {f: 2019, a: 0.18},
    {f: 2102, a: 0.08},
  ],
  shakes: [{f: 2019, a: 20}],
  push: 0.0008,
};
export const Scene17: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX17, f));
  const snap = f >= 2019 ? 1 : smoother((f - 2006) / 13) * 0.7;
  const clampY = lerp(CLAMP.y - 160, CLAMP.y, snap);
  const pose: Pose = {la: [20, 20], ra: reachP(AG17.x, AG17.y, AG17.s, 1, CLAMP.x - 60, clampY - 10, -1), ll: [6, 0], rl: [6, 0], tilt: 6};
  const pcs: {x: number; y: number}[] = [];
  for (let i = 0; i < 5; i++) pcs.push({x: -300 + i * 420, y: 1060});
  for (let i = 0; i < 5; i++) pcs.push({x: -100 + i * 420, y: 2350});
  const pulse = (f * 18) % 2400;
  return (
    <g>
      <ScreenRect fill="#0C1430" />
      <Layer cam={cam} p={0.5}>
        {Array.from({length: 40}).map((_, i) => (
          <circle key={i} cx={-800 + rand(i, 51) * 2700} cy={-600 + rand(i, 52) * 3600} r={4} fill={GREEN} opacity={0.25} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        {pcs.map((p, i) => (
          <g key={i}>
            <line x1={p.x} y1={p.y + (p.y < CABLE ? 140 : -260)} x2={p.x} y2={CABLE} stroke={INK} strokeWidth={14} />
            <line x1={p.x} y1={p.y + (p.y < CABLE ? 140 : -260)} x2={p.x} y2={CABLE} stroke="#3A4466" strokeWidth={7} />
            <CRT x={p.x} y={p.y} s={0.55} f={f + i * 7} id={`p17${i}`} seed={i + 1} glow={0.5} />
          </g>
        ))}
        <line x1={-900} y1={CABLE} x2={2000} y2={CABLE} stroke={INK} strokeWidth={34} />
        <line x1={-900} y1={CABLE} x2={2000} y2={CABLE} stroke="#3A4466" strokeWidth={20} />
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={-900 + ((pulse + k * 800) % 2900)} cy={CABLE} r={14} fill={GREEN} />
        ))}
        {f >= 2019 && <path d={`M${CLAMP.x},${CLAMP.y} C${CLAMP.x + 100},${CLAMP.y - 300} ${CLAMP.x + 400},${CLAMP.y - 200} ${CLAMP.x + 520},${CLAMP.y - 420}`} fill="none" stroke={YEL} strokeWidth={10} />}
        {f >= 2019 && (
          <g transform={`translate(${CLAMP.x + 520} ${CLAMP.y - 420})`}>
            <rect x={-80} y={-60} width={160} height={110} rx={14} fill="#2A2D33" stroke={INK} strokeWidth={8} />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={-40 + i * 40} cy={-10} r={12} fill={rand(i, Math.floor(f / 5)) < 0.6 ? YEL : '#555'} stroke={INK} strokeWidth={4} />
            ))}
          </g>
        )}
        <Person x={AG17.x} y={AG17.y} s={AG17.s} outfit="suit" sunglasses headset pose={pose} face="frown" />
        <g transform={`translate(${CLAMP.x} ${clampY})`}>
          <path d="M-50,-50 L-20,-6 M50,-50 L20,-6" stroke={INK} strokeWidth={26} strokeLinecap="round" />
          <path d="M-50,-50 L-20,-6 M50,-50 L20,-6" stroke={YEL} strokeWidth={14} strokeLinecap="round" />
          <rect x={-40} y={-30} width={80} height={40} rx={10} fill={YEL} stroke={INK} strokeWidth={8} />
        </g>
        {f >= 2019 && f < 2040 && (
          <circle cx={CLAMP.x} cy={CLAMP.y} r={40 + (f - 2019) * 10} fill="none" stroke={YEL} strokeWidth={10} opacity={1 - (f - 2019) / 21} />
        )}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 18 · 2125-2255 · Los últimos meses de 1995 (hojas de calendario) y la computadora del FBI que vigila
// =====================================================================================================
const BIG18 = {x: 540, y: 880, s: 1.75};
export const BIG18C = crtCenter(BIG18.x, BIG18.y, BIG18.s);
const FX18: CamFx = {
  start: 2125,
  keys: [
    {f: 2125, x: 540, y: 900, z: 0.95},
    {f: 2127, x: 540, y: 880, z: 1.05, d: 80},
    {f: 2213, x: 540, y: 1000, z: 0.82, d: 0},
    {f: 2214, x: BIG18C.x, y: BIG18C.y + 60, z: 1.25, d: 40, e: 'in'},
  ],
  punches: [
    {f: 2165, a: 0.08},
    {f: 2243, a: 0.12},
  ],
  push: 0.0008,
};
export const target18 = () => BIG18C;
export const Scene18: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX18, f));
  if (f < 2213) {
    const flips = [2140, 2160, 2180, 2198];
    return (
      <g>
        <ScreenRect fill={YEL} />
        <Layer cam={cam} p={0.4}>
          {Array.from({length: 60}).map((_, i) => (
            <circle key={i} cx={-200 + (i % 10) * 160} cy={-200 + Math.floor(i / 10) * 400} r={9} fill={INK} opacity={0.1} />
          ))}
        </Layer>
        <Layer cam={cam} p={1}>
          <Calendar x={540} y={760} s={1.6} mark={18} tint="#2F7BFF" />
          {flips.map((ff, i) => {
            const u = clamp((f - ff) / 14);
            if (u >= 1) return null;
            return (
              <g key={i} transform={`translate(${540 + u * 600} ${760 - u * 900}) rotate(${u * 70})`} opacity={1 - u * 0.3}>
                <Calendar x={0} y={0} s={1.6} mark={(i * 7 + 3) % 20} tint={[RED, '#8C4A7D', '#3E7D44', RED][i]} />
              </g>
            );
          })}
        </Layer>
      </g>
    );
  }
  const pose: Pose = {la: [20, 30], ra: reachP(880, 1560, 1.5, 1, 760, 1250, -1), ll: [6, 0], rl: [6, 0]};
  return (
    <g>
      <ScreenRect fill="#0C1430" />
      <Layer cam={cam} p={0.6}>
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-300 + i * 220} y={200} width={170} height={800} fill="#141E40" stroke={INK} strokeWidth={6} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1260} width={2700} height={40} fill="#3A3F4B" stroke={INK} strokeWidth={8} />
        <rect x={-800} y={1300} width={2700} height={1400} fill="#151B30" />
        <CRT x={BIG18.x} y={BIG18.y} s={BIG18.s} f={f} id="big18" seed={11} screen={<DataRiver x={-130} y={-120} w={260} h={200} f={f} speed={4} />} />
        <Person x={880} y={1560} s={1.5} outfit="suit" sunglasses headset pose={pose} face="frown" />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 19 · 2255-2340 · Una lupa gigante recorre el río de datos y se detiene en la huella
// =====================================================================================================
export const source19 = {x: 540, y: 900};
const phase19 = (f: number) =>
  track(
    f,
    [
      [2255, 0],
      [2300, 380],
      [2316, 420],
    ],
    'out',
  );
const FX19: CamFx = {
  start: 2255,
  keys: [
    {f: 2255, x: 540, y: 900, z: 1.0},
    {f: 2257, x: 520, y: 880, z: 1.05, d: 40},
    {f: 2318, x: 540, y: 820, z: 1.6, d: 6, e: 'out'},
  ],
  punches: [{f: 2320, a: 0.2}],
  shakes: [{f: 2320, a: 14}],
  push: 0.0008,
};
export const Scene19: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX19, f));
  const ph = phase19(f);
  const fpx = 540 + (ph - 420);
  const fpy = 820;
  const scanX = f < 2296 ? 540 + 330 * Math.sin((f - 2255) * 0.12) : lerp(540 + 330 * Math.sin(41 * 0.12), fpx, smoother((f - 2296) / 16));
  const found = f >= 2316;
  const river = <DataRiver x={-400} y={300} w={1900} h={1300} f={ph / 9} speed={9} seed={6} />;
  return (
    <g>
      <ScreenRect fill={SCR} />
      <Layer cam={cam} p={1}>
        {river}
        <g transform={`translate(${fpx} ${fpy})`}>
          <rect x={-70} y={-80} width={140} height={160} rx={20} fill={SCR} />
          <Fingerprint x={0} y={-10} s={0.17} f={f} color={found ? YEL : GREEN} />
        </g>
        <Magnifier x={scanX} y={fpy} s={1.0} id="mag19" glint={found ? 1 : 0}>
          <g transform={`translate(${-scanX * 1.6} ${-fpy * 1.6}) scale(1.6)`}>
            {river}
            <g transform={`translate(${fpx} ${fpy})`}>
              <rect x={-70} y={-80} width={140} height={160} rx={20} fill={SCR} />
              <Fingerprint x={0} y={-10} s={0.17} f={f} color={found ? YEL : GREEN} />
            </g>
          </g>
        </Magnifier>
        {found &&
          [0, 1].map((i) => {
            const u = ((f - 2316 + i * 10) % 20) / 20;
            return <circle key={i} cx={fpx} cy={fpy} r={200 + u * 120} fill="none" stroke={RED} strokeWidth={10} opacity={1 - u} />;
          })}
      </Layer>
    </g>
  );
};

export const unused2 = {Atom, GreenText, NIGHT, YEL2, Pole, Cam: null as unknown as Cam};
