// Escenas 12-24: el bohemio y el perro civilizado.
import React from 'react';
import {CamFx, Layer, camera, clamp, lerp, smoother, track} from './cam';
import {INK, WHITE, YEL, YEL2} from './draw';
import {SceneProps, back, blinkAt, talkAt} from './common';
import {reachP, handAtP} from './rig';
import {SIT} from './person';
import {Sparkle} from './art';
import {BarFront, Bulbs, CafeTable, Dog, GUITAR_HOLE, Halo, LEATHER, MNote, VetTable} from './perro';
import {Artist, BarInside, Bandoneonist, Folk, Guitarist, Mocker, PlazaWorld, Politician, STREET_Y, Street, Vet, pose, slow} from './cast';

const walkPh = (f: number, k = 0.32) => f * k;
const wave = (f: number, i = 0): [number, number] => [150 + 14 * Math.sin(f * 0.4 + i), -30 + 20 * Math.sin(f * 0.4 + i)];

// =====================================================================================================
// 12 · 761-864 · por la vereda: todos lo saludan (travelling con paralaje)
// =====================================================================================================
const FX12: CamFx = {
  start: 761,
  keys: [
    {f: 761, x: 540, y: 1551, z: 1.403},
    {f: 762, x: 560, y: 1527, z: 1.281, d: 60},
    {f: 820, x: 540, y: 1513, z: 1.464, d: 40},
  ],
  punches: [{f: 797, a: 0.07}, {f: 830, a: 0.06}, {f: 856, a: 0.06}],
  push: 0.0005,
};
const GREETERS = [
  {x: 900, k: 1},
  {x: 1500, k: 2},
  {x: 2050, k: 5},
  {x: 2600, k: 3},
];
export const Scene12: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX12, f));
  const sc = (f - 761) * 8;
  return (
    <Street cam={cam} f={f} mood="day" scroll={sc}>
      {GREETERS.map(({x, k}, i) => {
        const px = x - sc;
        if (px < -300 || px > 1400) return null;
        const near = Math.abs(px - 540) < 320;
        return <Folk key={i} k={k} x={px} y={1560} s={1.05} flip={px > 540} face={near ? 'happy' : 'smile'} pose={pose({ra: near ? wave(f, i) : [12, 8]})} blink={blinkAt(f, 12 + i)} />;
      })}
      <Dog x={540} y={1620} s={1.3} walk={walkPh(f)} wag={f * 0.5} face="happy" f={f} />
    </Street>
  );
};

// =====================================================================================================
// 13 · 864-922 · bajo una mesa de bar en la vereda
// =====================================================================================================
const FX13: CamFx = {
  start: 864,
  keys: [
    {f: 864, x: 540, y: 1261, z: 1.159},
    {f: 865, x: 520, y: 1347, z: 1.281, d: 30},
    {f: 896, x: 470, y: 1640, z: 1.5, d: 14, e: 'out'},
  ],
  punches: [{f: 896, a: 0.08}],
  push: 0.0006,
};
const Sitter: React.FC<{x: number; seatY: number; s: number; k: number; flip?: boolean; f: number}> = ({x, seatY, s, k, flip, f}) => (
  <Folk k={k} x={x} y={seatY + 128 * s} s={s} flip={flip} face="smile" pose={{...SIT, ra: [70 + 10 * Math.sin(f * 0.1 + k), 60]}} blink={blinkAt(f, k + 30)} />
);
export const Scene13: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX13, f));
  const T = {x: 470, y: 1640, s: 1.2};
  const seatY = T.y - 110 * T.s;
  return (
    <Street cam={cam} f={f} mood="day" facades={<BarFront x={540} y={STREET_Y} s={0.95} f={f} />}>
      <Sitter x={T.x - 150} seatY={seatY} s={1} k={2} f={f} />
      <Sitter x={T.x + 150} seatY={seatY} s={1} k={4} flip f={f} />
      <CafeTable x={T.x} y={T.y} s={T.s} />
      <Dog x={T.x - 40} y={T.y} s={0.95} pose="lie" f={f} face={f > 900 ? 'happy' : 'normal'} wag={f * 0.2} blink={blinkAt(f, 13)} />
    </Street>
  );
};

