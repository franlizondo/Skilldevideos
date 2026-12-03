// Escenas 20-32: la caída, el final increíble y el cierre (con bucle al primer cuadro).
import React from 'react';
import {Cam, CamFx, Layer, bump, camera, clamp, lerp, rand, smoother, track} from './cam';
import {INK, WHITE, YEL, YEL2, Pose, Stick} from './draw';
import {Lab, SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {Person} from './person';
import {reach, handAt, reachP, handAtP} from './rig';
import {
  Bench, Bills, Bubble, Bulb, CRT, Calendar, Contract, CourtWall, Cuffs, Door, FollowBtn, GREEN, GreenText, LightPath, Logo, MapGrid, NAM, GRL, SAM, PA, Pin,
  Plane, Podium, PressCam, RED, SCR, Shield, StampNO, Tower, Gavel, Block, Sparkle,
} from './art';
import {CAM0, RoomBack, RoomFront, bez3} from './scenes1';
import {TOTAL} from './story';

// =====================================================================================================
// 20 · 2340-2425 · 28 de diciembre de 1995: Julio teclea; golpes en la puerta
// =====================================================================================================
const KNOCKS = [2392, 2401, 2410];
const DOOR20 = {x: 200, y: 1200, s: 0.95};
const FX20: CamFx = {
  start: 2340,
  keys: [
    {f: 2340, x: 540, y: 980, z: 0.9},
    {f: 2342, x: 560, y: 940, z: 1.08, d: 46},
    {f: 2390, x: DOOR20.x + 40, y: DOOR20.y - 230, z: 1.9, d: 0},
    {f: 2391, x: DOOR20.x + 30, y: DOOR20.y - 240, z: 2.05, d: 20},
    {f: 2412, x: 540, y: 860, z: 2.0, d: 0},
    {f: 2413, x: 540, y: 850, z: 2.2, d: 14},
  ],
  shakes: KNOCKS.map((k) => ({f: k, a: 30})),
  push: 0.0008,
};
const doorShake = (f: number) => KNOCKS.reduce((acc, k) => acc + (f >= k && f < k + 6 ? 10 * Math.sin((f - k) * 3) * (1 - (f - k) / 6) : 0), 0);
const Knock: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => (
  <g>
    {KNOCKS.map((k, i) => {
      const u = (f - k) / 12;
      if (u < 0 || u > 1) return null;
      return (
        <g key={i} opacity={1 - u} transform={`translate(${x} ${y + i * 40})`}>
          <path d={`M${30 + u * 40},-40 Q${60 + u * 60},0 ${30 + u * 40},40`} fill="none" stroke={YEL} strokeWidth={12} strokeLinecap="round" />
          <path d={`M${70 + u * 60},-60 Q${110 + u * 80},0 ${70 + u * 60},60`} fill="none" stroke={YEL} strokeWidth={10} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);
export const Scene20: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX20, f));
  const startled = f >= 2394;
  return (
    <RoomFront
      f={f}
      cam={cam}
      id="r20"
      face={startled ? 'scared' : 'normal'}
      look={startled ? -1 : 0}
      typing={startled ? 0 : 1}
      tilt={startled ? -8 : 0}
      extra={
        <g>
          <Door x={DOOR20.x + doorShake(f)} y={DOOR20.y} s={DOOR20.s} />
          <Knock f={f} x={DOOR20.x + 120} y={DOOR20.y - 300} />
        </g>
      }
    />
  );
};

// =====================================================================================================
// 21 · 2425-2546 · Allanamiento: la puerta se abre, entra la policía y se lleva la computadora
// =====================================================================================================
const FX21: CamFx = {
  start: 2425,
  keys: [
    {f: 2425, x: DOOR20.x + 60, y: DOOR20.y - 260, z: 1.7},
    {f: 2427, x: DOOR20.x + 80, y: DOOR20.y - 250, z: 1.8, d: 18},
    {f: 2447, x: DOOR20.x + 140, y: DOOR20.y - 200, z: 1.35, d: 6, e: 'out'},
    {f: 2474, x: 540, y: 960, z: 0.92, d: 0},
    {f: 2475, x: 560, y: 940, z: 1.0, d: 24},
    {f: 2499, x: 380, y: 900, z: 1.2, d: 0},
    {f: 2500, x: 300, y: 920, z: 1.05, d: 46},
  ],
  shakes: [{f: 2447, a: 46}],
  punches: [
    {f: 2434, a: 0.12},
    {f: 2517, a: 0.1},
  ],
  push: 0.0008,
};
export const Scene21: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX21, f));
  const open = f >= 2447 ? smoother((f - 2447) / 5) : 0;
  const carry = f >= 2499;
  const handsUp: Pose = {la: [160, 10], ra: [160, 10], ll: [0, 0], rl: [0, 0], tilt: -6};
  const enter = clamp((f - 2452) / 20);
  const cops = [
    {x: lerp(DOOR20.x, 330, smoother(enter)), y: 1440, s: 1.55},
    {x: lerp(DOOR20.x, 860, smoother(clamp((f - 2460) / 24))), y: 1440, s: 1.6},
  ];
  const carryX = carry ? lerp(620, DOOR20.x + 60, smoother((f - 2505) / 40)) : 0;
  return (
    <RoomFront
      f={f}
      cam={cam}
      id="r21"
      noPC={carry}
      face={carry ? 'sad' : 'scared'}
      typing={0}
      pose={f >= 2462 && !carry ? handsUp : undefined}
      extra={
        <g>
          <Door x={DOOR20.x} y={DOOR20.y} s={DOOR20.s} open={open} />
          {open > 0 && <path d={`M${DOOR20.x - 120},${DOOR20.y} L${DOOR20.x + 120},${DOOR20.y} L${DOOR20.x + 520},${DOOR20.y + 400} L${DOOR20.x - 260},${DOOR20.y + 400} Z`} fill="#F5F0D0" opacity={0.22 * open} />}
        </g>
      }
      front={
        <g>
          {f >= 2452 &&
            !carry &&
            cops.map((c, i) => (
              <Person
                key={i}
                x={c.x}
                y={c.y}
                s={c.s}
                outfit="police"
                cap
                face="frown"
                blink={blinkAt(f, 50 + i)}
                pose={{la: [14, 10], ra: i === 0 ? reachP(c.x, c.y, c.s, 1, c.x + 160, c.y - 330 * c.s, -1) : [14, 10], ll: [8 + 14 * Math.sin(f * 0.3) * (1 - enter), 0], rl: [8 - 14 * Math.sin(f * 0.3) * (1 - enter), 0]}}
              />
            ))}
          {carry && (
            <g>
              {[-1, 1].map((sd) => {
                const cx = carryX + sd * 230;
                return (
                  <Person
                    key={sd}
                    x={cx}
                    y={1440}
                    s={1.55}
                    outfit="police"
                    cap
                    face="frown"
                    blink={blinkAt(f, 60 + sd)}
                    flip={sd > 0}
                    pose={{la: [14, 10], ra: reachP(cx, 1440, 1.55, 1, carryX + sd * 120, 1010, -1, sd > 0), ll: [10 + 16 * Math.sin(f * 0.35), 0], rl: [10 - 16 * Math.sin(f * 0.35), 0]}}
                  />
                );
              })}
              <CRT x={carryX} y={990} s={0.7} f={f} id="c21" glow={0.4} />
            </g>
          )}
        </g>
      }
    />
  );
};

