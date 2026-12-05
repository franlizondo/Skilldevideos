// Escenas 18-28: la liberación, la promesa, el reencuentro y el cierre en bucle.
import React from 'react';
import {CamFx, Layer, camera, clamp, lerp, rand, smoother} from './cam';
import {INK, WHITE, YEL, YEL2, Stick, Pose} from './draw';
import {Lab, SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {Person} from './person';
import {reachP} from './rig';
import {Bubble, FollowBtn, Logo, Plane, PressCam, Sparkle} from './art';
import {ArgFlag, Church, ClassicCar, Embassy, Facades, Glass, Palm, Plaque, SeaWall, Sun, NIGHTC, SUNSET, SUNSET2, TURQ} from './cuba';
import {Fangio, Glare, RaceWorld, Rebel, Sky, pose, slow} from './cast';
import {CAM0} from './scenes1';
import {TOTAL} from './story';

// =====================================================================================================
// 18 · 2033-2159 · querían dejarlo en una iglesia; Fangio sugiere la embajada argentina
// =====================================================================================================
const FX18: CamFx = {
  start: 2033,
  keys: [
    {f: 2033, x: 540, y: 900, z: 0.9},
    {f: 2034, x: 520, y: 880, z: 1.0, d: 30},
    {f: 2062, x: 540, y: 700, z: 1.2, d: 12, e: 'out'},
    {f: 2083, x: 1640, y: 1000, z: 0.95, d: 12, e: 'inout'},
    {f: 2120, x: 1580, y: 720, z: 1.4, d: 10, e: 'out'},
  ],
  punches: [{f: 2062, a: 0.1}, {f: 2088, a: 0.08}, {f: 2120, a: 0.14}],
  push: 0.0006,
};
export const Scene18: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX18, f));
  const g = f - 2033;
  return (
    <g>
      <Sky night />
      <Layer cam={cam} p={0.2}>
        <circle cx={780} cy={320} r={80} fill="#FFF6C8" stroke={INK} strokeWidth={8} />
      </Layer>
      <Layer cam={cam} p={0.55}>
        <Facades x={-600} y={1420} n={11} seed={6} night w={300} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1500} width={3600} height={700} fill="#2B2F3A" stroke={INK} strokeWidth={10} />
        <Church x={540} y={1500} s={0.95} />
        <Embassy x={1640} y={1500} s={1.0} f={f} />
        <Palm x={1100} y={1520} s={0.9} f={f} lean={-5} />
        <ClassicCar x={lerp(-200, 1250, smoother(clamp(g / 110)))} y={1680} s={0.6} f={f} color="#1B2A4A" roof="#3A4466" people={2} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 19 · 2159-2275 · plano picado: el auto llega a la embajada; Fangio baja tranquilo, sano y salvo
// =====================================================================================================
const FX19: CamFx = {
  start: 2159,
  keys: [
    {f: 2159, x: 540, y: 1100, z: 0.85, r: -4},
    {f: 2160, x: 560, y: 1150, z: 0.95, r: -2, d: 30},
    {f: 2193, x: 300, y: 560, z: 1.7, d: 8, e: 'out'},
    {f: 2207, x: 560, y: 1200, z: 1.2, d: 12, e: 'out'},
    {f: 2242, x: 600, y: 1250, z: 1.45, d: 30},
  ],
  punches: [{f: 2170, a: 0.08}, {f: 2193, a: 0.14}, {f: 2259, a: 0.08}],
  push: 0.0006,
};
export const Scene19: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX19, f));
  const arrive = smoother(clamp((f - 2159) / 26));
  const out = clamp((f - 2200) / 20);
  const carX = lerp(-400, 560, arrive);
  return (
    <g>
      <ScreenRect fill="#2B2F3A" />
      <Layer cam={cam} p={1}>
        {/* vereda y puerta vistas desde arriba en diagonal */}
        <path d="M-600,900 L1700,700 L1700,-400 L-600,-400 Z" fill="#E9ECF2" stroke={INK} strokeWidth={10} />
        {Array.from({length: 6}).map((_, i) => (
          <rect key={i} x={-120 + i * 240} y={300 - i * 20} width={110} height={160} rx={6} fill={rand(i, 2) < 0.6 ? YEL2 : NIGHTC} stroke={INK} strokeWidth={7} />
        ))}
        <rect x={500} y={560} width={180} height={260} fill="#6B4A2A" stroke={INK} strokeWidth={9} />
        <ArgFlag x={300} y={740} s={0.85} f={f} />
        <path d="M-600,900 L1700,700 L1700,1050 L-600,1250 Z" fill="#C8CDD8" stroke={INK} strokeWidth={8} />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-500 + i * 300} y={1580 - i * 26} width={160} height={16} fill={WHITE} opacity={0.7} transform={`rotate(-5 ${-500 + i * 300} ${1580 - i * 26})`} />
        ))}
        <ClassicCar x={carX} y={1500} s={1.0} f={f} color="#1B2A4A" roof="#3A4466" people={out > 0 ? 2 : 3} />
        {out > 0 && (
          <Fangio
            x={lerp(carX + 60, 640, out)}
            y={lerp(1450, 1150, out)}
            s={1.4}
            face="smile"
            blink={blinkAt(f, 19)}
            pose={pose({la: [10 + 14 * Math.sin(f * 0.4) * (out < 1 ? 1 : 0), 10], ra: [10 - 14 * Math.sin(f * 0.4) * (out < 1 ? 1 : 0), 10]})}
          />
        )}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 20 · 2275-2362 · periodistas y flashes: «me trataron bien»
