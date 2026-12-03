import React from 'react';
import {Cam, CamFx, Layer, bump, camera, clamp, lerp, rand, smoother, track} from './cam';
import {INK, Stick, WHITE, YEL, Pose, SKY} from './draw';
import {Lab, SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {BigFinger, Brain, Cross, DoctorExtras, Drop, Hand, HandProps, Loupe, Plug, SEPIA_BG, Tiles, Tub, WATER, fingerTip} from './art';
import {reach} from './rig';

// =====================================================================================================
// 1 · 0-70 · Dedos arrugados saliendo de la bañera (plano detalle)
// =====================================================================================================
const FX1: CamFx = {
  start: 0,
  keys: [
    {f: 0, x: 540, y: 760, z: 1.75},
    {f: 38, x: 560, y: 900, z: 1.05},
    {f: 52, x: 540, y: 880, z: 1.16, d: 18},
  ],
  push: 0.0016,
};
export const CAM0 = camera(FX1, 0);
export const HAND1: HandProps = {x: 540, y: 1010, s: 1.5, wr: 1, wiggle: 1};
export const Scene1World: React.FC<{f: number; cam: Cam}> = ({f, cam}) => {
  const g = Math.max(0, f);
  const h = {...HAND1, y: HAND1.y + 10 * Math.sin(g * 0.06), f: g};
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    const tip = fingerTip(i, h);
    const per = 26 + i * 3;
    const u = ((g + i * 9) % per) / per;
    const yy = tip.y + 50 + u * u * 520;
    drops.push(<Drop key={i} x={tip.x} y={yy} s={0.9} o={yy > 1240 ? 0 : 1} />);
  }
  return (
    <g>
      <Layer cam={cam} p={0.45}>
        <Tiles />
      </Layer>
      <Layer cam={cam} p={1}>
        <Tub f={g} y={1250} />
        <g>
          <Hand {...h} />
        </g>
        {drops}
        {/* agua tapando la muñeca */}
        <path
          d={`M-300,1262 ${Array.from({length: 44}, (_, k) => `L${-300 + k * 40},${1262 + 10 * Math.sin((-300 + k * 40) * 0.012 + g * 0.08)}`).join(' ')} L1400,1480 L-300,1480 Z`}
          fill={WATER}
          opacity={0.9}
        />
      </Layer>
      <Layer cam={cam} p={1.3}>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={[90, 990, 1060][i] + 8 * Math.sin(g * 0.05 + i)} cy={[1330, 1300, 1420][i]} r={[60, 44, 70][i]} fill={WHITE} stroke={INK} strokeWidth={8} />
        ))}
      </Layer>
    </g>
  );
};
export const Scene1: React.FC<SceneProps> = ({f, mod}) => <Scene1World f={f} cam={mod(camera(FX1, f))} />;

// =====================================================================================================
// 2 · 70-128 · El cerebro pícaro con el control remoto
// =====================================================================================================
const FX2: CamFx = {
  start: 70,
  keys: [
    {f: 70, x: 540, y: 900, z: 0.98},
    {f: 76, x: 600, y: 860, z: 1.2, d: 22},
  ],
  punches: [{f: 101, a: 0.26}],
  shakes: [{f: 101, a: 34}],
  push: 0.0014,
};
export const Scene2: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX2, f));
  const press = bump(f, 97, 109);
  const rings: React.ReactNode[] = [];
  for (let k = 0; k < 3; k++) {
    const u = (f - 101 - k * 5) / 22;
    if (u < 0 || u > 1) continue;
    rings.push(
      <path key={k} d={`M${-60 - u * 160},${-u * 220} Q0,${-80 - u * 300} ${60 + u * 160},${-u * 220}`} transform="translate(930 1060) rotate(30)" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" opacity={1 - u} />,
    );
  }
  return (
    <g>
      <ScreenRect fill={YEL} />
      <Layer cam={cam} p={0.35}>
        <g transform={`translate(540 900) rotate(${f * 0.6})`} opacity={0.3}>
          {Array.from({length: 14}).map((_, i) => (
            <path key={i} d="M0,0 L-170,-1900 L170,-1900 Z" fill={WHITE} transform={`rotate(${(i * 360) / 14})`} />
          ))}
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <Brain x={540} y={820} s={1.55} f={f} press={press} blink={f >= 84 && f < 96} />
        {rings}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 3 · 128-188 · El presentador con la lupa, intrigado (zoom lento hacia la lupa)
// =====================================================================================================
const P3 = {x: 540, y: 1625, s: 2.3};
const LENS3 = {x: 600, y: 920};
const FX3: CamFx = {
  start: 128,
  keys: [
    {f: 128, x: 540, y: 1060, z: 0.96},
    {f: 134, x: LENS3.x, y: LENS3.y + 60, z: 1.75, d: 54},
  ],
  punches: [{f: 158, a: 0.12}],
  push: 0.001,
};
export const Scene3: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX3, f));
  const rot = -32 + 4 * Math.sin(f * 0.07);
  const ls = 0.86;
  const t = (rot * Math.PI) / 180;
  const hx = LENS3.x + (-Math.sin(t) * 200) * ls;
  const hy = LENS3.y + Math.cos(t) * 200 * ls;
  const pose: Pose = {la: [14, 10], ra: reach(P3.x, P3.y, P3.s, 1, hx, hy, -1), ll: [7, 0], rl: [7, 0], tilt: 6};
  return (
    <Lab cam={cam}>
      <Stick x={P3.x} y={P3.y} s={P3.s} coat glasses pose={pose} face="think" blink={blinkAt(f, 5)} talk={talkAt(f) * 0.6} />
      <Loupe x={LENS3.x} y={LENS3.y} s={ls} rot={rot} glint={bump(f, 150, 170)}>
        <g transform="scale(1.6)">
          <circle cx={-6} cy={-4} r={20} fill={INK} />
          <circle cx={2} cy={-11} r={6} fill={WHITE} />
        </g>
      </Loupe>
    </Lab>
  );
};