// =====================================================================================================
// 22 · 2546-2737 · Marzo de 1996: conferencia de prensa en EE. UU.
// =====================================================================================================
const SPK = {x: 540, y: 1160, s: 1.55};
const FX22: CamFx = {
  start: 2546,
  keys: [
    {f: 2546, x: 540, y: 1050, z: 0.82},
    {f: 2548, x: 540, y: 1000, z: 0.95, d: 60},
    {f: 2612, x: 540, y: SPK.y - 296 * SPK.s + 110, z: 2.0, d: 0},
    {f: 2613, x: 540, y: SPK.y - 296 * SPK.s + 100, z: 2.2, d: 48},
    {f: 2683, x: 300, y: 1700, z: 1.7, d: 0},
    {f: 2684, x: 760, y: 1700, z: 1.7, d: 16, e: 'inout'},
    {f: 2700, x: 540, y: 1100, z: 0.86, d: 0},
    {f: 2701, x: 560, y: 1060, z: 0.94, d: 36},
  ],
  punches: [
    {f: 2661, a: 0.14},
    {f: 2719, a: 0.08},
  ],
  push: 0.0008,
};
export const Scene22: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX22, f));
  const flashAt = (i: number) => {
    const per = 23 + (i % 4) * 7;
    const u = (f + i * 13) % per;
    return u < 3 ? 1 - u / 3 : 0;
  };
  const anyFlash = [0, 1, 2, 3, 4, 5].reduce((a, i) => Math.max(a, flashAt(i)), 0);
  const pose: Pose = {la: [20, 20], ra: f >= 2655 && f < 2690 ? reachP(SPK.x, SPK.y, SPK.s, 1, SPK.x + 150, SPK.y - 360 * SPK.s, -1) : [28, 40], ll: [6, 0], rl: [6, 0]};
  return (
    <g>
      <ScreenRect fill="#1E3A8A" />
      <Layer cam={cam} p={0.6}>
        {Array.from({length: 14}).map((_, i) => (
          <path key={i} d={`M${-300 + i * 130},0 Q${-240 + i * 130},900 ${-300 + i * 130},1800`} stroke="#16306F" strokeWidth={40} fill="none" />
        ))}
        <circle cx={540} cy={440} r={150} fill="#16306F" stroke={YEL} strokeWidth={12} />
        <path d="M540,330 L565,410 L650,410 L582,460 L608,540 L540,492 L472,540 L498,460 L430,410 L515,410 Z" fill={YEL} stroke={INK} strokeWidth={6} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1500} width={2700} height={1200} fill="#2A2238" />
        <Person x={SPK.x} y={SPK.y} s={SPK.s} outfit="suit" hair="bob" pose={pose} face={f >= 2737 ? 'frown' : 'normal'} blink={blinkAt(f, 70)} talk={talkAt(f) * 0.8} noLegs />
        <Podium x={540} y={1540} s={1.25} />
      </Layer>
      <Layer cam={cam} p={1.25}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = -40 + i * 230;
          const y = 2000 + (i % 2) * 60;
          return (
            <g key={i}>
              <Person x={x} y={y + 330} s={1.1} back outfit={i % 2 ? 'suit' : 'shirt'} hair={i % 3 === 0 ? 'bob' : 'none'} pose={{la: [150, 20], ra: [150, 20], ll: [0, 0], rl: [0, 0]}} noLegs />
              <PressCam x={x + 10} y={y - 120} s={1.1} flash={flashAt(i)} />
            </g>
          );
        })}
      </Layer>
      <rect x={-200} y={-200} width={1480} height={2320} fill={WHITE} opacity={0.22 * anyFlash} />
    </g>
  );
};