// =====================================================================================================
const FLASH = [2280, 2290, 2299, 2312, 2326, 2343, 2350];
const FX20: CamFx = {
  start: 2275,
  keys: [
    {f: 2275, x: 540, y: 1100, z: 0.95},
    {f: 2276, x: 540, y: 1050, z: 1.05, d: 30},
    {f: 2308, x: 540, y: 1250, z: 1.5, d: 12, e: 'out'},
  ],
  punches: [{f: 2284, a: 0.08}, {f: 2343, a: 0.14}],
  push: 0.0007,
};
export const Scene20: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX20, f));
  const fl = FLASH.reduce((a, k) => Math.max(a, f >= k ? clamp(1 - (f - k) / 5) : 0), 0);
  const press = [
    {x: 120, y: 1900, s: 1.6, k: 0},
    {x: 950, y: 1900, s: 1.6, k: 1},
    {x: 300, y: 1980, s: 1.9, k: 2},
    {x: 780, y: 1990, s: 1.9, k: 3},
  ];
  return (
    <g>
      <ScreenRect fill={NIGHTC} />
      <Layer cam={cam} p={0.6}>
        <Embassy x={540} y={1500} s={1.3} f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1600} width={2400} height={700} fill="#3A4466" />
        <Fangio x={540} y={1640} s={1.9} face="happy" blink={blinkAt(f, 20)} talk={f > 2308 ? talkAt(f) : 0} pose={pose({la: [30, 40], ra: [140, 20 * Math.sin(f * 0.2)]})} />
      </Layer>
      <Layer cam={cam} p={1.25}>
        {press.map((p, i) => {
          const cx = p.x + (p.x < 540 ? 110 : -110);
          const cy = p.y - 200 * p.s;
          const my = FLASH.reduce((a, k, j) => Math.max(a, j % 4 === i && f >= k ? clamp(1 - (f - k) / 6) : 0), 0);
          return (
            <g key={i}>
              <Person x={p.x} y={p.y} s={p.s} outfit="suit" hair={i % 2 ? 'gray' : 'bob'} back flip={p.x > 540} pose={pose({la: reachP(p.x, p.y, p.s, -1, cx, cy, 1, p.x > 540), ra: reachP(p.x, p.y, p.s, 1, cx, cy, 1, p.x > 540)})} />
              <PressCam x={cx} y={cy} s={1.2} flash={my} />
            </g>
          );
        })}
      </Layer>
      <Glare o={fl * 0.45} />
    </g>
  );
};