// =====================================================================================================
// 4 · 188-302 · «Como una esponja»: el dedo se infla; cruz de falso
// =====================================================================================================
const FX4: CamFx = {
  start: 188,
  keys: [
    {f: 188, x: 540, y: 640, z: 1.35},
    {f: 223, x: 540, y: 820, z: 1.0, d: 16},
    {f: 256, x: 540, y: 760, z: 0.86, d: 12, e: 'out'},
    {f: 282, x: 540, y: 820, z: 0.9, d: 10},
  ],
  punches: [
    {f: 256, a: 0.12},
    {f: 289, a: 0.18},
  ],
  shakes: [{f: 289, a: 62}],
  push: 0.0012,
};
export const target4 = () => ({x: 540, y: 560});
export const Scene4: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX4, f));
  const puff = smoother((f - 226) / 44);
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const t0 = 222 + i * 3.2;
    const u = (f - t0) / 22;
    if (u < 0 || u > 1) continue;
    const a = (i / 12) * Math.PI * 2;
    const R = lerp(620, 150, smoother(u));
    drops.push(<Drop key={i} x={540 + Math.cos(a) * R} y={760 + Math.sin(a) * R * 1.3} s={1.4} o={1 - smoother((u - 0.75) / 0.25)} />);
  }
  const x = f >= 288 ? back((f - 288) / 7, 2.2) : 0;
  return (
    <g>
      <ScreenRect fill={SKY} />
      <Layer cam={cam} p={0.4}>
        {Array.from({length: 9}).map((_, i) => (
          <circle key={i} cx={rand(i, 51) * 1300 - 100} cy={rand(i, 52) * 2200 - 100} r={80 + rand(i, 53) * 140} fill={WHITE} opacity={0.6} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <BigFinger x={540} y={1300} s={1} puff={puff} f={f} />
        {drops}
        {x > 0 && <Cross x={540} y={820} s={x} />}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 5 · 302-524 · Consultorio de los años 30 (sepia): cuatro dedos arrugados y uno liso; el nervio desenchufado
// =====================================================================================================
export const HAND5: HandProps = {x: 800, y: 1160, s: 0.86, rot: -6, wr: 1, smooth: 2, arm: 420};
const tip5 = fingerTip(2, HAND5);
const FX5: CamFx = {
  start: 302,
  keys: [
    {f: 302, x: 600, y: 1080, z: 0.92},
    {f: 306, x: 640, y: 1040, z: 1.02, d: 40},
    {f: 349, x: 380, y: 960, z: 1.55},
    {f: 356, x: 420, y: 940, z: 1.65, d: 28},
    {f: 384, x: 700, y: 960, z: 1.7},
    {f: 390, x: 880, y: 960, z: 1.75, d: 70},
    {f: 466, x: tip5.x, y: tip5.y + 90, z: 2.6},
    {f: 470, x: tip5.x, y: tip5.y + 60, z: 2.75, d: 50},
  ],
  punches: [
    {f: 412, a: 0.1},
    {f: 476, a: 0.2},
  ],
  push: 0.0009,
};
export const source5 = {x: 820, y: 900};
export const Scene5: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX5, f));
  const gap = smoother((f - 410) / 10) * 90;
  const xr = clamp((f - 400) / 10);
  const pose: Pose = {la: [24, 30], ra: reach(330, 1625, 2.2, 1, 560, 1060, -1), ll: [7, 0], rl: [7, 0], lean: 6, tilt: 12};
  const dust: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) dust.push(<circle key={i} cx={rand(i + f, 61) * 1080} cy={rand(i + f, 62) * 1920} r={2 + rand(i, 63) * 4} fill={INK} opacity={0.35} />);
  const hs = HAND5.s ?? 1;
  return (
    <g>
      <g filter="url(#sepia)">
        <ScreenRect fill={SEPIA_BG} />
        <Layer cam={cam} p={0.6}>
          <rect x={-600} y={1220} width={2400} height={500} fill="#C8A878" />
          <line x1={-600} y1={1220} x2={1800} y2={1220} stroke={INK} strokeWidth={10} />
          <g transform="translate(250 520)">
            <rect x={-130} y={-100} width={260} height={200} fill={WHITE} stroke={INK} strokeWidth={12} />
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={-80} y1={-50 + i * 32} x2={i === 3 ? 20 : 80} y2={-50 + i * 32} stroke={INK} strokeWidth={8} />
            ))}
            <circle cx={70} cy={60} r={22} fill="#C0392B" stroke={INK} strokeWidth={6} />
          </g>
          <g transform="translate(860 460)">
            <path d="M-10,-200 L-10,0" stroke={INK} strokeWidth={8} />
            <path d="M-90,0 L70,0 L40,-70 L-60,-70 Z" fill="#2E8B57" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            <circle cx={-10} cy={20} r={26} fill={YEL} stroke={INK} strokeWidth={8} />
          </g>
        </Layer>
        <Layer cam={cam} p={1}>
          <rect x={-800} y={1625} width={2700} height={1400} fill="#B08850" />
          <line x1={-800} y1={1625} x2={1900} y2={1625} stroke={INK} strokeWidth={10} />
          <Stick x={330} y={1625} s={2.2} coat pose={pose} face="think" blink={blinkAt(f, 9)} talk={0} />
          <DoctorExtras x={330} y={1625} s={2.2} tilt={12} />
          {/* mano del paciente (apoyada detrás de la mesa) */}
          <Hand {...HAND5} f={f} mark={clamp((f - 476) / 8)} />
          <g transform={`translate(${HAND5.x} ${HAND5.y}) rotate(${HAND5.rot}) scale(${hs})`} opacity={xr}>
            <path d="M40,420 Q50,200 34,40" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
            <path d="M40,420 Q50,200 34,40" fill="none" stroke={YEL} strokeWidth={16} strokeLinecap="round" />
            <path d="M30,-56 L28,-150" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
            <path d="M30,-56 L28,-150" fill="none" stroke={YEL} strokeWidth={16} strokeLinecap="round" />
            <Plug x={32} y={-8} s={1.15} gap={gap} f={f} rot={-90} />
          </g>
          {/* puño de la camisa del paciente */}
          <rect x={HAND5.x - 80} y={1290} width={160} height={50} rx={10} fill={WHITE} stroke={INK} strokeWidth={10} transform={`rotate(${HAND5.rot} ${HAND5.x} 1310)`} />
          <rect x={560} y={1330} width={700} height={50} fill="#8B5A2B" stroke={INK} strokeWidth={10} />
          <rect x={590} y={1380} width={640} height={245} fill="#A0703C" stroke={INK} strokeWidth={8} />
        </Layer>
      </g>
      {/* película vieja: viñeta, polvo y rayas */}
      <rect x={0} y={0} width={1080} height={1920} fill="url(#vignette)" />
      {dust}
      <line x1={200 + (f * 37) % 700} y1={0} x2={205 + (f * 37) % 700} y2={1920} stroke={INK} strokeWidth={3} opacity={0.25} />
    </g>
  );
};
export const tip5pos = tip5;

