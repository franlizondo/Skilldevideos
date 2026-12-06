// Escenas 13-25: el show, la bóveda y la sorpresa.
import React from 'react';
import {CamFx, Layer, camera, clamp, lerp, rand, smoother} from './cam';
import {INK, WHITE, YEL, YEL2, Clock} from './draw';
import {SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {Person} from './person';
import {reachP} from './rig';
import {Bills} from './art';
import {
  Blanket, BoxWall, DeskPhone, Gem, Handset, Hole, MoneyBag, Necklace, Note, PHONE_KEYS, PizzaStack, Raft, RiotShield, Soda, TVCam, BankFacade, MONEY, SIREN_B, SIREN_R, sirenOn,
} from './banco';
import {Brain, Cop, Glare, HALL_FLOOR, HallBg, Hostage, Negotiator, Robber, Table, pose, slow} from './cast';
import {BankScene, SingParty} from './scenes1';

// =====================================================================================================
// 13 · 976-1102 · adentro, el hombre de traje gris negocia con toda la calma del mundo
// =====================================================================================================
const N13 = {x: 560, y: 1700, s: 2.0};
const FX13: CamFx = {
  start: 976,
  keys: [
    {f: 976, x: 540, y: 1100, z: 0.95},
    {f: 977, x: 540, y: 1080, z: 1.05, d: 40},
    {f: 1021, x: N13.x, y: N13.y - 300 * N13.s + 130, z: 1.7, d: 12, e: 'out'},
    {f: 1067, x: N13.x + 40, y: N13.y - 300 * N13.s + 110, z: 2.0, d: 20},
  ],
  punches: [{f: 1021, a: 0.1}, {f: 1067, a: 0.1}],
  push: 0.0006,
};
export const Scene13: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX13, f));
  const head = {x: N13.x, y: N13.y - 296 * N13.s};
  const ear = {x: head.x + 50 * N13.s, y: head.y + 10 * N13.s};
  return (
    <HallBg cam={cam} f={f}>
      <Negotiator
        x={N13.x}
        y={N13.y}
        s={N13.s}
        face="smile"
        talk={talkAt(f) * 0.6}
        blink={blinkAt(f, 13)}
        pose={pose({la: [12, -20], ra: reachP(N13.x, N13.y, N13.s, 1, ear.x, ear.y + 30, -1), tilt: -6 + 2 * Math.sin(f * 0.05)})}
      />
      <Handset x={ear.x + 6} y={ear.y + 16} s={0.9} rot={-20} />
      {/* cable del teléfono */}
      <path d={`M${ear.x + 6},${ear.y + 96} q40,60 0,120 q-40,60 0,120 q40,60 20,200`} fill="none" stroke={INK} strokeWidth={6} />
    </HallBg>
  );
};

// =====================================================================================================
// 14 · 1102-1176 · pide pizzas y gaseosas: el repartidor deja las cajas en la puerta (paralaje)
// =====================================================================================================
const FX14: CamFx = {
  start: 1102,
  keys: [
    {f: 1102, x: 420, y: 1200, z: 1.15},
    {f: 1103, x: 520, y: 1220, z: 1.25, d: 70},
  ],
  punches: [{f: 1109, a: 0.1}, {f: 1126, a: 0.08}, {f: 1152, a: 0.06}],
  push: 0.0006,
};
export const Scene14: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX14, f));
  const walk = clamp((f - 1104) / 30);
  const D = {x: lerp(-150, 330, smoother(walk)), y: 1700, s: 1.35};
  const st = walk < 1 ? Math.sin(f * 0.5) : 0;
  const drop = clamp((f - 1136) / 8);
  const box = {x: D.x + 150, y: lerp(D.y - 160 * D.s, 1700, drop)};
  return (
    <BankScene
      f={f}
      cam={cam}
      cops={false}
      heli={false}
    >
      {[90, 1000].map((cx, i) => (
        <g key={i}>
          <Cop x={cx} y={1760} s={1.2} flip={cx > 540} face="wow" pose={pose({la: [30, 60], ra: [20, 40]})} />
          <RiotShield x={cx + (cx > 540 ? -50 : 50)} y={1690} s={0.95} />
        </g>
      ))}
      <Person
        x={D.x}
        y={D.y}
        s={D.s}
        outfit="shirt"
        color="#E63946"
        hair="young"
        cap
        face="smile"
        blink={blinkAt(f, 14)}
        pose={{la: [10 + 16 * st, 10], ra: drop < 1 ? reachP(D.x, D.y, D.s, 1, box.x - 40, box.y - 10, 1) : [14, 10], ll: [8 + 20 * st, 0], rl: [8 - 20 * st, 0]}}
      />
      <PizzaStack x={box.x} y={box.y} s={0.6} n={4} />
      {f >= 1126 && [0, 1, 2].map((i) => <Soda key={i} x={box.x + 140 + i * 50} y={1700} s={0.55 * back((f - 1126 - i * 3) / 6, 2)} c={i === 1 ? '#F4A261' : '#3A1E10'} />)}
    </BankScene>
  );
};

