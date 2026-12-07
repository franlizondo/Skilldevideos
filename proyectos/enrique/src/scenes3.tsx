// Escenas 28-38: el final irónico, el cierre y el bucle.
import React from 'react';
import {Cam, CamFx, Layer, camera, clamp, lerp, smoother} from './cam';
import {INK, WHITE, YEL, YEL2, Stick, Pose} from './draw';
import {SceneProps, ScreenRect, back, blinkAt, talkAt, Lab} from './common';
import {reachP} from './rig';
import {Bubble, FollowBtn, Logo, Sparkle} from './art';
import {GOLD} from './person';
import {
  Card,
  CrownObj,
  Edward,
  Galleon,
  Ghost,
  Glare,
  HALL_FLOOR,
  Hall,
  Isabel,
  King,
  ROYAL,
  Throne,
  THRONE_SEAT,
  WIFE,
  Wife,
  pose,
  slow,
} from './tudor';
import {CAM0, LetterWorld} from './scenes1';
import {TOTAL} from './story';
import {SIT} from './person';

const TH = {x: 540, y: HALL_FLOOR + 20, s: 1.0};
const SEAT = {x: TH.x, y: TH.y + THRONE_SEAT * TH.s};
const sitter = (s: number) => ({x: SEAT.x, y: SEAT.y + 128 * s, s});

// salón del trono, con la corona apoyada en el asiento cuando está vacío
const ThroneHall: React.FC<{cam: Cam; f: number; crown?: boolean; dark?: boolean; children?: React.ReactNode; fore?: React.ReactNode}> = ({cam, f, crown, dark, children, fore}) => (
  <Hall cam={cam} f={f} tint={dark ? 'rgba(10,10,30,0.35)' : undefined}>
    <Throne x={TH.x} y={TH.y} s={TH.s} />
    {children}
    {crown && <CrownObj x={SEAT.x} y={SEAT.y - 40} s={0.6} glint={0.5 + 0.5 * Math.sin(f * 0.1)} f={f} />}
    {fore}
  </Hall>
);

// =====================================================================================================
// 28 · 2516-2615 · Enrique murió en 1547: el trono vacío
// =====================================================================================================
const FX28: CamFx = {
  start: 2516,
  keys: [
    {f: 2516, x: 540, y: 1250, z: 0.85},
    {f: 2517, x: 540, y: 1300, z: 1.5, d: 95, e: 'inout'},
  ],
  punches: [{f: 2542, a: 0.08}, {f: 2557, a: 0.08}],
  push: 0.0003,
};
export const Scene28: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX28, f));
  return (
    <ThroneHall cam={cam} f={f} crown dark>
      <Wisp f={f} x={760} />
    </ThroneHall>
  );
};
// humo / polvo flotando
const Wisp: React.FC<{f: number; x: number}> = ({f, x}) => (
  <g opacity={0.35}>
    {[0, 1, 2, 3, 4].map((i) => {
      const t = ((f * 0.006 + i * 0.2) % 1);
      return <circle key={i} cx={x - 400 + i * 160 + 30 * Math.sin(f * 0.04 + i)} cy={1400 - t * 900} r={6} fill={YEL2} opacity={Math.sin(Math.PI * t)} />;
    })}
  </g>
);

// =====================================================================================================
// 29-30 · Eduardo, el niño rey… y se desvanece (murió a los 15)
// =====================================================================================================
const ED = sitter(0.95);
const FX29: CamFx = {
  start: 2615,
  keys: [
    {f: 2615, x: 540, y: 1200, z: 1.1},
    {f: 2616, x: 540, y: 1180, z: 1.25, d: 60},
    {f: 2681, x: 540, y: 1150, z: 1.4, d: 8, e: 'out'},
  ],
  punches: [{f: 2657, a: 0.1}, {f: 2683, a: 0.1}],
  push: 0.0004,
};
export const Scene29: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX29, f));
  return (
    <ThroneHall cam={cam} f={f}>
      <Edward x={ED.x} y={ED.y} s={ED.s} face={f >= 2683 ? 'grin' : 'smile'} pose={{...SIT, la: [30, 40], ra: f >= 2683 ? [150, -20] : [30, 40]}} blink={blinkAt(f, 40)} />
      {f >= 2683 && [0, 1].map((i) => <Sparkle key={i} x={340 + i * 400} y={760} s={0.7} />)}
    </ThroneHall>
  );
};
const FX30: CamFx = {
  start: 2702,
  keys: [
    {f: 2702, x: 540, y: 1150, z: 1.5},
    {f: 2703, x: 540, y: 1200, z: 1.2, d: 60, e: 'inout'},
  ],
  punches: [{f: 2707, a: 0.08}, {f: 2734, a: 0.1}],
  push: 0.0003,
};
export const Scene30: React.FC<SceneProps> = ({f, mod}) => {
  const g = slow(f, 2708, 2745, 0.45);
  const cam = mod(camera(FX30, g));
  const fade = clamp((g - 2712) / 24);
  return (
    <ThroneHall cam={cam} f={f} crown={fade > 0.95} dark>
      <g opacity={1 - fade} filter={fade > 0 ? 'url(#ghost)' : undefined} transform={`translate(0 ${-60 * fade})`}>
        <Edward x={ED.x} y={ED.y} s={ED.s} face="sad" pose={{...SIT, la: [30, 40], ra: [30, 40]}} />
      </g>
      {fade > 0.95 && <CrownObj x={SEAT.x} y={SEAT.y - 40 - 40 * (1 - clamp((g - 2736) / 6))} s={0.6} f={f} />}
    </ThroneHall>
  );
};