// =====================================================================================================
// 23 · 2737-2887 · Pero había un problema: el tratado. Sello NO sobre el avión
// =====================================================================================================
const BA = PA(-58.4, -34.6);
const DC = PA(-77, 38.9);
const R23: [number, number][] = [
  [BA[0], BA[1]],
  [BA[0] + 260, BA[1] - 400],
  [DC[0] + 380, DC[1] + 500],
  [DC[0], DC[1]],
];
const FX23: CamFx = {
  start: 2737,
  keys: [
    {f: 2737, x: 540, y: 960, z: 1.0},
    {f: 2739, x: 540, y: 940, z: 1.12, d: 40},
    {f: 2782, x: 760, y: 1000, z: 0.78, d: 0},
    {f: 2783, x: 760, y: 980, z: 0.86, d: 46},
    {f: 2831, x: 860, y: 1260, z: 1.25, d: 10},
  ],
  punches: [
    {f: 2759, a: 0.12},
    {f: 2846, a: 0.28},
  ],
  shakes: [{f: 2846, a: 40}],
  push: 0.0008,
};
export const Scene23: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX23, f));
  if (f < 2782) {
    const A = {x: 540, y: 1560, s: 2.1};
    const pose: Pose = {la: [14, 10], ra: reachP(A.x, A.y, A.s, 1, A.x + 50 + 10 * Math.sin(f * 0.9), A.y - 300 * A.s, -1), ll: [7, 0], rl: [7, 0], tilt: 8};
    return (
      <g>
        <ScreenRect fill={YEL} />
        <Layer cam={cam} p={0.4}>
          {Array.from({length: 60}).map((_, i) => (
            <circle key={i} cx={-200 + (i % 10) * 160} cy={-200 + Math.floor(i / 10) * 400} r={9} fill={INK} opacity={0.1} />
          ))}
        </Layer>
        <Layer cam={cam} p={1}>
          <rect x={-800} y={1560} width={2700} height={1000} fill="#F2B800" />
          <line x1={-800} y1={1560} x2={1900} y2={1560} stroke={INK} strokeWidth={10} />
          <Person x={A.x} y={A.y} s={A.s} outfit="suit" sunglasses pose={pose} face="frown" />
          {[0, 1, 2].map((i) => {
            const a = f * 0.12 + i * 2.1;
            return <path key={i} d={`M${540 + Math.cos(a) * 200},${560 + Math.sin(a) * 60} q20,-30 40,0 t40,0`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />;
          })}
        </Layer>
      </g>
    );
  }
  const unroll = smoother((f - 2790) / 18);
  const fly = clamp((f - 2831) / 40);
  const stopT = 0.36;
  const t = f < 2846 ? fly : stopT + (fly - stopT) * 0;
  const pt = bez3(R23, Math.min(t, stopT));
  const pt2 = bez3(R23, Math.min(t, stopT) + 0.01);
  const ang = (Math.atan2(pt2[1] - pt[1], pt2[0] - pt[0]) * 180) / Math.PI;
  const stamp = f >= 2846 ? back((f - 2846) / 6, 2.4) : 0;
  return (
    <g>
      <Layer cam={cam} p={1}>
        <MapGrid P={PA} land={[NAM, GRL, SAM]} />
        <Pin x={BA[0]} y={BA[1]} on={1} f={f} color={GREEN} />
        <Pin x={DC[0]} y={DC[1]} on={1} f={f} color={RED} />
        <path d={`M${R23[0][0]},${R23[0][1]} C${R23[1][0]},${R23[1][1]} ${R23[2][0]},${R23[2][1]} ${R23[3][0]},${R23[3][1]}`} fill="none" stroke={WHITE} strokeWidth={6} strokeDasharray="18 18" opacity={0.6} />
        {unroll > 0 && (
          <g transform={`translate(330 1000) rotate(-6) scale(${0.3 + 0.7 * unroll} 1)`}>
            <rect x={-170} y={-210} width={340} height={420} rx={10} fill="#F6E7B8" stroke={INK} strokeWidth={9} />
            {Array.from({length: 7}).map((_, i) => (
              <rect key={i} x={-130} y={-160 + i * 40} width={i % 3 === 2 ? 160 : 260} height={10} rx={4} fill="#B8A57A" />
            ))}
            <circle cx={-80} cy={150} r={40} fill={RED} stroke={INK} strokeWidth={7} />
            <circle cx={80} cy={150} r={40} fill="#2F7BFF" stroke={INK} strokeWidth={7} />
            <rect x={-170} y={-230} width={340} height={30} rx={14} fill="#E0CE98" stroke={INK} strokeWidth={7} />
            <rect x={-170} y={200} width={340} height={30} rx={14} fill="#E0CE98" stroke={INK} strokeWidth={7} />
          </g>
        )}
        {fly > 0 && <Plane x={pt[0]} y={pt[1]} s={0.55} rot={ang} />}
        {stamp > 0 && <StampNO x={pt[0]} y={pt[1]} s={0.9 * stamp + (1 - Math.min(1, stamp)) * 1.4} rot={-12} />}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 24 · 2887-2957 · «Y acá viene lo más increíble» (cámara lenta): el cuarto vacío, Julio levanta la vista
// =====================================================================================================
const FX24: CamFx = {
  start: 2887,
  keys: [
    {f: 2887, x: 540, y: 900, z: 1.0, r: -2},
    {f: 2889, x: 540, y: 850, z: 1.5, r: 2, d: 66, e: 'inout'},
  ],
  punches: [{f: 2929, a: 0.08}],
  push: 0.0004,
  drift: 8,
};
export const Scene24: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX24, f));
  const g = 2887 + (f - 2887) * 0.3;
  const up = f >= 2925;
  const dust = Array.from({length: 26}).map((_, i) => (
    <circle key={i} cx={(rand(i, 71) * 1200 + g * 2 * (0.5 + rand(i, 72))) % 1200 - 60} cy={200 + rand(i, 73) * 1100 + 20 * Math.sin(g * 0.05 + i)} r={3 + rand(i, 74) * 4} fill={YEL2} opacity={0.5} />
  ));
  return (
    <RoomFront
      f={g}
      cam={cam}
      id="r24"
      noPC
      typing={0}
      face={up ? 'grin' : 'sad'}
      pose={{la: [8, 6], ra: [8, 6], ll: [0, 0], rl: [0, 0], tilt: up ? 0 : 14}}
      extra={<path d="M640,230 L1000,230 L700,1500 L-100,1500 Z" fill={YEL2} opacity={0.1} />}
      front={<g>{dust}</g>}
    />
  );
};

