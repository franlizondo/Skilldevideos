import React from 'react';
import {Cam, CamFx, Layer, camera, clamp, easeOut, lerp, rand, smoother, track} from './cam';
import {
  BLUE, Car, CircArrow, Clock, Cow, Earth, GRASS, INK, LAND, MapScreen, PHONE, Phone, SCREEN, SKY, SPACE, Satellite,
  SpeedLines, Stars, Stick, WHITE, YEL, YEL2, Pose,
} from './draw';
import {Lab, SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';

// =====================================================================================================
// 7 · 989-1181 · Balanza: velocidad (atrasa) contra gravedad (adelanta). Gana la gravedad.
// =====================================================================================================
const FX7: CamFx = {
  start: 989,
  keys: [
    {f: 989, x: 540, y: 1130, z: 0.8},
    {f: 1000, x: 250, y: 1010, z: 1.35, d: 20},
    {f: 1030, x: 210, y: 990, z: 1.5, d: 22},
    {f: 1076, x: 830, y: 950, z: 1.35, d: 16},
    {f: 1108, x: 860, y: 930, z: 1.5, d: 30},
    {f: 1148, x: 540, y: 1130, z: 0.82, d: 6, e: 'out'},
    {f: 1162, z: 0.95, d: 18},
  ],
  shakes: [{f: 1157, a: 48}],
  push: 0.0008,
};
const tilt7 = (f: number) => {
  let a = track(f, [
    [989, 0],
    [1012, 7],
    [1050, 7],
    [1058, 12],
    [1100, 12],
    [1140, 4],
    [1152, 4],
  ]);
  if (f >= 1152) a = lerp(4, -17, easeOut((f - 1152) / 6, 3)) - 3 * Math.sin((f - 1158) * 0.55) * Math.exp(-(f - 1158) / 14) * (f > 1158 ? 1 : 0);
  return a;
};

export const Scene7: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX7, f));
  const th = (tilt7(f) * Math.PI) / 180;
  const P = {x: 540, y: 640};
  const L = 430;
  const ends = [-1, 1].map((s) => ({x: P.x + s * L * Math.cos(th), y: P.y - s * L * Math.sin(th)}));
  const pan = (e: {x: number; y: number}, content: React.ReactNode, key: number) => (
    <g key={key} transform={`translate(${e.x} ${e.y})`}>
      <line x1={0} y1={0} x2={-150} y2={470} stroke={INK} strokeWidth={7} />
      <line x1={0} y1={0} x2={150} y2={470} stroke={INK} strokeWidth={7} />
      <g transform="translate(0 470)">
        {content}
        <path d="M-170,0 Q0,110 170,0 Z" fill={YEL} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      </g>
    </g>
  );
  const dots: React.ReactNode[] = [];
  for (let gx = -600; gx < 1700; gx += 80) for (let gy = -400; gy < 2400; gy += 80) dots.push(<circle key={`${gx}_${gy}`} cx={gx} cy={gy} r={8} />);
  return (
    <g>
      <ScreenRect fill={WHITE} />
      <Layer cam={cam} p={0.3}>
        <g fill="#9FDCFF" opacity={0.45}>
          {dots}
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-700} y={1700} width={2500} height={800} fill={SKY} />
        <line x1={-700} y1={1700} x2={1800} y2={1700} stroke={INK} strokeWidth={10} />
        <path d="M400,1700 L680,1700 L610,1610 L470,1610 Z" fill={INK} />
        <rect x={522} y={P.y} width={36} height={980} fill={INK} />
        <rect x={533} y={P.y} width={14} height={970} fill={YEL} />
        {pan(
          ends[0],
          <g>
            <SpeedLines x={-300} y={-130} w={180} h={90} f={f} n={4} o={0.9} color={INK} dir={-1} />
            <Satellite x={0} y={-70} s={0.36} rot={-8} />
            <CircArrow x={0} y={-215} r={52} dir={-1} />
          </g>,
          0,
        )}
        {pan(
          ends[1],
          <g>
            <Earth x={0} y={-80} r={75} ns={false} />
            {[-50, 0, 50].map((dx, i) => (
              <path key={i} d={`M${dx},${-200 + ((f * 3 + i * 10) % 30)} l0,36 m-12,-14 l12,14 l12,-14`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
            ))}
            <CircArrow x={0} y={-250} r={52} dir={1} />
          </g>,
          1,
        )}
        <line x1={ends[0].x} y1={ends[0].y} x2={ends[1].x} y2={ends[1].y} stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <line x1={ends[0].x} y1={ends[0].y} x2={ends[1].x} y2={ends[1].y} stroke={YEL} strokeWidth={12} strokeLinecap="round" />
        <circle cx={P.x} cy={P.y} r={34} fill={YEL} stroke={INK} strokeWidth={12} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 8 · 1181-1312 · Cámara lenta (speed ramp) y el número gigante 0,000038
// =====================================================================================================
const RAMP0 = 1181;
const RAMP1 = 1216;
const HIT = 1220;
// ángulo acumulado de la aguja: rápido -> casi quieto
const needle = (f: number) => {
  const t = clamp(f - RAMP0, 0, RAMP1 - RAMP0);
  const D = RAMP1 - RAMP0;
  return 44 * (D / 3) * (1 - Math.pow(1 - t / D, 3)) + 0.6 * t;
};
const FX8a: CamFx = {
  start: RAMP0,
  keys: [
    {f: RAMP0, x: 540, y: 820, z: 0.95},
    {f: RAMP0 + 1, z: 1.55, y: 760, d: RAMP1 - RAMP0, e: 'out'},
  ],
  push: 0,
  drift: 4,
};
const FX8b: CamFx = {
  start: HIT,
  keys: [
    {f: HIT, x: 540, y: 820, z: 1.0},
    {f: HIT + 14, z: 1.06, d: 70},
  ],
  punches: [{f: HIT, a: 0.2}],
  shakes: [
    {f: HIT, a: 70},
    {f: 1294, a: 18},
  ],
  push: 0.0009,
};

export const Scene8: React.FC<SceneProps> = ({f, mod}) => {
  if (f < HIT - 2) {
    const cam = mod(camera(FX8a, f));
    const prog = needle(f) / needle(RAMP1);
    return (
      <g>
        <ScreenRect fill={SPACE} />
        <Layer cam={cam} p={0.4}>
          <Stars n={120} x0={-400} y0={-300} w={1900} h={2500} seed={17} />
        </Layer>
        <Layer cam={cam} p={1}>
          {Array.from({length: 26}).map((_, i) => (
            <circle
              key={i}
              cx={-100 + rand(i, 81) * 1300 + prog * 260 * (rand(i, 82) - 0.5)}
              cy={rand(i, 83) * 1900 - prog * 220 * rand(i, 84)}
              r={5 + rand(i, 85) * 10}
              fill={YEL}
              opacity={0.75}
            />
          ))}
          <Clock x={540} y={760} r={330} a={needle(f)} b={needle(f) / 10} sw={14} />
        </Layer>
      </g>
    );
  }
  const cam = mod(camera(FX8b, f));
  const u = (f - HIT) / 6;
  const flash = clamp(1 - (f - (HIT - 2)) / 5);
  return (
    <g>
      <ScreenRect fill={INK} />
      <Layer cam={cam} p={0.5}>
        <g transform={`translate(540 820) rotate(${(f - HIT) * 0.6})`}>
          {Array.from({length: 18}).map((_, i) => (
            <path key={i} d="M0,0 L-150,-1900 L150,-1900 Z" fill={YEL} opacity={0.9} transform={`rotate(${(i * 360) / 18})`} />
          ))}
        </g>
      </Layer>
      <Layer cam={cam} p={0.75}>
        <circle cx={540} cy={820} r={560} fill={INK} opacity={0.82} />
      </Layer>
      <Layer cam={cam} p={1}>
        <g transform={`translate(540 760) scale(${Math.max(0.05, back(u, 2.6))})`}>
          <text
            x={0}
            y={60}
            textAnchor="middle"
            fontFamily="Club"
            fontSize={150}
            fill={YEL}
            stroke={INK}
            strokeWidth={26}
            paintOrder="stroke"
            strokeLinejoin="round"
          >
            0,000038
          </text>
        </g>
      </Layer>
      <rect x={-200} y={-200} width={1480} height={2320} fill={WHITE} opacity={flash} />
    </g>
  );
};

// =====================================================================================================
// 9 · 1312-1495 · El auto sigue al GPS y termina en el medio del campo, con una vaca mirándolo
// =====================================================================================================
const carX = (f: number) => 300 + (f - 1312) * 15;
const EDGE = 300 + (1388 - 1312) * 15; // donde el auto se sale del camino
const carY = (f: number) => {
  const x = carX(f);
  if (x < EDGE) return 1354 + 3 * Math.sin(f * 1.3);
  const u = clamp((x - EDGE) / 300);
  return 1354 + 190 * smoother(u) + 10 * Math.abs(Math.sin(f * 0.9)) * (u < 1 ? 1 : 0.3);
};
const FX9: CamFx = {
  start: 1312,
  keys: [
    {f: 1312, x: 260, y: 1120, z: 1.05, r: -2},
    {f: 1350, x: 60, y: 1150, z: 1.75, r: 2},
    {f: 1383, x: 120, y: 1180, z: 0.82, r: -1, d: 10, e: 'out'},
  ],
  push: 0.001,
};
const FX9top: CamFx = {
  start: 1414,
  keys: [
    {f: 1414, x: 540, y: 1000, z: 3.2, r: 0},
    {f: 1416, z: 0.1, y: 520, r: 12, d: 34},
  ],
  push: 0,
  drift: 4,
};
const FX9cow: CamFx = {
  start: 1452,
  keys: [{f: 1452, x: 540, y: 980, z: 0.95, r: -3}],
  punches: [{f: 1456, a: 0.38}],
  push: 0.0015,
};

export const Scene9: React.FC<SceneProps> = ({f, mod}) => {
  if (f >= 1452) return <CowCloseUp f={f} mod={mod} />;
  if (f >= 1414) return <FieldTop f={f} mod={mod} />;
  const c = camera(FX9, f);
  const cam = mod({...c, x: c.x + carX(f), y: c.y + (carY(f) - 1354) * 0.6});
  const x0 = carX(f) - 2000;
  const trees = [];
  for (let i = 0; i < 18; i++) {
    const tx = 200 + i * 420 + rand(i, 91) * 140;
    trees.push(
      <g key={i} transform={`translate(${tx} 1400)`}>
        <rect x={-14} y={-200} width={28} height={200} fill="#B07A44" stroke={INK} strokeWidth={8} />
        <circle cx={0} cy={-250} r={90 + rand(i, 92) * 30} fill={LAND} stroke={INK} strokeWidth={10} />
      </g>,
    );
  }
  return (
    <g>
      <ScreenRect fill={SKY} />
      <Layer cam={cam} p={0.12}>
        {Array.from({length: 8}).map((_, i) => (
          <g key={i} transform={`translate(${-300 + i * 520} ${300 + rand(i, 93) * 300})`}>
            <path d="M-120,0 Q-120,-60 -50,-60 Q-20,-110 40,-90 Q110,-90 110,-30 Q150,0 110,0 Z" fill={WHITE} stroke={INK} strokeWidth={8} />
          </g>
        ))}
      </Layer>
      <Layer cam={cam} p={0.35}>
        <path d={`M${x0 - 1000},1500 ${Array.from({length: 30}).map((_, i) => `Q${x0 - 1000 + i * 400 + 200},${1180 + rand(i, 94) * 120} ${x0 - 1000 + (i + 1) * 400},1300`).join(' ')} L${x0 + 11000},2600 L${x0 - 1000},2600 Z`} fill="#BDEB9A" stroke={INK} strokeWidth={8} />
      </Layer>
      <Layer cam={cam} p={0.7}>{trees}</Layer>
      <Layer cam={cam} p={1}>
        <rect x={-1000} y={1400} width={EDGE + 1060} height={70} fill="#6B6B6B" stroke={INK} strokeWidth={10} />
        {Array.from({length: 40}).map((_, i) => (i * 160 < EDGE + 900 ? <rect key={i} x={-900 + i * 160} y={1428} width={80} height={14} fill={YEL} /> : null))}
        <path d={`M${EDGE + 60},1400 Q${EDGE + 200},1420 ${EDGE + 360},1590 L${EDGE + 6000},1590 L${EDGE + 6000},2600 L-1000,2600 L-1000,1470 L${EDGE + 60},1470 Z`} fill={GRASS} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <Car x={carX(f)} y={carY(f)} s={1} f={f} tilt={carX(f) > EDGE ? 10 * Math.sin(clamp((carX(f) - EDGE) / 300) * Math.PI) : 0} />
        {f >= 1353 && f < 1385 && (
          <g transform={`translate(${carX(f) + 140} ${carY(f) - 280})`}>
            <rect x={-70} y={-110} width={140} height={200} rx={24} fill={INK} />
            <rect x={-58} y={-96} width={116} height={172} rx={14} fill="#E8F6FF" />
            <path d="M-58,30 Q0,-20 58,-40" stroke={YEL} strokeWidth={14} fill="none" />
            <path d="M0,-6 L30,-36 M30,-36 L4,-34 M30,-36 L28,-10" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
            <circle cx={-10} cy={10} r={12} fill={BLUE} stroke={WHITE} strokeWidth={4} />
          </g>
        )}
      </Layer>
      <Layer cam={cam} p={1.25}>
        {Array.from({length: 26}).map((_, i) => (
          <g key={i} transform={`translate(${-600 + i * 330} 1760)`}>
            <rect x={-12} y={-150} width={24} height={150} fill={WHITE} stroke={INK} strokeWidth={8} />
          </g>
        ))}
        <rect x={-700} y={1640} width={9000} height={18} fill={WHITE} stroke={INK} strokeWidth={6} />
      </Layer>
    </g>
  );
};

const FieldTop: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX9top, f));
  const rows = [];
  for (let i = -40; i < 40; i++) rows.push(<rect key={i} x={-6000} y={1000 + i * 150} width={12000} height={75} fill={WHITE} opacity={0.12} />);
  const bigRows = [];
  for (let i = -12; i < 12; i++) bigRows.push(<rect key={i} x={-8000} y={1000 + i * 900} width={16000} height={450} fill="#7FCB5C" opacity={0.35} />);
  return (
    <g>
      <ScreenRect fill={GRASS} />
      <Layer cam={cam} p={1}>
        {bigRows}
        {rows}
        {Array.from({length: 60}).map((_, i) => (
          <circle key={i} cx={-5000 + rand(i, 95) * 10000} cy={-5000 + rand(i, 96) * 12000} r={40 + rand(i, 97) * 160} fill={LAND} stroke={INK} strokeWidth={6} vectorEffect="non-scaling-stroke" />
        ))}
        <rect x={-9000} y={-4300} width={18000} height={260} fill="#6B6B6B" stroke={INK} strokeWidth={6} vectorEffect="non-scaling-stroke" />
        {Array.from({length: 40}).map((_, i) => (
          <rect key={i} x={-9000 + i * 460} y={-4185} width={240} height={30} fill={YEL} />
        ))}
        <path d="M540,1000 C560,400 200,-1500 -800,-4040" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="30 30" opacity={0.5} vectorEffect="non-scaling-stroke" />
        <g transform="translate(540 1000) rotate(-10)">
          <rect x={-48} y={-90} width={96} height={180} rx={22} fill={YEL} stroke={INK} strokeWidth={9} />
          <rect x={-36} y={-50} width={72} height={40} rx={8} fill={SKY} stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={30} r={22} fill={WHITE} stroke={INK} strokeWidth={6} />
        </g>
        <g transform="translate(680 960) rotate(-80)">
          <ellipse cx={0} cy={0} rx={70} ry={42} fill={WHITE} stroke={INK} strokeWidth={8} />
          <circle cx={-18} cy={-8} r={16} fill={INK} />
          <circle cx={30} cy={12} r={12} fill={INK} />
          <ellipse cx={-80} cy={0} rx={28} ry={24} fill={WHITE} stroke={INK} strokeWidth={8} />
        </g>
      </Layer>
    </g>
  );
};