// =====================================================================================================
// 21 · 2362-2567 · la despedida desde el auto: «usted va a ser nuestro invitado de honor»
// =====================================================================================================
const FX21: CamFx = {
  start: 2362,
  keys: [
    {f: 2362, x: 540, y: 1200, z: 0.9},
    {f: 2363, x: 560, y: 1200, z: 1.0, d: 34},
    {f: 2400, x: 700, y: 1250, z: 1.5, d: 12, e: 'out'},
    {f: 2442, x: 760, y: 1380, z: 2.0, d: 14, e: 'out'},
    {f: 2498, x: 320, y: 1200, z: 1.7, d: 14, e: 'inout'},
    {f: 2525, x: 320, y: 1235, z: 2.2, d: 8, e: 'out'},
  ],
  punches: [{f: 2417, a: 0.1}, {f: 2472, a: 0.1}, {f: 2525, a: 0.14}],
  push: 0.0005,
};
export const Scene21: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX21, f));
  const F = {x: 300, y: 1620, s: 1.7};
  const wave = Math.sin(f * 0.35);
  const sp = f >= 2528 ? back((f - 2528) / 8, 2) : 0;
  const car = {x: 760, y: 1640, s: 1.05};
  const faces = [
    {x: car.x - 60, y: car.y - 150},
    {x: car.x + 50, y: car.y - 150},
  ];
  return (
    <g>
      <Sky night />
      <Layer cam={cam} p={0.5}>
        <Embassy x={540} y={1450} s={1.2} f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1600} width={2400} height={700} fill="#2B2F3A" stroke={INK} strokeWidth={10} />
        <Fangio x={F.x} y={F.y} s={F.s} face={f >= 2525 ? 'happy' : 'smile'} blink={blinkAt(f, 21)} pose={pose({ra: [150 + 20 * wave, 10], la: [14, 10]})} />
        <ClassicCar x={car.x} y={car.y} s={car.s} f={0} color="#1B2A4A" roof="#3A4466" />
        <clipPath id="win21">
          <rect x={car.x - 400} y={car.y - 900} width={800} height={900 - 128 * car.s} />
        </clipPath>
        <g clipPath="url(#win21)">
          {faces.map((p, i) => (
            <Rebel key={i} k={i} x={p.x} y={p.y + 212} s={0.75} face={i === 0 ? 'happy' : 'smile'} talk={i === 1 && f >= 2442 ? talkAt(f) : 0} blink={blinkAt(f, 30 + i)} noLegs pose={pose({la: [150 + 18 * Math.sin(f * 0.35 + i), 10], ra: [14, 10]})} />
          ))}
        </g>
        {sp > 0 && [0, 1, 2].map((i) => <Sparkle key={i} x={F.x - 160 + i * 150} y={F.y - 560 * F.s / 1.7 - (i % 2) * 60} s={1.2 * sp} />)}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 22 · 2567-2663 · «y lo cumplieron»: Fangio, ya mayor, vuelve a La Habana (cámara lenta)
// =====================================================================================================
const FX22: CamFx = {
  start: 2567,
  keys: [
    {f: 2567, x: 540, y: 900, z: 1.0},
    {f: 2568, x: 540, y: 860, z: 1.1, d: 30},
    {f: 2596, x: 540, y: 1100, z: 1.0, d: 14, e: 'inout'},
    {f: 2621, x: 540, y: 1000, z: 1.4, d: 10, e: 'out'},
  ],
  punches: [{f: 2573, a: 0.1}, {f: 2596, a: 0.08}, {f: 2621, a: 0.12}],
  push: 0.0006,
};
export const Scene22: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX22, f));
  const g = slow(f, 2567, 2590, 0.35);
  const P = {x: lerp(1250, 540, smoother(clamp((g - 2580) / 30))), y: 1660, s: 1.9};
  const step = P.x > 545 ? Math.sin(g * 0.45) : 0;
  return (
    <g>
      <Sky />
      <Layer cam={cam} p={0.25}>
        <Sun x={830} y={420} r={110} />
        <g transform={`translate(${lerp(-200, 1300, (g - 2567) / 90)} ${lerp(560, 360, (g - 2567) / 90)})`}>
          <Plane x={0} y={0} s={0.9} rot={-8} />
        </g>
      </Layer>
      <Layer cam={cam} p={0.5}>
        <rect x={-600} y={1000} width={2400} height={400} fill={TURQ} />
        <SeaWall x0={-800} x1={2000} y={1400} f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1640} width={2400} height={700} fill="#D9D2C0" stroke={INK} strokeWidth={10} />
        <Palm x={120} y={1660} s={1.1} f={f} lean={6} />
        <Fangio
          x={P.x}
          y={P.y}
          s={P.s}
          old
          flip
          face="happy"
          blink={blinkAt(f, 22)}
          pose={{la: [10 + 16 * step, 10], ra: P.x > 545 ? [10 - 16 * step, 10] : [150, 10], ll: [8 + 20 * step, 0], rl: [8 - 20 * step, 0]}}
        />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 23 · 2663-2746 · el abrazo con sus secuestradores, ahora mayores (paralaje)
