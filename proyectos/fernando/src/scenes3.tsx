// Escenas 25-34: la despedida, la leyenda y el cierre en bucle.
import React from 'react';
import {Cam, CamFx, Layer, camera, clamp, lerp, smoother} from './cam';
import {INK, WHITE, YEL, YEL2, Stick, Pose} from './draw';
import {Lab, SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {reachP} from './rig';
import {Bubble, FollowBtn, Logo, Sparkle} from './art';
import {CasaGob, Dog, Flowers, Halo, Headlights, LAMP, Lamp, MNote, Statue} from './perro';
import {Folk, Glare, Guitarist, Kid, PlazaWorld, STATUE, STREET_Y, Sky, Street, pose, slow} from './cast';
import {CAM0, PlazaOpen} from './scenes1';
import {TOTAL} from './story';

const walkPh = (f: number, k = 0.32) => f * k;

// ---------------------------------------------------------------- calle en perspectiva hacia la Casa de Gobierno
const VP = {x: 540, y: 1180};
const PerspStreet: React.FC<{cam: Cam; f: number; children?: React.ReactNode; near?: React.ReactNode}> = ({cam, f, children, near}) => {
  const depth = [0.12, 0.2, 0.32, 0.5, 0.78, 1.2];
  return (
    <g>
      <Sky cam={cam} mood="dusk" sun={false} />
      <Layer cam={cam} p={0.2}>
        <circle cx={540} cy={1120} r={190} fill="#FFB86B" opacity={0.9} />
        <circle cx={540} cy={1120} r={300} fill="#FFB86B" opacity={0.25} />
      </Layer>
      <Layer cam={cam} p={0.6}>
        <CasaGob x={VP.x} y={VP.y + 6} s={0.42} dusk />
        {[-1, 1].map((d) => (
          <path key={d} d={`M${VP.x + d * 200},${VP.y} L${VP.x + d * 2400},${VP.y - 900} L${VP.x + d * 2400},${VP.y + 1400} Z`} fill={d < 0 ? '#5A3A4E' : '#6A4456'} stroke={INK} strokeWidth={8} />
        ))}
        {[-1, 1].map((d) =>
          [0.2, 0.35, 0.6].map((t, i) => (
            <rect key={`${d}${i}`} x={VP.x + d * (220 + 1400 * t) - (d < 0 ? 120 * t * 2 : 0)} y={VP.y - 520 * t} width={240 * t} height={300 * t} fill={LAMP} opacity={0.7} stroke={INK} strokeWidth={6} />
          )),
        )}
      </Layer>
      <Layer cam={cam} p={1}>
        <path d={`M${VP.x - 160},${VP.y} L${VP.x + 160},${VP.y} L${VP.x + 1700},${VP.y + 1300} L${VP.x - 1700},${VP.y + 1300} Z`} fill="#5E4A58" stroke={INK} strokeWidth={8} />
        {[-1, 1].map((d) => (
          <path key={d} d={`M${VP.x + d * 160},${VP.y} L${VP.x + d * 200},${VP.y} L${VP.x + d * 2300},${VP.y + 1300} L${VP.x + d * 1700},${VP.y + 1300} Z`} fill="#B08A7A" stroke={INK} strokeWidth={8} />
        ))}
        {depth.map((t, i) => (
          <rect key={i} x={VP.x - 6 * t * 3} y={VP.y + 600 * t} width={36 * t} height={90 * t} fill="#E8DCC0" opacity={0.7} />
        ))}
        {depth.slice(0, 5).map((t, i) =>
          [-1, 1].map((d) => <Lamp key={`${i}${d}`} x={VP.x + d * (180 + 1500 * t)} y={VP.y + 1100 * t} s={t * 1.3} on={1} f={f + i} />),
        )}
        {children}
      </Layer>
      {near}
    </g>
  );
};

// =====================================================================================================
// 25 · 1796-1887 · 28 de mayo de 1963: la calle al atardecer (Fernando cruza feliz, por última vez)
// =====================================================================================================
const FX25: CamFx = {
  start: 1796,
  keys: [
    {f: 1796, x: 540, y: 1230, z: 1.05},
    {f: 1797, x: 540, y: 1200, z: 1.18, d: 90, e: 'inout'},
  ],
  punches: [{f: 1801, a: 0.05}, {f: 1831, a: 0.06}],
  push: 0.0003,
  drift: 10,
};
export const Scene25: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX25, f));
  const g = slow(f, 1796, 1887, 0.5);
  const u = clamp((g - 1800) / 40);
  return (
    <g>
      <PerspStreet cam={cam} f={f}>
        <g opacity={1 - clamp((g - 1836) / 6)}>
          <Dog x={lerp(980, 700, u)} y={VP.y + 360} s={0.42} flip walk={walkPh(g)} wag={g * 0.4} face="happy" collar f={f} />
        </g>
        {[0, 1, 2].map((i) => {
          const t = ((f - 1796) / 90 + i * 0.33) % 1;
          return <path key={i} d="M0,0 q14,-10 28,0 q-14,10 -28,0" transform={`translate(${200 + i * 300 + 60 * Math.sin(f * 0.05 + i)} ${700 + t * 900}) rotate(${f * 2 + i * 50})`} fill="#C9774A" stroke={INK} strokeWidth={3} opacity={Math.sin(Math.PI * t)} />;
        })}
      </PerspStreet>
    </g>
  );
};

