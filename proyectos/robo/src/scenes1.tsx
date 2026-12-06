// Escenas 1-12: el gancho y el plan.
import React from 'react';
import {Cam, CamFx, Layer, camera, clamp, lerp, rand, smoother} from './cam';
import {INK, WHITE, YEL, YEL2, Clock} from './draw';
import {SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {Person, SIT} from './person';
import {reachP} from './rig';
import {Calendar, Cuffs} from './art';
import {LivingRoom, Sofa, Sun} from './cuba';
import {BankFacade, BulletX, Cake, Helicopter, Note, Note8, PatrolCar, RiotShield, SIREN_B, SIREN_R, TVCam, TVSet, ToyGun, sirenOn} from './banco';
import {Avenue, Brain, Cop, HALL_FLOOR, HallBg, Hostage, NOTE0, Negotiator, NoteWorld, Robber, Scroll, SummerSky, Table, pose, slow} from './cast';

// =====================================================================================================
// 1 · 0-44 · la nota sobre la mesa vacía; zoom out al salón con la luz de las sirenas
// =====================================================================================================
const FX1: CamFx = {
  start: 0,
  keys: [
    {f: 0, x: NOTE0.x, y: NOTE0.y - 6, z: 3.1},
    {f: 1, x: 540, y: 1050, z: 0.95, d: 40, e: 'inout'},
  ],
  push: 0.0004,
  drift: 10,
};
export const CAM0: Cam = camera(FX1, 0);
export const Scene1: React.FC<SceneProps> = ({f, mod}) => <NoteWorld g={f} cam={mod(camera(FX1, f))} />;

// =====================================================================================================
// 2 · 44-112 · el banco rodeado de patrulleros; «sin disparar una sola bala»
// =====================================================================================================
const FX2: CamFx = {
  start: 44,
  keys: [
    {f: 44, x: 540, y: 1150, z: 1.25},
    {f: 45, x: 540, y: 1100, z: 0.95, d: 40, e: 'out'},
    {f: 90, x: 700, y: 900, z: 1.2, d: 8, e: 'out'},
  ],
  punches: [{f: 56, a: 0.06}, {f: 90, a: 0.14}],
  shakes: [{f: 90, a: 24}],
  push: 0.0008,
};
export const BankScene: React.FC<{f: number; cam: Cam; cops?: boolean; press?: boolean; heli?: boolean; children?: React.ReactNode}> = ({f, cam, cops = true, press, heli = true, children}) => (
  <Avenue
    cam={cam}
    f={f}
    fore={
      <g>
        <PatrolCar x={170} y={1990} s={0.95} f={f} k={0} />
        <PatrolCar x={960} y={2010} s={0.95} f={f} k={1} flip />
      </g>
    }
  >
    <BankFacade x={540} y={1360} s={0.95} f={f} />
    {heli && <Helicopter x={lerp(-200, 1300, ((f * 3) % 1500) / 1500)} y={260 + 30 * Math.sin(f * 0.05)} s={0.7} f={f} />}
    {cops &&
      [80, 260, 820, 1000].map((cx, i) => (
        <g key={i}>
          <Cop x={cx} y={1700} s={1.0} flip={cx > 540} pose={pose({la: [30, 60], ra: [20, 40]})} />
          <RiotShield x={cx + (cx > 540 ? -40 : 40)} y={1640} s={0.8} />
        </g>
      ))}
    {press && <TVCam x={1050} y={1760} s={0.8} f={f} flip />}
    {children}
  </Avenue>
);
export const Scene2: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX2, f));
  const b = f >= 60 ? back((f - 60) / 8, 2) : 0;
  const x2 = f >= 88 ? back((f - 88) / 6, 2.4) : 0;
  return (
    <g>
      <BankScene f={f} cam={cam} press>
        {b > 0 && <BulletX x={800} y={760} s={0.9 * b} x2={x2} />}
      </BankScene>
    </g>
  );
};