// =====================================================================================================
// 31 · 2773-2860 · ¿Y la hija de Ana Bolena, la que él no quería?
// =====================================================================================================
const IS = {x: 300, y: HALL_FLOOR + 80, s: 1.3};
const GH = {x: 860, y: HALL_FLOOR - 40, s: 1.25};
const FX31: CamFx = {
  start: 2773,
  keys: [
    {f: 2773, x: 400, y: 1300, z: 1.1},
    {f: 2774, x: 420, y: 1320, z: 1.2, d: 30},
    {f: 2829, x: 760, y: 1250, z: 1.4, d: 8, e: 'out'},
  ],
  punches: [{f: 2798, a: 0.08}, {f: 2831, a: 0.12}],
  push: 0.0004,
};
export const Scene31: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX31, f));
  const walk = clamp((f - 2773) / 30);
  const gh = clamp((f - 2815) / 12);
  const step = Math.sin(f * 0.5) * 18 * (1 - walk);
  return (
    <ThroneHall cam={cam} f={f} crown>
      <Isabel x={IS.x - 300 * (1 - walk)} y={IS.y} s={IS.s} face="smile" pose={pose({ll: [6 + step, 0], rl: [6 - step, 0]})} blink={blinkAt(f, 41)} />
      {gh > 0 && (
        <Ghost o={0.55 * gh}>
          <King x={GH.x} y={GH.y - 20 * Math.sin(f * 0.08)} s={GH.s} age="old" cane={false} flip face={f >= 2831 ? 'frown' : 'think'} pose={pose({ra: [70, 30]})} />
        </Ghost>
      )}
    </ThroneHall>
  );
};

// =====================================================================================================
// 32 · 2860-2922 · se convirtió en Isabel I: toma la corona (cámara lenta)
// =====================================================================================================
const IS32 = {x: 360, y: HALL_FLOOR + 80, s: 1.3};
const FX32: CamFx = {
  start: 2860,
  keys: [
    {f: 2860, x: 450, y: 1150, z: 1.4},
    {f: 2861, x: 450, y: 1120, z: 1.6, d: 60, e: 'inout'},
  ],
  punches: [{f: 2884, a: 0.12}, {f: 2895, a: 0.1}],
  push: 0.0003,
};
export const Scene32: React.FC<SceneProps> = ({f, mod}) => {
  const g = slow(f, 2862, 2884, 0.4);
  const cam = mod(camera(FX32, g));
  const head = {x: IS32.x, y: IS32.y - 296 * IS32.s};
  // la corona va del trono a la cabeza
  const t = smoother(clamp((g - 2864) / 18));
  const c = {x: lerp(SEAT.x, head.x, t), y: lerp(SEAT.y - 40, head.y - 120 * IS32.s, t) - 160 * Math.sin(Math.PI * t)};
  const crowned = g >= 2882;
  const hands = reachP(IS32.x, IS32.y, IS32.s, 1, c.x - 30, c.y + 30, 1, true);
  const hands2 = reachP(IS32.x, IS32.y, IS32.s, -1, c.x + 30 - 60, c.y + 30, 1, true);
  return (
    <g>
      <ThroneHall cam={cam} f={f}>
        <Isabel x={IS32.x} y={IS32.y} s={IS32.s} face={crowned ? 'happy' : 'wow'} crown={crowned} pose={crowned ? pose({la: [20, 10], ra: [20, 10]}) : pose({la: hands2, ra: hands})} blink={blinkAt(f, 42)} />
        {!crowned && <CrownObj x={c.x} y={c.y} s={0.6} glint={t} f={f} />}
        {crowned && [0, 1, 2, 3, 4].map((i) => <Sparkle key={i} x={head.x - 200 + i * 100} y={head.y - 220 + 30 * Math.sin(f * 0.3 + i)} s={0.6} />)}
      </ThroneHall>
      <Glare o={crowned ? Math.max(0, 1 - (g - 2882) / 8) * 0.6 : 0} c={YEL2} />
    </g>
  );
};