// =====================================================================================================
// 15 · 1176-1300 · una de ellas cumple años... y le cantan el feliz cumpleaños
// =====================================================================================================
const FX15: CamFx = {
  start: 1176,
  keys: [
    {f: 1176, x: 540, y: 1050, z: 1.6},
    {f: 1177, x: 540, y: 1100, z: 1.3, d: 30},
    {f: 1237, x: 540, y: 1150, z: 0.95, d: 20, e: 'out'},
    {f: 1267, x: 540, y: 1080, z: 1.25, d: 14},
  ],
  punches: [{f: 1195, a: 0.1}, {f: 1258, a: 0.1}],
  push: 0.0006,
};
export const Scene15: React.FC<SceneProps> = ({f, mod}) => <SingParty f={f} cam={mod(camera(FX15, f))} />;

// =====================================================================================================
// 16 · 1300-1401 · parecía una negociación... pero era una distracción (cámara lenta; zoom al teléfono)
// =====================================================================================================
const DESK = {x: 600, y: 1420};
const PH = {x: 760, y: 1394, s: 0.8};
const N16 = {x: 400, y: 1760, s: 1.9};
const FX16: CamFx = {
  start: 1300,
  keys: [
    {f: 1300, x: 540, y: 1150, z: 1.0},
    {f: 1301, x: 520, y: 1120, z: 1.1, d: 40},
    {f: 1346, x: N16.x, y: N16.y - 296 * N16.s + 140, z: 1.6, d: 30, e: 'inout'},
    {f: 1378, x: PH.x, y: PH.y + PHONE_KEYS.y * PH.s, z: 1.8, d: 14, e: 'inout'},
  ],
  punches: [{f: 1319, a: 0.08}, {f: 1370, a: 0.12}],
  push: 0.0006,
};
export const target16 = () => ({x: PH.x, y: PH.y + PHONE_KEYS.y * PH.s});
export const Scene16: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX16, f));
  const g = slow(f, 1346, 1376, 0.35);
  const head = {x: N16.x, y: N16.y - 296 * N16.s};
  const ear = {x: head.x + 50 * N16.s, y: head.y + 10 * N16.s};
  return (
    <HallBg cam={cam} f={g}>
      <Table x={DESK.x} y={DESK.y} w={640} />
      <DeskPhone x={PH.x} y={PH.y} s={PH.s} lifted />
      <path d={`M${PH.x + 120},${PH.y - 40} Q${PH.x - 100},${PH.y + 100} ${ear.x},${ear.y + 80}`} fill="none" stroke={INK} strokeWidth={6} />
      <Negotiator
        x={N16.x}
        y={N16.y}
        s={N16.s}
        face={f < 1346 ? 'smile' : 'wink'}
        talk={f < 1346 ? talkAt(f) * 0.6 : 0}
        blink={blinkAt(f, 16)}
        pose={pose({la: [14, 10], ra: reachP(N16.x, N16.y, N16.s, 1, ear.x, ear.y + 30, -1), tilt: -5})}
      />
      <Handset x={ear.x + 6} y={ear.y + 16} s={0.85} rot={-20} />
    </HallBg>
  );
};

