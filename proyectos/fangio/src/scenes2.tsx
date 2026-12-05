// Escenas 11-17: el giro (trato amable) y la carrera trágica.
import React from 'react';
import {CamFx, Layer, camera, clamp, lerp, rand, smoother} from './cam';
import {INK, WHITE, YEL, YEL2} from './draw';
import {SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {Person, SIT} from './person';
import {reachP} from './rig';
import {LivingRoom, Notebook, OilStain, RED, RaceCar, Radio, RedFlag, SideTable, Sofa, NIGHTC, TURQ2} from './cuba';
import {Fangio, MaleconSide, Rebel, Sky, pose, slow} from './cast';

// living con Fangio sentado en el sofá (base de las escenas 11, 13, 14 y 17)
const SOFA = {x: 420, y: 1500, s: 1.05};
const FS = {x: 420, y: 1500 - 150 * 1.05 + 128 * 1.5 - 10, s: 1.5};
const TABLE = {x: 880, y: 1470, s: 0.95};
const RADIO = {x: 880, y: 1450, s: 0.75};

// =====================================================================================================
// 11 · 1261-1355 · lo raro es cómo lo trataron: no le vendaron los ojos
// =====================================================================================================
const FX11: CamFx = {
  start: 1261,
  keys: [
    {f: 1261, x: 540, y: 1100, z: 0.9},
    {f: 1262, x: 600, y: 1060, z: 1.0, d: 50},
    {f: 1316, x: 420, y: 1080, z: 1.6, d: 12, e: 'out'},
    {f: 1338, x: FS.x, y: FS.y - 300 * FS.s + 104, z: 2.5, d: 8, e: 'out'},
  ],
  punches: [{f: 1264, a: 0.1}, {f: 1338, a: 0.14}],
  push: 0.0007,
};
const Blindfold: React.FC<{x: number; y: number; s: number; x2: number}> = ({x, y, s, x2}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120,-30 Q0,-60 120,-30 L120,30 Q0,0 -120,30 Z" fill="#2B2F3A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {x2 > 0 && (
      <g transform={`scale(${x2})`}>
        <path d="M-110,-110 L110,110 M110,-110 L-110,110" stroke={INK} strokeWidth={44} strokeLinecap="round" />
        <path d="M-110,-110 L110,110 M110,-110 L-110,110" stroke={RED} strokeWidth={26} strokeLinecap="round" />
      </g>
    )}
  </g>
);
export const Scene11: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX11, f));
  const bf = f >= 1318 ? back((f - 1318) / 7, 2) : 0;
  const x2 = f >= 1336 ? back((f - 1336) / 6, 2.4) : 0;
  return (
    <g>
      <Layer cam={cam} p={0.7}>
        <LivingRoom f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <Sofa x={SOFA.x} y={SOFA.y} s={SOFA.s} />
        <Fangio x={FS.x} y={FS.y} s={FS.s} face="smile" blink={blinkAt(f, 3)} pose={{...SIT, la: [30, 40], ra: [40, 50], tilt: 3 * Math.sin(f * 0.06)}} />
        <Rebel k={0} x={790} y={1640} s={1.45} flip face="happy" blink={blinkAt(f, 8)} pose={pose({la: [20, 30], ra: [26, 40], tilt: 2 * Math.sin(f * 0.07)})} />
        <Rebel k={2} x={1000} y={1700} s={1.5} flip face="smile" blink={blinkAt(f, 11)} pose={pose({la: [16, 20], ra: [30, 60]})} />
        {bf > 0 && <Blindfold x={FS.x + 230} y={FS.y - 330 * FS.s} s={0.9 * bf} x2={x2} />}
      </Layer>
      <Layer cam={cam} p={1.3}>
        <rect x={-500} y={-400} width={260} height={3000} fill="#2E8B57" stroke={INK} strokeWidth={10} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 12 · 1355-1484 · por tres casas distintas; le piden autógrafos
// =====================================================================================================
const HOUSES = [
  {x: 200, y: 1300, c: '#F7B2AD'},
  {x: 560, y: 900, c: '#9EDCD0'},
  {x: 880, y: 1350, c: '#FFD58A'},
];
const FX12: CamFx = {
  start: 1355,
  keys: [
    {f: 1355, x: 540, y: 1100, z: 1.25},
    {f: 1356, x: 520, y: 1100, z: 1.4, d: 60},
    {f: 1420, x: 560, y: 1150, z: 1.5, d: 0},
    {f: 1421, x: 540, y: 1100, z: 1.3, d: 14, e: 'out'},
    {f: 1432, x: 400, y: 1180, z: 1.6, d: 12, e: 'out'},
  ],
  punches: [{f: 1373, a: 0.1}, {f: 1432, a: 0.12}],
  push: 0.0007,
};
const MiniHouse: React.FC<{x: number; y: number; c: string; on: number}> = ({x, y, c, on}) => (
  <g transform={`translate(${x} ${y}) scale(${1.0 + 0.4 * on})`}>
    <rect x={-90} y={-120} width={180} height={120} fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-110,-110 L0,-200 L110,-110 Z" fill="#B5452F" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-20} y={-70} width={40} height={70} fill="#6B4A2A" stroke={INK} strokeWidth={6} />
    <rect x={-70} y={-96} width={36} height={30} fill={on > 0.5 ? YEL2 : NIGHTC} stroke={INK} strokeWidth={5} />
    <rect x={34} y={-96} width={36} height={30} fill={on > 0.5 ? YEL2 : NIGHTC} stroke={INK} strokeWidth={5} />
  </g>
);
export const Scene12: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX12, f));
  if (f < 1420) {
    // mapa nocturno: el auto salta de casa en casa
    const pts = HOUSES.map((h) => ({x: h.x, y: h.y + 40}));
    const t = clamp((f - 1362) / 50) * 2;
    const seg = Math.min(1, Math.floor(t));
    const u = smoother(t - seg);
    const a = pts[seg];
    const b = pts[seg + 1];
    const cx = lerp(a.x, b.x, u);
    const cy = lerp(a.y, b.y, u) - 60 * Math.sin(Math.PI * u);
    const on = (i: number) => clamp((f - (1373 + i * 7)) / 5);
    return (
      <g>
        <ScreenRect fill="#1E3A2E" />
        <Layer cam={cam} p={0.5}>
          {Array.from({length: 30}).map((_, i) => (
            <circle key={i} cx={rand(i, 2) * 1400 - 160} cy={rand(i, 3) * 2200 - 140} r={30 + rand(i, 4) * 50} fill="#244A38" />
          ))}
        </Layer>
        <Layer cam={cam} p={1}>
          <path
            d={`M${pts[0].x},${pts[0].y} Q${(pts[0].x + pts[1].x) / 2 - 80},${(pts[0].y + pts[1].y) / 2} ${pts[1].x},${pts[1].y} Q${(pts[1].x + pts[2].x) / 2 + 80},${(pts[1].y + pts[2].y) / 2} ${pts[2].x},${pts[2].y}`}
            fill="none"
            stroke={YEL}
            strokeWidth={14}
            strokeDasharray="26 22"
            strokeLinecap="round"
          />
          {HOUSES.map((h, i) => (
            <MiniHouse key={i} x={h.x} y={h.y} c={h.c} on={on(i)} />
          ))}
          <g transform={`translate(${cx} ${cy}) scale(${b.x < a.x ? -0.32 : 0.32} 0.32)`}>
            <path d="M-330,-60 L-330,-120 Q-200,-130 -150,-122 L230,-124 Q320,-118 336,-80 L340,-34 Q340,-20 320,-20 L-320,-20 Z" fill="#1B2A4A" stroke={INK} strokeWidth={20} />
            <circle cx={-200} cy={-14} r={56} fill={INK} />
            <circle cx={200} cy={-14} r={56} fill={INK} />
          </g>
        </Layer>
      </g>
    );
  }
  // autógrafos: Fangio firma libretas
  const F = {x: 360, y: 1700, s: 1.6};
  const nb = {x: F.x + 150, y: F.y - 150 * F.s};
  const sign = clamp((f - 1434) / 18);
  return (
    <g>
      <Layer cam={cam} p={0.7}>
        <LivingRoom f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <Fangio
          x={F.x}
          y={F.y}
          s={F.s}
          face="smile"
          blink={blinkAt(f, 5)}
          pose={pose({la: reachP(F.x, F.y, F.s, -1, nb.x - 20, nb.y + 10, -1), ra: reachP(F.x, F.y, F.s, 1, nb.x + 20 + 14 * Math.sin(f * 0.9) * (sign < 1 && sign > 0 ? 1 : 0), nb.y, 1)})}
        />
        <Notebook x={nb.x} y={nb.y} s={1.1} rot={-6} sign={sign} />
        {[0, 1, 2].map((i) => {
          const R = {x: 700 + i * 150, y: 1720 + (i % 2) * 30, s: 1.4};
          const hold = i === 0 ? null : {x: R.x - 120, y: R.y - 160 * R.s};
          return (
            <g key={i}>
              <Rebel
                k={i}
                x={R.x}
                y={R.y}
                s={R.s}
                flip
                face={i === 0 ? 'happy' : 'smile'}
                blink={blinkAt(f, 20 + i)}
                pose={pose({la: hold ? reachP(R.x, R.y, R.s, -1, hold.x, hold.y, 1, true) : [16, 20], tilt: 3 * Math.sin(f * 0.1 + i)})}
              />
              {hold && <Notebook x={hold.x} y={hold.y} s={0.8} rot={8} />}
            </g>
          );
        })}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 13 · 1484-1539 · le dan una radio para escuchar la carrera
// =====================================================================================================
const FX13: CamFx = {
  start: 1484,
  keys: [
    {f: 1484, x: RADIO.x - 60, y: RADIO.y - 140, z: 2.3},
    {f: 1485, x: RADIO.x - 120, y: RADIO.y - 160, z: 2.0, d: 30},
    {f: 1519, x: RADIO.x - 40, y: RADIO.y - 150, z: 2.4, d: 10, e: 'out'},
  ],
  punches: [{f: 1484, a: 0.1}, {f: 1519, a: 0.12}],
  push: 0.0008,
};
const LivingSet: React.FC<{f: number; cam: ReturnType<typeof camera>; radioOn?: number; children?: React.ReactNode; fangio?: React.ReactNode}> = ({f, cam, radioOn = 1, children, fangio}) => (
  <g>
    <Layer cam={cam} p={0.7}>
      <LivingRoom f={f} />
    </Layer>
    <Layer cam={cam} p={1}>
      <Sofa x={SOFA.x} y={SOFA.y} s={SOFA.s} />
      {fangio}
      <SideTable x={TABLE.x} y={TABLE.y} s={TABLE.s} />
      <Radio x={RADIO.x} y={RADIO.y} s={RADIO.s} f={f} on={radioOn} id={`rad${Math.round(RADIO.x)}`} />
      {children}
    </Layer>
  </g>
);
export const Scene13: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX13, f));
  const on = clamp((f - 1500) / 6);
  const R = {x: 1060, y: 1700, s: 1.5};
  return (
    <LivingSet
      f={f}
      cam={cam}
      radioOn={on}
      fangio={<Fangio x={FS.x} y={FS.y} s={FS.s} face="happy" look={1} blink={blinkAt(f, 6)} pose={{...SIT, la: [30, 40], ra: [40, 50]}} />}
    >
      <Rebel k={1} x={R.x} y={R.y} s={R.s} flip face="smile" blink={blinkAt(f, 12)} pose={pose({la: reachP(R.x, R.y, R.s, -1, RADIO.x + 110, RADIO.y - 120, 1, true)})} />
    </LivingSet>
  );
};