// =====================================================================================================
// Oficina moderna (Julio adulto, camisa; escudo amarillo en la pared)
// =====================================================================================================
export const JA = {x: 540, y: 1500, s: 1.9};
export const Office: React.FC<{f: number; cam: Cam; shield?: number; dome?: number; face?: 'smile' | 'happy' | 'grin' | 'normal'; pose?: Pose}> = ({f, cam, shield = 0, dome = 0, face = 'smile', pose}) => {
  const p: Pose = pose ?? {la: [14, 10], ra: [14, 10], ll: [7, 0], rl: [7, 0], tilt: 3 * Math.sin(f * 0.05)};
  const desk = (x: number, y: number, k: number, s = 1) => (
    <g key={k} transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-150} y={-150} width={180} height={120} rx={8} fill={INK} />
      <rect x={-140} y={-140} width={160} height={100} rx={4} fill={SCR} />
      <GreenText x={-130} y={-130} w={140} h={80} f={f + k * 11} seed={k + 3} lh={14} />
      <rect x={-70} y={-30} width={20} height={30} fill={INK} />
      <rect x={-220} y={0} width={440} height={22} rx={6} fill="#DCE3EC" stroke={INK} strokeWidth={8} />
      <path d="M-200,22 L-200,200 M200,22 L200,200" stroke={INK} strokeWidth={8} />
      <Person x={80} y={250} s={0.6} outfit="shirt" hair={k % 2 ? 'bob' : 'none'} face="smile" blink={blinkAt(f, 80 + k)} pose={{la: [60, 40], ra: [60, 40], ll: [6, 0], rl: [6, 0]}} noLegs />
    </g>
  );
  return (
    <g>
      <ScreenRect fill="#EEF2F7" />
      <Layer cam={cam} p={0.35}>
        <rect x={-600} y={150} width={2300} height={900} fill="#BFE6FF" />
        <Block x={-300} y={1050} w={260} h={700} color="#9AB0CC" win="#E8F4FF" seed={3} lit={0.7} />
        <Block x={0} y={1050} w={220} h={520} color="#86A0C2" win="#E8F4FF" seed={4} lit={0.7} />
        <Block x={260} y={1050} w={300} h={820} color="#9AB0CC" win="#E8F4FF" seed={5} lit={0.7} />
        <Block x={620} y={1050} w={240} h={600} color="#86A0C2" win="#E8F4FF" seed={6} lit={0.7} />
        <Block x={900} y={1050} w={300} h={760} color="#9AB0CC" win="#E8F4FF" seed={7} lit={0.7} />
        <Block x={1240} y={1050} w={260} h={560} color="#86A0C2" win="#E8F4FF" seed={8} lit={0.7} />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-600 + i * 300} y={150} width={24} height={900} fill="#DCE3EC" stroke={INK} strokeWidth={5} />
        ))}
      </Layer>
      <Layer cam={cam} p={0.7}>
        <rect x={-800} y={1050} width={2800} height={60} fill="#DCE3EC" stroke={INK} strokeWidth={8} />
        <rect x={-800} y={1110} width={2800} height={300} fill="#C7D0DC" />
        {desk(-80, 1220, 1, 0.8)}
        {desk(1160, 1220, 2, 0.8)}
        <g transform="translate(300 1180)">
          <path d="M-30,0 L30,0 L22,70 L-22,70 Z" fill="#B5652F" stroke={INK} strokeWidth={6} />
          {[-40, 0, 40].map((a) => (
            <ellipse key={a} cx={a * 0.8} cy={-50} rx={22} ry={60} transform={`rotate(${a} 0 0)`} fill="#5E9C5A" stroke={INK} strokeWidth={6} />
          ))}
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1400} width={2700} height={1400} fill="#D3DAE4" />
        <rect x={340} y={350} width={400} height={400} rx={20} fill="#2A2D33" stroke={INK} strokeWidth={10} />
        <Shield x={540} y={550} s={1.0} glow={shield} />
        {dome > 0 && (
          <g>
            <path d={`M-200,1400 Q540,${1400 - 1300 * dome} 1280,1400`} fill={YEL} opacity={0.18} stroke={YEL} strokeWidth={12} />
            {Array.from({length: 6}).map((_, i) => (
              <Sparkle key={i} x={-100 + i * 260} y={1400 - 700 * dome * Math.sin(((i + 0.5) / 6) * Math.PI)} s={0.6} o={dome} />
            ))}
          </g>
        )}
        <Person x={JA.x} y={JA.y} s={JA.s} outfit="shirt" hair="julio" pose={p} face={face} blink={blinkAt(f, 90)} talk={0} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 25 · 2957-3190 · 1996: Julio funda CYBSEC, la primera empresa de ciberseguridad de Argentina