// =====================================================================================================
// 17 · 1401-1566 · la bóveda: el resto de la banda vacía más de 140 cajas
// =====================================================================================================
export const source17 = {x: 540, y: 900};
const BOXES = {x: -420, y: 360, cols: 15, rows: 9};
const FX17: CamFx = {
  start: 1401,
  keys: [
    {f: 1401, x: 540, y: 900, z: 1.3},
    {f: 1413, x: 540, y: 960, z: 1.0, d: 30, e: 'out'},
    {f: 1472, x: 400, y: 1050, z: 1.3, d: 12, e: 'out'},
    {f: 1498, x: -100, y: 820, z: 1.15, d: 0},
    {f: 1499, x: 1350, y: 820, z: 1.15, d: 44, e: 'inout'},
  ],
  punches: [{f: 1424, a: 0.06}, {f: 1472, a: 0.1}, {f: 1519, a: 0.1}],
  push: 0.0005,
};
export const VaultBg: React.FC<{f: number; cam: ReturnType<typeof camera>; open: (i: number) => number; children?: React.ReactNode}> = ({f, cam, open, children}) => (
  <g>
    <ScreenRect fill="#3A3F4B" />
    <Layer cam={cam} p={1}>
      <rect x={-900} y={-300} width={3000} height={2600} fill="#3A3F4B" />
      <rect x={BOXES.x - 30} y={BOXES.y - 30} width={BOXES.cols * 130 + 60} height={BOXES.rows * 100 + 60} fill="#5A6280" stroke={INK} strokeWidth={12} />
      <BoxWall x={BOXES.x} y={BOXES.y} cols={BOXES.cols} rows={BOXES.rows} f={f} open={open} />
      <rect x={-900} y={1320} width={3000} height={1000} fill="#6A6E7A" stroke={INK} strokeWidth={10} />
      {Array.from({length: 14}).map((_, i) => (
        <line key={i} x1={-900 + i * 230} y1={1320} x2={-1100 + i * 260} y2={2300} stroke="#5A5E6A" strokeWidth={6} />
      ))}
      <circle cx={540} cy={200} r={500} fill={YEL2} opacity={0.08} />
      {children}
    </Layer>
  </g>
);
export const Scene17: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX17, f));
  const opened = (i: number) => {
    const a = 1430 + rand(i, 2) * 100;
    return clamp((f - a) / 8);
  };
  const B = {x: 320, y: 1640, s: 1.5};
  const R = {x: 760, y: 1660, s: 1.5};
  const reachB = {x: 230 + 20 * Math.sin(f * 0.3), y: 1150};
  return (
    <VaultBg f={f} cam={cam} open={opened}>
      <Brain x={B.x} y={B.y} s={B.s} flip face="grin" blink={blinkAt(f, 17)} pose={pose({la: reachP(B.x, B.y, B.s, -1, reachB.x, reachB.y, 1, true), ra: [30, 40]})} />
      <Robber k={1} x={R.x} y={R.y} s={R.s} face="grin" blink={blinkAt(f, 18)} pose={pose({la: [40, 50], ra: reachP(R.x, R.y, R.s, 1, 880, 1500 - 40 * Math.abs(Math.sin(f * 0.25)), 1)})} />
      <MoneyBag x={900} y={1640} s={0.9} />
      <MoneyBag x={520} y={1660} s={0.75} />
      <Bills x={1040} y={1640} s={0.5} n={6} />
    </VaultBg>
  );
};

