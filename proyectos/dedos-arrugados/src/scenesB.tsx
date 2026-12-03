import React from 'react';
import {Cam, CamFx, Layer, bump, camera, clamp, easeOut, lerp, rand, smoother} from './cam';
import {Car, INK, Pose, Question, SKY, Stick, WHITE, YEL, YEL2} from './draw';
import {Lab, SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {Arm, Ball, Bowl, Drop, FingerPad, Hand, Heart, Lungs, Paper, Rain, Stopwatch, TISSUE, Tire, VESSEL, WATER} from './art';
import {reach} from './rig';
import {CAM0, Scene1World} from './scenesA';
import {LOOP_HANDOFF, TOTAL} from './story';

type P = {x: number; y: number};
const q = (a: P, c: P, b: P, t: number): P => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});
const Cable: React.FC<{a: P; c: P; b: P; w?: number; o?: number}> = ({a, c, b, w = 1, o = 1}) => (
  <g opacity={o}>
    <path d={`M${a.x},${a.y} Q${c.x},${c.y} ${b.x},${b.y}`} fill="none" stroke={INK} strokeWidth={34 * w} strokeLinecap="round" />
    <path d={`M${a.x},${a.y} Q${c.x},${c.y} ${b.x},${b.y}`} fill="none" stroke={YEL} strokeWidth={20 * w} strokeLinecap="round" />
  </g>
);