const CowCloseUp: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX9cow, f));
  return (
    <g>
      <ScreenRect fill={SKY} />
      <Layer cam={cam} p={0.4}>
        <rect x={-800} y={1150} width={2700} height={1400} fill="#BDEB9A" />
        <line x1={-800} y1={1150} x2={1900} y2={1150} stroke={INK} strokeWidth={8} />
        <g transform="translate(130 1210) scale(0.55)">
          <Car x={0} y={0} f={0} tilt={6} />
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1500} width={2700} height={1200} fill={GRASS} />
        <Cow x={600} y={1150} s={1.7} blink={f >= 1476 && f < 1481} chew={Math.abs(Math.sin(f * 0.35))} look={-1} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 10 · 1495-1594 · Einstein en el pizarrón; el puntito vuelve a su lugar; entramos en la pantalla
// =====================================================================================================
const FX10: CamFx = {
  start: 1495,
  keys: [
    {f: 1495, x: 560, y: 980, z: 0.9},
    {f: 1511, x: 480, y: 720, z: 1.4, d: 16},
    {f: 1540, x: 540, y: 1000, z: 0.95},
    {f: 1554, z: 1.05, d: 30},
  ],
  punches: [{f: 1531, a: 0.2, until: 1540}],
  shakes: [{f: 1557, a: 20}],
};
export const target10 = {x: PHONE.cx, y: PHONE.cy};