// =====================================================================================================
const FX23: CamFx = {
  start: 2663,
  keys: [
    {f: 2663, x: 480, y: 1250, z: 1.0},
    {f: 2664, x: 600, y: 1260, z: 1.15, d: 80},
  ],
  punches: [{f: 2666, a: 0.08}, {f: 2692, a: 0.12}],
  push: 0.0007,
};
export const Scene23: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX23, f));
  const hug = smoother(clamp((f - 2668) / 14));
  const F = {x: 520, y: 1700, s: 1.9};
  const R1 = {x: lerp(820, 700, hug), y: 1700, s: 1.85};
  const R2 = {x: 240, y: 1720, s: 1.8};
  const sh = {x: (F.x + R1.x) / 2, y: F.y - 236 * F.s + 40};
  return (
    <g>
      <Sky sunset />
      <Layer cam={cam} p={0.2}>
        <Sun x={540} y={900} r={160} color={SUNSET2} />
      </Layer>
      <Layer cam={cam} p={0.45}>
        <rect x={-600} y={1000} width={2400} height={500} fill="#E07A5F" />
        <SeaWall x0={-800} x1={2000} y={1500} f={f} />
      </Layer>
      <Layer cam={cam} p={0.75}>
        <Palm x={-40} y={1640} s={1.1} f={f} lean={7} />
        <Palm x={1060} y={1640} s={1.0} f={f} lean={-7} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1690} width={2400} height={700} fill="#D9D2C0" stroke={INK} strokeWidth={10} />
        <Rebel k={1} old x={R2.x} y={R2.y} s={R2.s} face="happy" noBand blink={blinkAt(f, 40)} pose={pose({la: [30, 40], ra: reachP(R2.x, R2.y, R2.s, 1, F.x - 60, F.y - 250 * F.s, -1)})} />
        <Fangio
          x={F.x}
          y={F.y}
          s={F.s}
          old
          face="happy"
          blink={blinkAt(f, 23)}
          pose={{la: [14, 10], ra: reachP(F.x, F.y, F.s, 1, R1.x + 40 * hug, sh.y - 40 + 40 * hug, -1), ll: [6, 0], rl: [6, 0], tilt: 6 * hug}}
        />
        <Rebel
          k={0}
          old
          x={R1.x}
          y={R1.y}
          s={R1.s}
          flip
          face="happy"
          noBand
          blink={blinkAt(f, 41)}
          pose={{la: reachP(R1.x, R1.y, R1.s, -1, F.x - 40 * hug, sh.y - 40 + 40 * hug, -1, true), ra: [14, 10], ll: [6, 0], rl: [6, 0], tilt: -6 * hug}}
        />
      </Layer>
      <Layer cam={cam} p={1.35}>
        <Palm x={1180} y={2200} s={1.5} f={f} lean={-9} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 24 · 2746-2831 · la placa en la pared del hotel (salida por zoom a la placa)