// =====================================================================================================
// 18 · 1566-1639 · plata, joyas, dólares
// =====================================================================================================
const FX18: CamFx = {
  start: 1566,
  keys: [
    {f: 1566, x: 540, y: 960, z: 1.2},
    {f: 1567, x: 540, y: 960, z: 1.3, d: 22},
    {f: 1591, x: 540, y: 960, z: 1.15, d: 0},
    {f: 1592, x: 540, y: 960, z: 1.3, d: 20},
    {f: 1613, x: 540, y: 960, z: 1.1, d: 0},
    {f: 1614, x: 540, y: 960, z: 1.3, d: 24},
  ],
  punches: [{f: 1566, a: 0.12}, {f: 1591, a: 0.12}, {f: 1613, a: 0.12}],
  shakes: [{f: 1613, a: 20}],
  push: 0.0008,
};
export const Scene18: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX18, f));
  const k = f < 1591 ? 0 : f < 1613 ? 1 : 2;
  const a = [1566, 1591, 1613][k];
  const u = back((f - a) / 7, 2);
  const bg = ['#2F7A44', '#4A2A6A', '#1F4A2A'][k];
  return (
    <g>
      <ScreenRect fill={bg} />
      <Layer cam={cam} p={0.4}>
        <g transform={`translate(540 760) rotate(${f * 0.6})`} opacity={0.2}>
          {Array.from({length: 12}).map((_, i) => (
            <path key={i} d="M0,0 L-120,-1600 L120,-1600 Z" fill={YEL} transform={`rotate(${i * 30})`} />
          ))}
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <g transform={`translate(540 760) scale(${u}) translate(-540 -760)`}>
          {k === 0 && (
            <g>
              <Bills x={400} y={860} s={1.3} n={7} />
              <Bills x={700} y={900} s={1.2} n={5} />
            </g>
          )}
          {k === 1 && (
            <g>
              <Necklace x={540} y={600} s={1.6} />
              <Gem x={330} y={900} s={1.5} c="#5BC0EB" f={f} />
              <Gem x={760} y={920} s={1.3} c="#8EDB6A" f={f + 5} />
            </g>
          )}
          {k === 2 &&
            Array.from({length: 7}).map((_, i) => (
              <g key={i} transform={`translate(${300 + (i % 4) * 160 + (i > 3 ? 80 : 0)} ${700 + (i > 3 ? 200 : 0)}) rotate(${(rand(i, 3) - 0.5) * 30})`}>
                <rect x={-120} y={-55} width={240} height={110} rx={10} fill={MONEY} stroke={INK} strokeWidth={9} />
                <rect x={-100} y={-38} width={200} height={76} rx={8} fill="none" stroke="#3E7D44" strokeWidth={5} />
                <circle cx={0} cy={0} r={28} fill="#A6DCA8" stroke="#3E7D44" strokeWidth={5} />
                <rect x={-14} y={-60} width={28} height={120} fill={YEL} stroke={INK} strokeWidth={5} />
              </g>
            ))}
        </g>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} transform={`translate(${200 + i * 230} ${430 + (i % 2) * 700}) scale(${0.6 + 0.4 * Math.abs(Math.sin(f * 0.2 + i))})`} d="M0,-40 Q6,-6 40,0 Q6,6 0,40 Q-6,6 -40,0 Q-6,-6 0,-40 Z" fill={YEL} stroke={INK} strokeWidth={5} />
        ))}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 19 · 1639-1778 · en el piso, un agujero; un túnel con dos gomones esperando
// =====================================================================================================
const FX19: CamFx = {
  start: 1639,
  keys: [
    {f: 1639, x: 540, y: 1100, z: 0.95},
    {f: 1640, x: 540, y: 1200, z: 1.05, d: 30},
    {f: 1674, x: 540, y: 1560, z: 2.0, d: 10, e: 'out'},
    {f: 1709, x: 300, y: 1300, z: 1.2, d: 0},
    {f: 1710, x: 760, y: 1300, z: 1.15, d: 66, e: 'inout'},
  ],
  punches: [{f: 1674, a: 0.16}, {f: 1713, a: 0.1}, {f: 1760, a: 0.08}],
  push: 0.0005,
};
export const Scene19: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX19, f));
  if (f < 1709) {
    return (
      <VaultBg f={f} cam={cam} open={() => 1}>
        <Hole x={540} y={1560} s={1.4} glow={1} />
        <Bills x={200} y={1500} s={0.5} n={2} />
      </VaultBg>
    );
  }
  return (
    <g>
      <ScreenRect fill="#0E1418" />
      <Layer cam={cam} p={0.6}>
        {Array.from({length: 10}).map((_, i) => (
          <circle key={i} cx={-200 + i * 180} cy={500 + (i % 2) * 60} r={18} fill={YEL2} opacity={0.35} />
        ))}
        <path d="M-600,300 Q540,-100 1700,300 L1700,1500 L-600,1500 Z" fill="#2B2620" stroke={INK} strokeWidth={10} />
        <path d="M-600,380 Q540,0 1700,380" fill="none" stroke="#3A332A" strokeWidth={30} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1300} width={2800} height={1000} fill="#173A4A" />
        {Array.from({length: 18}).map((_, i) => (
          <path key={i} d={`M${-600 + ((i * 160 + f * 2) % 2600)},${1360 + (i % 4) * 80} q30,-12 60,0`} fill="none" stroke="#5BC0EB" strokeWidth={6} opacity={0.5} />
        ))}
        <Raft x={330} y={1330} s={1.0} f={f} c="#F4A261" />
        <Raft x={1000} y={1380} s={1.0} f={f + 30} c="#8C93A8" />
        {[0, 1].map((i) => (
          <circle key={i} cx={200 + i * 900} cy={700} r={120} fill={YEL2} opacity={0.12 + 0.04 * Math.sin(f * 0.2 + i)} />
        ))}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 20 · 1778-1886 · siete horas después, la policía entra al banco
