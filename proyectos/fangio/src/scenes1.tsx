// Escenas 1-10: gancho, el campeón y el secuestro.
import React from 'react';
import {Cam, CamFx, Layer, bump, camera, clamp, lerp, rand, smoother, track} from './cam';
import {INK, WHITE, YEL, YEL2, Pose} from './draw';
import {SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {Person} from './person';
import {reachP} from './rig';
import {Plane} from './art';
import {
  Armchair, BigHand, Chandelier, ClassicCar, Facades, Fire, Lobby, Mountains, Newspaper, Palm, Pistol, PodiumSteps, QMark, RaceCar, SeaWall, Sun, Trophy,
  NIGHTC, RED, SUNSET, SUNSET2, TURQ, Pot,
} from './cuba';
import {Beard, Fangio, HelmetObj, MaleconSide, RaceWorld, Rebel, Scroll, Sky, TvOff, pose, slow} from './cast';

// =====================================================================================================
// 1 · 0-92 · el auto de carrera a toda velocidad por el Malecón; una mano apaga la imagen
// =====================================================================================================
const FX1: CamFx = {
  start: 0,
  keys: [
    {f: 0, x: 560, y: 1330, z: 1.18},
    {f: 1, x: 520, y: 1300, z: 1.34, d: 80},
  ],
  shakes: [{f: 82, a: 40}],
  push: 0.0006,
  drift: 18,
};
export const CAM0: Cam = camera(FX1, 0);
export const Scene1: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX1, f));
  // la cámara viaja con el auto: un leve sacudón por la velocidad
  const c = {...cam, y: cam.y + 3 * Math.sin(f * 2.1)};
  const hand = f >= 66 ? clamp((f - 66) / 14) : 0;
  const off = clamp((f - 82) / 9);
  return (
    <g>
      <TvOff u={off}>
        <RaceWorld g={f} cam={c} />
        {hand > 0 && <BigHand x={lerp(1500, 830, back(hand, 1.4))} y={lerp(1300, 1080, hand)} s={1.5} rot={-14} />}
      </TvOff>
      {off > 0.9 && <circle cx={540} cy={960} r={14 * (1 - (off - 0.9) * 8)} fill={WHITE} />}
    </g>
  );
};