// =====================================================================================================
// 14 · 922-986 · fiestas y conciertos (guirnaldas, bandoneón)
// =====================================================================================================
const FX14: CamFx = {
  start: 922,
  keys: [
    {f: 922, x: 320, y: 1289, z: 1.342},
    {f: 923, x: 420, y: 1294, z: 1.22, d: 22},
    {f: 947, x: 780, y: 1251, z: 1.403, d: 12, e: 'out'},
  ],
  punches: [{f: 922, a: 0.06}, {f: 947, a: 0.08}],
  push: 0.0006,
};
export const Scene14: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX14, f));
  const sway = Math.sin(f * 0.18);
  return (
    <Street cam={cam} f={f} mood="night" lamps>
      <Bulbs x0={-200} x1={1300} y={700} sag={90} f={f} />
      <Bandoneonist x={140} y={1560} s={1} breath={0.5 + 0.4 * Math.sin(f * 0.15)} />
      <Folk k={1} x={360 + 20 * sway} y={1560} s={1} face="happy" pose={pose({la: [150, -40], ra: [40, 60]})} />
      <Folk k={6} x={470 + 20 * sway} y={1560} s={1} flip face="happy" pose={pose({ra: [150, -40], la: [40, 60]})} />
      <Guitarist x={880} y={1560} s={1} strum={f * 0.6} face="happy" />
      {[0, 1, 2].map((i) => (
        <MNote key={i} x={880 + 60 * i + ((f * 2) % 80)} y={1180 - ((f * 3 + i * 60) % 260)} s={0.6} rot={10 * Math.sin(f * 0.1 + i)} o={0.9} />
      ))}
      <Dog x={640} y={1660} s={1.0} pose="sit" f={f} face="happy" wag={f * 0.45} />
    </Street>
  );
};

// =====================================================================================================
// 15 · 986-1100 · músicos, artistas y hasta políticos (paneo por la mesa larga)
// =====================================================================================================
const FX15: CamFx = {
  start: 986,
  keys: [
    {f: 986, x: 140, y: 1417, z: 1.586},
    {f: 987, x: 200, y: 1429, z: 1.647, d: 24},
    {f: 1030, x: 560, y: 1429, z: 1.647, d: 10, e: 'out'},
    {f: 1062, x: 900, y: 1429, z: 1.647, d: 10, e: 'out'},
  ],
  punches: [{f: 1011, a: 0.08}, {f: 1038, a: 0.08}, {f: 1070, a: 0.1}],
  push: 0.0005,
};
const Easel: React.FC<{x: number; y: number; s?: number; paint: number}> = ({x, y, s = 1, paint}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60,0 L0,-340 L60,0 M0,-340 L0,0" stroke="#7A4A2A" strokeWidth={12} strokeLinecap="round" />
    <rect x={-90} y={-330} width={180} height={150} fill={WHITE} stroke={INK} strokeWidth={8} />
    <g opacity={clamp(paint)}>
      <circle cx={-40} cy={-270} r={28} fill="#2F7BFF" />
      <rect x={-10} y={-300} width={70} height={50} fill={YEL} />
      <path d="M-70,-200 Q0,-240 70,-205" stroke="#E8382E" strokeWidth={12} fill="none" />
    </g>
    <rect x={-100} y={-182} width={200} height={14} fill="#7A4A2A" stroke={INK} strokeWidth={5} />
  </g>
);
export const Scene15: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX15, f));
  const A = {x: 470, y: 1660, s: 1.05};
  const brush = reachP(A.x, A.y, A.s, 1, 560 + 14 * Math.sin(f * 0.5), 1430 + 10 * Math.cos(f * 0.5), 1);
  const pol = {x: 900, y: 1660, s: 1.05};
  return (
    <BarInside cam={cam} f={f} rain={false} garland={false}>
      <Guitarist x={180} y={1660} s={1.05} strum={f * 0.5} face={f >= 1011 ? 'happy' : 'smile'} />
      <Easel x={610} y={1660} s={1} paint={(f - 1020) / 30} />
      <Artist x={A.x} y={A.y} s={A.s} face="think" pose={pose({ra: brush})} blink={blinkAt(f, 15)} />
      <Politician x={pol.x} y={pol.y} s={pol.s} flip face="smile" talk={talkAt(f) * 0.6} pose={pose({la: f >= 1068 ? wave(f) : [12, 8], ra: [30, 40]})} blink={blinkAt(f, 16)} />
      <Dog x={330} y={1720} s={0.85} pose="lie" f={f} face="happy" wag={f * 0.2} />
    </BarInside>
  );
};