// =====================================================================================================
const PLQ = {x: 600, y: 900, s: 1.1};
const FX24: CamFx = {
  start: 2746,
  keys: [
    {f: 2746, x: 540, y: 1100, z: 0.8},
    {f: 2747, x: 560, y: 1050, z: 0.9, d: 30},
    {f: 2774, x: PLQ.x, y: PLQ.y, z: 1.5, d: 14, e: 'out'},
    {f: 2792, x: PLQ.x, y: PLQ.y, z: 1.8, d: 30},
  ],
  punches: [{f: 2751, a: 0.12}, {f: 2774, a: 0.08}],
  push: 0.0006,
};
export const target24 = () => ({x: PLQ.x, y: PLQ.y});
export const Scene24: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX24, f));
  const gl = clamp((f - 2756) / 30);
  return (
    <g>
      <Sky />
      <Layer cam={cam} p={1}>
        <rect x={-400} y={-400} width={1900} height={2000} fill="#E9D8A6" stroke={INK} strokeWidth={12} />
        {Array.from({length: 10}).map((_, i) => (
          <line key={i} x1={-400} y1={-300 + i * 200} x2={1500} y2={-300 + i * 200} stroke="#D9C48C" strokeWidth={6} />
        ))}
        <rect x={60} y={200} width={200} height={420} fill="#2E6F73" stroke={INK} strokeWidth={9} />
        <rect x={940} y={200} width={200} height={420} fill="#2E6F73" stroke={INK} strokeWidth={9} />
        <Plaque x={PLQ.x} y={PLQ.y} s={PLQ.s} glint={gl} />
        <rect x={-400} y={1500} width={1900} height={600} fill="#3A2A1C" />
        <Person x={250} y={1700} s={1.4} outfit="suit" hair="gray" back pose={pose({})} />
        <Person x={880} y={1720} s={1.35} outfit="shirt" color="#FFF1D6" hair="bob" back pose={pose({ra: [60, 60]})} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 25 · 2831-2953 · amigos: el brindis al atardecer en el Malecón
// =====================================================================================================
export const source25 = {x: 540, y: 1250};
const FX25: CamFx = {
  start: 2831,
  keys: [
    {f: 2831, x: 540, y: 1300, z: 1.6},
    {f: 2843, x: 540, y: 1400, z: 1.0, d: 30, e: 'out'},
    {f: 2891, x: 540, y: 1390, z: 1.6, d: 10, e: 'out'},
    {f: 2924, x: 540, y: 1350, z: 1.25, d: 16},
  ],
  punches: [{f: 2843, a: 0.08}, {f: 2891, a: 0.14}, {f: 2924, a: 0.08}],
  push: 0.0006,
};
export const Scene25: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX25, f));
  const up = smoother(clamp((f - 2880) / 10));
  const clink = f >= 2891 && f < 2899;
  const people = [
    {x: 400, k: 0, rebel: true, flip: false},
    {x: 560, k: -1, rebel: false, flip: false},
    {x: 720, k: 1, rebel: true, flip: true},
  ];
  const meet = {x: 560, y: lerp(1260, 1145, up)};
  return (
    <g>
      <Sky sunset />
      <Layer cam={cam} p={0.2}>
        <Sun x={540} y={1050} r={180} color={SUNSET} />
      </Layer>
      <Layer cam={cam} p={0.45}>
        <rect x={-600} y={1080} width={2400} height={420} fill="#E07A5F" />
        {Array.from({length: 12}).map((_, i) => (
          <path key={i} d={`M${-200 + ((i * 190 + f * 2) % 1500)},${1180 + (i % 4) * 70} q30,-14 60,0`} fill="none" stroke={YEL2} strokeWidth={6} opacity={0.7} />
        ))}
        <SeaWall x0={-800} x1={2000} y={1500} f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1680} width={2400} height={700} fill="#D9D2C0" stroke={INK} strokeWidth={10} />
        {people.map((p, i) => {
          const P = {x: p.x, y: 1700, s: 1.6};
          const side = (p.x > 560 ? -1 : 1) as 1 | -1;
          const mo = p.x < 560 ? -50 : p.x > 560 ? 50 : 0;
          const hx = lerp(p.x + side * 110, meet.x + mo, up);
          const hy = lerp(P.y - 160 * P.s, meet.y - (mo === 0 ? 12 : 0), up);
          const arm = reachP(P.x, P.y, P.s, (p.flip ? -side : side) as 1 | -1, hx, hy + 30, -1, p.flip);
          const ps: Pose = p.flip ? {la: arm, ra: [14, 10], ll: [6, 0], rl: [6, 0]} : side === 1 ? {la: [14, 10], ra: arm, ll: [6, 0], rl: [6, 0]} : {la: arm, ra: [14, 10], ll: [6, 0], rl: [6, 0]};
          return (
            <g key={i}>
              {p.rebel ? (
                <Rebel k={p.k} old x={P.x} y={P.y} s={P.s} flip={p.flip} noBand face="happy" blink={blinkAt(f, 50 + i)} pose={ps} />
              ) : (
                <Fangio x={P.x} y={P.y} s={P.s} old face="happy" blink={blinkAt(f, 25)} pose={ps} />
              )}
              <Glass x={hx} y={hy} s={0.8} rot={side * (1 - up) * 6} />
            </g>
          );
        })}
        {clink && [0, 1, 2, 3].map((i) => <Sparkle key={i} x={meet.x + Math.cos(i * 1.57 + 0.6) * 110} y={meet.y - 60 + Math.sin(i * 1.57 + 0.6) * 80} s={1.1} />)}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 26 · 2953-3047 · ¿vos los habrías perdonado? Te leo en los comentarios
