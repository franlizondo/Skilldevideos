// Escenas 1-15: el gancho, el problema y la ruptura.
import React from 'react';
import {Cam, CamFx, Layer, camera, clamp, lerp, smoother} from './cam';
import {INK, WHITE, YEL, YEL2} from './draw';
import {SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {reachP, handAtP} from './rig';
import {Sparkle} from './art';
import {SIT, GOLD} from './person';
import {
  Baby,
  Bolt,
  CrownObj,
  Courtier,
  Cushion,
  Dome,
  EnglishChurch,
  EuroMap,
  Glare,
  HALL_FLOOR,
  Hall,
  Horse,
  Hourglass,
  King,
  Letter,
  Lute,
  MAP_UK,
  Pope,
  ROYAL,
  Throne,
  THRONE_SEAT,
  Wife,
  WIFE,
  pose,
  slow,
} from './tudor';

// nota musical simple
export const MNote: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M14,0 L14,-80 L44,-70 L44,-50 L14,-60" stroke={INK} strokeWidth={8} fill={YEL} strokeLinejoin="round" />
    <ellipse cx={0} cy={2} rx={18} ry={13} transform="rotate(-25 0 2)" fill={YEL} stroke={INK} strokeWidth={6} />
  </g>
);

// mitra suelta (para que caiga sobre la corona); local = centro de la cabeza
export const MitreObj: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34,-98 Q-40,-170 0,-200 Q40,-170 34,-98 Z" fill={WHITE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M0,-196 L0,-100 M-30,-140 L30,-140" stroke={GOLD} strokeWidth={8} />
  </g>
);

// castillo lejano con banderas
export const Castle: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-300} width={600} height={300} fill="#B8B0A2" stroke={INK} strokeWidth={10} />
    {[-340, 220].map((tx) => (
      <g key={tx}>
        <rect x={tx} y={-480} width={120} height={480} fill="#A8A092" stroke={INK} strokeWidth={10} />
        <path d={`M${tx - 10},-480 L${tx + 60},-580 L${tx + 130},-480 Z`} fill={ROYAL} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <line x1={tx + 60} y1={-580} x2={tx + 60} y2={-660} stroke={INK} strokeWidth={6} />
        <path d={`M${tx + 60},-660 L${tx + 140},${-645 + 6 * Math.sin(f * 0.2 + tx)} L${tx + 60},-625 Z`} fill={YEL} stroke={INK} strokeWidth={4} />
      </g>
    ))}
    {Array.from({length: 7}).map((_, i) => (
      <rect key={i} x={-280 + i * 80} y={-340} width={46} height={40} fill="#B8B0A2" stroke={INK} strokeWidth={7} />
    ))}
    <path d="M-60,0 L-60,-140 Q0,-210 60,-140 L60,0 Z" fill="#5A3A1E" stroke={INK} strokeWidth={9} />
  </g>
);