// =====================================================================================================
// 16 · 1100-1175 · el oído increíble; al final la cámara entra en la guitarra
// =====================================================================================================
const G16 = {x: 620, y: 1520, s: 1.15};
const HOLE16 = {x: G16.x + 6 * G16.s, y: G16.y - 150 * G16.s};
export const target16 = (_f: number) => HOLE16;
const FX16: CamFx = {
  start: 1100,
  keys: [
    {f: 1100, x: 520, y: 1400, z: 1.0},
    {f: 1101, x: 480, y: 1420, z: 1.05, d: 26},
    {f: 1130, x: 330, y: 1640, z: 1.8, d: 10, e: 'out'},
    {f: 1152, x: 600, y: 1440, z: 1.25, d: 14},
  ],
  punches: [{f: 1133, a: 0.1}, {f: 1142, a: 0.06}],
  push: 0.0006,
};
const Stage: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={70} fill="#5A3A1E" stroke={INK} strokeWidth={9} />
    <rect x={x - w / 2} y={y} width={w} height={16} fill="#7A4A2A" stroke={INK} strokeWidth={6} />
  </g>
);
export const Scene16: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX16, f));
  const perk = f >= 1130 ? -30 * smoother(clamp((f - 1130) / 6)) : 0;
  const D = {x: 250, y: 1740, s: 1.15};
  const ear = {x: D.x + 32 * D.s, y: D.y - 176 * D.s};
  return (
    <BarInside cam={cam} f={f} rain={false}>
      <Stage x={700} y={G16.y} w={760} />
      <Bandoneonist x={900} y={G16.y} s={1.15} breath={0.5 + 0.4 * Math.sin(f * 0.15)} />
      <Guitarist x={G16.x} y={G16.y} s={G16.s} strum={f * 0.5} face="happy" />
      {[0, 1, 2, 3].map((i) => {
        const u = ((f - 1100) * 0.02 + i * 0.25) % 1;
        return <MNote key={i} x={lerp(HOLE16.x, ear.x + 20, u)} y={lerp(HOLE16.y - 40, ear.y, u) - 120 * Math.sin(Math.PI * u)} s={0.55} rot={15 * Math.sin(f * 0.1 + i)} o={Math.sin(Math.PI * u)} />;
      })}
      <Dog x={D.x} y={D.y} s={D.s} pose="sit" f={f} face={f >= 1130 ? 'alert' : 'normal'} ear={perk} wag={f * 0.2} blink={blinkAt(f, 16)} />
    </BarInside>
  );
};

// =====================================================================================================
// 17 · 1175-1231 · el guitarrista desafina (entramos por la guitarra)
// =====================================================================================================
const G17 = {x: 520, y: 1780, s: 1.6};
export const source17 = {x: G17.x + 6 * G17.s, y: G17.y - 150 * G17.s};
const FX17: CamFx = {
  start: 1175,
  keys: [
    {f: 1175, x: 560, y: 1420, z: 1.25},
    {f: 1176, x: 580, y: 1440, z: 1.15, d: 40},
  ],
  punches: [{f: 1196, a: 0.1}],
  shakes: [{f: 1198, a: 8}, {f: 1212, a: 6}],
  push: 0.0006,
};
export const Scene17: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX17, f));
  const sour = f >= 1194;
  return (
    <BarInside cam={cam} f={f} rain={false}>
      <Guitarist x={G17.x} y={G17.y} s={G17.s} strum={f * 0.7} face={sour ? 'wow' : 'happy'} />
      {[0, 1, 2, 3, 4].map((i) => {
        const u = ((f - 1175) * 0.03 + i * 0.2) % 1;
        return (
          <MNote key={i} x={source17.x + 80 + i * 70 + 40 * Math.sin(f * 0.2 + i)} y={source17.y - 80 - u * 420} s={0.8} rot={sour ? 30 * Math.sin(f * 0.6 + i) : 10 * Math.sin(f * 0.1 + i)} sour={sour && i % 2 === 0} o={Math.sin(Math.PI * u)} />
        );
      })}
    </BarInside>
  );
};