// =====================================================================================================
// 33 · 2922-3027 · una de las reinas más poderosas: zoom out épico con barcos
// =====================================================================================================
const CL = {x: 540, y: 1300};
const FX33: CamFx = {
  start: 2922,
  keys: [
    {f: 2922, x: CL.x, y: CL.y - 296 * 1.3 + 220, z: 1.9},
    {f: 2923, x: 600, y: 1080, z: 0.55, d: 95, e: 'inout'},
  ],
  punches: [{f: 2957, a: 0.06}, {f: 2999, a: 0.06}],
  push: 0.0002,
};
export const Scene33: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX33, f));
  return (
    <g>
      <ScreenRect fill="#FFB347" />
      <Layer cam={cam} p={0.15}>
        <circle cx={540} cy={900} r={260} fill={YEL2} />
      </Layer>
      <Layer cam={cam} p={0.5}>
        <rect x={-1500} y={1100} width={4200} height={1500} fill="#2F6FB5" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M-1500,${1180 + i * 120} q150,-30 300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0 t300,0`} stroke="#5A9BE0" strokeWidth={12} fill="none" transform={`translate(${(f * 2 + i * 100) % 300} 0)`} />
        ))}
        {[-900, -350, 1450, 2000].map((x, i) => (
          <Galleon key={x} x={x} y={1150 + (i % 2) * 120} s={0.9} f={f} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <path d="M-200,1300 L1300,1300 L1500,2600 L-400,2600 Z" fill="#7A9A4A" stroke={INK} strokeWidth={12} />
        <rect x={CL.x - 220} y={CL.y - 20} width={440} height={30} fill={ROYAL} stroke={INK} strokeWidth={8} />
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(${CL.x + d * 330} ${CL.y})`}>
            <line x1={0} y1={0} x2={0} y2={-620} stroke={INK} strokeWidth={10} />
            <path d={`M0,-620 L${d * 200},${-580 + 10 * Math.sin(f * 0.2)} L0,-520 Z`} fill={d < 0 ? ROYAL : '#F7F3EA'} stroke={INK} strokeWidth={6} />
          </g>
        ))}
        <Isabel x={CL.x} y={CL.y} s={1.3} crown face="happy" pose={pose({ra: [150, -20], la: [20, 10]})} blink={blinkAt(f, 43)} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 34 · 3027-3097 · gobernó 45 años; el fantasma de Enrique boquiabierto
// =====================================================================================================
const IST = sitter(1.2);
const FX34: CamFx = {
  start: 3027,
  keys: [
    {f: 3027, x: 600, y: 1150, z: 1.1},
    {f: 3028, x: 640, y: 1130, z: 1.2, d: 30},
    {f: 3063, x: 820, y: 1100, z: 1.5, d: 8, e: 'out'},
  ],
  punches: [{f: 3043, a: 0.12}, {f: 3065, a: 0.12}],
  shakes: [{f: 3065, a: 10}],
  push: 0.0004,
};
export const Scene34: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX34, f));
  const jaw = f >= 3062;
  return (
    <ThroneHall cam={cam} f={f}>
      <Isabel x={IST.x} y={IST.y} s={IST.s} crown face="smile" pose={{...SIT, la: [30, 40], ra: [30, 40]}} blink={blinkAt(f, 44)} />
      <Ghost o={0.55}>
        <King x={900} y={HALL_FLOOR - 60 - 20 * Math.sin(f * 0.08)} s={1.2} age="old" cane={false} flip face={jaw ? 'wow' : 'think'} pose={pose(jaw ? {la: [160, 10], ra: [160, 10]} : {ra: [70, 30]})} />
      </Ghost>
      {jaw && (
        <g transform={`translate(900 ${HALL_FLOOR - 60 - 296 * 1.2})`}>
          <ellipse cx={0} cy={46} rx={20} ry={30} fill={INK} opacity={0.6} />
        </g>
      )}
    </ThroneHall>
  );
};