// =====================================================================================================
// 26 · 1887-1969 · faros a lo lejos frente a la Casa de Gobierno (sin mostrar nada más)
// =====================================================================================================
const FX26: CamFx = {
  start: 1887,
  keys: [
    {f: 1887, x: 540, y: 1250, z: 1.3},
    {f: 1888, x: 540, y: 1220, z: 1.55, d: 80, e: 'inout'},
  ],
  punches: [{f: 1933, a: 0.04}],
  push: 0.0002,
  drift: 6,
};
export const Scene26: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX26, f));
  const g = slow(f, 1887, 1969, 0.6);
  const k = Math.pow(clamp((g - 1890) / 52), 2.2);
  const glare = clamp((f - 1950) / 14);
  return (
    <g>
      <PerspStreet cam={cam} f={f}>
        <Headlights x={VP.x} y={VP.y + 40 + 260 * k} s={0.12 + 1.1 * k} o={clamp((f - 1890) / 8)} />
      </PerspStreet>
      <Glare o={glare} c="#FFF3D6" />
    </g>
  );
};

// =====================================================================================================
// 27 · 1969-2033 · la ciudad se paralizó
// =====================================================================================================
const FX27: CamFx = {
  start: 1969,
  keys: [
    {f: 1969, x: 540, y: 1430, z: 1.15},
    {f: 1970, x: 560, y: 1440, z: 1.3, d: 62},
  ],
  punches: [{f: 2003, a: 0.06}],
  push: 0.0003,
};
export const Scene27: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX27, f));
  const intro = clamp(1 - (f - 1969) / 12);
  return (
    <g>
      <g filter="url(#sepia)">
        <Street cam={cam} f={f} mood="dusk">
          {[100, 300, 520, 760, 980].map((x, i) => (
            <Folk key={i} k={i + 1} x={x} y={1600 + (i % 2) * 40} s={1.05} flip={i % 2 === 1} face="sad" pose={pose({la: [12, 8], ra: i % 2 ? [40, 90] : [12, 8]})} />
          ))}
        </Street>
      </g>
      <Glare o={intro} c="#FFF3D6" />
    </g>
  );
};

// =====================================================================================================
// 28 · 2033-2156 · el entierro más concurrido de la historia de Resistencia (zoom out muy lento)
// =====================================================================================================
const FX28: CamFx = {
  start: 2033,
  keys: [
    {f: 2033, x: 540, y: 1330, z: 1.7},
    {f: 2034, x: 540, y: 1360, z: 0.84, d: 120, e: 'inout'},
  ],
  punches: [{f: 2080, a: 0.03}],
  push: 0.0,
  drift: 8,
};
const Portrait: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60,0 L0,-260 L60,0" stroke="#5A3A1E" strokeWidth={10} fill="none" strokeLinecap="round" />
    <rect x={-110} y={-320} width={220} height={220} fill="#5A3A1E" stroke={INK} strokeWidth={10} />
    <rect x={-90} y={-300} width={180} height={180} fill="#F2D9A6" />
    <clipPath id="portraitClip">
      <rect x={-90} y={-300} width={180} height={180} />
    </clipPath>
    <g clipPath="url(#portraitClip)">
      <Dog x={-40} y={-60} s={0.9} pose="sit" face="happy" collar f={f} />
    </g>
    <path d="M-110,-320 L-60,-320 L-110,-270 Z" fill={INK} />
  </g>
);
export const Scene28: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX28, f));
  return (
    <PlazaWorld g={f} cam={cam} mood="dusk" statue={false} musicians>
      <Portrait x={STATUE.x} y={STATUE.y - 20} s={1} f={f} />
    </PlazaWorld>
  );
};