// =====================================================================================================
const FX25: CamFx = {
  start: 2957,
  keys: [
    {f: 2957, x: 300, y: 960, z: 0.8},
    {f: 2959, x: 760, y: 960, z: 0.86, d: 56, e: 'inout'},
    {f: 3011, x: 540, y: 1000, z: 0.95, d: 40},
    {f: 3059, x: 540, y: JA.y - 296 * JA.s + 120, z: 1.9, d: 0},
    {f: 3060, x: 560, y: JA.y - 296 * JA.s + 110, z: 2.05, d: 20},
    {f: 3080, x: 540, y: 600, z: 1.8, d: 0},
    {f: 3081, x: 540, y: 620, z: 1.95, d: 22},
    {f: 3104, x: 540, y: 1000, z: 0.86, d: 0},
    {f: 3105, x: 560, y: 980, z: 0.95, d: 30},
    {f: 3136, x: 540, y: 1060, z: 0.78, d: 20, e: 'out'},
  ],
  punches: [
    {f: 3080, a: 0.18},
    {f: 3136, a: 0.12},
  ],
  push: 0.0008,
};
export const Scene25: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX25, f));
  const shield = f >= 3080 ? Math.min(1, (f - 3080) / 6) : 0;
  const dome = f >= 3136 ? smoother((f - 3136) / 24) : 0;
  const pose: Pose =
    f >= 3104
      ? {la: [14, 10], ra: reachP(JA.x, JA.y, JA.s, 1, 700, 760, -1), ll: [7, 0], rl: [7, 0], tilt: -4}
      : {la: [14, 10], ra: [14, 10], ll: [7, 0], rl: [7, 0], tilt: 3 * Math.sin(f * 0.05)};
  return <Office f={f} cam={cam} shield={shield} dome={dome} face={f >= 3059 ? 'happy' : 'smile'} pose={pose} />;
};