// =====================================================================================================
// 3 · 112-202 · los rehenes le cantan el feliz cumpleaños a una rehén
// =====================================================================================================
const FX3: CamFx = {
  start: 112,
  keys: [
    {f: 112, x: 540, y: 1100, z: 0.95},
    {f: 113, x: 520, y: 1080, z: 1.05, d: 40},
    {f: 141, x: 540, y: 1040, z: 1.3, d: 10, e: 'out'},
    {f: 173, x: 540, y: 1000, z: 1.75, d: 8, e: 'out'},
  ],
  punches: [{f: 141, a: 0.08}, {f: 173, a: 0.12}],
  push: 0.0007,
};
export const SingParty: React.FC<{f: number; cam: Cam; close?: boolean}> = ({f, cam}) => {
  const sway = (i: number) => 6 * Math.sin(f * 0.18 + i);
  const ppl = [
    {x: 160, k: 1},
    {x: 340, k: 3},
    {x: 740, k: 5},
    {x: 920, k: 4},
  ];
  return (
    <HallBg cam={cam} f={f} siren={0.6}>
      {ppl.map((p, i) => (
        <Hostage
          key={i}
          k={p.k}
          x={p.x}
          y={1560}
          s={1.25}
          flip={p.x > 540}
          face="happy"
          talk={Math.abs(Math.sin(f * 0.4 + i))}
          blink={blinkAt(f, i)}
          pose={pose({la: [120 + 20 * Math.sin(f * 0.18 + i), 10], ra: [30, 40], tilt: sway(i)})}
        />
      ))}
      <Hostage k={2} x={540} y={1520} s={1.3} face="smile" blink={blinkAt(f, 9)} pose={pose({la: [30, 60], ra: [30, 60], tilt: 4})} />
      <Table x={540} y={1440} w={500} />
      <Cake x={540} y={1414} s={0.55} f={f} />
      {[0, 1, 2, 3].map((i) => {
        const u = ((f + i * 12) % 48) / 48;
        return <Note8 key={i} x={200 + i * 230 + 30 * Math.sin(u * 6)} y={900 - u * 300} s={0.9} o={Math.sin(Math.PI * u)} />;
      })}
    </HallBg>
  );
};
export const Scene3: React.FC<SceneProps> = ({f, mod}) => <SingParty f={f} cam={mod(camera(FX3, f))} />;