// =====================================================================================================
// 6 · 524-612 · De vuelta al presente: el presentador señala el dedo liso («¿ves?»)
// =====================================================================================================
const P6 = {x: 360, y: 1625, s: 2.3};
const HAND6: HandProps = {x: 800, y: 1080, s: 0.78, wr: 1, smooth: 2, arm: 160};
const tip6 = fingerTip(2, HAND6);
const FX6: CamFx = {
  start: 524,
  keys: [
    {f: 524, x: 560, y: 1050, z: 0.95},
    {f: 546, x: 400, y: 960, z: 1.55},
    {f: 552, x: 420, y: 940, z: 1.62, d: 24},
    {f: 578, x: 780, y: 950, z: 1.45},
    {f: 582, x: 790, y: 920, z: 1.55, d: 24},
  ],
  punches: [{f: 591, a: 0.1}],
  push: 0.001,
};
export const target6 = () => ({x: tip6.x, y: tip6.y + 40});
export const Scene6: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX6, f));
  const pt = {x: 610 + 12 * Math.sin(f * 0.15), y: 900};
  const pose: Pose = {la: [14, 10], ra: reach(P6.x, P6.y, P6.s, 1, pt.x, pt.y, -1), ll: [7, 0], rl: [7, 0], tilt: -8};
  return (
    <Lab cam={cam}>
      {/* pizarra con la mano grande */}
      <rect x={600} y={620} width={420} height={760} rx={16} fill={WHITE} stroke={INK} strokeWidth={14} />
      <path d="M680,1380 L640,1625 M940,1380 L980,1625" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <g clipPath="url(#board6)">
        <Hand {...HAND6} f={f} mark={clamp((f - 540) / 8)} />
      </g>
      <clipPath id="board6">
        <rect x={607} y={627} width={406} height={746} rx={10} />
      </clipPath>
      <Stick x={P6.x} y={P6.y} s={P6.s} coat glasses pose={pose} face={f >= 546 && f < 574 ? 'wink' : 'smile'} blink={blinkAt(f, 3)} talk={talkAt(f) * 0.6} />
    </Lab>
  );
};
export {Tiles, Tub, track};