// =====================================================================================================
// 35 · 3097-3326 · pantalla dividida: Enrique frustrado arriba, Isabel sonriente abajo
// =====================================================================================================
const SplitTop: React.FC<{f: number; cam: Cam}> = ({f, cam}) => {
  const K = {x: 540, y: HALL_FLOOR + 80, s: 1.35};
  const stomp = Math.abs(Math.sin(f * 0.35)) * 10;
  return (
    <Hall cam={cam} f={f} tint="rgba(30,10,10,0.25)">
      <King x={K.x} y={K.y - stomp} s={K.s} age="old" face="frown" pose={pose({la: [150, 30 * Math.sin(f * 0.3)], ra: [150, -30 * Math.sin(f * 0.3)], tilt: 5 * Math.sin(f * 0.3)})} blink={blinkAt(f, 45)} />
      {[-1, 1].map((d) => {
        const t = ((f - 3097) * 0.06) % 1;
        return <circle key={d} cx={K.x + d * (80 + 50 * t)} cy={K.y - 296 * K.s - 80 - 100 * t} r={20 + 30 * t} fill={WHITE} stroke={INK} strokeWidth={6} opacity={1 - t} />;
      })}
    </Hall>
  );
};
const SplitBot: React.FC<{f: number; cam: Cam}> = ({f, cam}) => (
  <ThroneHall cam={cam} f={f}>
    <Isabel x={IST.x} y={IST.y} s={IST.s} crown face="happy" pose={{...SIT, la: [30, 40], ra: [30, 40]}} blink={blinkAt(f, 46)} />
    {[0, 1, 2].map((i) => <Sparkle key={i} x={300 + i * 240} y={780 + 30 * Math.sin(f * 0.2 + i)} s={0.6} />)}
  </ThroneHall>
);
// foco: 0 = arriba (Enrique), 1 = abajo (Isabel)
const FOCUS: [number, number][] = [
  [3097, 0.5],
  [3160, 0.5],
  [3167, 0],
  [3206, 0],
  [3215, 1],
  [3230, 1],
  [3237, 0],
  [3262, 0],
  [3270, 1],
];
const focusAt = (f: number) => {
  for (let i = FOCUS.length - 1; i >= 0; i--) {
    if (f >= FOCUS[i][0]) {
      const [a, v] = FOCUS[i];
      const nx = FOCUS[i + 1];
      if (!nx) return v;
      const u = smoother(clamp((f - a) / (nx[0] - a)));
      return lerp(v, nx[1], u);
    }
  }
  return 0.5;
};
export const Scene35: React.FC<SceneProps> = ({f, mod}) => {
  const fo = focusAt(f);
  const split = lerp(1260, 660, fo); // línea divisoria en pantalla
  // golpe horizontal al cambiar de mitad (látigo)
  const vel = Math.abs(focusAt(f + 1) - focusAt(f - 1));
  const kick = 220 * vel;
  const zT = 1.25 + 0.2 * (1 - fo);
  const zB = 1.25 + 0.2 * fo;
  const camT = mod({x: 540 + (f - 3097) * 0.3 + kick, y: HALL_FLOOR + 80 - 296 * 1.35 + 90 / zT, z: zT, r: 0});
  const camB = mod({x: 540 - (f - 3097) * 0.3 - kick, y: IST.y - 296 * IST.s + 90 / zB, z: zB, r: 0});
  const topC = split / 2;
  const botC = (split + 1920) / 2;
  return (
    <g>
      <clipPath id="splitTop">
        <rect x={0} y={0} width={1080} height={split} />
      </clipPath>
      <clipPath id="splitBot">
        <rect x={0} y={split} width={1080} height={1920 - split} />
      </clipPath>
      <g clipPath="url(#splitTop)">
        <g transform={`translate(0 ${topC - 960})`}>
          <SplitTop f={f} cam={camT} />
        </g>
        <rect x={0} y={0} width={1080} height={split} fill="#000" opacity={0.35 * fo} />
      </g>
      <g clipPath="url(#splitBot)">
        <g transform={`translate(0 ${botC - 960})`}>
          <SplitBot f={f} cam={camB} />
        </g>
        <rect x={0} y={split} width={1080} height={1920 - split} fill="#000" opacity={0.35 * (1 - fo)} />
      </g>
      <rect x={-20} y={split - 12} width={1120} height={24} fill={YEL} stroke={INK} strokeWidth={8} />
      <g transform={`translate(540 ${split})`}>
        <circle r={56} fill={GOLD} stroke={INK} strokeWidth={8} />
        <path d="M-26,12 L-32,-22 L-14,-8 L0,-32 L14,-8 L32,-22 L26,12 Z" fill={ROYAL} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    </g>
  );
};