// =====================================================================================================
const FX20: CamFx = {
  start: 1778,
  keys: [
    {f: 1778, x: 540, y: 960, z: 1.2},
    {f: 1779, x: 540, y: 960, z: 1.0, d: 40},
    {f: 1828, x: 540, y: 1150, z: 0.95, d: 0},
    {f: 1829, x: 560, y: 1150, z: 1.05, d: 20},
    {f: 1850, x: 540, y: 1100, z: 1.25, d: 6, e: 'out'},
  ],
  punches: [{f: 1778, a: 0.08}, {f: 1850, a: 0.14}, {f: 1868, a: 0.08}],
  shakes: [{f: 1850, a: 44}],
  push: 0.0006,
};
export const Scene20: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX20, f));
  if (f < 1828) {
    const u = smoother(clamp((f - 1780) / 44));
    return (
      <g>
        <ScreenRect fill="#1A1D24" />
        <Layer cam={cam} p={1}>
          {Array.from({length: 7}).map((_, i) => {
            const show = u * 7 > i;
            return show ? <circle key={i} cx={540 + Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 7) * 420} cy={960 + Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 7) * 420} r={36} fill={YEL} stroke={INK} strokeWidth={8} /> : null;
          })}
          <Clock x={540} y={960} r={300} a={u * 360 * 7} b={u * 210} />
        </Layer>
      </g>
    );
  }
  const run = clamp((f - 1836) / 18);
  return (
    <HallBg cam={cam} f={f} siren={1.2}>
      {[0, 1, 2, 3].map((i) => {
        const x = lerp(-300 - i * 160, 220 + i * 210, smoother(run));
        const st = run < 1 ? Math.sin(f * 0.6 + i) : 0;
        return (
          <g key={i}>
            <Cop x={x} y={1640 + (i % 2) * 40} s={1.4} face="frown" pose={{la: [70, 20], ra: [60, 30], ll: [8 + 22 * st, 0], rl: [8 - 22 * st, 0]}} />
            <RiotShield x={x + 80} y={1560 + (i % 2) * 40} s={1.0} />
          </g>
        );
      })}
    </HallBg>
  );
};

// =====================================================================================================
// 21 · 1886-1954 · los rehenes salen, sanos y salvos
// =====================================================================================================
const FX21: CamFx = {
  start: 1886,
  keys: [
    {f: 1886, x: 540, y: 1150, z: 1.0},
    {f: 1887, x: 520, y: 1150, z: 1.1, d: 60},
  ],
  punches: [{f: 1912, a: 0.08}, {f: 1933, a: 0.1}],
  push: 0.0006,
};
export const Scene21: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX21, f));
  return (
    <BankScene f={f} cam={cam} cops={false} heli={false}>
      {[0, 1, 2, 3, 4].map((i) => {
        const t = clamp((f - 1888 - i * 6) / 40);
        const x = lerp(540, 120 + i * 210, smoother(t));
        const y = lerp(1360, 1720 + (i % 2) * 40, smoother(t));
        return t > 0 ? <Hostage key={i} k={i} x={x} y={y} s={lerp(0.9, 1.3, t)} face="happy" blink={blinkAt(f, i + 30)} pose={pose({la: [150 + 15 * Math.sin(f * 0.4 + i), 10], ra: i % 2 ? [150, 10] : [20, 30]})} /> : null;
      })}
      <Cop x={350} y={1600} s={1.2} flip face="smile" pose={pose({la: [80, 10]})} />
      <Cop x={760} y={1600} s={1.2} face="smile" pose={pose({ra: [80, 10]})} />
    </BankScene>
  );
};

// =====================================================================================================
// 22 · 1954-2043 · las armas de juguete, prolijamente acomodadas
// =====================================================================================================
const FX22: CamFx = {
  start: 1954,
  keys: [
    {f: 1954, x: 200, y: 1300, z: 1.4},
    {f: 1955, x: 880, y: 1320, z: 1.4, d: 50, e: 'inout'},
    {f: 2002, x: 540, y: 1250, z: 1.0, d: 20, e: 'out'},
  ],
  punches: [{f: 1981, a: 0.1}, {f: 2023, a: 0.08}],
  push: 0.0006,
};
export const Scene22: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX22, f));
  return (
    <HallBg cam={cam} f={f} siren={0.5}>
      <Blanket x={540} y={1560} s={1.0} n={5} f={f} />
      <Cop x={940} y={1520} s={1.3} flip face="think" blink={blinkAt(f, 22)} pose={pose({la: [40, 70], ra: [20, 30], tilt: 8})} />
    </HallBg>
  );
};