// =====================================================================================================
// 18 · 1231-1302 · Fernando, ofendido, se levanta y se va; los músicos se miran
// =====================================================================================================
const D18 = {x: 330, y: 1740, s: 1.3};
const FX18: CamFx = {
  start: 1231,
  keys: [
    {f: 1231, x: D18.x + 70, y: D18.y - 195 * D18.s + 120, z: 2.2},
    {f: 1246, x: 520, y: 1424, z: 1.22, d: 16, e: 'inout'},
  ],
  punches: [{f: 1231, a: 0.12}, {f: 1275, a: 0.06}],
  push: 0.0006,
};
export const Scene18: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX18, f));
  const up = f >= 1247;
  const u = clamp((f - 1258) / 44);
  const look = f >= 1272;
  return (
    <BarInside cam={cam} f={f} rain={false}>
      <Stage x={700} y={1520} w={760} />
      <Guitarist x={600} y={1520} s={1.15} strum={look ? 0 : f * 0.5} face={look ? 'sad' : 'wow'} flip={look ? false : false} look={look ? 1 : 0} />
      <Bandoneonist x={880} y={1520} s={1.15} breath={0.3} face={look ? 'sad' : 'wow'} flip={look} />
      <Dog
        x={up ? lerp(D18.x, -260, u) : D18.x}
        y={D18.y}
        s={D18.s}
        pose={up ? 'stand' : 'sit'}
        flip={f >= 1256}
        walk={f >= 1258 ? walkPh(f) : undefined}
        f={f}
        face="proud"
        lift={18}
        wag={0}
      />
    </BarInside>
  );
};

// =====================================================================================================
// 19 · 1302-1391 · la fila de la vacunación (travelling)
// =====================================================================================================
const COATS: [string, string, string?][] = [
  ['#8A5A2E', '#5A3A1E'],
  ['#2B2B33', '#111111'],
  ['#E8D5B0', '#C9A97A', '#8A5A2E'],
  ['#C9774A', '#8A4A2A'],
  ['#F3EBD3', '#D9C6A0', '#2B2B33'],
];
const LINE_Y = 1640;
export const OwnerDog: React.FC<{x: number; k: number; f: number}> = ({x, k, f}) => {
  const s = 1;
  const dx = x + 120;
  const tag = {x: dx + 62 * 0.75, y: LINE_Y - 76 * 0.75};
  const ra = reachP(x, LINE_Y, s, 1, x + 70, LINE_Y - 150, 1);
  const h = handAtP(x, LINE_Y, s, 1, ra);
  return (
    <g>
      <Folk k={k} x={x} y={LINE_Y} s={s} face="smile" pose={pose({ra})} blink={blinkAt(f, k + 40)} />
      <path d={`M${h.x},${h.y} Q${(h.x + tag.x) / 2},${Math.max(h.y, tag.y) + 40} ${tag.x},${tag.y}`} stroke={LEATHER} strokeWidth={6} fill="none" />
      <Dog x={dx} y={LINE_Y} s={0.75} coat={COATS[k % COATS.length]} collar f={f} wag={f * 0.3 + k} face={k % 2 ? 'happy' : 'normal'} blink={blinkAt(f, k + 50)} />
    </g>
  );
};
const FX19: CamFx = {
  start: 1302,
  keys: [
    {f: 1302, x: 200, y: 1471, z: 1.403},
    {f: 1303, x: 1150, y: 1469, z: 1.342, d: 88, e: 'inout'},
  ],
  punches: [{f: 1327, a: 0.06}, {f: 1354, a: 0.06}],
  push: 0.0004,
};
export const VetLine: React.FC<{f: number; fernX?: number; vetFace?: 'smile' | 'wow'; vetX?: number}> = ({f, fernX, vetFace = 'smile', vetX = 1700}) => (
  <g>
    <VetTable x={vetX - 160} y={LINE_Y} s={1} />
    <Vet x={vetX} y={LINE_Y} s={1.05} flip face={vetFace} blink={blinkAt(f, 60)} />
    {[0, 1, 2, 3].map((i) => (
      <OwnerDog key={i} x={1360 - i * 330 - (fernX !== undefined && i >= 2 ? 200 : 0)} k={i} f={f} />
    ))}
    {fernX !== undefined && <Dog x={fernX} y={LINE_Y} s={0.95} f={f} face="normal" lift={6} blink={blinkAt(f, 61)} />}
  </g>
);
export const Scene19: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX19, f));
  return (
    <PlazaWorld g={f} cam={cam} mood="day" statue={false} crowd={0} flowers={false}>
      <VetLine f={f} />
    </PlazaWorld>
  );
};