// =====================================================================================================
// 4 · 202-269 · desaparecieron dejando una carta (punch en «carta»)
// =====================================================================================================
const FX4: CamFx = {
  start: 202,
  keys: [
    {f: 202, x: 540, y: 1050, z: 0.95},
    {f: 203, x: 540, y: 1060, z: 1.05, d: 30},
    {f: 240, x: NOTE0.x, y: NOTE0.y - 40, z: 1.8, d: 10, e: 'out'},
  ],
  punches: [{f: 224, a: 0.08}, {f: 248, a: 0.16}],
  push: 0.0008,
};
export const Scene4: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX4, f));
  const poof = clamp((f - 212) / 10);
  return (
    <g>
      <NoteWorld g={f} cam={cam} />
      <Layer cam={cam} p={1}>
        {[260, 540, 820].map((cx, i) => (
          <g key={i}>
            {poof < 0.6 && (
              <g opacity={1 - poof / 0.6} filter="url(#silh)">
                <Robber k={i} x={cx} y={1600} s={1.3} pose={pose({la: [14, 10], ra: [14, 10]})} />
              </g>
            )}
            {poof > 0 && poof < 1 &&
              [0, 1, 2, 3, 4].map((k) => (
                <circle key={k} cx={cx + Math.cos(k * 1.26) * 90 * poof} cy={1400 + Math.sin(k * 1.26) * 140 * poof} r={70 * (1 - poof) + 20} fill="#C8CDD8" stroke={INK} strokeWidth={6} opacity={1 - poof} />
              ))}
          </g>
        ))}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 5 · 269-352 · lo más increíble es cómo los atraparon (cámara lenta; esposas)
// =====================================================================================================
const FX5: CamFx = {
  start: 269,
  keys: [
    {f: 269, x: 540, y: 900, z: 0.9},
    {f: 270, x: 540, y: 880, z: 1.0, d: 60, e: 'inout'},
    {f: 334, x: 540, y: 820, z: 1.35, d: 8, e: 'out'},
  ],
  punches: [{f: 285, a: 0.08}, {f: 334, a: 0.16}],
  shakes: [{f: 334, a: 36}],
  push: 0.0005,
};
export const Scene5: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX5, f));
  const g = slow(f, 280, 330, 0.4);
  const close = f >= 334 ? 1 : clamp((g - 280) / 40) * 0.6;
  const heart = f >= 312 ? back((f - 312) / 10, 2) : 0;
  return (
    <g>
      <ScreenRect fill="#0E1020" />
      <Layer cam={cam} p={0.5}>
        <path d="M480,-300 L600,-300 L960,1500 L120,1500 Z" fill={YEL2} opacity={0.18} />
        <ellipse cx={540} cy={1500} rx={420} ry={70} fill={YEL2} opacity={0.18} />
      </Layer>
      <Layer cam={cam} p={1}>
        <g transform={`translate(540 860) rotate(${-10 + 10 * close})`}>
          <g transform={`translate(${-60 * (1 - close)} 0)`}>
            <Cuffs x={0} y={0} s={2.2} />
          </g>
        </g>
        {heart > 0 && (
          <path transform={`translate(540 560) scale(${3 * heart})`} d="M0,20 C-30,-5 -30,-30 -12,-34 C-4,-36 0,-28 0,-24 C0,-28 4,-36 12,-34 C30,-30 30,-5 0,20 Z" fill="#E63946" stroke={INK} strokeWidth={3} />
        )}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 6 · 352-490 · Acassuso, Buenos Aires, 13 de enero de 2006: travelling por la avenida
// =====================================================================================================
const FX6: CamFx = {
  start: 352,
  keys: [
    {f: 352, x: 540, y: 900, z: 1.0},
    {f: 353, x: 560, y: 960, z: 1.05, d: 60},
    {f: 430, x: 700, y: 760, z: 1.15, d: 12, e: 'out'},
  ],
  punches: [{f: 352, a: 0.08}, {f: 430, a: 0.08}, {f: 458, a: 0.12}],
  push: 0.0006,
};
export const Scene6: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX6, f));
  const g = f - 352;
  const cal = f >= 428 ? back((f - 428) / 8, 2) : 0;
  return (
    <Avenue cam={cam} f={f} scroll={g * 16}>
      {/* autos que pasan por la avenida */}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${((i * 900 + g * (18 + i * 8)) % 2000) - 500} ${1640 + i * 120})`}>
          <rect x={-150} y={-90} width={300} height={70} rx={20} fill={['#F4A261', '#2EC4C9'][i]} stroke={INK} strokeWidth={9} />
          <path d="M-90,-90 Q-60,-150 0,-150 Q60,-150 90,-90 Z" fill="#9FD8E8" stroke={INK} strokeWidth={8} />
          <circle cx={-90} cy={-16} r={32} fill={INK} />
          <circle cx={90} cy={-16} r={32} fill={INK} />
        </g>
      ))}
      {cal > 0 && <Calendar x={790} y={620} s={1.05 * cal} mark={12} tint="#E63946" />}
    </Avenue>
  );
};

// =====================================================================================================
// 7 · 490-575 · un viernes de verano al mediodía (sol fuerte, reloj en las 12)
// =====================================================================================================
const FX7: CamFx = {
  start: 490,
  keys: [
    {f: 490, x: 540, y: 700, z: 1.2},
    {f: 491, x: 540, y: 760, z: 1.1, d: 40},
    {f: 535, x: 540, y: 1150, z: 1.2, d: 12, e: 'out'},
  ],
  punches: [{f: 512, a: 0.08}, {f: 535, a: 0.14}],
  push: 0.0008,
};
export const Scene7: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX7, f));
  const hand = clamp((f - 520) / 15);
  return (
    <g>
      <ScreenRect fill="#FFE29A" />
      <Layer cam={cam} p={0.3}>
        <g transform={`translate(540 520) rotate(${f * 0.8})`} opacity={0.5}>
          {Array.from({length: 16}).map((_, i) => (
            <path key={i} d="M0,0 L-80,-1400 L80,-1400 Z" fill={YEL} transform={`rotate(${i * 22.5})`} />
          ))}
        </g>
        <Sun x={540} y={520} r={190} color={YEL} />
      </Layer>
      <Layer cam={cam} p={0.7}>
        {Array.from({length: 6}).map((_, i) => (
          <path key={i} d={`M${120 + i * 170},1500 q20,-30 0,-60 q-20,-30 0,-60 q20,-30 0,-60`} fill="none" stroke="#F4A261" strokeWidth={8} opacity={0.5 + 0.3 * Math.sin(f * 0.3 + i)} transform={`translate(0 ${-((f * 3 + i * 40) % 120)})`} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1700} width={2400} height={600} fill="#5A5E6A" stroke={INK} strokeWidth={10} />
        <Clock x={540} y={1300} r={190} a={lerp(-60, 0, smoother(hand))} b={lerp(330, 360, smoother(hand))} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 8 · 575-655 · cinco hombres entran a la sucursal (cámara lenta)
// =====================================================================================================
const FX8: CamFx = {
  start: 575,
  keys: [
    {f: 575, x: 400, y: 1200, z: 1.05},
    {f: 576, x: 460, y: 1180, z: 1.15, d: 60},
    {f: 626, x: 540, y: 900, z: 0.95, d: 14, e: 'out'},
  ],
  punches: [{f: 586, a: 0.08}, {f: 626, a: 0.1}],
  push: 0.0006,
};
export const Scene8: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX8, f));
  const g = slow(f, 584, 622, 0.35);
  return (
    <Avenue cam={cam} f={f}>
      <BankFacade x={540} y={1360} s={0.95} f={f} />
      <g filter="url(#silh)">
        {[0, 1, 2, 3, 4].map((i) => {
          const x = lerp(80, 640, clamp((g - 575) / 60)) - i * 120;
          const st = Math.sin(g * 0.45 + i);
          if (x > 600) return null;
          const P = {x, y: 1650, s: 1.2};
          return i === 2 ? (
            <Brain key={i} x={P.x} y={P.y} s={P.s} pose={{la: [10 + 18 * st, 10], ra: [10 - 18 * st, 10], ll: [8 + 22 * st, 0], rl: [8 - 22 * st, 0]}} />
          ) : i === 0 ? (
            <Negotiator key={i} x={P.x} y={P.y} s={P.s} pose={{la: [10 + 18 * st, 10], ra: [10 - 18 * st, 10], ll: [8 + 22 * st, 0], rl: [8 - 22 * st, 0]}} />
          ) : (
            <Robber key={i} k={i} x={P.x} y={P.y} s={P.s} pose={{la: [10 + 18 * st, 10], ra: [10 - 18 * st, 10], ll: [8 + 22 * st, 0], rl: [8 - 22 * st, 0]}} />
          );
        })}
      </g>
    </Avenue>
  );
};

// =====================================================================================================
// 9 · 655-737 · tienen armas... pero son de juguete (punch en el tapón naranja)
// =====================================================================================================
const FX9: CamFx = {
  start: 655,
  keys: [
    {f: 655, x: 540, y: 960, z: 0.9},
    {f: 656, x: 520, y: 960, z: 1.0, d: 30},
    {f: 689, x: 560, y: 960, z: 1.1, d: 20},
    {f: 716, x: 900, y: 900, z: 2.2, d: 8, e: 'out'},
  ],
  punches: [{f: 664, a: 0.1}, {f: 716, a: 0.16}],
  shakes: [{f: 664, a: 26}],
  push: 0.0008,
};
export const Scene9: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX9, f));
  const glow = f >= 712 ? clamp((f - 712) / 6) : 0;
  return (
    <g>
      <ScreenRect fill="#1A1D24" />
      <Layer cam={cam} p={0.5}>
        <circle cx={540} cy={960} r={600} fill={YEL} opacity={0.08} />
        {Array.from({length: 10}).map((_, i) => (
          <path key={i} d="M0,0 L-50,-1300 L50,-1300 Z" fill={YEL} opacity={0.06} transform={`translate(540 960) rotate(${i * 36 + f * 0.4})`} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <ToyGun x={500} y={940 + 10 * Math.sin(f * 0.08)} s={1.9} rot={-4 + 3 * Math.sin(f * 0.05)} glow={glow} />
        {glow > 0 &&
          [0, 1, 2].map((i) => (
            <path key={i} transform={`translate(${940 + Math.cos(i * 2.1) * 120} ${880 + Math.sin(i * 2.1) * 120}) scale(${glow})`} d="M0,-40 Q6,-6 40,0 Q6,6 0,40 Q-6,6 -40,0 Q-6,-6 0,-40 Z" fill={YEL} stroke={INK} strokeWidth={5} />
          ))}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 10 · 737-784 · toman 23 rehenes
// =====================================================================================================
const FX10: CamFx = {
  start: 737,
  keys: [
    {f: 737, x: 540, y: 1150, z: 1.2},
    {f: 738, x: 540, y: 1100, z: 0.95, d: 30, e: 'out'},
  ],
  punches: [{f: 746, a: 0.1}, {f: 761, a: 0.1}],
  push: 0.001,
};
export const Scene10: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX10, f));
  return (
    <HallBg cam={cam} f={f}>
      {Array.from({length: 23}).map((_, i) => {
        const row = i < 7 ? 0 : i < 15 ? 1 : 2;
        const col = row === 0 ? i : row === 1 ? i - 7 : i - 15;
        const n = row === 0 ? 7 : 8;
        const x = 540 + (col - (n - 1) / 2) * (row === 0 ? 140 : 128);
        const y = 1420 + row * 170;
        const a = 740 + i * 1.0;
        const u = f >= a ? back((f - a) / 6, 2) : 0;
        if (u <= 0) return null;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${u}) translate(${-x} ${-y})`}>
            <Hostage k={i} x={x} y={y} s={0.75 + row * 0.08} face={i % 3 ? 'wow' : 'scared'} blink={blinkAt(f, i)} pose={pose({la: [150, 10], ra: [150, 10]})} />
          </g>
        );
      })}
    </HallBg>
  );
};