// =====================================================================================================
// 36 · 3326-3440 · ¿cuál de las seis…? el presentador con seis cartitas
// =====================================================================================================
const P36 = {x: 300, y: 1625, s: 2.0};
const FX36: CamFx = {
  start: 3326,
  keys: [
    {f: 3326, x: 560, y: 1120, z: 1.1},
    {f: 3327, x: 560, y: 1100, z: 1.0, d: 20, e: 'out'},
    {f: 3380, x: 600, y: 1080, z: 1.06, d: 40},
  ],
  punches: [{f: 3339, a: 0.08}, {f: 3386, a: 0.1}, {f: 3426, a: 0.08}],
  push: 0.0005,
};
export const Scene36: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX36, f));
  const head = {x: P36.x, y: P36.y - 296 * P36.s};
  const bub = f >= 3418 ? back((f - 3418) / 8, 2.2) : 0;
  const ps: Pose =
    f < 3398
      ? {la: [14, 10], ra: reachP(P36.x, P36.y, P36.s, 1, 700, 900, 1), ll: [7, 0], rl: [7, 0], tilt: -3}
      : {la: [14, 10], ra: reachP(P36.x, P36.y, P36.s, 1, head.x + 200, head.y - 120, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  return (
    <Lab cam={cam}>
      <Stick x={P36.x} y={P36.y} s={P36.s} coat glasses pose={ps} face="smile" blink={blinkAt(f, 47)} talk={talkAt(f) * 0.5} />
      {WIFE.map((c, i) => {
        const a = 3330 + i * 4;
        const k = f >= a ? back((f - a) / 7, 2.4) : 0;
        const x = 640 + (i % 2) * 260;
        const y = 820 + Math.floor(i / 2) * 330 + 8 * Math.sin(f * 0.1 + i);
        const win = i === 5 && f >= 3386;
        return (
          <g key={i} transform={`rotate(${(i % 2 ? 6 : -6) + 3 * Math.sin(f * 0.08 + i)} ${x} ${y})`}>
            <Card x={x} y={y} s={0.36 * k * (win ? 1.12 : 1)} flip={1} color={c}>
              <Wife n={i} x={0} y={380} s={1.2} face={win ? 'happy' : 'smile'} />
            </Card>
          </g>
        );
      })}
      {bub > 0 && <Bubble x={700} y={460} s={1.2 * bub} f={f} />}
    </Lab>
  );
};

// =====================================================================================================
// 37 · 3440-3505 · sigue a El Club del Dato (botón + logo)
// =====================================================================================================
const FX37: CamFx = {
  start: 3440,
  keys: [
    {f: 3440, x: 600, y: 1000, z: 1.1},
    {f: 3442, x: 600, y: 1040, z: 0.98, d: 16, e: 'out'},
    {f: 3480, x: 580, y: 1000, z: 1.02, d: 20},
  ],
  punches: [{f: 3459, a: 0.1}, {f: 3475, a: 0.12}],
  push: 0.0006,
};
export const Scene37: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX37, f));
  const P = {x: 420, y: 1625, s: 2.2};
  const ps: Pose = {la: [14, 10], ra: reachP(P.x, P.y, P.s, 1, 520, 640, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  const follow = f >= 3457 ? back((f - 3457) / 8, 2.6) : 0;
  const logo = f >= 3473 ? back((f - 3473) / 8, 2.2) : 0;
  return (
    <Lab cam={cam}>
      <Stick x={P.x} y={P.y} s={P.s} coat glasses pose={ps} face="happy" blink={blinkAt(f, 48)} talk={talkAt(f) * 0.5} />
      <Wife n={5} x={850} y={1625} s={1.3} flip face="happy" blink={blinkAt(f, 49)} />
      {follow > 0 && <FollowBtn x={560} y={560} s={follow} />}
      {logo > 0 && <Logo x={540} y={330} s={0.86 * logo} rot={-3 + Math.sin(f * 0.05)} />}
    </Lab>
  );
};

// =====================================================================================================
// 38 · 3505-TOTAL · vuelta al salón y zoom in hasta la carta del principio: bucle
// =====================================================================================================
export const Scene38: React.FC<SceneProps> = ({f, mod}) => {
  const g = f - (TOTAL - 1);
  const u = smoother((f - 3505) / (TOTAL - 1 - 3505));
  const c0 = {x: 540, y: 1250, z: 0.85, r: 0};
  const cam = mod({
    x: lerp(c0.x, CAM0.x, u),
    y: lerp(c0.y, CAM0.y, u),
    z: Math.exp(lerp(Math.log(c0.z), Math.log(CAM0.z), u)),
    r: lerp(c0.r, CAM0.r, u),
  });
  return <LetterWorld g={g} cam={cam} />;
};

export const unused3 = {WHITE, ScreenRect, YEL, King, Wife, Card, GOLD};