// =====================================================================================================
// 23 · 2043-2122 · y los ladrones... no estaban (cámara lenta)
// =====================================================================================================
const FX23: CamFx = {
  start: 2043,
  keys: [
    {f: 2043, x: 540, y: 1100, z: 0.9},
    {f: 2044, x: 540, y: 1100, z: 1.0, d: 60, e: 'inout'},
    {f: 2096, x: 540, y: 1050, z: 1.2, d: 20},
  ],
  punches: [{f: 2058, a: 0.08}, {f: 2096, a: 0.12}],
  push: 0.0004,
  drift: 10,
};
export const Scene23: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX23, f));
  const g = slow(f, 2060, 2100, 0.3);
  const look = Math.sin(g * 0.15);
  return (
    <VaultBg f={g} cam={cam} open={() => 1}>
      <Hole x={540} y={1520} s={1.1} />
      {[220, 860].map((cx, i) => (
        <g key={i}>
          <Cop x={cx} y={1720} s={1.35} flip={i === 1} face="wow" look={look} blink={blinkAt(g, i + 40)} pose={pose({la: [60, 40], ra: [30, 30], tilt: 10 * look})} />
        </g>
      ))}
    </VaultBg>
  );
};

// =====================================================================================================
// 24 · 2122-2163 · el policía levanta la nota, sin poder creerlo
// =====================================================================================================
const C24 = {x: 470, y: 1760, s: 1.9};
const FX24: CamFx = {
  start: 2122,
  keys: [
    {f: 2122, x: 540, y: 1150, z: 1.05},
    {f: 2123, x: 540, y: 1120, z: 1.2, d: 30},
    {f: 2144, x: 620, y: 1020, z: 1.6, d: 8, e: 'out'},
  ],
  punches: [{f: 2131, a: 0.06}, {f: 2144, a: 0.14}],
  push: 0.0008,
};
export const Scene24: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX24, f));
  const lift = smoother(clamp((f - 2124) / 16));
  const nt = {x: lerp(560, 690, lift), y: lerp(1360, C24.y - 300 * C24.s + 60, lift)};
  return (
    <HallBg cam={cam} f={f} siren={0.5}>
      <Table x={560} y={1430} w={560} />
      <Cop
        x={C24.x}
        y={C24.y}
        s={C24.s}
        face={lift > 0.8 ? 'wow' : 'normal'}
        blink={blinkAt(f, 24)}
        pose={pose({la: [14, 10], ra: reachP(C24.x, C24.y, C24.s, 1, nt.x - 40, nt.y + 60, 1)})}
      />
      <Note x={nt.x} y={nt.y} s={0.42} rot={lerp(-70, 4, lift)} ink={1} />
    </HallBg>
  );
};

// =====================================================================================================
// 25 · 2163-2327 · «En barrio de ricachones, sin armas ni rencores, es solo plata y no amores»
// =====================================================================================================
const FX25: CamFx = {
  start: 2163,
  keys: [
    {f: 2163, x: 540, y: 900, z: 1.25},
    {f: 2164, x: 540, y: 880, z: 1.4, d: 150, e: 'inout'},
  ],
  punches: [{f: 2182, a: 0.06}, {f: 2232, a: 0.06}, {f: 2300, a: 0.1}],
  push: 0.0004,
};
export const Scene25: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX25, f));
  const ink = clamp((f - 2163) / 145);
  return (
    <g>
      <ScreenRect fill="#6B4A2A" />
      <Layer cam={cam} p={0.6}>
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={-400} y1={-200 + i * 220} x2={1500} y2={-260 + i * 220} stroke="#5A3E28" strokeWidth={10} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <Note x={540} y={900} s={1.5} rot={-3} ink={ink} />
      </Layer>
      <Glare o={0.04 * (sirenOn(f) ? 1 : 0)} c={SIREN_R} />
    </g>
  );
};

export const unused2 = {Person, WHITE, YEL, Hostage, TVCam, BankFacade, SIREN_B, HALL_FLOOR, PizzaStack};