// =====================================================================================================
// 7 · 612-890 · Corte del dedo: los nervios achican los vasitos y la piel se pliega (paralaje)
// =====================================================================================================
const VY = [900, 1060, 1230];
const NERVES: [P, P, P][] = [
  [{x: -200, y: 2000}, {x: 650, y: 1650}, {x: 880, y: 900}],
  [{x: -200, y: 2000}, {x: 420, y: 1560}, {x: 620, y: 1060}],
  [{x: -200, y: 2000}, {x: 200, y: 1500}, {x: 330, y: 1230}],
];
const ORGANS: [P, P, P][] = [
  [{x: -200, y: 2000}, {x: 300, y: 1880}, {x: 640, y: 1640}],
  [{x: -200, y: 2000}, {x: 500, y: 1980}, {x: 900, y: 1760}],
];
const FX7: CamFx = {
  start: 612,
  keys: [
    {f: 612, x: 540, y: 980, z: 1.0},
    {f: 647, x: 300, y: 1420, z: 1.45},
    {f: 650, x: 380, y: 1360, z: 1.55, d: 50},
    {f: 700, x: 760, y: 1200, z: 1.35, d: 30},
    {f: 763, x: 620, y: 1040, z: 1.7},
    {f: 766, x: 600, y: 1000, z: 1.8, d: 30},
    {f: 797, x: 540, y: 960, z: 1.12, d: 40},
    {f: 846, x: 540, y: 700, z: 1.75},
    {f: 850, x: 540, y: 680, z: 1.9, d: 36},
  ],
  punches: [
    {f: 659, a: 0.1},
    {f: 763, a: 0.16},
    {f: 869, a: 0.14},
  ],
  push: 0.001,
};
export const source7 = {x: 540, y: 700};
export const Scene7: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX7, f));
  const shrink = smoother((f - 768) / 34);
  const th = lerp(76, 30, shrink);
  const fold = smoother((f - 848) / 26);
  const surf = (x: number, k = 1) => 520 + 30 * fold + k * 52 * fold * Math.sin((x / 150) * Math.PI * 2 + 0.6);
  const path = (y0: (x: number) => number, close: number) => {
    let d = `M-400,${y0(-400)}`;
    for (let x = -360; x <= 1480; x += 20) d += ` L${x},${y0(x)}`;
    return d + ` L1480,${close} L-400,${close} Z`;
  };
  const cells: React.ReactNode[] = [];
  VY.forEach((vy, j) => {
    for (let i = 0; i < 9; i++) {
      const sp = lerp(9, 2.5, shrink);
      const xx = ((i * 220 + (f - 612) * sp * (1 + j * 0.2) + j * 70) % 1980) - 300;
      cells.push(<ellipse key={j * 20 + i} cx={xx} cy={vy + Math.sin(i + j) * th * 0.15} rx={th * 0.32} ry={th * 0.22} fill="#B8202B" stroke={INK} strokeWidth={4} />);
    }
  });
  const pulses: React.ReactNode[] = [];
  NERVES.forEach((n, j) => {
    for (let k = 0; k < 12; k++) {
      const t0 = 659 + k * 11 + j * 3;
      const u = (f - t0) / 22;
      if (u < 0 || u > 1) continue;
      const p = q(n[0], n[1], n[2], u);
      const big = t0 >= 750 && t0 < 772;
      pulses.push(<circle key={j * 40 + k} cx={p.x} cy={p.y} r={big ? 26 : 15} fill={WHITE} stroke={INK} strokeWidth={5} />);
    }
  });
  const lung = f >= 716 ? back((f - 716) / 8, 2.4) : 0;
  const heart = f >= 743 ? back((f - 743) / 8, 2.4) : 0;
  const squeeze = bump(f, 763, 800);
  return (
    <g>
      <ScreenRect fill={TISSUE} />
      <Layer cam={cam} p={0.6}>
        {Array.from({length: 22}).map((_, i) => (
          <circle key={i} cx={rand(i, 71) * 1600 - 260} cy={700 + rand(i, 72) * 1500} r={50 + rand(i, 73) * 60} fill="#FFE9E4" stroke="#F2B8AE" strokeWidth={6} />
        ))}
      </Layer>
      <Layer cam={cam} p={0.85}>
        {VY.map((vy, j) => (
          <g key={j}>
            <path d={`M-400,${vy} C100,${vy - 40} 500,${vy + 40} 1500,${vy}`} fill="none" stroke={INK} strokeWidth={th + 16} strokeLinecap="round" />
            <path d={`M-400,${vy} C100,${vy - 40} 500,${vy + 40} 1500,${vy}`} fill="none" stroke={VESSEL} strokeWidth={th} strokeLinecap="round" />
          </g>
        ))}
        {cells}
        {/* flechitas de «se achica» */}
        {squeeze > 0.05 &&
          [380, 760].map((x) => (
            <g key={x} opacity={squeeze} stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none">
              <path d={`M${x},${VY[1] - 150} l0,${60} m-22,-24 l22,24 l22,-24`} />
              <path d={`M${x},${VY[1] + 150} l0,${-60} m-22,24 l22,-24 l22,24`} />
            </g>
          ))}
      </Layer>
      <Layer cam={cam} p={1}>
        {NERVES.map((n, j) => (
          <g key={j}>
            <Cable a={n[0]} c={n[1]} b={n[2]} />
            <circle cx={n[2].x} cy={n[2].y} r={24} fill={YEL} stroke={INK} strokeWidth={8} />
          </g>
        ))}
        {ORGANS.map((n, j) => (
          <Cable key={j} a={n[0]} c={n[1]} b={n[2]} w={0.8} o={clamp((f - 706 - j * 27) / 8)} />
        ))}
        {pulses}
        {lung > 0 && <Lungs x={660} y={1590} s={1.3 * lung} f={f} />}
        {heart > 0 && <Heart x={920} y={1730} s={1.4 * heart} f={f} />}
      </Layer>
      <Layer cam={cam} p={1.15}>
        {/* aire/agua arriba y la piel que se frunce */}
        <path d={path((x) => surf(x), -1400)} fill={SKY} />
        <path d={path((x) => surf(x) + 160 - 40 * fold * Math.sin((x / 150) * Math.PI * 2 + 0.6), 3000)} fill="none" />
        <path d={path((x) => surf(x), 3000).replace(/L1480,3000 L-400,3000 Z$/, '')} fill="none" stroke={INK} strokeWidth={14} />
        {[120, 470, 840].map((x, i) => (
          <Drop key={i} x={x + 10 * Math.sin(f * 0.05 + i)} y={surf(x) - 40} s={1.3} />
        ))}
      </Layer>
      {/* capa de piel (epidermis) */}
      <Layer cam={cam} p={1.15}>
        <path
          d={(() => {
            let d = `M-400,${surf(-400)}`;
            for (let x = -380; x <= 1480; x += 20) d += ` L${x},${surf(x)}`;
            for (let x = 1480; x >= -400; x -= 20) d += ` L${x},${surf(x, 0.6) + 150}`;
            return d + ' Z';
          })()}
          fill="#FFF4EE"
          stroke={INK}
          strokeWidth={12}
          strokeLinejoin="round"
        />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 8 · 890-975 · «Pero lo más loco viene ahora: ¿para qué?» (cámara lenta y punch-in en el signo)
// =====================================================================================================
const slow8 = (f: number) => (f < 897 ? f : f < 925 ? 897 + (f - 897) * 0.25 : 904 + (f - 925));
const FX8: CamFx = {
  start: 890,
  keys: [
    {f: 890, x: 540, y: 1060, z: 0.95},
    {f: 897, x: 540, y: 960, z: 1.45, d: 7, e: 'out'},
    {f: 904, x: 560, y: 940, z: 1.6, d: 20},
    {f: 925, x: 540, y: 1100, z: 0.9, d: 18},
    {f: 935, x: 620, y: 820, z: 1.12, d: 24},
  ],
  punches: [{f: 953, a: 0.3}],
  shakes: [{f: 953, a: 44}],
  push: 0.0008,
};
export const Scene8: React.FC<SceneProps> = ({f, mod}) => {
  const g = slow8(f);
  const cam = mod(camera(FX8, g));
  const qs = f >= 951 ? back((f - 951) / 7, 2.6) : 0;
  const pose: Pose = f < 940 ? {la: [55, 70], ra: [55, 70], ll: [7, 0], rl: [7, 0], tilt: 0} : {la: [14, 10], ra: [150, 30], ll: [7, 0], rl: [7, 0], tilt: -6};
  return (
    <Lab cam={cam} rays={g * 0.9}>
      <Stick x={540} y={1625} s={2.3} coat glasses pose={pose} face={g < 930 ? 'wow' : 'think'} blink={blinkAt(g, 4)} talk={talkAt(f) * 0.6} />
      {qs > 0 && <Question x={730} y={760} s={3.0 * qs} rot={10 + 5 * Math.sin(f * 0.1)} />}
    </Lab>
  );
};

// =====================================================================================================
// 9 · 975-1156 · Pantalla dividida: la cubierta y el dedo sacan el agua; zoom out al auto en la lluvia
// =====================================================================================================
const CAR = {x: 560, y: 1290, s: 2.4};
const RW = {x: CAR.x - 110 * CAR.s, y: CAR.y};
const FW = {x: CAR.x + 130 * CAR.s, y: CAR.y};
export const Scene9: React.FC<SceneProps> = ({f, mod}) => {
  const open = smoother((f - 1093) / 22);
  const sy = lerp(960, 2250, open);
  const slide = 1 - easeOut((f - 975) / 12, 3);
  // cámara de arriba: rueda trasera de cerca -> auto entero
  const zt = Math.exp(lerp(Math.log(3.0), Math.log(0.66), smoother((f - 1093) / 50))) * (1 + 0.0012 * (f - 975));
  const sty = lerp(470, 960, open);
  const cxT = lerp(RW.x, CAR.x, smoother((f - 1093) / 50));
  const cyT = lerp(RW.y, 1150, smoother((f - 1093) / 50));
  const pT = (f >= 1048 ? 1 + 0.14 * easeOut((f - 1048) / 4) * (1 - 0.35 * smoother((f - 1052) / 30)) : 1) * (f >= 1068 ? 1 + 0.1 * easeOut((f - 1068) / 4) : 1);
  const camT: Cam = mod({x: cxT + 10 * Math.sin(f * 0.05), y: cyT + (960 - sty) / (zt * pT), z: zt * pT, r: 0.4 * Math.sin(f * 0.03)});
  // cámara de abajo: la yema del dedo
  const zb = 1.0 + 0.0016 * (f - 975);
  const pB = f >= 1010 ? 1 + 0.16 * easeOut((f - 1010) / 4) * (1 - 0.35 * smoother((f - 1014) / 30)) : 1;
  const camB: Cam = mod({x: 540 + 12 * Math.sin(f * 0.04 + 1), y: 960 - (1440 - 960) / (zb * pB), z: zb * pB, r: -0.4 * Math.sin(f * 0.03)});
  const dash: React.ReactNode[] = [];
  for (let i = 0; i < 10; i++) {
    const x = (((i * 320 - (f - 975) * 46) % 3200) + 3200) % 3200 - 1100;
    dash.push(<rect key={i} x={x} y={1470} width={170} height={22} rx={10} fill={WHITE} opacity={0.85} />);
  }
  const spin = -(f - 975) * 16;
  return (
    <g>
      <clipPath id="top9">
        <path d={`M-10,-10 L1090,-10 L1090,${sy - 70} L-10,${sy + 70} Z`} />
      </clipPath>
      <clipPath id="bot9">
        <path d={`M-10,${sy + 70} L1090,${sy - 70} L1090,1930 L-10,1930 Z`} />
      </clipPath>
      <g clipPath="url(#top9)">
        <g transform={`translate(${-1100 * slide} 0)`}>
          <ScreenRect fill="#9EB6C8" />
          <Layer cam={camT} p={0.5}>
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={((i * 520 - (f - 975) * 12) % 2600) - 800} y={820 - (i % 2) * 140} width={300} height={600} fill="#7F98AD" stroke={INK} strokeWidth={8} />
            ))}
          </Layer>
          <Layer cam={camT} p={1}>
            <rect x={-2000} y={1400} width={5000} height={1200} fill="#4A5059" />
            <line x1={-2000} y1={1400} x2={3000} y2={1400} stroke={INK} strokeWidth={12} />
            {dash}
            <rect x={-2000} y={1420} width={5000} height={60} fill={WATER} opacity={0.25} />
            <Car x={CAR.x} y={CAR.y} s={CAR.s} f={f} />
            <Tire x={RW.x} y={RW.y} r={112} spin={spin} f={f} />
            <Tire x={FW.x} y={FW.y} r={112} spin={spin} f={f + 9} />
            <Rain f={f} x0={-1200} y0={-600} w={3200} h={2400} n={140} seed={3} sw={7} len={80} />
          </Layer>
        </g>
      </g>
      {open < 0.999 && (
        <g clipPath="url(#bot9)">
          <g transform={`translate(${1100 * slide} 0)`}>
            <ScreenRect fill="#E2F4FF" />
            <Layer cam={camB} p={0.6}>
              {Array.from({length: 10}).map((_, i) => (
                <Drop key={i} x={rand(i, 81) * 1400 - 160} y={rand(i, 82) * 1600} s={1 + rand(i, 83)} o={0.5} />
              ))}
            </Layer>
            <Layer cam={camB} p={1}>
              <FingerPad x={540} y={960} s={1.25} f={f} />
              <Rain f={f} x0={-300} y0={300} w={1600} h={1400} n={30} seed={5} />
            </Layer>
          </g>
        </g>
      )}
      <path d={`M-20,${sy + 72} L1100,${sy - 72}`} stroke={INK} strokeWidth={40} />
      <path d={`M-20,${sy + 72} L1100,${sy - 72}`} stroke={YEL} strokeWidth={18} />
    </g>
  );
};