// garabatos de tiza (sin letras): líneas que parecen fórmulas, órbitas y relojes
const SCRIBBLES = Array.from({length: 6}).map((_, i) => {
  const y = 470 + i * 70;
  const x0 = 200 + rand(i, 101) * 60;
  const len = 360 + rand(i, 102) * 260;
  const pts = [];
  for (let k = 0; k <= 40; k++) {
    const x = x0 + (k / 40) * len;
    pts.push(`${x},${y + Math.sin(k * 1.9 + i) * 14 + Math.sin(k * 0.7) * 6}`);
  }
  return {d: `M${pts.join(' L')}`, len: len * 2.2};
});

export const Scene10: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX10, f));
  if (f >= 1540) {
    const u = clamp((f - 1543) / 13);
    const dot: [number, number] = [lerp(1500, 540, smoother(u)), lerp(-300, 1000, smoother(u)) - 200 * Math.sin(Math.PI * u)];
    return (
      <g>
        <ScreenRect fill={SKY} />
        <Layer cam={cam} p={1}>
          <Phone id="ph10">
            <MapScreen x={SCREEN.x} y={SCREEN.y} w={SCREEN.w} h={SCREEN.h} dot={u >= 1 ? [540, 1000] : null} f={f} dotScale={u >= 1 ? 1 + 0.6 * Math.exp(-(f - 1556) / 4) : 1} />
            {u >= 1 && <circle cx={540} cy={1000} r={30 + (f - 1556) * 16} fill="none" stroke={BLUE} strokeWidth={10} opacity={clamp(1 - (f - 1556) / 12)} />}
          </Phone>
          {u < 1 && <circle cx={dot[0]} cy={dot[1]} r={22} fill={BLUE} stroke={WHITE} strokeWidth={7} />}
          <Stick x={910} y={1760} s={1.6} einstein flip face="happy" blink={blinkAt(f, 5)} pose={{la: [20, 10], ra: [150, -30], ll: [6, 0], rl: [6, 0]}} />
        </Layer>
      </g>
    );
  }
  const w = f - 1495;
  const arm = 112 + 10 * Math.sin(w * 0.9);
  return (
    <g>
      <ScreenRect fill="#F4FBFF" />
      <Layer cam={cam} p={0.35}>
        <g fill="#9FDCFF" opacity={0.45}>
          {Array.from({length: 300}).map((_, i) => (
            <circle key={i} cx={-500 + (i % 20) * 110} cy={-400 + Math.floor(i / 20) * 180} r={9} />
          ))}
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={140} y={380} width={800} height={560} rx={10} fill="#1F5C4A" stroke={INK} strokeWidth={20} />
        <rect x={140} y={930} width={800} height={26} fill="#B07A44" stroke={INK} strokeWidth={8} />
        <g stroke={WHITE} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.92}>
          {SCRIBBLES.map((s, i) => {
            const u = clamp((w - i * 7) / 9);
            return <path key={i} d={s.d} strokeDasharray={s.len} strokeDashoffset={s.len * (1 - u)} />;
          })}
          <g opacity={clamp((w - 30) / 6)}>
            <circle cx={790} cy={560} r={50} />
            <ellipse cx={790} cy={560} rx={110} ry={34} transform="rotate(-20 790 560)" />
            <circle cx={790} cy={790} r={56} />
            <path d="M790,790 L790,752 M790,790 L818,800" />
          </g>
        </g>
        <Stick x={920} y={1640} s={2.0} einstein face="think" blink={blinkAt(f, 9)} pose={{la: [arm, -60], ra: [20, 15], ll: [6, 0], rl: [6, 0], lean: -4}} />
        <rect x={-700} y={1640} width={2500} height={900} fill="#E3F4FF" />
        <line x1={-700} y1={1640} x2={1800} y2={1640} stroke={INK} strokeWidth={10} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 11 · 1594-1860 · Presentador sonriendo, botón de seguir, nombre del canal; zoom out al celular del principio