// =====================================================================================================
// 14 · 1539-1660 · Faustino Pérez le pide disculpas en persona (apretón de manos); vuelta a la radio
// =====================================================================================================
const FP = {x: 740, y: 1720, s: 1.6};
const FF = {x: 380, y: 1720, s: 1.6};
const FX14: CamFx = {
  start: 1539,
  keys: [
    {f: 1539, x: 540, y: 1000, z: 0.95},
    {f: 1540, x: 560, y: 1000, z: 1.05, d: 40},
    {f: 1585, x: FP.x, y: FP.y - 300 * FP.s, z: 1.9, d: 10, e: 'out'},
    {f: 1617, x: 560, y: 1300, z: 1.4, d: 10, e: 'out'},
    {f: 1629, x: 560, y: 1430, z: 2.2, d: 6, e: 'out'},
    {f: 1645, x: RADIO.x, y: RADIO.y - 180 * RADIO.s, z: 1.6, d: 15, e: 'inout'},
  ],
  punches: [{f: 1585, a: 0.1}, {f: 1629, a: 0.16}],
  push: 0.0006,
};
export const target14 = () => ({x: RADIO.x, y: RADIO.y - 180 * RADIO.s});
export const Scene14: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX14, f));
  const walk = clamp((f - 1545) / 30);
  const px = lerp(1250, FP.x, smoother(walk));
  const shake = f >= 1617 ? 1 : 0;
  const hx = (FF.x + px) / 2;
  const hy = FF.y - 150 * FF.s + (shake ? 10 * Math.sin(f * 0.8) : 0);
  const step = walk < 1 ? Math.sin(f * 0.5) : 0;
  return (
    <g>
      <Layer cam={cam} p={0.7}>
        <LivingRoom f={f} />
      </Layer>
      <Layer cam={cam} p={1}>
        <SideTable x={TABLE.x + 40} y={TABLE.y} s={TABLE.s} />
        <Radio x={RADIO.x} y={RADIO.y} s={RADIO.s} f={f} on={1} id="rad14" />
        <Fangio
          x={FF.x}
          y={FF.y}
          s={FF.s}
          face={shake ? 'smile' : 'normal'}
          blink={blinkAt(f, 14)}
          pose={pose({ra: shake ? reachP(FF.x, FF.y, FF.s, 1, hx, hy, -1) : [14, 10]})}
        />
        <Person
          x={px}
          y={FP.y}
          s={FP.s}
          outfit="guayabera"
          hair="young"
          mustache
          flip
          face={shake ? 'smile' : 'sad'}
          blink={blinkAt(f, 15)}
          talk={talkAt(f) * 0.5}
          armband
          pose={{la: shake ? reachP(px, FP.y, FP.s, -1, hx, hy, -1, true) : [10 + 16 * step, 10], ra: [10 - 16 * step, 10], ll: [8 + 18 * step, 0], rl: [8 - 18 * step, 0], tilt: shake ? 0 : -6}}
        />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 15 · 1660-1795 · dentro de la radio: la carrera se corre sin él; termina en tragedia
// =====================================================================================================
export const source15 = {x: 540, y: 1450};
const FX15: CamFx = {
  start: 1660,
  keys: [
    {f: 1660, x: 540, y: 1300, z: 1.15},
    {f: 1672, x: 600, y: 1280, z: 1.0, d: 40},
    {f: 1735, x: 540, y: 1350, z: 1.25, d: 12, e: 'out'},
    {f: 1772, x: 540, y: 1250, z: 1.5, d: 10, e: 'out'},
  ],
  punches: [{f: 1701, a: 0.08}, {f: 1772, a: 0.14}],
  shakes: [{f: 1772, a: 24}],
  push: 0.0006,
};
export const Scene15: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX15, f));
  const g = f - 1660;
  const dark = clamp((f - 1755) / 20);
  return (
    <g>
      <MaleconSide cam={cam} scroll={g * 50 + 400} f={f} crowd>
        <RaceCar x={760 + 30 * Math.sin(g * 0.05)} y={1560} s={0.8} f={f} color="#2E86DE" />
        <RaceCar x={330 + 20 * Math.sin(g * 0.04 + 1)} y={1700} s={0.85} f={f} color={RED} />
        <RaceCar x={-120 + 40 * Math.sin(g * 0.03)} y={1620} s={0.8} f={f} color="#2A9D8F" />
      </MaleconSide>
      <g opacity={0.45 * dark}>
        <ScreenRect fill="#3A0A0A" />
      </g>
    </g>
  );
};