// =====================================================================================================
// 20 · 1391-1490 · Fernando, solo, hace la fila como todos
// =====================================================================================================
const FERN_X = 620;
const FX20: CamFx = {
  start: 1391,
  keys: [
    {f: 1391, x: 260, y: 1473, z: 1.464},
    {f: 1392, x: FERN_X + 60, y: 1520, z: 1.708, d: 18, e: 'out'},
    {f: 1448, x: 760, y: 1469, z: 1.342, d: 30, e: 'inout'},
  ],
  punches: [{f: 1409, a: 0.12}, {f: 1448, a: 0.06}],
  push: 0.0005,
};
export const Scene20: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX20, f));
  return (
    <PlazaWorld g={f} cam={cam} mood="day" statue={false} crowd={0} flowers={false}>
      <VetLine f={f} fernX={FERN_X} />
    </PlazaWorld>
  );
};

// =====================================================================================================
// 21 · 1490-1564 · el veterinario, sorprendido, le pone collar y patente
// =====================================================================================================
const D21 = {x: 420, y: 1660, s: 1.4};
const TAG21 = {x: D21.x + 44 * D21.s, y: D21.y - 96 * D21.s};
const FX21: CamFx = {
  start: 1490,
  keys: [
    {f: 1490, x: 560, y: 1469, z: 1.342},
    {f: 1491, x: 560, y: 1493, z: 1.464, d: 26},
    {f: 1517, x: TAG21.x, y: TAG21.y + 77, z: 2.6, d: 8, e: 'out'},
    {f: 1545, x: 540, y: 1497, z: 1.586, d: 14},
  ],
  punches: [{f: 1493, a: 0.06}, {f: 1520, a: 0.1}],
  push: 0.0005,
};
export const Scene21: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX21, f));
  const V = {x: 720, y: 1660, s: 1.15};
  const collar = f >= 1505;
  const hand = f < 1508 ? reachP(V.x, V.y, V.s, 1, TAG21.x + 30, TAG21.y - 20, 1, true) : ([20, 10] as [number, number]);
  const glint = f >= 1518 ? Math.sin(Math.PI * clamp((f - 1518) / 30)) : 0;
  return (
    <PlazaWorld g={f} cam={cam} mood="day" statue={false} crowd={0} flowers={false}>
      <VetTable x={980} y={1660} s={1} />
      <Vet x={V.x} y={V.y} s={V.s} flip face={f < 1512 ? 'wow' : 'happy'} pose={pose({ra: hand})} blink={blinkAt(f, 21)} />
      <Halo x={TAG21.x} y={TAG21.y + 8} r={120} o={glint} />
      <Dog x={D21.x} y={D21.y} s={D21.s} pose="sit" f={f} collar={collar} glint={glint} face={f >= 1520 ? 'happy' : 'normal'} wag={f * 0.3} blink={blinkAt(f, 22)} />
    </PlazaWorld>
  );
};