// =====================================================================================================
// 29 · 2156-2224 · hoy tiene dos monumentos (paneo alrededor de la estatua)
// =====================================================================================================
const FX29: CamFx = {
  start: 2156,
  keys: [
    {f: 2156, x: 380, y: 1260, z: 1.5, r: -2},
    {f: 2157, x: 640, y: 1250, z: 1.4, d: 22, r: 2},
    {f: 2179, x: 1500, y: 1280, z: 1.3, d: 16, e: 'out', r: 0},
  ],
  punches: [{f: 2170, a: 0.1}, {f: 2179, a: 0.06}],
  push: 0.0005,
};
export const Scene29: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX29, f));
  return (
    <PlazaWorld g={f} cam={cam} mood="day" crowd={0} flowers={false} shine={0.6}>
      <Statue x={1500} y={1420} s={0.8} f={f} pose="stand" shine={0.6} />
      <Sparkle x={STATUE.x + 60} y={1120} s={0.6 + 0.2 * Math.sin(f * 0.2)} />
      <Sparkle x={1560} y={1150} s={0.6 + 0.2 * Math.sin(f * 0.2 + 1)} />
    </PlazaWorld>
  );
};

// =====================================================================================================
// 30 · 2224-2309 · chicos acarician la estatua: ningún otro perro lo tiene
// =====================================================================================================
const FX30: CamFx = {
  start: 2224,
  keys: [
    {f: 2224, x: 460, y: 1280, z: 1.45},
    {f: 2225, x: 600, y: 1300, z: 1.55, d: 80},
  ],
  punches: [{f: 2235, a: 0.08}, {f: 2280, a: 0.08}],
  push: 0.0005,
};
export const Scene30: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX30, f));
  const head = {x: 575, y: 1110};
  const K1 = {x: 380, y: 1440, s: 0.8};
  const K2 = {x: 720, y: 1440, s: 0.8};
  const pet = Math.sin(f * 0.25) * 10;
  return (
    <PlazaWorld g={f} cam={cam} mood="day" crowd={0} flowers={false} shine={1}>
      <Kid k={0} x={K1.x} y={K1.y} s={K1.s} face="happy" pose={pose({ra: reachP(K1.x, K1.y, K1.s, 1, head.x - 60 + pet, head.y + 70, 1)})} />
      <Kid k={1} x={K2.x} y={K2.y} s={K2.s} flip face="happy" pose={pose({ra: reachP(K2.x, K2.y, K2.s, 1, head.x + 20 - pet, head.y + 90, 1, true)})} />
      <Kid k={2} x={880} y={1520} s={0.75} flip face="smile" pose={pose({ra: [150, -20]})} />
      <Halo x={head.x} y={head.y} r={110} o={0.6 + 0.3 * Math.sin(f * 0.2)} />
    </PlazaWorld>
  );
};

// =====================================================================================================
// 31 · 2309-2428 · la canción «Callejero»
// =====================================================================================================
const FX31: CamFx = {
  start: 2309,
  keys: [
    {f: 2309, x: 540, y: 1300, z: 1.15},
    {f: 2310, x: 560, y: 1340, z: 1.3, d: 40},
    {f: 2352, x: 600, y: 1250, z: 1.15, d: 14, e: 'out'},
    {f: 2387, x: 540, y: 1300, z: 1.35, d: 40},
  ],
  punches: [{f: 2352, a: 0.12}, {f: 2387, a: 0.06}],
  push: 0.0005,
};
export const Scene31: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX31, f));
  const ghost = clamp((f - 2346) / 14);
  return (
    <Street cam={cam} f={f} mood="sunset" lamps={false}>
      <rect x={-1400} y={STREET_Y} width={3900} height={1200} fill="#000" opacity={0.15} />
      <ellipse cx={460} cy={1640} rx={300} ry={60} fill={YEL2} opacity={0.4} />
      <Guitarist x={460} y={1640} s={1.3} strum={f * 0.4} face="happy" talk={0.6 * Math.abs(Math.sin(f * 0.3))} />
      {[0, 1, 2, 3].map((i) => {
        const u = ((f - 2309) * 0.018 + i * 0.25) % 1;
        return <MNote key={i} x={560 + i * 70 + 50 * Math.sin(f * 0.07 + i)} y={1320 - u * 520} s={0.7} rot={12 * Math.sin(f * 0.1 + i)} o={Math.sin(Math.PI * u)} />;
      })}
      {ghost > 0 && (
        <g opacity={0.85 * ghost}>
          <Halo x={800} y={960} r={260} o={1} c={YEL} />
          <g transform={`translate(800 ${1100 - 10 * Math.sin(f * 0.08)}) scale(${0.9 + 0.1 * ghost}) translate(-800 -1100)`}>
            <Dog x={760} y={1100} s={1.3} pose="sit" face="happy" collar wag={f * 0.3} f={f} />
          </g>
        </g>
      )}
    </Street>
  );
};