// =====================================================================================================
// 26 · 3190-3290 · 1998: viaja por su cuenta a EE. UU. (avión cruzando el mapa)
// =====================================================================================================
const FX26: CamFx = {
  start: 3190,
  keys: [
    {f: 3190, x: BA[0], y: BA[1] - 100, z: 1.3},
    {f: 3192, x: BA[0] - 40, y: BA[1] - 200, z: 1.15, d: 20},
    {f: 3214, x: 800, y: 900, z: 0.62, d: 40, e: 'inout'},
    {f: 3258, x: DC[0] + 60, y: DC[1] + 80, z: 1.3, d: 26, e: 'inout'},
  ],
  punches: [{f: 3290 - 10, a: 0.1}],
  push: 0.0008,
};
export const Scene26: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX26, f));
  const t = smoother((f - 3204) / 76);
  const pt = bez3(R23, t);
  const pt2 = bez3(R23, Math.min(1, t + 0.01));
  const ang = t >= 1 ? -90 : (Math.atan2(pt2[1] - pt[1], pt2[0] - pt[0]) * 180) / Math.PI;
  return (
    <g>
      <Layer cam={cam} p={1}>
        <MapGrid P={PA} land={[NAM, GRL, SAM]} />
        <Pin x={BA[0]} y={BA[1]} on={1} f={f} color={GREEN} />
        <Pin x={DC[0]} y={DC[1]} on={1} f={f} color={YEL} />
        <LightPath d={`M${R23[0][0]},${R23[0][1]} C${R23[1][0]},${R23[1][1]} ${R23[2][0]},${R23[2][1]} ${R23[3][0]},${R23[3][1]}`} prog={t} color={WHITE} w={6} glow={false} />
        <Plane x={pt[0]} y={pt[1]} s={0.6} rot={ang} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 27 · 3290-3478 · Tribunal: se declara culpable; tres años de condicional; multa
// =====================================================================================================
const JD27 = {x: 540, y: 1330, s: 1.6};
const JU27 = {x: 860, y: 1800, s: 1.55};
const FX27: CamFx = {
  start: 3290,
  keys: [
    {f: 3290, x: 600, y: 1100, z: 0.8},
    {f: 3292, x: 620, y: 1080, z: 0.9, d: 26},
    {f: 3317, x: JU27.x - 40, y: JU27.y - 296 * JU27.s + 140, z: 2.0, d: 0},
    {f: 3318, x: JU27.x - 50, y: JU27.y - 296 * JU27.s + 150, z: 2.15, d: 30},
    {f: 3353, x: 600, y: 1000, z: 0.86, d: 0},
    {f: 3354, x: 580, y: 1000, z: 0.95, d: 60},
    {f: 3415, x: 540, y: 1180, z: 1.9, d: 0},
    {f: 3416, x: 540, y: 1150, z: 2.0, d: 40},
  ],
  punches: [
    {f: 3317, a: 0.1},
    {f: 3353, a: 0.1},
    {f: 3434, a: 0.18},
  ],
  shakes: [
    {f: 3325, a: 20},
    {f: 3428, a: 26},
  ],
  push: 0.0008,
};
export const Scene27: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX27, f));
  const bow = f >= 3312 && f < 3360 ? 1 : 0;
  const raise = track(f, [
    [3315, 0],
    [3322, 1],
    [3325, 0],
  ]);
  const jpose: Pose = {la: [20, 30], ra: reachP(JD27.x, JD27.y, JD27.s, 1, 720, lerp(1220, 1060, raise), -1), ll: [6, 0], rl: [6, 0]};
  const bills = f >= 3420 ? clamp((f - 3420) / 8) : 0;
  const tallies = [3353, 3358, 3363].map((t) => (f >= t ? back((f - t) / 6, 2) : 0));
  const freeRing = f >= 3377 && f < 3420 ? smoother((f - 3377) / 14) : 0;
  return (
    <g>
      <Layer cam={cam} p={0.6}>
        <CourtWall f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1600} width={2700} height={1000} fill="#3E2A1A" />
        <Person x={JD27.x} y={JD27.y} s={JD27.s} outfit="robe" hair="gray" pose={jpose} face="frown" blink={blinkAt(f, 100)} noLegs />
        <Bench x={540} y={1255} w={860} />
        <rect x={670} y={1220} width={100} height={30} rx={8} fill="#5B3519" stroke={INK} strokeWidth={7} />
        <Gavel x={730} y={lerp(1190, 1030, raise)} s={1.0} rot={-70 - raise * 40} />
        {bills > 0 && <Bills x={360} y={lerp(800, 1240, bills * bills)} s={0.9} n={6} />}
        {tallies.map((u, i) =>
          u > 0 ? (
            <g key={i} transform={`translate(${380 + i * 110} 560) scale(${u}) rotate(10)`}>
              <rect x={-20} y={-110} width={40} height={220} rx={14} fill={YEL} stroke={INK} strokeWidth={9} />
            </g>
          ) : null,
        )}
        {freeRing > 0 && (
          <g opacity={1 - freeRing * 0.3}>
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={JU27.x + (i - 1.5) * 60 * freeRing} cy={JU27.y - 600 + 200 * freeRing} rx={34} ry={20} fill="none" stroke="#C8CDD8" strokeWidth={10} transform={`rotate(${i * 50 + freeRing * 90} ${JU27.x} ${JU27.y - 600})`} />
            ))}
          </g>
        )}
      </Layer>
      <Layer cam={cam} p={1.15}>
        <Person
          x={JU27.x}
          y={JU27.y}
          s={JU27.s}
          outfit="shirt"
          hair="julio"
          face={bow ? 'sad' : f >= 3377 ? 'smile' : 'normal'}
          blink={blinkAt(f, 101)}
          pose={{la: [10, 8], ra: [10, 8], ll: [6, 0], rl: [6, 0], tilt: bow ? 22 : 0}}
        />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 28 · 3478-3694 · Años después: contrato firmado, consultora gigante, apretón de manos; edificio corporativo