// =====================================================================================================
const P26 = {x: 540, y: 1625, s: 2.3};
const FX26: CamFx = {
  start: 2953,
  keys: [
    {f: 2953, x: 540, y: 1040, z: 0.95},
    {f: 2955, x: 540, y: 1000, z: 1.05, d: 30},
    {f: 2975, x: 540, y: 820, z: 1.4, d: 10, e: 'out'},
    {f: 3000, x: 600, y: 900, z: 1.0, d: 12, e: 'out'},
  ],
  punches: [{f: 2975, a: 0.12}, {f: 3017, a: 0.1}],
  push: 0.0006,
};
export const Scene26: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX26, f));
  const bub = f >= 3002 ? back((f - 3002) / 8, 2.2) : 0;
  const head = {x: P26.x, y: P26.y - 296 * P26.s};
  const ps: Pose =
    f < 3000
      ? {la: [30, 60], ra: reachP(P26.x, P26.y, P26.s, 1, head.x + 40, head.y + 60, -1), ll: [7, 0], rl: [7, 0], tilt: 8}
      : {la: [14, 10], ra: reachP(P26.x, P26.y, P26.s, 1, head.x + 200, head.y - 120, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  return (
    <Lab cam={cam}>
      <Stick x={P26.x} y={P26.y} s={P26.s} coat glasses pose={ps} face={f < 3000 ? 'think' : 'smile'} blink={blinkAt(f, 120)} talk={talkAt(f) * 0.5} />
      {bub > 0 && <Bubble x={820} y={520} s={1.4 * bub} f={f} />}
    </Lab>
  );
};

// =====================================================================================================
// 27 · 3047-3095 · sigue a El Club del Dato: botón de seguir y logo
// =====================================================================================================
const FX27: CamFx = {
  start: 3047,
  keys: [
    {f: 3047, x: 600, y: 1000, z: 1.1},
    {f: 3049, x: 640, y: 1040, z: 0.98, d: 16, e: 'out'},
    {f: 3080, x: 600, y: 1000, z: 1.02, d: 14},
  ],
  punches: [{f: 3050, a: 0.1}, {f: 3066, a: 0.12}],
  push: 0.0006,
};
export const Scene27: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX27, f));
  const P = {x: 640, y: 1625, s: 2.3};
  const pose27: Pose = {la: [14, 10], ra: reachP(P.x, P.y, P.s, 1, 790, 640, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  const follow = f >= 3050 ? back((f - 3050) / 8, 2.6) : 0;
  const logo = f >= 3064 ? back((f - 3064) / 8, 2.2) : 0;
  return (
    <Lab cam={cam}>
      <Stick x={P.x} y={P.y} s={P.s} coat glasses pose={pose27} face="happy" blink={blinkAt(f, 13)} talk={talkAt(f) * 0.5} />
      {follow > 0 && <FollowBtn x={830} y={560} s={follow} />}
      {logo > 0 && <Logo x={560} y={400} s={0.86 * logo} rot={-3 + Math.sin(f * 0.05)} />}
    </Lab>
  );
};

// =====================================================================================================
// 28 · 3095-3240 · zoom out desde el casco de Fangio hasta el auto del principio: bucle
// =====================================================================================================
export const Scene28: React.FC<SceneProps> = ({f, mod}) => {
  const g = f - (TOTAL - 1);
  const u = smoother((f - 3095) / (TOTAL - 1 - 3095));
  // la cabeza del piloto dentro del auto (mundo de la escena 1)
  const hx = 540 - 60 * 1.05;
  const hy = 1610 - 110 * 1.05 - 130;
  const c0 = {x: hx, y: hy, z: 3.4, r: 0};
  const c1 = CAM0;
  const base = {
    x: lerp(c0.x, c1.x, u),
    y: lerp(c0.y, c1.y, u),
    z: Math.exp(lerp(Math.log(c0.z), Math.log(c1.z), u)),
    r: lerp(c0.r, c1.r, u),
  };
  const cam = mod({...base, y: base.y + 3 * Math.sin(g * 2.1)});
  return <RaceWorld g={g} cam={cam} />;
};

export const unused3 = {rand, YEL, WHITE, Church, ScreenRect, SUNSET, ArgFlag, Glare};