// =====================================================================================================
// 22 · 1564-1643 · «el primer perro civilizado de Resistencia»
// =====================================================================================================
const FX22: CamFx = {
  start: 1564,
  keys: [
    {f: 1564, x: 540, y: 1401, z: 1.159},
    {f: 1565, x: 540, y: 1471, z: 1.403, d: 70},
  ],
  punches: [{f: 1574, a: 0.06}, {f: 1598, a: 0.12}, {f: 1622, a: 0.06}],
  push: 0.0005,
};
export const Scene22: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX22, f));
  const rays = clamp((f - 1590) / 10);
  return (
    <PlazaWorld g={f} cam={cam} mood="day" statue={false} crowd={0} flowers={false}>
      {rays > 0 && (
        <g transform={`translate(540 1420) rotate(${f * 0.6})`} opacity={0.4 * rays}>
          {Array.from({length: 12}).map((_, i) => (
            <path key={i} d="M0,0 L-70,-900 L70,-900 Z" fill={YEL2} transform={`rotate(${i * 30})`} />
          ))}
        </g>
      )}
      {[120, 300, 780, 960].map((x, i) => (
        <Folk key={i} k={i + 2} x={x} y={1640} s={1} flip={x > 540} face="happy" pose={pose({la: wave(f, i), ra: wave(f, i + 2)})} />
      ))}
      <Dog x={520} y={1700} s={1.6} pose="sit" f={f} collar glint={0.6 + 0.4 * Math.sin(f * 0.3)} face="proud" lift={10} wag={f * 0.3} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sparkle key={i} x={540 + 300 * Math.cos(i * 1.3 + f * 0.03)} y={1300 + 200 * Math.sin(i * 1.7 + f * 0.04)} s={0.5 + 0.3 * Math.sin(f * 0.2 + i)} o={rays} />
      ))}
    </PlazaWorld>
  );
};

// =====================================================================================================
// 23 · 1643-1741 · un señor habla mal de él en el bar
// =====================================================================================================
const M23 = {x: 760, y: 1680, s: 1.2};
const D23 = {x: 330, y: 1720, s: 1.3};
const FX23: CamFx = {
  start: 1643,
  keys: [
    {f: 1643, x: 700, y: 1415, z: 1.525},
    {f: 1644, x: 640, y: 1429, z: 1.342, d: 40},
    {f: 1699, x: 700, y: 1397, z: 1.586, d: 10, e: 'out'},
  ],
  punches: [{f: 1699, a: 0.1}],
  push: 0.0005,
};
export const Scene23: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX23, f));
  const ra = reachP(M23.x, M23.y, M23.s, 1, D23.x + 200, M23.y - 260 + 8 * Math.sin(f * 0.6), 1, true);
  return (
    <BarInside cam={cam} f={f} rain={false} garland={false}>
      <CafeTable x={980} y={1680} s={1.1} />
      <Folk k={3} x={1080} y={1680} s={1.1} flip face="smile" />
      <Mocker x={M23.x} y={M23.y} s={M23.s} flip face="grin" pose={pose({ra, la: [14, 10]})} talk={talkAt(f) * 0.8} />
      <Dog x={D23.x} y={D23.y} s={D23.s} pose="sit" f={f} collar face={f >= 1700 ? 'sad' : 'normal'} ear={f >= 1700 ? 10 : 0} blink={blinkAt(f, 23)} />
    </BarInside>
  );
};

// =====================================================================================================
// 24 · 1741-1796 · le da la espalda con dignidad (cámara lenta)
// =====================================================================================================
const FX24: CamFx = {
  start: 1741,
  keys: [
    {f: 1741, x: 460, y: 1459, z: 1.647},
    {f: 1742, x: 500, y: 1453, z: 1.464, d: 54},
  ],
  punches: [{f: 1741, a: 0.06}],
  push: 0.0004,
};
export const Scene24: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX24, f));
  const g = slow(f, 1741, 1775, 0.4);
  const turn = 1 - 2 * smoother(clamp((g - 1744) / 8));
  const u = clamp((g - 1754) / 30);
  return (
    <BarInside cam={cam} f={f} rain={false} garland={false}>
      <Mocker x={M23.x} y={M23.y} s={M23.s} flip face={u > 0.1 ? 'wow' : 'grin'} pose={pose({ra: u > 0.1 ? [20, 10] : reachP(M23.x, M23.y, M23.s, 1, D23.x + 200, M23.y - 260, 1, true)})} />
      <Dog x={lerp(D23.x, -150, u)} y={D23.y} s={D23.s} turn={turn} pose={g >= 1752 ? 'stand' : 'sit'} walk={g >= 1754 ? walkPh(g, 0.25) : undefined} f={f} collar face="proud" lift={16} wag={0} />
    </BarInside>
  );
};

export const unused2 = {GUITAR_HOLE, track, Layer, Halo};