// =====================================================================================================
const FX11: CamFx = {
  start: 1594,
  keys: [
    {f: 1594, x: 540, y: 1120, z: 1.0},
    {f: 1640, x: 540, y: 1010, z: 1.42},
    {f: 1665, x: 580, y: 1100, z: 1.12, d: 12},
    {f: 1713, x: 540, y: 1070, z: 0.96, d: 10, e: 'out'},
    {f: 1731, x: 515, y: 1085, z: 0.95, d: 34},
    {f: 1766, x: 545, y: 1090, z: 1.0, d: 48},
  ],
  punches: [{f: 1731, a: 0.1}],
  push: 0.0004,
};
export const source11 = {x: 540, y: 940};
export const camS11 = (f: number): Cam => camera(FX11, f);

export const PresenterWorld: React.FC<{f: number; cam: Cam}> = ({f, cam}) => {
  let pose: Pose = {la: [14, 10], ra: [140, 25], ll: [7, 0], rl: [7, 0], tilt: -4};
  if (f >= 1665 && f < 1713) pose = {la: [14, 10], ra: [120, 95 + 10 * Math.sin(f * 0.4)], ll: [7, 0], rl: [7, 0], tilt: 8};
  const follow = f >= 1713 ? back((f - 1713) / 8, 2.6) : 0;
  const logo = f >= 1731 ? back((f - 1731) / 8, 2.2) : 0;
  return (
    <Lab cam={cam}>
      <Stick x={540} y={1625} s={2.3} coat glasses pose={pose} face={f >= 1665 && f < 1713 ? 'smile' : 'happy'} blink={blinkAt(f, 13)} talk={talkAt(f) * 0.5} />
      {follow > 0 && (
        <g transform={`translate(770 560) scale(${follow})`}>
          <circle r={70} fill={YEL2} stroke={INK} strokeWidth={12} />
          <path d="M0,-34 L0,34 M-34,0 L34,0" stroke={INK} strokeWidth={16} strokeLinecap="round" />
        </g>
      )}
      {logo > 0 && (
        <g transform={`translate(540 330) scale(${0.86 * logo}) rotate(${-3 + Math.sin(f * 0.05)})`}>
          <rect x={-450} y={-95} width={900} height={190} rx={34} fill={INK} />
          <rect x={-438} y={-83} width={876} height={166} rx={26} fill="none" stroke={YEL} strokeWidth={6} />
          <text x={0} y={32} textAnchor="middle" fontFamily="Club" fontSize={88} fill={YEL} textLength={800} lengthAdjust="spacingAndGlyphs">
            EL CLUB DEL DATO
          </text>
        </g>
      )}
    </Lab>
  );
};

export const Scene11: React.FC<SceneProps> = ({f, mod}) => <PresenterWorld f={f} cam={mod(camS11(f))} />;

export {SPACE, Stars};