// =====================================================================================================
// 2 · 92-162 · la silueta de Fangio bajo un foco, con un signo de pregunta
// =====================================================================================================
const FX2: CamFx = {
  start: 92,
  keys: [
    {f: 92, x: 540, y: 1100, z: 0.95},
    {f: 93, x: 540, y: 1060, z: 1.05, d: 40},
    {f: 136, x: 600, y: 900, z: 1.3, d: 8, e: 'out'},
  ],
  shakes: [{f: 92, a: 34}],
  punches: [{f: 114, a: 0.08}, {f: 136, a: 0.14}],
  push: 0.0008,
};
export const Spot: React.FC<{x: number; y: number; w?: number; o?: number; color?: string}> = ({x, y, w = 420, o = 0.35, color = YEL2}) => (
  <g opacity={o}>
    <path d={`M${x - 60},-300 L${x + 60},-300 L${x + w},${y} L${x - w},${y} Z`} fill={color} />
    <ellipse cx={x} cy={y} rx={w} ry={70} fill={color} />
  </g>
);
export const Scene2: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX2, f));
  const q = f >= 100 ? back((f - 100) / 9, 2.4) : 0;
  const lit = clamp((f - 92) / 6);
  return (
    <g>
      <ScreenRect fill="#0E1020" />
      <Layer cam={cam} p={0.5}>
        <Spot x={540} y={1760} w={460} o={0.28 * lit} />
      </Layer>
      <Layer cam={cam} p={1}>
        <g filter="url(#silh)">
          <Fangio x={540} y={1760} s={2.5} pose={pose({la: [14, 12], ra: [14, 12], ll: [5, 0], rl: [5, 0], tilt: 3 * Math.sin(f * 0.05)})} />
        </g>
        {q > 0 && <QMark x={800} y={760 + 10 * Math.sin(f * 0.15)} s={q * 1.1} />}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 3 · 162-280 · el casco bajo el foco; «es cómo terminó»: dos siluetas se dan la mano
// =====================================================================================================
const FX3: CamFx = {
  start: 162,
  keys: [
    {f: 162, x: 540, y: 980, z: 1.0},
    {f: 167, x: 560, y: 900, z: 1.25, d: 60},
    {f: 238, x: 540, y: 1000, z: 0.95, d: 0},
    {f: 239, x: 540, y: 980, z: 1.1, d: 30},
    {f: 253, x: 540, y: 900, z: 1.5, d: 10, e: 'out'},
  ],
  punches: [{f: 174, a: 0.1}, {f: 212, a: 0.12}, {f: 253, a: 0.12}],
  shakes: [{f: 212, a: 22}],
  push: 0.0008,
};
export const Scene3: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX3, f));
  if (f < 238) {
    return (
      <g>
        <ScreenRect fill="#0E1020" />
        <Layer cam={cam} p={0.5}>
          <Spot x={540} y={1500} w={380} o={0.3} />
        </Layer>
        <Layer cam={cam} p={1}>
          <rect x={340} y={930} width={400} height={800} fill="#2B2F3A" stroke={INK} strokeWidth={10} />
          <rect x={310} y={910} width={460} height={40} fill="#3A4466" stroke={INK} strokeWidth={8} />
          <HelmetObj x={540} y={860 + 8 * Math.sin(f * 0.08)} s={1.4} rot={-6 + 3 * Math.sin(f * 0.04)} />
        </Layer>
        <Layer cam={cam} p={1.3}>
          {Array.from({length: 10}).map((_, i) => (
            <circle key={i} cx={(rand(i, 3) * 1300 + f * 1.5) % 1300 - 100} cy={rand(i, 4) * 1900} r={4 + rand(i, 5) * 6} fill={YEL2} opacity={0.4} />
          ))}
        </Layer>
      </g>
    );
  }
  // apretón de manos en sombra, con luz cálida detrás
  const A = {x: 380, y: 1700, s: 2.1};
  const B = {x: 700, y: 1700, s: 2.1};
  const hx = 540;
  const hy = A.y - 150 * A.s + 6 * Math.sin(f * 0.6);
  return (
    <g>
      <ScreenRect fill={SUNSET} />
      <Layer cam={cam} p={0.4}>
        <Sun x={540} y={1100} r={300} color={SUNSET2} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1690} width={2400} height={600} fill={INK} />
        <g filter="url(#silh)">
          <Fangio x={A.x} y={A.y} s={A.s} pose={{la: [10, 8], ra: reachP(A.x, A.y, A.s, 1, hx, hy, -1), ll: [6, 0], rl: [6, 0]}} />
          <Rebel x={B.x} y={B.y} s={B.s} pose={{la: reachP(B.x, B.y, B.s, -1, hx, hy, -1), ra: [10, 8], ll: [6, 0], rl: [6, 0]}} />
        </g>
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 4 · 280-437 · Juan Manuel Fangio, de Balcarce; corte a las cinco copas
// =====================================================================================================
const CUPS = [359, 369, 379, 389, 399];
const FX4: CamFx = {
  start: 280,
  keys: [
    {f: 280, x: 540, y: 900, z: 1.0},
    {f: 282, x: 540, y: 1100, z: 1.25, d: 50},
    {f: 291, x: 540, y: 1200, z: 1.6, d: 10, e: 'out'},
    {f: 339, x: 180, y: 980, z: 1.3, d: 0},
    {f: 340, x: 300, y: 980, z: 1.25, d: 20},
    {f: 359, x: 900, y: 960, z: 1.2, d: 50, e: 'inout'},
    {f: 408, x: 540, y: 1000, z: 0.78, d: 16, e: 'out'},
  ],
  punches: [{f: 291, a: 0.1}, {f: 314, a: 0.08}, {f: 408, a: 0.12}],
  push: 0.0008,
};
export const Scene4: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX4, f));
  if (f < 339) {
    const P = {x: 540, y: 1720, s: 2.3};
    return (
      <g>
        <Sky />
        <Layer cam={cam} p={0.3}>
          <Sun x={860} y={380} r={90} />
        </Layer>
        <Layer cam={cam} p={0.55}>
          <path d="M-600,1180 Q0,1060 600,1160 Q1100,1240 1700,1120 L1700,2200 L-600,2200 Z" fill="#8EDB6A" stroke={INK} strokeWidth={10} />
          {/* molino de campo */}
          <g transform="translate(150 1180)">
            <path d="M-40,0 L0,-420 L40,0" fill="none" stroke={INK} strokeWidth={10} />
            <g transform={`translate(0 -420) rotate(${f * 4})`}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path key={i} transform={`rotate(${i * 60})`} d="M0,0 L-14,-120 L14,-120 Z" fill={WHITE} stroke={INK} strokeWidth={5} />
              ))}
            </g>
          </g>
        </Layer>
        <Layer cam={cam} p={1}>
          <rect x={-600} y={1700} width={2400} height={500} fill="#6FBF55" stroke={INK} strokeWidth={10} />
          <Fangio x={P.x} y={P.y} s={P.s} face="smile" blink={blinkAt(f, 4)} pose={pose({la: [14, 10], ra: [22, 30], tilt: 2 * Math.sin(f * 0.07)})} />
        </Layer>
      </g>
    );
  }
  // las cinco copas en un estante (paneo)
  return (
    <g>
      <ScreenRect fill={INK} />
      <Layer cam={cam} p={0.5}>
        {Array.from({length: 7}).map((_, i) => (
          <path key={i} d={`M${-200 + i * 260},-200 L${-120 + i * 260},2200`} stroke={YEL} strokeWidth={60} opacity={0.06} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-300} y={1280} width={1700} height={60} fill="#7A4A26" stroke={INK} strokeWidth={10} />
        <rect x={-300} y={1340} width={1700} height={700} fill="#1A1D24" />
        {CUPS.map((a, i) => {
          const u = f >= a ? back((f - a) / 7, 2.2) : 0;
          const gl = f >= a ? clamp(1 - (f - a - 4) / 14) : 0;
          return u > 0 ? <Trophy key={i} x={60 + i * 240} y={1282} s={0.85 * u} glint={gl} /> : null;
        })}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 5 · 437-640 · 1957: gana en Cuba (bandera a cuadros) y Batista le entrega la copa en el podio frente al mar
// =====================================================================================================
const FX5: CamFx = {
  start: 437,
  keys: [
    {f: 437, x: 540, y: 1300, z: 1.1},
    {f: 438, x: 540, y: 1300, z: 1.2, d: 50},
    {f: 532, x: 620, y: 860, z: 1.9, d: 0},
    {f: 533, x: 640, y: 820, z: 1.75, d: 18},
    {f: 552, x: 860, y: 1100, z: 1.9, d: 10, e: 'out'},
    {f: 595, x: 680, y: 960, z: 1.5, d: 12, e: 'out'},
    {f: 620, x: 540, y: 1000, z: 0.82, d: 20, e: 'inout'},
  ],
  punches: [{f: 442, a: 0.1}, {f: 581, a: 0.1}, {f: 604, a: 0.1}],
  push: 0.0007,
};
const smooth01 = (u: number) => smoother(u);
const Checkered: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => {
  const sq: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) {
      const w = (k: number) => Math.sin(f * 0.6 - k * 0.7) * 10 * (k / 6);
      sq.push(<rect key={`${r}_${c}`} x={c * 40} y={-560 + r * 40 + w(c)} width={40} height={40} fill={(r + c) % 2 ? INK : WHITE} />);
    }
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f * 0.4) * 22})`}>
      <line x1={0} y1={0} x2={0} y2={-580} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      {sq}
      <rect x={0} y={-560} width={240} height={160} fill="none" stroke={INK} strokeWidth={6} />
    </g>
  );
};
export const Scene5: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX5, f));
  if (f < 532) {
    const g = f - 437;
    return (
      <MaleconSide cam={{...cam, x: cam.x}} scroll={g * 40 + 900} f={f} crowd fore={<Checkered x={880} y={1900} s={1.3} f={f} />}>
        <RaceCar x={lerp(-300, 560, clamp(g / 30))} y={1600} s={1.05} f={f} color={RED} />
      </MaleconSide>
    );
  }
  const P = {x: 540, y: 1312, s: 1.5};
  const B = {x: 900, y: 1600, s: 1.5};
  const give = smooth01((f - 596) / 10);
  const lift = f >= 620 ? smooth01((f - 620) / 8) : 0;
  const c0 = {x: B.x - 150, y: B.y - 175 * B.s};
  const c1 = {x: P.x + 150, y: P.y - 175 * P.s};
  const c2 = {x: P.x + 70, y: P.y - 385 * P.s};
  const cupX = lerp(lerp(c0.x, c1.x, give), c2.x, lift);
  const cupY = lerp(lerp(c0.y, c1.y, give), c2.y, lift);
  const fr = give > 0.7 ? reachP(P.x, P.y, P.s, 1, cupX, cupY, lift > 0.3 ? -1 : 1) : ([20, 30] as [number, number]);
  const br = give < 1 ? reachP(B.x, B.y, B.s, -1, cupX, cupY, 1) : ([14, 10] as [number, number]);
  return (
    <g>
      <Sky />
      <Layer cam={cam} p={0.3}>
        <Sun x={180} y={500} r={100} />
        <rect x={-600} y={900} width={2400} height={400} fill={TURQ} />
      </Layer>
      <Layer cam={cam} p={0.6}>
        <SeaWall x0={-800} x1={2000} y={1300} f={f} />
        {Array.from({length: 18}).map((_, i) => (
          <g key={i} transform={`translate(${-200 + i * 90} ${1420 + (i % 2) * 30 - 6 * Math.abs(Math.sin(f * 0.35 + i))})`}>
            <rect x={-24} y={-110} width={48} height={80} rx={12} fill={['#F4A261', '#2EC4C9', '#E76F51', '#FFD21F', '#9B5DE5'][i % 5]} stroke={INK} strokeWidth={6} />
            <circle cx={0} cy={-140} r={28} fill={WHITE} stroke={INK} strokeWidth={6} />
          </g>
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1600} width={2400} height={600} fill="#E9D8A6" stroke={INK} strokeWidth={10} />
        <PodiumSteps x={540} y={1620} s={1.4} />
        <Fangio
          x={P.x}
          y={P.y}
          s={P.s}
          face={lift > 0 ? 'happy' : 'smile'}
          blink={blinkAt(f, 7)}
          pose={{la: lift > 0 ? [lerp(14, 150, lift), 10] : [14, 10], ra: fr, ll: [6, 0], rl: [6, 0], tilt: lift * -4}}
        />
        <Person x={B.x} y={B.y} s={B.s} outfit="suit" hair="slick" sunglasses mustache face="normal" pose={{la: br, ra: [10, 8], ll: [5, 0], rl: [5, 0]}} />
        <Trophy x={cupX} y={cupY + 40} s={0.6} glint={lift} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 6 · 640-736 · al año siguiente vuelve a La Habana: el avión y el Malecón lleno
// =====================================================================================================
const FX6: CamFx = {
  start: 640,
  keys: [
    {f: 640, x: 540, y: 600, z: 1.1},
    {f: 642, x: 600, y: 640, z: 1.2, d: 30},
    {f: 686, x: 540, y: 1250, z: 0.9, d: 20, e: 'inout'},
    {f: 719, x: 540, y: 1300, z: 1.15, d: 12, e: 'out'},
  ],
  punches: [{f: 686, a: 0.1}, {f: 719, a: 0.08}],
  push: 0.0008,
};
export const Scene6: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX6, f));
  const g = f - 640;
  return (
    <MaleconSide cam={cam} scroll={g * 14} f={f} crowd>
      <Layer cam={cam} p={0}>
        <g />
      </Layer>
      <g transform={`translate(${lerp(-300, 1400, g / 90)} ${lerp(420, 300, g / 90)})`}>
        <Plane x={0} y={0} s={1.1} rot={-6} />
      </g>
      <ClassicCar x={(200 + g * 12) % 1600 - 300} y={1460} s={0.6} f={f} color="#F4A261" people={2} />
      <RaceCar x={(900 + g * 34) % 1800 - 400} y={1640} s={0.8} f={f} color="#2E86DE" />
      <RaceCar x={(300 + g * 30) % 1800 - 400} y={1700} s={0.8} f={f} color={RED} />
    </MaleconSide>
  );
};

// =====================================================================================================
// 7 · 736-908 · Cuba en guerra: montañas de noche, fogatas y rebeldes; corte a Batista
// =====================================================================================================
const FX7: CamFx = {
  start: 736,
  keys: [
    {f: 736, x: 540, y: 700, z: 1.0},
    {f: 737, x: 540, y: 760, z: 1.1, d: 40},
    {f: 799, x: 540, y: 1200, z: 1.0, d: 24, e: 'inout'},
    {f: 827, x: 420, y: 1250, z: 1.35, d: 14, e: 'out'},
    {f: 844, x: 820, y: 1250, z: 1.7, d: 10, e: 'out'},
    {f: 879, x: 540, y: 820, z: 1.4, d: 0},
    {f: 880, x: 540, y: 760, z: 1.7, d: 26},
  ],
  punches: [{f: 771, a: 0.12}, {f: 844, a: 0.1}, {f: 887, a: 0.12}],
  shakes: [{f: 771, a: 26}],
  push: 0.0008,
};
export const Scene7: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX7, f));
  if (f >= 879) {
    const P = {x: 540, y: 1800, s: 2.4};
    return (
      <g>
        <ScreenRect fill="#5A1414" />
        <Layer cam={cam} p={0.4}>
          {Array.from({length: 12}).map((_, i) => (
            <path key={i} d={`M540,900 L${540 + 1600 * Math.cos(i * 0.52 + f * 0.01)},${900 + 1600 * Math.sin(i * 0.52 + f * 0.01)} L${540 + 1600 * Math.cos(i * 0.52 + 0.2 + f * 0.01)},${900 + 1600 * Math.sin(i * 0.52 + 0.2 + f * 0.01)} Z`} fill={RED} opacity={0.35} />
          ))}
        </Layer>
        <Layer cam={cam} p={1}>
          <Person x={P.x} y={P.y} s={P.s} outfit="suit" hair="slick" sunglasses mustache face="frown" pose={pose({la: [20, 30], ra: [20, 30]})} />
        </Layer>
      </g>
    );
  }
  const rebels = [
    {x: 230, k: 0, fl: false},
    {x: 420, k: 1, fl: false},
    {x: 820, k: 2, fl: true},
  ];
  const war = f >= 771 ? clamp((f - 771) / 6) : 0;
  return (
    <g>
      <Sky night />
      <Layer cam={cam} p={0.15}>
        <circle cx={820} cy={340} r={80} fill="#FFF6C8" stroke={INK} strokeWidth={8} />
      </Layer>
      <Layer cam={cam} p={0.35}>
        <Mountains y={1150} color="#22325A" seed={4} h={700} />
        {war > 0 && [0, 1, 2].map((i) => <circle key={i} cx={200 + i * 340} cy={1000 - (i % 2) * 120} r={40 + 20 * Math.sin(f * 0.5 + i)} fill={SUNSET} opacity={0.25 * war} />)}
      </Layer>
      <Layer cam={cam} p={0.6}>
        <Mountains y={1380} color="#1B2A4A" seed={7} h={500} />
        <Fire x={160} y={1180} s={0.5} f={f} />
        <Fire x={900} y={1220} s={0.45} f={f + 7} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1600} width={2400} height={700} fill="#13203A" stroke={INK} strokeWidth={10} />
        <Fire x={620} y={1620} s={1} f={f} />
        {rebels.map((r, i) => (
          <Rebel key={i} k={r.k} x={r.x} y={1640} s={1.25} flip={r.fl} face={i === 1 ? 'normal' : 'think'} blink={blinkAt(f, i * 5)} pose={pose({la: [20, 30], ra: [30, 60], tilt: 3 * Math.sin(f * 0.06 + i)})} />
        ))}
        {f >= 840 && (
          <g>
            <Person x={980} y={1660} s={1.45} outfit="shirt" color="#5B6B3A" hair="young" cap flip face="normal" pose={pose({la: [30, 40], ra: [40, 50]})} />
            <Beard x={980} y={1660} s={1.45} />
          </g>
        )}
      </Layer>
      <Layer cam={cam} p={1.3}>
        <path d="M-400,2000 Q-100,1760 200,1880 Q420,1960 600,2100 L-400,2200 Z" fill="#0B1428" />
        <Palm x={-80} y={2060} s={1.2} f={f} lean={5} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 8 · 908-1097 · la noche del 23 de febrero, el lobby del Hotel Lincoln: el joven se acerca (cámara lenta)
// =====================================================================================================
const FX8: CamFx = {
  start: 908,
  keys: [
    {f: 908, x: 540, y: 700, z: 1.0},
    {f: 909, x: 540, y: 760, z: 1.12, d: 50},
    {f: 968, x: 540, y: 980, z: 0.85, d: 0},
    {f: 969, x: 500, y: 1250, z: 1.1, d: 40},
    {f: 1020, x: 700, y: 1250, z: 1.15, d: 24, e: 'inout'},
    {f: 1053, x: 420, y: 1300, z: 2.3, d: 6, e: 'out'},
    {f: 1075, x: 560, y: 1420, z: 1.8, d: 8, e: 'out'},
  ],
  punches: [{f: 931, a: 0.1}, {f: 978, a: 0.08}, {f: 1053, a: 0.16}, {f: 1075, a: 0.1}],
  push: 0.0006,
};
export const Scene8: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX8, f));
  if (f < 968) {
    return (
      <g>
        <Sky night />
        <Layer cam={cam} p={0.2}>
          <circle cx={800} cy={360} r={90} fill="#FFF6C8" stroke={INK} strokeWidth={8} />
        </Layer>
        <Layer cam={cam} p={0.6}>
          <Facades x={-500} y={1500} n={8} seed={3} night w={320} />
        </Layer>
        <Layer cam={cam} p={1}>
          {/* el hotel: fachada elegante con marquesina, sin letras */}
          <rect x={140} y={500} width={800} height={1100} fill="#E9D8A6" stroke={INK} strokeWidth={12} />
          {Array.from({length: 15}).map((_, i) => (
            <rect key={i} x={200 + (i % 5) * 148} y={560 + Math.floor(i / 5) * 230} width={90} height={150} rx={8} fill={rand(i, 8) < 0.55 ? YEL2 : NIGHTC} stroke={INK} strokeWidth={7} />
          ))}
          <path d="M240,1290 L840,1290 L800,1360 L280,1360 Z" fill={RED} stroke={INK} strokeWidth={9} />
          <rect x={440} y={1360} width={200} height={240} fill={YEL2} stroke={INK} strokeWidth={9} />
          <rect x={-600} y={1600} width={2400} height={600} fill="#2B2F3A" stroke={INK} strokeWidth={10} />
          <Palm x={60} y={1620} s={0.9} f={f} lean={6} />
          <Palm x={1020} y={1620} s={0.9} f={f} lean={-6} />
        </Layer>
      </g>
    );
  }
  // cámara lenta mientras entra el joven
  const g = slow(f, 1020, 1060, 0.35);
  const F = {x: 400, y: 1640, s: 1.5};
  const Y = {x: lerp(1250, 690, clamp((g - 1000) / 50)), y: 1660, s: 1.5};
  const walk = g < 1050 ? Math.sin(g * 0.5) : 0;
  const gun = f >= 1072 ? clamp((f - 1072) / 6) : 0;
  const gh = {x: Y.x - 130, y: Y.y - 150 * Y.s};
  return (
    <g>
      <Lobby f={f} />
      <Layer cam={cam} p={0.85}>
        <Chandelier x={540} y={260} s={1.1} f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <Pot x={-40} y={1660} s={1.3} f={f} />
        <Armchair x={-40} y={1660} s={1.1} flip />
        <Person x={170} y={1660} s={1.3} outfit="suit" hair="gray" face="smile" talk={f < 1020 ? talkAt(f) : 0} pose={pose({la: [20, 30], ra: [40, 60]})} />
        <Fangio
          x={F.x}
          y={F.y}
          s={F.s}
          face={f >= 1053 ? 'wow' : 'smile'}
          look={f >= 1040 ? 1 : 0}
          blink={f < 1040 && blinkAt(f, 2)}
          pose={pose({la: [16, 12], ra: [30, 50], tilt: f >= 1053 ? -4 : 2 * Math.sin(f * 0.08)})}
        />
        {/* el joven, de chaqueta de cuero más oscura */}
        <Person
          x={Y.x}
          y={Y.y}
          s={Y.s}
          outfit="leather"
          color="#3E2A1E"
          hair="young"
          flip
          face="frown"
          pose={{la: gun > 0 ? reachP(Y.x, Y.y, Y.s, -1, gh.x, gh.y, 1, true) : [10 + 18 * walk, 10], ra: [10 - 18 * walk, 10], ll: [8 + 20 * walk, 0], rl: [8 - 20 * walk, 0]}}
        />
        {gun > 0 && (
          <g transform={`translate(${gh.x} ${gh.y}) scale(-1 1)`}>
            <Pistol x={0} y={0} s={1.2 * gun} />
          </g>
        )}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 9 · 1097-1159 · «Juan, me va a tener que acompañar» (primer plano) y el auto que sale
// =====================================================================================================
const FX9: CamFx = {
  start: 1097,
  keys: [
    {f: 1097, x: 540, y: 760, z: 1.4},
    {f: 1098, x: 560, y: 740, z: 1.65, d: 36},
    {f: 1133, x: 420, y: 720, z: 1.9, d: 8, e: 'out'},
  ],
  punches: [{f: 1097, a: 0.08}, {f: 1133, a: 0.12}],
  push: 0.0008,
};
export const Scene9: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX9, f));
  return (
    <g>
      <Lobby f={f} />
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1100} width={2400} height={1200} fill={INK} opacity={0.35} />
        <Fangio x={400} y={1540} s={2.2} face="wow" look={1} blink={blinkAt(f, 9)} pose={pose({la: [14, 10], ra: [14, 10]})} noLegs />
        <Person x={760} y={1580} s={2.2} outfit="leather" color="#3E2A1E" hair="young" flip face="normal" talk={talkAt(f)} pose={pose({la: [14, 10], ra: [14, 10], tilt: -8})} noLegs />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 10 · 1159-1261 · el auto se aleja de noche; los diarios del mundo giran con la foto de Fangio
// =====================================================================================================
const FX10: CamFx = {
  start: 1159,
  keys: [
    {f: 1159, x: 540, y: 1200, z: 1.2},
    {f: 1160, x: 700, y: 1200, z: 1.1, d: 36},
    {f: 1196, x: 540, y: 960, z: 1.6, d: 0},
    {f: 1197, x: 540, y: 960, z: 0.75, d: 40, e: 'out'},
  ],
  punches: [{f: 1178, a: 0.08}, {f: 1217, a: 0.08}, {f: 1240, a: 0.14}],
  push: 0.0006,
};
export const Scene10: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX10, f));
  if (f < 1196) {
    const g = f - 1159;
    return (
      <g>
        <Sky night />
        <Layer cam={cam} p={0.5}>
          <Scroll off={g * 6} period={2560}>
            <Facades x={-300} y={1400} n={8} seed={5} night w={320} />
          </Scroll>
        </Layer>
        <Layer cam={cam} p={1}>
          <rect x={-600} y={1400} width={2400} height={800} fill="#2B2F3A" stroke={INK} strokeWidth={10} />
          <ClassicCar x={lerp(300, 1300, (g / 37) ** 1.6)} y={1560} s={0.85} f={f} color="#1B2A4A" roof="#3A4466" people={2} />
          <path d={`M${lerp(300, 1300, (g / 37) ** 1.6) + 330},1520 l500,-60 l0,140 Z`} fill={YEL2} opacity={0.25} />
        </Layer>
      </g>
    );
  }
  const g = f - 1196;
  const papers = Array.from({length: 9}).map((_, i) => {
    const a = i * 5;
    const u = g >= a ? clamp((g - a) / 14) : 0;
    const ang = i * 2.39;
    const rad = i === 0 ? 0 : 280 + (i % 3) * 170;
    return {u, x: 540 + Math.cos(ang) * rad, y: 900 + Math.sin(ang) * rad * 1.3, rot: (1 - u) * 720 + (rand(i, 3) - 0.5) * 30, seed: i};
  });
  return (
    <g>
      <ScreenRect fill={YEL} />
      <Layer cam={cam} p={0.4}>
        <g transform={`translate(540 900) rotate(${f * 0.6})`} opacity={0.25}>
          {Array.from({length: 14}).map((_, i) => (
            <path key={i} d="M0,0 L-160,-1800 L160,-1800 Z" fill={WHITE} transform={`rotate(${(i * 360) / 14})`} />
          ))}
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        {papers
          .slice()
          .reverse()
          .map((p, i) => (p.u > 0 ? <Newspaper key={i} x={p.x} y={p.y} s={0.75 * back(p.u, 1.6)} rot={p.rot} seed={p.seed} /> : null))}
      </Layer>
    </g>
  );
};

export const unused1 = {bump, track, Mountains, Pistol, Palm, SUNSET, YEL, WHITE, Rebel, ClassicCar, Pose: null as unknown as Pose};