// =====================================================================================================
// 11 · 784-877 · el país entero, pegado a la tele
// =====================================================================================================
const FX11: CamFx = {
  start: 784,
  keys: [
    {f: 784, x: 540, y: 1000, z: 0.95},
    {f: 785, x: 560, y: 1000, z: 1.05, d: 46},
    {f: 836, x: 540, y: 960, z: 1.2, d: 0},
    {f: 837, x: 540, y: 960, z: 1.35, d: 20},
  ],
  punches: [{f: 812, a: 0.08}, {f: 860, a: 0.14}],
  push: 0.0008,
};
export const Scene11: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX11, f));
  if (f < 836) {
    const fam = [
      {x: 320, k: 0},
      {x: 540, k: 3},
      {x: 760, k: 1},
    ];
    return (
      <g>
        <Layer cam={cam} p={0.7}>
          <LivingRoom f={f} />
        </Layer>
        <Layer cam={cam} p={1}>
          <rect x={-800} y={-400} width={2700} height={2800} fill={sirenOn(f) ? SIREN_R : SIREN_B} opacity={0.08} />
          <Sofa x={540} y={1560} s={1.1} />
          {fam.map((p, i) => (
            <Hostage key={i} k={p.k} x={p.x} y={1560 - 154 + 128 * 1.35} s={1.35} face="wow" blink={blinkAt(f, i + 3)} pose={{...SIT, la: [30, 40], ra: i === 1 ? [140, 20] : [30, 40]}} />
          ))}
          <ellipse cx={540} cy={1120} rx={600} ry={500} fill="#8FD3FF" opacity={0.1 + 0.05 * Math.sin(f * 0.5)} />
        </Layer>
      </g>
    );
  }
  return (
    <g>
      <ScreenRect fill="#2B1E14" />
      <Layer cam={cam} p={0.6}>
        <rect x={-600} y={1300} width={2400} height={800} fill="#5A3E28" />
      </Layer>
      <Layer cam={cam} p={1}>
        <TVSet x={580} y={1320} s={1.6} f={f} id="tv11">
          <SummerSky cam={{x: 540, y: 960, z: 1, r: 0}} />
          <rect x={-200} y={1360} width={1480} height={800} fill="#5A5E6A" />
          <BankFacade x={540} y={1400} s={1.1} f={f} />
          <PatrolCar x={160} y={1800} s={1.0} f={f} />
          <PatrolCar x={920} y={1800} s={1.0} f={f} k={1} flip />
        </TVSet>
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 12 · 877-976 · afuera, más de 200 policías rodean la manzana (vista aérea, zoom out)
// =====================================================================================================
const FX12: CamFx = {
  start: 877,
  keys: [
    {f: 877, x: 540, y: 960, z: 2.2},
    {f: 878, x: 540, y: 960, z: 0.85, d: 80, e: 'inout'},
  ],
  punches: [{f: 906, a: 0.08}, {f: 917, a: 0.06}, {f: 956, a: 0.08}],
  push: 0.0002,
};
const TopCar: React.FC<{x: number; y: number; rot: number; f: number; k: number}> = ({x, y, rot, f, k}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-44} y={-24} width={88} height={48} rx={12} fill={WHITE} stroke={INK} strokeWidth={6} />
    <rect x={-10} y={-22} width={20} height={44} fill="#1F4FA8" />
    <rect x={-6} y={-16} width={12} height={14} fill={sirenOn(f, k) ? SIREN_R : '#7A2228'} />
    <rect x={-6} y={2} width={12} height={14} fill={sirenOn(f, k) ? '#1A3A80' : SIREN_B} />
    <circle cx={0} cy={0} r={50} fill={sirenOn(f, k) ? SIREN_R : SIREN_B} opacity={0.18} />
  </g>
);
export const Scene12: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX12, f));
  const cars: React.ReactNode[] = [];
  let k = 0;
  for (let i = 0; i < 7; i++) {
    cars.push(<TopCar key={k} x={300 + i * 80} y={640} rot={0} f={f} k={k++} />);
    cars.push(<TopCar key={k} x={300 + i * 80} y={1280} rot={0} f={f} k={k++} />);
  }
  for (let i = 0; i < 6; i++) {
    cars.push(<TopCar key={k} x={210} y={720 + i * 100} rot={90} f={f} k={k++} />);
    cars.push(<TopCar key={k} x={870} y={720 + i * 100} rot={90} f={f} k={k++} />);
  }
  return (
    <g>
      <ScreenRect fill="#5A5E6A" />
      <Layer cam={cam} p={1}>
        <rect x={-1400} y={-1400} width={3900} height={4700} fill="#6A6E7A" />
        {/* manzanas vecinas */}
        {Array.from({length: 49}).map((_, i) => {
          const c = (i % 7) - 3;
          const r = Math.floor(i / 7) - 3;
          if (c === 0 && r === 0) return null;
          return (
            <g key={i}>
              <rect x={540 + c * 860 - 330} y={960 + r * 860 - 330} width={660} height={660} fill="#B8C4A8" stroke={INK} strokeWidth={8} />
              {[0, 1, 2, 3].map((j) => (
                <rect key={j} x={540 + c * 860 - 300 + (j % 2) * 320} y={960 + r * 860 - 300 + Math.floor(j / 2) * 320} width={280} height={280} fill={['#E9D8A6', '#F7B2AD', '#BDE8F5', '#FFD58A'][(i + j) % 4]} stroke={INK} strokeWidth={6} />
              ))}
              <circle cx={540 + c * 860 + 260} cy={960 + r * 860 + 260} r={40} fill="#4FB860" stroke={INK} strokeWidth={5} />
            </g>
          );
        })}
        {/* la manzana del banco */}
        <rect x={210} y={630} width={660} height={660} fill="#B8C4A8" stroke={INK} strokeWidth={10} />
        <rect x={300} y={720} width={480} height={480} fill="#F1E6CF" stroke={INK} strokeWidth={10} />
        <rect x={340} y={760} width={400} height={400} fill="#E0D2B4" stroke={INK} strokeWidth={6} />
        <circle cx={540} cy={960} r={40} fill={YEL} stroke={INK} strokeWidth={6} />
        {cars}
        {/* policías (puntitos) */}
        {Array.from({length: 60}).map((_, i) => {
          const a = (i / 60) * Math.PI * 2;
          return <circle key={i} cx={540 + Math.cos(a) * (420 + 20 * rand(i, 2))} cy={960 + Math.sin(a) * (420 + 20 * rand(i, 3))} r={10} fill="#1F2A44" stroke={INK} strokeWidth={3} />;
        })}
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${540 + Math.cos(f * 0.02 + i * 3) * 700} ${960 + Math.sin(f * 0.02 + i * 3) * 700}) rotate(${(f * 0.02 + i * 3) * 57 + 90})`}>
            <ellipse cx={0} cy={0} rx={30} ry={60} fill="#3A4466" stroke={INK} strokeWidth={6} />
            <rect x={-6} y={50} width={12} height={70} fill="#3A4466" stroke={INK} strokeWidth={4} />
            <g transform={`rotate(${f * 40})`}>
              <rect x={-110} y={-6} width={220} height={12} fill="#5A6280" opacity={0.8} />
              <rect x={-6} y={-110} width={12} height={220} fill="#5A6280" opacity={0.8} />
            </g>
          </g>
        ))}
      </Layer>
    </g>
  );
};

export const unused1 = {Person, reachP, rand, WHITE, Scroll, talkAt, Note, HALL_FLOOR, Helicopter};