// =====================================================================================================
// 10 · 1156-1366 · El experimento de las bolitas (travelling de costado) + cronómetro
// =====================================================================================================
const STA = [
  {cx: 540, per: 36, wr: 0},
  {cx: 1740, per: 22, wr: 1},
];
const T10 = 1168;
const FX10: CamFx = {
  start: 1156,
  keys: [
    {f: 1156, x: 540, y: 1150, z: 1.2},
    {f: 1160, x: 560, y: 1110, z: 1.32, d: 26},
    {f: 1193, x: 1740, y: 1110, z: 1.32, d: 66},
    {f: 1280, x: 1140, y: 1080, z: 0.52},
    {f: 1284, x: 1140, y: 1040, z: 0.56, d: 50},
    {f: 1346, x: 1140, y: 760, z: 1.35},
    {f: 1349, x: 1140, y: 720, z: 1.45, d: 17},
  ],
  punches: [
    {f: 1263, a: 0.08},
    {f: 1346, a: 0.18},
  ],
  shakes: [{f: 1346, a: 36}],
  push: 0.0008,
};
const Station: React.FC<{f: number; i: number}> = ({f, i}) => {
  const S = STA[i];
  const g = Math.max(0, f - T10);
  const u = (g % S.per) / S.per;
  const moved = Math.min(10, Math.floor(g / S.per) + (u >= 0.6 ? 1 : 0));
  const done = moved >= 10;
  const A = {x: S.cx - 190, y: 1215};
  const B = {x: S.cx + 190, y: 1215};
  let hx: number;
  let hy: number;
  let carry = false;
  if (done) {
    hx = S.cx + 150;
    hy = 1150;
  } else if (u < 0.6) {
    const v = smoother(u / 0.6);
    hx = lerp(A.x, B.x, v);
    hy = lerp(A.y, B.y, v) - Math.sin(Math.PI * v) * 170;
    carry = true;
  } else {
    const v = smoother((u - 0.6) / 0.4);
    hx = lerp(B.x, A.x, v);
    hy = lerp(B.y, A.y, v) - Math.sin(Math.PI * v) * 90;
  }
  const win = f >= 1346;
  const s = 2.05;
  const y = 1560;
  const pose: Pose =
    win && i === 1
      ? {la: [160, 10 + 10 * Math.sin(f * 0.5)], ra: [160, 10 + 10 * Math.sin(f * 0.5 + 1)], ll: [7, 0], rl: [7, 0], tilt: 6}
      : {la: [20, 30], ra: reach(S.cx, y, s, 1, hx, hy, -1), ll: [7, 0], rl: [7, 0], tilt: i ? 4 : -4};
  const face = win ? (i === 1 ? 'happy' : 'wow') : i === 1 ? 'smile' : 'think';
  return (
    <g>
      <Stick x={S.cx} y={y} s={s} pose={pose} face={face} blink={blinkAt(f, 20 + i)} />
      <rect x={S.cx - 430} y={1290} width={860} height={420} fill="#F2B800" stroke={INK} strokeWidth={12} />
      <Bowl x={A.x} y={1200} n={10 - moved - (carry && !done ? 1 : 0)} seed={i} />
      <Bowl x={B.x} y={1200} n={moved} seed={i + 5} />
      {carry && !done && <Ball x={hx} y={hy + 6} c={moved} />}
      {/* insignia: mano lisa o arrugada */}
      <g transform={`translate(${S.cx + 310} 830)`}>
        <circle r={100} fill={WHITE} stroke={INK} strokeWidth={12} />
        <Hand x={0} y={46} s={0.3} wr={S.wr} arm={100} />
        {S.wr > 0 && <Drop x={58} y={-52} s={0.9} />}
      </g>
    </g>
  );
};
export const Scene10: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX10, f));
  const sw = f >= 1334 ? back((f - 1334) / 8, 2.4) : 0;
  return (
    <g>
      <ScreenRect fill={YEL} />
      <Layer cam={cam} p={0.4}>
        {Array.from({length: 30}).map((_, i) => (
          <circle key={i} cx={rand(i, 91) * 3200 - 700} cy={rand(i, 92) * 2400 - 200} r={14} fill={INK} opacity={0.1} />
        ))}
      </Layer>
      <Layer cam={cam} p={0.7}>
        <rect x={-1500} y={600} width={5000} height={22} fill={INK} />
        {[300, 900, 1500, 2100].map((x) => (
          <g key={x} transform={`translate(${x} 600)`}>
            <path d="M-14,-120 L14,-120 L14,-70 L52,-6 Q56,0 48,0 L-48,0 Q-56,0 -52,-6 L-14,-70 Z" fill={WHITE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <path d="M-34,-26 L34,-26 L46,-6 L-46,-6 Z" fill={WATER} />
          </g>
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-1500} y={1700} width={5000} height={1200} fill="#E0A800" />
        <Station f={f} i={0} />
        <Station f={f} i={1} />
        {sw > 0 && (
          <g transform={`translate(1140 640) scale(${sw})`}>
            <Stopwatch x={0} y={0} r={170} a={(f - T10) * 7} />
          </g>
        )}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 11 · 1366-1515 · Dos científicos discuten (paneo de uno a otro y zoom out lento)
// =====================================================================================================
const FX11: CamFx = {
  start: 1366,
  keys: [
    {f: 1366, x: 340, y: 980, z: 1.6},
    {f: 1376, x: 360, y: 960, z: 1.68, d: 22},
    {f: 1400, x: 740, y: 960, z: 1.6, d: 24},
    {f: 1448, x: 545, y: 1000, z: 0.9, d: 62},
  ],
  punches: [{f: 1421, a: 0.1}],
  push: 0.0006,
};
export const Scene11: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX11, f));
  const L = {x: 300, y: 1625, s: 2.2};
  const R = {x: 780, y: 1625, s: 2.2};
  const shakeL = f < 1421 ? Math.sin(f * 0.9) * 10 : 0;
  const shakeR = f >= 1421 && f < 1470 ? Math.sin(f * 0.9) * 10 : 0;
  const pl = {x: 460 + shakeL, y: 1300};
  const pr = {x: 620 + shakeR, y: 1300};
  const poseL: Pose = {la: [30, 40 + shakeL], ra: reach(L.x, L.y, L.s, 1, pl.x - 60, pl.y + 40, -1), ll: [7, 0], rl: [7, 0], tilt: 8, lean: 4};
  const poseR: Pose = {la: reach(R.x, R.y, R.s, -1, pr.x + 60, pr.y + 40, -1), ra: [30, 40 + shakeR], ll: [7, 0], rl: [7, 0], tilt: -8, lean: -4};
  const qs = f >= 1398 ? back((f - 1398) / 9, 2.2) : 0;
  const steam = (x: number, on: boolean) =>
    on
      ? [0, 1, 2].map((k) => (
          <path key={k} d={`M${x - 50 + k * 50},${830 - ((f * 3 + k * 20) % 60)} q12,-20 0,-40 q-12,-20 0,-40`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={0.7} />
        ))
      : null;
  return (
    <Lab cam={cam} fg={false}>
      {steam(L.x, f >= 1415 && f < 1470)}
      {steam(R.x, f >= 1440 && f < 1490)}
      <Stick x={L.x} y={L.y} s={L.s} coat glasses pose={poseL} face={f < 1421 ? 'wow' : 'think'} blink={blinkAt(f, 31)} talk={f < 1421 ? Math.abs(Math.sin(f * 0.9)) : 0} />
      <Stick x={R.x} y={R.y} s={R.s} coat pose={poseR} face={f >= 1421 && f < 1470 ? 'wow' : 'think'} blink={blinkAt(f, 32)} talk={f >= 1421 && f < 1470 ? Math.abs(Math.sin(f * 0.9)) : 0} />
      <Paper x={pl.x} y={pl.y} rot={-10} up />
      <Paper x={pr.x} y={pr.y} rot={10} up={false} />
      {qs > 0 && <Question x={540} y={690 + 18 * Math.sin(f * 0.08)} s={2.2 * qs} rot={8 * Math.sin(f * 0.06)} />}
    </Lab>
  );
};

// =====================================================================================================
// 12 · 1515-1830 · Cierre: el presentador señala el botón de seguir; El Club del Dato; zoom in a la foto -> bucle
// =====================================================================================================
const P12 = {x: 640, y: 1625, s: 2.3};
export const PH = {x0: 150, y0: 640, w: 200, h: 200 * (1920 / 1080)};
const PHC = {x: PH.x0 + PH.w / 2, y: PH.y0 + PH.h / 2};
const FX12: CamFx = {
  start: 1515,
  keys: [
    {f: 1515, x: 560, y: 1080, z: 0.98},
    {f: 1519, x: 600, y: 1040, z: 1.22, d: 24},
    {f: 1548, x: 640, y: 1000, z: 1.5},
    {f: 1552, x: 650, y: 1010, z: 1.56, d: 40},
    {f: 1594, x: 680, y: 1090, z: 1.14, d: 12},
    {f: 1610, x: 660, y: 1070, z: 1.24, d: 42},
    {f: 1654, x: 560, y: 1070, z: 0.95, d: 10, e: 'out'},
    {f: 1700, x: 540, y: 1000, z: 0.96, d: 60},
  ],
  punches: [{f: 1667, a: 0.1}],
  push: 0.0006,
};
const camS12 = (f: number) => camera(FX12, f);
export const Scene12: React.FC<SceneProps> = ({f, mod}) => {
  let cam = mod(camS12(f));
  if (f >= LOOP_HANDOFF) {
    const c0 = mod(camS12(LOOP_HANDOFF));
    const u = smoother((f - LOOP_HANDOFF) / (TOTAL - 1 - LOOP_HANDOFF));
    cam = {
      x: lerp(c0.x, PHC.x, u),
      y: lerp(c0.y, PHC.y, u),
      z: Math.exp(lerp(Math.log(c0.z), Math.log(1080 / PH.w), u)),
      r: lerp(c0.r, 0, u),
    };
  }
  const head = {x: P12.x, y: P12.y - 296 * P12.s};
  let pose: Pose = {la: [14, 10], ra: reach(P12.x, P12.y, P12.s, 1, 810, 650, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  let face: 'think' | 'smile' | 'happy' = 'happy';
  if (f < 1592) {
    pose = {la: [62, 58], ra: [62, 58], ll: [7, 0], rl: [7, 0], tilt: 6 * Math.sin(f * 0.08)};
    face = 'think';
  } else if (f < 1652) {
    pose = {la: [14, 10], ra: reach(P12.x, P12.y, P12.s, 1, head.x + 150, head.y + 10 + 8 * Math.sin(f * 0.4), -1), ll: [7, 0], rl: [7, 0], tilt: 10};
    face = 'smile';
  }
  const follow = f >= 1652 ? back((f - 1652) / 8, 2.6) : 0;
  const logo = f >= 1667 ? back((f - 1667) / 8, 2.2) : 0;
  const k = PH.w / 1080;
  const photo = (
    <g>
      <path d={`M${PHC.x},${PH.y0 - 60} L${PH.x0 + 30},${PH.y0} M${PHC.x},${PH.y0 - 60} L${PH.x0 + PH.w - 30},${PH.y0}`} stroke={INK} strokeWidth={6} />
      <circle cx={PHC.x} cy={PH.y0 - 60} r={9} fill={INK} />
      <rect x={PH.x0 - 16} y={PH.y0 - 16} width={PH.w + 32} height={PH.h + 32} rx={6} fill={INK} />
      <rect x={PH.x0 - 9} y={PH.y0 - 9} width={PH.w + 18} height={PH.h + 18} fill={YEL} />
      <clipPath id="photo12">
        <rect x={PH.x0} y={PH.y0} width={PH.w} height={PH.h} />
      </clipPath>
      <g clipPath="url(#photo12)">
        <g transform={`translate(${PH.x0} ${PH.y0}) scale(${k})`}>
          <Scene1World f={0} cam={CAM0} />
        </g>
      </g>
    </g>
  );
  return (
    <Lab cam={cam} wall={photo}>
      <Stick x={P12.x} y={P12.y} s={P12.s} coat glasses pose={pose} face={face} blink={blinkAt(f, 13)} talk={talkAt(f) * 0.5} />
      {follow > 0 && (
        <g transform={`translate(830 560) scale(${follow})`}>
          <circle r={70} fill={YEL2} stroke={INK} strokeWidth={12} />
          <path d="M0,-34 L0,34 M-34,0 L34,0" stroke={INK} strokeWidth={16} strokeLinecap="round" />
        </g>
      )}
      {logo > 0 && (
        <g transform={`translate(560 400) scale(${0.86 * logo}) rotate(${-3 + Math.sin(f * 0.05)})`}>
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
export const unusedB = {Arm, Drop, SKY, YEL2, Cam: null as unknown as Cam};