// =====================================================================================================
const TW = {x: 540, y: 2050, s: 1.1};
const HS = {a: {x: 400, y: 2050, s: 1.6}, b: {x: 680, y: 2050, s: 1.6}};
const FX28: CamFx = {
  start: 3478,
  keys: [
    {f: 3478, x: 540, y: 900, z: 1.1, r: -4},
    {f: 3480, x: 540, y: 880, z: 1.25, r: 2, d: 60},
    {f: 3544, x: 540, y: 1950, z: 1.2, r: 0, d: 0},
    {f: 3545, x: 540, y: 300, z: 0.95, d: 40, e: 'inout'},
    {f: 3590, x: 540, y: 1100, z: 0.5, d: 24, e: 'inout'},
    {f: 3618, x: 540, y: 1520, z: 1.8, d: 0},
    {f: 3619, x: 540, y: 1500, z: 1.95, d: 28},
    {f: 3651, x: 540, y: 1150, z: 0.52, d: 40, e: 'inout'},
  ],
  punches: [
    {f: 3524, a: 0.12},
    {f: 3634, a: 0.14},
  ],
  shakes: [{f: 3524, a: 14}],
  push: 0.0006,
};
export const Scene28: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX28, f));
  if (f < 3544) {
    const sign = smoother((f - 3486) / 20);
    const sign2 = smoother((f - 3508) / 16);
    const pen = sign2 > 0 ? [lerp(570, 690, sign2), 1050 - 20 * Math.sin(f * 1.3)] : [lerp(390, 510, sign), 1050 - 20 * Math.sin(f * 1.3)];
    const stamp = f >= 3524 ? back((f - 3524) / 6, 2) : 0;
    return (
      <g>
        <ScreenRect fill="#6B4A30" />
        <Layer cam={cam} p={1}>
          {Array.from({length: 12}).map((_, i) => (
            <path key={i} d={`M-400,${-200 + i * 220} Q540,${-160 + i * 220} 1500,${-220 + i * 220}`} stroke="#5B3E27" strokeWidth={10} fill="none" />
          ))}
          <Contract x={540} y={880} s={1.25} sign={sign} sign2={sign2} />
          <g transform={`translate(${pen[0]} ${pen[1]}) rotate(30)`}>
            <rect x={-12} y={-220} width={24} height={220} rx={8} fill={INK} />
            <path d="M-12,0 L0,30 L12,0 Z" fill={YEL} stroke={INK} strokeWidth={4} />
          </g>
          {stamp > 0 && (
            <g transform={`translate(780 520) scale(${stamp}) rotate(-12)`}>
              <circle r={90} fill="none" stroke="#1E40AF" strokeWidth={14} />
              <circle r={64} fill="none" stroke="#1E40AF" strokeWidth={6} />
              <path d="M-30,0 L-6,24 L36,-24" fill="none" stroke="#1E40AF" strokeWidth={14} strokeLinecap="round" />
            </g>
          )}
        </Layer>
      </g>
    );
  }
  const shake = f >= 3630 ? Math.sin((f - 3630) * 0.6) * 18 : 0;
  const reachA = reachP(HS.a.x, HS.a.y, HS.a.s, 1, 540, HS.a.y - 200 * HS.a.s + shake, -1);
  const reachB = reachP(HS.b.x, HS.b.y, HS.b.s, 1, 540, HS.b.y - 200 * HS.b.s + shake, -1, true);
  return (
    <g>
      <ScreenRect fill="#BFE6FF" />
      <Layer cam={cam} p={0.4}>
        {Array.from({length: 8}).map((_, i) => (
          <ellipse key={i} cx={-500 + i * 330} cy={300 + (i % 3) * 300} rx={140} ry={44} fill={WHITE} stroke={INK} strokeWidth={8} />
        ))}
        <Block x={-700} y={2200} w={380} h={900} color="#9AB0CC" win="#E8F4FF" seed={9} lit={0.6} />
        <Block x={1400} y={2200} w={380} h={1000} color="#86A0C2" win="#E8F4FF" seed={10} lit={0.6} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-1200} y={TW.y} width={3500} height={1200} fill="#9AA4B5" />
        <line x1={-1200} y1={TW.y} x2={2300} y2={TW.y} stroke={INK} strokeWidth={10} />
        <Tower x={TW.x} y={TW.y} s={TW.s} f={f} />
        <Person x={HS.a.x} y={HS.a.y} s={HS.a.s} outfit="shirt" hair="julio" face="happy" blink={blinkAt(f, 110)} pose={{la: [14, 10], ra: reachA, ll: [7, 0], rl: [7, 0]}} />
        <Person x={HS.b.x} y={HS.b.y} s={HS.b.s} outfit="suit" hair="gray" face="smile" flip blink={blinkAt(f, 111)} pose={{la: [14, 10], ra: reachB, ll: [7, 0], rl: [7, 0]}} />
        <circle cx={540} cy={HS.a.y - 200 * HS.a.s + shake} r={30} fill={WHITE} stroke={INK} strokeWidth={10} />
        {f >= 3634 &&
          [0, 1, 2, 3].map((i) => <Sparkle key={i} x={540 + Math.cos(i * 1.57 + 0.6) * 110} y={HS.a.y - 200 * HS.a.s + Math.sin(i * 1.57 + 0.6) * 110} s={0.8 * clamp((f - 3634) / 6)} />)}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 29 · 3694-3845 · Pantalla dividida: Julio adolescente (arriba) / Julio adulto (abajo)