// cielo de día con nubes
export const DaySky: React.FC<{cam: Cam}> = ({cam}) => (
  <g>
    <ScreenRect fill="#9FD3FF" />
    <Layer cam={cam} p={0.15}>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${150 + i * 400} ${260 + (i % 2) * 150})`} opacity={0.9}>
          <ellipse cx={0} cy={0} rx={120} ry={40} fill={WHITE} />
          <ellipse cx={50} cy={-24} rx={70} ry={40} fill={WHITE} />
        </g>
      ))}
    </Layer>
  </g>
);

// =====================================================================================================
// 1-2 · la carta con sello en manos del rey: la rompe (mundo del bucle)
// =====================================================================================================
const K1 = {x: 540, y: HALL_FLOOR, s: 1.35};
export const LETTER0 = {x: 540, y: 1265, s: 0.55};
export const LetterWorld: React.FC<{g: number; cam: Cam}> = ({g, cam}) => {
  const torn = smoother(clamp((g - 62) / 10));
  const fall = clamp((g - 96) / 50);
  const spread = 80 + 70 * torn * LETTER0.s + 40 * fall;
  const ly = LETTER0.y + fall * fall * 330;
  const handY = lerp(LETTER0.y, LETTER0.y + 60, fall);
  const la = reachP(K1.x, K1.y, K1.s, -1, K1.x - spread, handY, 1);
  const ra = reachP(K1.x, K1.y, K1.s, 1, K1.x + spread, handY, 1);
  const hl = handAtP(K1.x, K1.y, K1.s, -1, la);
  const hr = handAtP(K1.x, K1.y, K1.s, 1, ra);
  const face = g < 58 ? 'think' : g < 96 ? 'frown' : 'grin';
  return (
    <Hall cam={cam} f={g}>
      <Courtier k={1} x={140} y={HALL_FLOOR} s={1.1} face="wow" />
      <Courtier k={2} x={950} y={HALL_FLOOR} s={1.1} flip face="wow" />
      <King x={K1.x} y={K1.y} s={K1.s} age="mid" face={face} pose={pose({la, ra})} blink={g > 0 && blinkAt(g, 1)} />
      <Letter x={LETTER0.x} y={ly} s={LETTER0.s} rot={fall * 40} torn={torn + fall * 0.8} />
      {torn > 0 && torn < 1 && (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d="M0,0 l10,-6 l6,10 Z" transform={`translate(${540 + (i - 2) * 30 + torn * (i - 2) * 30} ${1100 - torn * 60 + i * 30})`} fill="#F1E2BC" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      )}
      <circle cx={hl.x} cy={hl.y} r={13 * K1.s} fill={WHITE} stroke={INK} strokeWidth={7 * K1.s} />
      <circle cx={hr.x} cy={hr.y} r={13 * K1.s} fill={WHITE} stroke={INK} strokeWidth={7 * K1.s} />
    </Hall>
  );
};
const FX1: CamFx = {
  start: 0,
  keys: [
    {f: 0, x: LETTER0.x, y: LETTER0.y + 85, z: 3.0},
    {f: 1, x: 540, y: 1330, z: 1.12, d: 52, e: 'inout'},
    {f: 72, x: 540, y: 1300, z: 1.35, d: 6, e: 'out'},
  ],
  punches: [{f: 72, a: 0.12}],
  shakes: [{f: 72, a: 26}],
  push: 0.0003,
  drift: 8,
};
export const CAM0: Cam = camera(FX1, 0);
export const Scene1: React.FC<SceneProps> = ({f, mod}) => <LetterWorld g={f} cam={mod(camera(FX1, f))} />;

const FX2: CamFx = {
  start: 96,
  keys: [
    {f: 96, x: 540, y: 1300, z: 1.6},
    {f: 97, x: 540, y: 1420, z: 1.4, d: 30},
    {f: 128, x: 540, y: 1560, z: 1.9, d: 8, e: 'out'},
  ],
  punches: [{f: 131, a: 0.12}],
  push: 0.0005,
};
export const Scene2: React.FC<SceneProps> = ({f, mod}) => <LetterWorld g={f} cam={mod(camera(FX2, f))} />;

// =====================================================================================================
// 3 · 170-224 · seis siluetas, una al lado de la otra
// =====================================================================================================
const FX3: CamFx = {
  start: 170,
  keys: [
    {f: 170, x: 300, y: 1250, z: 1.05},
    {f: 171, x: 880, y: 1250, z: 1.05, d: 52, e: 'inout'},
  ],
  punches: [{f: 185, a: 0.08}],
  push: 0.0004,
};
export const Scene3: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX3, f));
  return (
    <Hall cam={cam} f={f} tint="rgba(20,10,30,0.45)">
      {WIFE.map((_, i) => {
        const a = 178 + i * 5;
        const k = f >= a ? back((f - a) / 7, 2.2) : 0;
        return (
          <g key={i} filter="url(#silh)" opacity={k > 0 ? 1 : 0}>
            <Wife n={i} x={100 + i * 300} y={1620} s={1.15 * Math.max(0.01, k)} />
          </g>
        );
      })}
      <rect x={-600} y={1260} width={2400} height={30} fill="none" />
    </Hall>
  );
};

// =====================================================================================================
// 4 · 224-309 · el reloj de arena se da vuelta: todo le salió al revés
// =====================================================================================================
const FX4: CamFx = {
  start: 224,
  keys: [
    {f: 224, x: 540, y: 1300, z: 1.15},
    {f: 225, x: 540, y: 1260, z: 1.4, d: 56},
    {f: 281, x: 540, y: 1250, z: 1.55, d: 6, e: 'out'},
  ],
  punches: [{f: 281, a: 0.14}],
  shakes: [{f: 281, a: 34}],
  push: 0.0004,
};
export const Scene4: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX4, f));
  const rot = 180 * smoother(clamp((f - 276) / 7));
  const sand = f < 276 ? clamp(0.25 - (f - 224) * 0.003) : 0.85 - (f - 283) * 0.004;
  return (
    <Hall cam={cam} f={f}>
      <rect x={300} y={1360} width={480} height={30} rx={8} fill="#5A3A1E" stroke={INK} strokeWidth={9} />
      <rect x={330} y={1390} width={30} height={200} fill="#5A3A1E" stroke={INK} strokeWidth={8} />
      <rect x={720} y={1390} width={30} height={200} fill="#5A3A1E" stroke={INK} strokeWidth={8} />
      <Hourglass x={540} y={1150} s={1.0} rot={rot} sand={rot > 90 ? 1 - sand : sand} f={f} />
    </Hall>
  );
};

// =====================================================================================================
// 5 · 309-422 · Enrique joven en un torneo a caballo (travelling)
// =====================================================================================================
const FX5: CamFx = {
  start: 309,
  keys: [
    {f: 309, x: 520, y: 1400, z: 1.25},
    {f: 310, x: 560, y: 1420, z: 1.35, d: 40},
    {f: 352, x: 620, y: 1390, z: 1.55, d: 10, e: 'out'},
    {f: 374, x: 580, y: 1420, z: 1.4, d: 10, e: 'out'},
  ],
  punches: [{f: 320, a: 0.06}, {f: 352, a: 0.08}, {f: 374, a: 0.1}],
  push: 0.0004,
};
export const Scene5: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX5, f));
  const sc = (f - 309) * 22;
  const H = {x: 480, y: 1640, s: 0.9};
  const seatY = H.y - 300 * H.s;
  const P = {x: H.x + 10, y: seatY + 128 * 1.1, s: 1.1};
  const bob = Math.abs(Math.sin(f * 0.45)) * 12;
  const lance = handAtP(P.x, P.y - bob, P.s, 1, [70, 20]);
  return (
    <g>
      <DaySky cam={cam} />
      <Layer cam={cam} p={0.25}>
        <g transform={`translate(${-((sc * 0.25) % 1600)} 0)`}>
          {[0, 1, 2].map((i) => (
            <Castle key={i} x={300 + i * 1600} y={1150} s={0.7} f={f} />
          ))}
          <rect x={-1000} y={1150} width={6000} height={600} fill="#7CC66A" />
        </g>
      </Layer>
      <Layer cam={cam} p={0.6}>
        <g transform={`translate(${-((sc * 0.6) % 700)} 0)`}>
          {Array.from({length: 8}).map((_, i) => (
            <g key={i} transform={`translate(${-700 + i * 700} 1240)`}>
              <rect x={-300} y={-160} width={600} height={160} fill={i % 2 ? ROYAL : '#1F3C88'} stroke={INK} strokeWidth={8} />
              {Array.from({length: 6}).map((__, k) => (
                <path key={k} d={`M${-300 + k * 100},-160 L${-250 + k * 100},-110 L${-200 + k * 100},-160 Z`} fill={YEL} stroke={INK} strokeWidth={5} />
              ))}
              {[-200, 0, 200].map((hx) => (
                <circle key={hx} cx={hx} cy={-200} r={30} fill={WHITE} stroke={INK} strokeWidth={6} />
              ))}
            </g>
          ))}
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-1200} y={1300} width={3500} height={1200} fill="#C9B07A" />
        <g transform={`translate(${-(sc % 400)} 0)`}>
          {Array.from({length: 10}).map((_, i) => (
            <g key={i}>
              <rect x={-800 + i * 400} y={1360} width={20} height={140} fill="#7A4A2A" stroke={INK} strokeWidth={5} />
            </g>
          ))}
        </g>
        <rect x={-1200} y={1370} width={3500} height={24} fill="#8A5A2E" stroke={INK} strokeWidth={6} />
        <Horse x={H.x} y={H.y} s={H.s} f={f} gallop={1} />
        <g transform={`translate(0 ${-bob})`}>
          <King x={P.x} y={P.y} s={P.s} age="young" noLegs face="happy" pose={pose({la: [50, 40], ra: [70, 20]})} blink={blinkAt(f, 5)} />
          <path d={`M${P.x - 10},${P.y - 120 * P.s} L${P.x + 40},${P.y + 40}`} stroke="#F3EBD3" strokeWidth={22} strokeLinecap="round" />
          <path d={`M${P.x - 10},${P.y - 120 * P.s} L${P.x + 40},${P.y + 40}`} stroke={INK} strokeWidth={6} strokeDasharray="1 0" opacity={0} />
          <line x1={lance.x - 160} y1={lance.y + 40} x2={lance.x + 520} y2={lance.y - 80} stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <line x1={lance.x - 160} y1={lance.y + 40} x2={lance.x + 520} y2={lance.y - 80} stroke={YEL} strokeWidth={12} strokeLinecap="round" strokeDasharray="40 30" />
          <circle cx={lance.x} cy={lance.y} r={15} fill={WHITE} stroke={INK} strokeWidth={8} />
        </g>
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 6 · 422-538 · joven, carismático, música y poesía (laúd)
// =====================================================================================================
const P6 = {x: 520, y: HALL_FLOOR + 80, s: 1.35};
const FX6: CamFx = {
  start: 422,
  keys: [
    {f: 422, x: 380, y: 1380, z: 1.15},
    {f: 423, x: 540, y: 1360, z: 1.25, d: 60},
    {f: 493, x: 620, y: 1330, z: 1.35, d: 12, e: 'out'},
  ],
  punches: [{f: 448, a: 0.1}, {f: 493, a: 0.06}, {f: 512, a: 0.08}],
  push: 0.0005,
};
export const Scene6: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX6, f));
  const gx = P6.x + 6 * P6.s;
  const gy = P6.y - 150 * P6.s;
  const strum = Math.sin(f * 0.6) * 12;
  const la = reachP(P6.x, P6.y, P6.s, -1, gx + 4, gy + strum, 1);
  const ra = reachP(P6.x, P6.y, P6.s, 1, P6.x + 125 * P6.s, P6.y - 215 * P6.s, 1);
  const h1 = handAtP(P6.x, P6.y, P6.s, -1, la);
  const h2 = handAtP(P6.x, P6.y, P6.s, 1, ra);
  const poem = f >= 510 ? back((f - 510) / 8, 2.2) : 0;
  return (
    <Hall cam={cam} f={f}>
      <Courtier k={1} x={150} y={HALL_FLOOR + 60} s={1.15} face="happy" pose={pose({la: [150, -30], ra: [40, 70]})} />
      <Courtier k={3} x={930} y={HALL_FLOOR + 60} s={1.15} flip face="happy" />
      <King x={P6.x} y={P6.y} s={P6.s} age="young" face={f >= 446 && f < 470 ? 'wink' : 'smile'} pose={pose({la, ra})} blink={blinkAt(f, 6)} />
      <Lute x={gx} y={gy} s={0.62 * P6.s} rot={-28} />
      <circle cx={h1.x} cy={h1.y} r={13 * P6.s} fill={WHITE} stroke={INK} strokeWidth={7 * P6.s} />
      <circle cx={h2.x} cy={h2.y} r={13 * P6.s} fill={WHITE} stroke={INK} strokeWidth={7 * P6.s} />
      {[0, 1, 2, 3].map((i) => {
        const u = ((f - 422) * 0.02 + i * 0.25) % 1;
        return <MNote key={i} x={gx + 120 + i * 60 + 30 * Math.sin(f * 0.1 + i)} y={gy - 60 - u * 380} s={0.7} rot={12 * Math.sin(f * 0.1 + i)} o={Math.sin(Math.PI * u)} />;
      })}
      {poem > 0 && <Letter x={300} y={1020} s={0.5 * poem} rot={-8} seal={false} />}
      {f >= 448 && f < 470 && <Sparkle x={P6.x + 60} y={P6.y - 400 * P6.s} s={0.8} />}
    </Hall>
  );
};

// =====================================================================================================
// 7 · 538-682 · la obsesión: la corona y un hijo varón
// =====================================================================================================
const CROWN7 = {x: 420, y: 1240};
const FX7: CamFx = {
  start: 538,
  keys: [
    {f: 538, x: 620, y: 1260, z: 1.0},
    {f: 539, x: 600, y: 1260, z: 1.1, d: 50},
    {f: 591, x: 700, y: 1050, z: 1.3, d: 14, e: 'out'},
    {f: 640, x: CROWN7.x, y: CROWN7.y + 120, z: 2.0, d: 40, e: 'inout'},
  ],
  punches: [{f: 563, a: 0.08}, {f: 617, a: 0.08}, {f: 658, a: 0.1}],
  push: 0.0005,
};
export const Scene7: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX7, f));
  const K = {x: 820, y: HALL_FLOOR + 40, s: 1.3};
  const bub = f >= 588 ? back((f - 588) / 8, 2.2) : 0;
  return (
    <Hall cam={cam} f={f}>
      <Cushion x={CROWN7.x} y={CROWN7.y + 60} s={1} />
      <CrownObj x={CROWN7.x} y={CROWN7.y} s={0.9} glint={f >= 656 ? Math.sin(Math.PI * clamp((f - 656) / 24)) : 0} f={f} />
      <King x={K.x} y={K.y} s={K.s} age="mid" flip face="think" pose={pose({ra: reachP(K.x, K.y, K.s, 1, K.x - 40, K.y - 300 * K.s, 1, true)})} blink={blinkAt(f, 7)} />
      {bub > 0 && (
        <g transform={`translate(700 860) scale(${bub})`}>
          <circle cx={60} cy={150} r={16} fill={WHITE} stroke={INK} strokeWidth={6} />
          <circle cx={90} cy={190} r={10} fill={WHITE} stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={0} rx={190} ry={130} fill={WHITE} stroke={INK} strokeWidth={10} />
          <Baby x={-10} y={10} s={1.2} boy />
          <CrownObj x={30} y={-40} s={0.28} />
        </g>
      )}
    </Hall>
  );
};

// =====================================================================================================
// 8 · 682-814 · Catalina de Aragón (rojo) y una hija que sobrevivió
// =====================================================================================================
const FX8: CamFx = {
  start: 682,
  keys: [
    {f: 682, x: 420, y: 1380, z: 1.15},
    {f: 683, x: 560, y: 1360, z: 1.2, d: 60},
    {f: 740, x: 420, y: 1330, z: 1.35, d: 14, e: 'out'},
    {f: 782, x: 450, y: 1300, z: 1.6, d: 10, e: 'out'},
  ],
  punches: [{f: 722, a: 0.08}, {f: 782, a: 0.1}, {f: 796, a: 0.06}],
  push: 0.0004,
};
export const Scene8: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX8, f));
  const C = {x: 400, y: HALL_FLOOR + 80, s: 1.3};
  const K = {x: 760, y: HALL_FLOOR + 80, s: 1.3};
  const bx = C.x + 30;
  const by = C.y - 190 * C.s;
  return (
    <Hall cam={cam} f={f}>
      <Wife n={0} x={C.x} y={C.y} s={C.s} face="smile" pose={pose({la: reachP(C.x, C.y, C.s, -1, bx - 50, by + 10, 1), ra: reachP(C.x, C.y, C.s, 1, bx + 50, by + 10, 1)})} blink={blinkAt(f, 8)} />
      <Baby x={bx} y={by} s={0.9} rot={-6} />
      <King x={K.x} y={K.y} s={K.s} age="mid" flip face={f >= 794 ? 'frown' : 'smile'} blink={blinkAt(f, 9)} />
    </Hall>
  );
};

// =====================================================================================================
// 9-10 · Roma: Enrique de rodillas; el Papa dice que no; Enrique se levanta furioso
// =====================================================================================================
const PP = {x: 760, y: 1620, s: 1.35};
const KK = {x: 330, y: 1620, s: 1.3};
const RomeBg: React.FC<{cam: Cam; children?: React.ReactNode}> = ({cam, children}) => (
  <g>
    <ScreenRect fill="#FFD9A0" />
    <Layer cam={cam} p={0.2}>
      <circle cx={760} cy={600} r={140} fill="#FFF0B3" />
      <Dome x={540} y={1200} s={1.2} />
    </Layer>
    <Layer cam={cam} p={0.55}>
      {Array.from({length: 12}).map((_, i) => (
        <g key={i}>
          <rect x={-500 + i * 200} y={900} width={60} height={500} fill="#F1E6CF" stroke={INK} strokeWidth={8} />
          <rect x={-515 + i * 200} y={880} width={90} height={30} fill="#E0D2B4" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <rect x={-600} y={850} width={2600} height={40} fill="#E0D2B4" stroke={INK} strokeWidth={8} />
    </Layer>
    <Layer cam={cam} p={1}>
      <rect x={-1200} y={1400} width={3500} height={1200} fill="#D9C9A8" stroke={INK} strokeWidth={8} />
      {Array.from({length: 10}).map((_, i) => (
        <path key={i} d={`M540,1400 L${-1400 + i * 400},2600`} stroke={INK} strokeWidth={3} opacity={0.15} />
      ))}
      {children}
    </Layer>
  </g>
);
const FX9: CamFx = {
  start: 814,
  keys: [
    {f: 814, x: 540, y: 1250, z: 1.05},
    {f: 815, x: 540, y: 1330, z: 1.2, d: 40},
    {f: 886, x: 700, y: 1260, z: 1.4, d: 10, e: 'out'},
  ],
  punches: [{f: 835, a: 0.06}, {f: 886, a: 0.08}, {f: 912, a: 0.12}],
  push: 0.0004,
};
export const Scene9: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX9, f));
  const shake = f >= 900 && f < 926 ? 14 * Math.sin((f - 900) * 0.9) : 0;
  return (
    <RomeBg cam={cam}>
      <King x={KK.x} y={KK.y + 70} s={KK.s} age="mid" noLegs face="sad" pose={pose({la: [60, 80], ra: [60, 80]})} blink={blinkAt(f, 10)} />
      <path d={`M${KK.x - 40},${KK.y + 70 - 128 * KK.s + 10} L${KK.x + 40},${KK.y + 50} L${KK.x - 30},${KK.y + 60}`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Pope x={PP.x} y={PP.y} s={PP.s} flip face={f >= 900 ? 'frown' : 'normal'} pose={pose({tilt: shake, la: [40, 60]})} talk={talkAt(f) * 0.4} blink={blinkAt(f, 11)} />
    </RomeBg>
  );
};
const FX10: CamFx = {
  start: 928,
  keys: [
    {f: 928, x: 380, y: 1250, z: 1.5},
    {f: 929, x: 420, y: 1240, z: 1.35, d: 30},
  ],
  punches: [{f: 946, a: 0.14}],
  shakes: [{f: 946, a: 14}],
  push: 0.0006,
};
export const Scene10: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX10, f));
  const up = smoother(clamp((f - 930) / 10));
  const steam = f >= 944 ? 1 : 0;
  const head = {x: KK.x, y: KK.y - 296 * KK.s};
  return (
    <RomeBg cam={cam}>
      <Pope x={PP.x} y={PP.y} s={PP.s} flip face="wow" />
      <King x={KK.x} y={KK.y + 70 * (1 - up)} s={KK.s} age="mid" noLegs={up < 0.5} face="frown" pose={pose({la: [30 + 100 * up, 40], ra: [30 + 100 * up, 40]})} />
      <circle cx={head.x} cy={head.y + 70 * (1 - up)} r={46 * KK.s} fill="#E8382E" opacity={0.25 * up} />
      {steam > 0 &&
        [-1, 1].map((d) => {
          const t = ((f - 944) * 0.06) % 1;
          return <circle key={d} cx={head.x + d * (70 + 50 * t)} cy={head.y - 60 - 100 * t} r={20 + 30 * t} fill={WHITE} stroke={INK} strokeWidth={6} opacity={1 - t} />;
        })}
    </RomeBg>
  );
};

// =====================================================================================================
// 11 · 965-1019 · rompió con Roma: el rayo parte el mapa
// =====================================================================================================
const FX11: CamFx = {
  start: 965,
  keys: [
    {f: 965, x: 620, y: 1000, z: 0.9},
    {f: 966, x: 600, y: 1000, z: 0.98, d: 50},
  ],
  punches: [{f: 971, a: 0.1}, {f: 995, a: 0.06}],
  shakes: [{f: 971, a: 40}],
  push: 0.0004,
};
export const Scene11: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX11, f));
  const crack = clamp((f - 970) / 6);
  const flash = f >= 970 ? Math.max(0, 1 - (f - 970) / 6) : 0;
  return (
    <g>
      <Layer cam={cam} p={1}>
        <EuroMap f={f} crack={crack} />
        <Bolt x={MAP_UK.x + 260} y={MAP_UK.y - 600} s={1.4} o={f >= 968 && f < 984 ? 1 : 0} />
      </Layer>
      <Glare o={flash * 0.7} c={YEL2} />
    </g>
  );
};

// =====================================================================================================
// 12-13 · 1534: el rey en el trono; se pone una mitra encima de la corona
// =====================================================================================================
const TH = {x: 540, y: HALL_FLOOR + 20, s: 1.0};
const KT = {x: 540, y: TH.y + THRONE_SEAT * TH.s + 128 * 1.25, s: 1.25};
const ThroneRoom: React.FC<{cam: Cam; f: number; mitre?: number; children?: React.ReactNode; face?: 'grin' | 'happy' | 'smile' | 'frown' | 'think'}> = ({cam, f, mitre = -1, children, face = 'grin'}) => {
  const head = {x: KT.x, y: KT.y - 296 * KT.s};
  return (
    <Hall cam={cam} f={f} fire={false}>
      <Throne x={TH.x} y={TH.y} s={TH.s} />
      <King x={KT.x} y={KT.y} s={KT.s} age="mid" face={face} pose={{...SIT, la: [40, 50], ra: mitre >= 0 && mitre < 1 ? [170, -10] : [40, 50]}} blink={blinkAt(f, 12)} mitre={mitre >= 1} />
      {mitre >= 0 && mitre < 1 && <MitreObj x={head.x} y={head.y - 300 * (1 - mitre)} s={KT.s} />}
      {children}
    </Hall>
  );
};
const FX12: CamFx = {
  start: 1019,
  keys: [
    {f: 1019, x: 540, y: 1200, z: 0.9},
    {f: 1020, x: 540, y: 1250, z: 1.0, d: 50},
  ],
  punches: [{f: 1024, a: 0.1}, {f: 1058, a: 0.05}],
  push: 0.0005,
};
export const Scene12: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX12, f));
  return (
    <ThroneRoom cam={cam} f={f}>
      {[120, 260, 820, 960].map((x, i) => (
        <Courtier key={i} k={i} x={x} y={HALL_FLOOR + 140} s={1.1} flip={x > 540} face="smile" pose={pose({tilt: 18, la: [40, 60], ra: [40, 60]})} />
      ))}
    </ThroneRoom>
  );
};
const FX13: CamFx = {
  start: 1072,
  keys: [
    {f: 1072, x: 540, y: 1100, z: 1.3},
    {f: 1073, x: 540, y: 1260, z: 1.5, d: 26},
    {f: 1100, x: 540, y: 1235, z: 2.0, d: 8, e: 'out'},
    {f: 1124, x: 540, y: 1300, z: 1.4, d: 20},
  ],
  punches: [{f: 1103, a: 0.14}, {f: 1124, a: 0.08}],
  shakes: [{f: 1100, a: 12}],
  push: 0.0005,
};
export const Scene13: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX13, f));
  const m = clamp((f - 1082) / 18);
  return <ThroneRoom cam={cam} f={f} mitre={m < 1 ? m * m : 1} face={f >= 1100 ? 'happy' : 'grin'} />;
};

// =====================================================================================================
// 14 · 1169-1240 · nace una iglesia nueva
// =====================================================================================================
const FX14: CamFx = {
  start: 1169,
  keys: [
    {f: 1169, x: 540, y: 1300, z: 1.1},
    {f: 1170, x: 560, y: 1200, z: 1.0, d: 60},
  ],
  punches: [{f: 1185, a: 0.08}, {f: 1216, a: 0.06}],
  shakes: [{f: 1195, a: 8}],
  push: 0.0004,
};
export const Scene14: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX14, f));
  const rise = back((f - 1180) / 18, 1.4);
  return (
    <g>
      <DaySky cam={cam} />
      <Layer cam={cam} p={0.4}>
        <path d="M-600,1500 Q0,1300 540,1420 Q1100,1320 1700,1500 L1700,2000 L-600,2000 Z" fill="#7CC66A" stroke={INK} strokeWidth={8} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-1200} y={1500} width={3500} height={1000} fill="#8EDB6A" stroke={INK} strokeWidth={8} />
        <clipPath id="churchClip">
          <rect x={-1000} y={-400} width={3000} height={1902} />
        </clipPath>
        <g clipPath="url(#churchClip)">
          <EnglishChurch x={500} y={1500} s={1.15} f={f} rise={clamp(rise, 0, 1.1)} />
        </g>
        {rise > 0.9 && [0, 1, 2, 3].map((i) => <Sparkle key={i} x={300 + i * 180} y={600 + 80 * Math.sin(f * 0.1 + i)} s={0.6 + 0.2 * Math.sin(f * 0.3 + i)} />)}
        <Courtier k={0} x={140} y={1640} s={1.0} face="wow" />
        <Courtier k={1} x={960} y={1640} s={1.0} flip face="wow" />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 15 · 1240-1314 · casamiento con Ana Bolena (verde)
// =====================================================================================================
const A15 = {x: 640, y: HALL_FLOOR + 80, s: 1.3};
const K15 = {x: 400, y: HALL_FLOOR + 80, s: 1.3};
export const target15 = (_f: number) => ({x: A15.x, y: A15.y - 296 * A15.s});
const FX15: CamFx = {
  start: 1240,
  keys: [
    {f: 1240, x: 540, y: 1380, z: 1.1},
    {f: 1241, x: 540, y: 1350, z: 1.2, d: 40},
    {f: 1279, x: 600, y: 1300, z: 1.4, d: 10, e: 'out'},
  ],
  punches: [{f: 1244, a: 0.06}, {f: 1279, a: 0.1}],
  push: 0.0005,
};
export const Scene15: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX15, f));
  const mid = {x: (A15.x + K15.x) / 2, y: A15.y - 150 * A15.s};
  return (
    <Hall cam={cam} f={f}>
      <King x={K15.x} y={K15.y} s={K15.s} age="mid" face="happy" pose={pose({ra: reachP(K15.x, K15.y, K15.s, 1, mid.x, mid.y, 1)})} blink={blinkAt(f, 15)} />
      <Wife n={1} x={A15.x} y={A15.y} s={A15.s} flip face="smile" pose={pose({ra: reachP(A15.x, A15.y, A15.s, 1, mid.x, mid.y, 1, true)})} blink={blinkAt(f, 16)} />
      <circle cx={mid.x} cy={mid.y} r={16} fill={WHITE} stroke={INK} strokeWidth={8} />
      {Array.from({length: 14}).map((_, i) => {
        const t = ((f - 1240) * 0.012 + i / 14) % 1;
        return <ellipse key={i} cx={100 + ((i * 137) % 900) + 30 * Math.sin(f * 0.1 + i)} cy={500 + t * 1200} rx={12} ry={8} fill={i % 2 ? '#F7B8CF' : WHITE} stroke={INK} strokeWidth={3} transform={`rotate(${f * 4 + i * 40} ${100 + ((i * 137) % 900)} ${500 + t * 1200})`} />;
      })}
    </Hall>
  );
};

export const unused1 = {slow, WIFE, GOLD};