// =====================================================================================================
// 32 · 2428-2517 · presentador: ¿conocías la historia de Fernando? Te leo en los comentarios
// =====================================================================================================
const P32 = {x: 420, y: 1625, s: 2.2};
const FX32: CamFx = {
  start: 2428,
  keys: [
    {f: 2428, x: 560, y: 1060, z: 0.95},
    {f: 2429, x: 560, y: 1020, z: 1.05, d: 30},
    {f: 2488, x: 620, y: 980, z: 1.1, d: 14},
  ],
  punches: [{f: 2462, a: 0.1}, {f: 2504, a: 0.08}],
  push: 0.0006,
};
export const Scene32: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX32, f));
  const head = {x: P32.x, y: P32.y - 296 * P32.s};
  const bub = f >= 2500 ? back((f - 2500) / 8, 2.2) : 0;
  const ps: Pose =
    f < 2488
      ? {la: [14, 10], ra: reachP(P32.x, P32.y, P32.s, 1, 820, 1380, 1), ll: [7, 0], rl: [7, 0], tilt: -3}
      : {la: [14, 10], ra: reachP(P32.x, P32.y, P32.s, 1, head.x + 200, head.y - 120, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  return (
    <Lab cam={cam}>
      <Stick x={P32.x} y={P32.y} s={P32.s} coat glasses pose={ps} face="smile" blink={blinkAt(f, 32)} talk={talkAt(f) * 0.5} />
      <Dog x={820} y={1625} s={1.6} pose="sit" collar face="happy" wag={f * 0.6} f={f} blink={blinkAt(f, 33)} />
      {bub > 0 && <Bubble x={760} y={520} s={1.3 * bub} f={f} />}
    </Lab>
  );
};

// =====================================================================================================
// 33 · 2517-2585 · sigue a El Club del Dato (botón + logo)
// =====================================================================================================
const FX33: CamFx = {
  start: 2517,
  keys: [
    {f: 2517, x: 600, y: 1000, z: 1.1},
    {f: 2519, x: 600, y: 1040, z: 0.98, d: 16, e: 'out'},
    {f: 2560, x: 580, y: 1000, z: 1.02, d: 20},
  ],
  punches: [{f: 2537, a: 0.1}, {f: 2554, a: 0.12}],
  push: 0.0006,
};
export const Scene33: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX33, f));
  const P = {x: 420, y: 1625, s: 2.2};
  const ps: Pose = {la: [14, 10], ra: reachP(P.x, P.y, P.s, 1, 520, 640, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  const follow = f >= 2535 ? back((f - 2535) / 8, 2.6) : 0;
  const logo = f >= 2552 ? back((f - 2552) / 8, 2.2) : 0;
  return (
    <Lab cam={cam}>
      <Stick x={P.x} y={P.y} s={P.s} coat glasses pose={ps} face="happy" blink={blinkAt(f, 34)} talk={talkAt(f) * 0.5} />
      <Dog x={820} y={1625} s={1.6} pose="sit" collar face="happy" wag={f * 0.8} f={f} />
      {follow > 0 && <FollowBtn x={560} y={560} s={follow} />}
      {logo > 0 && <Logo x={540} y={330} s={0.86 * logo} rot={-3 + Math.sin(f * 0.05)} />}
    </Lab>
  );
};

// =====================================================================================================
// 34 · 2585-2760 · vuelta a la plaza y zoom in hasta la estatua del principio: bucle
// =====================================================================================================
export const Scene34: React.FC<SceneProps> = ({f, mod}) => {
  const g = f - (TOTAL - 1);
  const u = smoother((f - 2585) / (TOTAL - 1 - 2585));
  const c0 = {x: 540, y: 1340, z: 0.84, r: 0};
  const cam = mod({
    x: lerp(c0.x, CAM0.x, u),
    y: lerp(c0.y, CAM0.y, u),
    z: Math.exp(lerp(Math.log(c0.z), Math.log(CAM0.z), u)),
    r: lerp(c0.r, CAM0.r, u),
  });
  return <PlazaOpen g={g} cam={cam} />;
};

export const unused3 = {WHITE, ScreenRect, Flowers, YEL, Lamp};