// =====================================================================================================
// 16 · 1795-1923 · un auto pierde el control sobre la mancha de aceite (cámara lenta); bandera roja
// =====================================================================================================
const FX16: CamFx = {
  start: 1795,
  keys: [
    {f: 1795, x: 540, y: 1350, z: 1.1},
    {f: 1796, x: 560, y: 1350, z: 1.25, d: 40},
    {f: 1840, x: 540, y: 1640, z: 2.6, d: 0},
    {f: 1841, x: 560, y: 1640, z: 2.9, d: 26},
    {f: 1868, x: 540, y: 1300, z: 1.1, d: 0},
    {f: 1879, x: 540, y: 1100, z: 0.95, d: 10, e: 'out'},
  ],
  punches: [{f: 1799, a: 0.08}, {f: 1846, a: 0.1}, {f: 1879, a: 0.14}],
  shakes: [{f: 1879, a: 46}, {f: 1886, a: 26}],
  push: 0.0006,
};
export const Scene16: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX16, f));
  if (f < 1840) {
    const g = f - 1795;
    const wob = clamp((f - 1805) / 20);
    return (
      <MaleconSide cam={cam} scroll={g * 46 + 7000} f={f} crowd>
        <RaceCar x={540 + 60 * wob * Math.sin(g * 0.7)} y={1600} s={0.95} f={f} color="#2E86DE" tilt={wob * 9 * Math.sin(g * 0.9)} />
      </MaleconSide>
    );
  }
  if (f < 1868) {
    // cámara lenta sobre el aceite brillante
    const g = slow(f, 1840, 1868, 0.25);
    const wx = lerp(720, 520, (g - 1840) / 7);
    return (
      <g>
        <ScreenRect fill="#4A4E5A" />
        <Layer cam={cam} p={1}>
          <rect x={-600} y={1330} width={2400} height={900} fill="#4A4E5A" />
          <OilStain x={540} y={1660} s={1.4} f={f * 3} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${420 + i * 90},${1600 + (i % 2) * 20} l14,-30 l14,30 l-14,14 Z`} fill={WHITE} opacity={0.5 + 0.5 * Math.sin(f * 0.5 + i)} />
          ))}
          <g transform={`translate(${wx} 1560)`}>
            <circle r={95} fill={INK} />
            <circle r={52} fill="#C8CDD8" stroke={INK} strokeWidth={6} />
            <g transform={`rotate(${g * 30})`}>
              {Array.from({length: 8}).map((_, i) => (
                <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.785) * 52} y2={Math.sin(i * 0.785) * 52} stroke={INK} strokeWidth={4} />
              ))}
            </g>
          </g>
        </Layer>
      </g>
    );
  }
  // bandera roja; la gente corre lejos, una nube de polvo tapa el choque
  const g = f - 1868;
  const run = clamp((f - 1884) / 30);
  return (
    <g>
      <Sky />
      <Layer cam={cam} p={0.5}>
        <rect x={-600} y={1150} width={2400} height={900} fill="#4A4E5A" />
        <rect x={-600} y={1150} width={2400} height={20} fill={WHITE} />
        <g transform="translate(560 1160)">
          {Array.from({length: 7}).map((_, i) => (
            <circle key={i} cx={(i - 3) * 90} cy={-60 - (i % 2) * 50} r={(90 + rand(i, 2) * 60) * clamp(g / 8)} fill="#C8CDD8" stroke={INK} strokeWidth={6} opacity={0.95} />
          ))}
        </g>
        {Array.from({length: 10}).map((_, i) => {
          const dir = i % 2 ? 1 : -1;
          const x = 560 + dir * (200 + i * 40 + run * 500);
          return (
            <g key={i} transform={`translate(${x} ${1260 + (i % 3) * 20}) scale(${dir} 1)`}>
              <circle cx={0} cy={-90} r={18} fill={WHITE} stroke={INK} strokeWidth={5} />
              <path d={`M0,-72 L0,-30 M0,-30 L${12 * Math.sin(f * 0.8 + i)},0 M0,-30 L${-12 * Math.sin(f * 0.8 + i)},0 M0,-60 L20,-44 M0,-60 L-16,-46`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
            </g>
          );
        })}
      </Layer>
      <Layer cam={cam} p={1}>
        <RedFlag x={300} y={1900} s={1.6} f={f} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 17 · 1923-2033 · Fangio escucha la radio, serio: el secuestro tal vez le salvó la vida
// =====================================================================================================
const FX17: CamFx = {
  start: 1923,
  keys: [
    {f: 1923, x: 620, y: 1150, z: 1.0},
    {f: 1924, x: 600, y: 1130, z: 1.1, d: 20},
    {f: 1944, x: FS.x + 30, y: FS.y - 300 * FS.s + 113, z: 2.3, d: 70, e: 'inout'},
  ],
  punches: [{f: 1966, a: 0.06}, {f: 2003, a: 0.14}],
  push: 0.0005,
  drift: 12,
};
export const Scene17: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX17, f));
  return (
    <LivingSet
      f={f}
      cam={cam}
      fangio={
        <Fangio
          x={FS.x}
          y={FS.y}
          s={FS.s}
          face={f < 2003 ? 'think' : 'sad'}
          look={1}
          blink={blinkAt(f, 17)}
          pose={{...SIT, la: [30, 40], ra: [40, 50], tilt: 6}}
        />
      }
    />
  );
};

export const unused2 = {TURQ2, Person};