// =====================================================================================================
const FX29: CamFx = {
  start: 3694,
  keys: [
    {f: 3694, x: 540, y: 480, z: 2.0},
    {f: 3696, x: 540, y: 480, z: 2.1, d: 60},
    {f: 3764, x: 540, y: 1440, z: 2.0, d: 7, e: 'inout'},
    {f: 3772, x: 540, y: 1440, z: 2.1, d: 36},
    {f: 3810, x: 540, y: 960, z: 1.0, d: 16, e: 'inout'},
  ],
  punches: [
    {f: 3725, a: 0.1},
    {f: 3777, a: 0.1},
  ],
  push: 0,
  drift: 10,
};
export const Scene29: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX29, f));
  const camT = {x: 540, y: 860 + 10 * Math.sin(f * 0.04), z: 1.0, r: 0};
  const camA = {x: 540 + 10 * Math.sin(f * 0.05), y: 1020, z: 1.0, r: 0};
  return (
    <g>
      <ScreenRect fill={INK} />
      <Layer cam={cam} p={1}>
        <clipPath id="top29">
          <rect x={0} y={0} width={1080} height={960} />
        </clipPath>
        <clipPath id="bot29">
          <rect x={0} y={960} width={1080} height={960} />
        </clipPath>
        <g clipPath="url(#top29)">
          <g transform="translate(0 -480)">
            <RoomFront f={f} cam={camT} id="r29" teen face="grin" />
          </g>
        </g>
        <g clipPath="url(#bot29)">
          <g transform="translate(0 480)">
            <Office f={f} cam={camA} shield={1} face="happy" />
          </g>
        </g>
        <rect x={-100} y={948} width={1280} height={24} fill={YEL} stroke={INK} strokeWidth={8} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 30 · 3845-3952 · ¿Fue un delincuente o un genio? Te leo en los comentarios
// =====================================================================================================
const P30 = {x: 540, y: 1625, s: 2.3};
const FX30: CamFx = {
  start: 3845,
  keys: [
    {f: 3845, x: 540, y: 1040, z: 0.95},
    {f: 3847, x: 540, y: 1000, z: 1.05, d: 30},
    {f: 3854, x: 300, y: 800, z: 1.3, d: 10, e: 'out'},
    {f: 3888, x: 780, y: 800, z: 1.3, d: 10, e: 'out'},
    {f: 3910, x: 540, y: 900, z: 1.0, d: 12, e: 'out'},
  ],
  punches: [
    {f: 3854, a: 0.12},
    {f: 3888, a: 0.12},
    {f: 3925, a: 0.1},
  ],
  push: 0.0006,
};
export const Scene30: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX30, f));
  const cuffs = f >= 3854 ? back((f - 3854) / 7, 2.2) : 0;
  const bulb = f >= 3888 ? back((f - 3888) / 7, 2.2) : 0;
  const bub = f >= 3912 ? back((f - 3912) / 8, 2.2) : 0;
  const w = Math.sin(f * 0.12) * 0.5;
  const head = {x: P30.x, y: P30.y - 296 * P30.s};
  const pose: Pose =
    f < 3910
      ? {la: [100 + 20 * w, -30], ra: [100 - 20 * w, -30], ll: [7, 0], rl: [7, 0], tilt: 6 * w}
      : {la: [14, 10], ra: reachP(P30.x, P30.y, P30.s, 1, head.x + 200, head.y - 120, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  return (
    <Lab cam={cam}>
      <Stick x={P30.x} y={P30.y} s={P30.s} coat glasses pose={pose} face={f < 3910 ? 'think' : 'smile'} blink={blinkAt(f, 120)} talk={talkAt(f) * 0.5} />
      {cuffs > 0 && f < 3910 && <Cuffs x={260} y={720 - 40 * w} s={1.1 * cuffs} />}
      {bulb > 0 && f < 3910 && <Bulb x={830} y={700 + 40 * w} s={1.1 * bulb} f={f} />}
      {bub > 0 && <Bubble x={820} y={520} s={1.4 * bub} f={f} />}
    </Lab>
  );
};

// =====================================================================================================
// 31 · 3952-4006 · Sigue a El Club del Dato: el presentador señala el botón de seguir; aparece el logo
// =====================================================================================================
const FX31: CamFx = {
  start: 3952,
  keys: [
    {f: 3952, x: 600, y: 1000, z: 1.1},
    {f: 3954, x: 640, y: 1040, z: 0.98, d: 16, e: 'out'},
    {f: 3990, x: 600, y: 1000, z: 1.02, d: 16},
  ],
  punches: [{f: 3973, a: 0.12}],
  push: 0.0006,
};
export const Scene31: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX31, f));
  const P = {x: 640, y: 1625, s: 2.3};
  const pose: Pose = {la: [14, 10], ra: reachP(P.x, P.y, P.s, 1, 790, 640, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  const follow = f >= 3956 ? back((f - 3956) / 8, 2.6) : 0;
  const logo = f >= 3973 ? back((f - 3973) / 8, 2.2) : 0;
  return (
    <Lab cam={cam}>
      <Stick x={P.x} y={P.y} s={P.s} coat glasses pose={pose} face="happy" blink={blinkAt(f, 13)} talk={talkAt(f) * 0.5} />
      {follow > 0 && <FollowBtn x={830} y={560} s={follow} />}
      {logo > 0 && <Logo x={560} y={400} s={0.86 * logo} rot={-3 + Math.sin(f * 0.05)} />}
    </Lab>
  );
};

// =====================================================================================================
// 32 · 4006-4140 · Vuelta al cuarto de Julio y zoom al monitor verde: el último cuadro es igual al primero
// =====================================================================================================
export const LOOP_HANDOFF = 4066;
const FX32: CamFx = {
  start: 4006,
  keys: [
    {f: 4006, x: 540, y: 1080, z: 0.86},
    {f: 4008, x: 540, y: 1050, z: 0.98, d: 56},
  ],
  push: 0.0006,
  drift: 14,
};
export const Scene32: React.FC<SceneProps> = ({f, mod}) => {
  let cam = mod(camera(FX32, f));
  if (f >= LOOP_HANDOFF) {
    const c0 = mod(camera(FX32, LOOP_HANDOFF));
    const u = smoother((f - LOOP_HANDOFF) / (TOTAL - 1 - LOOP_HANDOFF));
    cam = {
      x: lerp(c0.x, CAM0.x, u),
      y: lerp(c0.y, CAM0.y, u),
      z: Math.exp(lerp(Math.log(c0.z), Math.log(CAM0.z), u)),
      r: lerp(c0.r, CAM0.r, u),
    };
  }
  return <RoomBack f={f - (TOTAL - 1)} cam={cam} id="r32" />;
};

export const unused3 = {bump, Calendar, LightPath, rand, handAt, track, SCR, GREEN, YEL2};
