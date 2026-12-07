// Escenas 1-11: el gancho y la llegada.
import React from 'react';
import {Cam, CamFx, Layer, camera, clamp, lerp, smoother, track} from './cam';
import {INK, WHITE, YEL} from './draw';
import {SceneProps, ScreenRect, back, blinkAt} from './common';
import {reachP, handAtP} from './rig';
import {QMark} from './cuba';
import {BarFront, Bolt, CafeTable, Dog, Flowers, Halo, Plate, Rain} from './perro';
import {BAR_FLOOR, BarInside, Folk, Glare, PlazaWorld, STATUE_DOG, STREET_Y, Street, Waiter, pose} from './cast';

const walkPh = (f: number, k = 0.32) => f * k;

// =====================================================================================================
// 1 · 0-82 · la estatua del perrito; zoom out hasta la plaza llena de gente con flores
// =====================================================================================================
const FX1: CamFx = {
  start: 0,
  keys: [
    {f: 0, x: STATUE_DOG.x, y: STATUE_DOG.y + 77, z: 2.6},
    {f: 1, x: 540, y: 1330, z: 0.86, d: 72, e: 'inout'},
  ],
  push: 0.0003,
  drift: 8,
};
export const CAM0: Cam = camera(FX1, 0);
export const PlazaOpen: React.FC<{g: number; cam: Cam}> = ({g, cam}) => <PlazaWorld g={g} cam={cam} mood="sunset" shine={0.5 + 0.5 * Math.sin(g * 0.05)} />;
export const Scene1: React.FC<SceneProps> = ({f, mod}) => <PlazaOpen g={f} cam={mod(camera(FX1, f))} />;

// =====================================================================================================
// 2 · 82-145 · «a un perro de la calle»
// =====================================================================================================
const FX2: CamFx = {
  start: 82,
  keys: [
    {f: 82, x: 560, y: 1470, z: 1.0},
    {f: 83, x: 600, y: 1490, z: 1.12, d: 60},
  ],
  punches: [{f: 97, a: 0.16}, {f: 116, a: 0.08}],
  push: 0.0008,
};
export const Scene2: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX2, f));
  return (
    <Street cam={cam} f={f} mood="sunset" scroll={0}>
      {[0, 1].map((i) => {
        const x = ((f - 82) * (i ? -3 : 2.5) + (i ? 1300 : -100)) as number;
        return <Folk key={i} k={i + 3} x={x} y={STREET_Y + 40} s={0.75} flip={i === 1} pose={pose({ll: [6 + 16 * Math.sin(f * 0.3 + i), 0], rl: [6 - 16 * Math.sin(f * 0.3 + i), 0]})} />;
      })}
      <Dog x={540} y={1520} s={1.7} pose="sit" wag={f * 0.25} face={f > 100 ? 'alert' : 'normal'} blink={blinkAt(f, 2)} f={f} />
    </Street>
  );
};

// =====================================================================================================
// 3 · 145-200 · la gente deja flores al pie de la estatua
// =====================================================================================================
const FX3: CamFx = {
  start: 145,
  keys: [
    {f: 145, x: 420, y: 1300, z: 1.45},
    {f: 146, x: 660, y: 1280, z: 1.55, d: 54},
  ],
  push: 0.0008,
};
export const Scene3: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX3, f));
  const P = {x: 700, y: 1600, s: 1.1};
  const hy = track(f, [[150, 1420], [176, 1470], [190, 1450]]);
  const ra = reachP(P.x, P.y, P.s, 1, 628, hy, 1, true);
  const h = handAtP(P.x, P.y, P.s, 1, ra, true);
  const placed = f >= 176;
  return (
    <PlazaWorld g={f} cam={cam} mood="sunset">
      <Folk k={2} x={P.x} y={P.y} s={P.s} flip face="sad" pose={pose({ra, la: [12, 8]})} blink={blinkAt(f, 3)} />
      <Flowers x={placed ? 628 : h.x} y={placed ? 1478 : h.y + 10} s={1} rot={placed ? -70 : -20} seed={3} />
      <circle cx={h.x} cy={h.y} r={14} fill={WHITE} stroke={INK} strokeWidth={8} />
    </PlazaWorld>
  );
};

// =====================================================================================================
// 4 · 200-251 · bajo el farol: «vas a entender por qué»
// =====================================================================================================
const FX4: CamFx = {
  start: 200,
  keys: [
    {f: 200, x: 420, y: 1511, z: 1.403},
    {f: 201, x: 680, y: 1511, z: 1.525, d: 50},
  ],
  punches: [{f: 211, a: 0.06}],
  push: 0.0006,
};
export const Scene4: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX4, f));
  const x = lerp(260, 760, (f - 200) / 51);
  return (
    <Street cam={cam} f={f} mood="dusk">
      <Dog x={x} y={1500} s={1.3} walk={walkPh(f)} wag={f * 0.15} face="normal" f={f} blink={blinkAt(f, 4)} />
    </Street>
  );
};

// =====================================================================================================
// 5 · 251-316 · Resistencia, Chaco. Nochebuena de 1951 (calle con faroles, bar con guirnalda)
// =====================================================================================================
const FX5: CamFx = {
  start: 251,
  keys: [
    {f: 251, x: 340, y: 1020, z: 0.95},
    {f: 252, x: 720, y: 1060, z: 1.0, d: 64},
  ],
  punches: [{f: 271, a: 0.06}, {f: 282, a: 0.08}],
  push: 0.0006,
};
export const Scene5: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX5, f));
  return (
    <g>
      <Street cam={cam} f={f} mood="night" facades={<BarFront x={540} y={STREET_Y} s={0.95} night garland f={f} />}>
        {[0, 1].map((i) => (
          <Folk key={i} k={i + 1} x={lerp(i ? 1100 : -40, i ? 900 : 160, (f - 251) / 65)} y={STREET_Y + 50} s={0.8} flip={i === 1} pose={pose({ll: [6 + 14 * Math.sin(f * 0.3 + i), 0], rl: [6 - 14 * Math.sin(f * 0.3 + i), 0]})} />
        ))}
      </Street>
      <Rain f={f} o={0.45} n={50} />
    </g>
  );
};

// =====================================================================================================
// 6 · 316-386 · el relámpago (1951): la tormenta
// =====================================================================================================
const FX6: CamFx = {
  start: 316,
  keys: [
    {f: 316, x: 540, y: 700, z: 1.0},
    {f: 317, x: 540, y: 1080, z: 0.95, d: 66, e: 'inout'},
  ],
  shakes: [{f: 324, a: 40}, {f: 362, a: 18}],
  push: 0.0006,
};
export const Scene6: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX6, f));
  const flash = f >= 324 ? Math.max(0, 1 - (f - 324) / 7) : 0;
  const flash2 = f >= 362 ? Math.max(0, 1 - (f - 362) / 6) * 0.5 : 0;
  return (
    <g>
      <Street cam={cam} f={f} mood="night" facades={<BarFront x={540} y={STREET_Y} s={0.95} night garland f={f} />}>
        <Dog x={lerp(1000, 860, (f - 316) / 70)} y={1460} s={0.6} flip walk={walkPh(f)} wet={1} f={f} />
      </Street>
      <Layer cam={cam} p={0.15}>
        <Bolt x={760} y={-60} s={1.6} o={f >= 322 && f < 334 ? 1 : 0} />
        <Bolt x={240} y={60} s={1.1} o={f >= 360 && f < 368 ? 1 : 0} />
      </Layer>
      <Rain f={f} o={1} n={110} />
      <Glare o={0.85 * flash + flash2} c="#EAF2FF" />
    </g>
  );
};

// =====================================================================================================
// 7 · 386-503 · travelling: el perrito blanco, empapado, camina bajo la lluvia
// =====================================================================================================
const FX7: CamFx = {
  start: 386,
  keys: [
    {f: 386, x: 540, y: 1517, z: 1.281},
    {f: 387, x: 560, y: 1511, z: 1.403, d: 50},
    {f: 442, x: 600, y: 1481, z: 1.83, d: 12, e: 'out'},
    {f: 475, x: 620, y: 1480, z: 1.9, d: 12, e: 'out'},
  ],
  punches: [{f: 409, a: 0.06}, {f: 442, a: 0.1}, {f: 475, a: 0.1}],
  push: 0.0006,
};
export const Scene7: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX7, f));
  const sc = (f - 386) * 7;
  return (
    <g>
      <Street cam={cam} f={f} mood="night" scroll={sc}>
        <Dog x={540} y={1520} s={1.5} walk={walkPh(f, 0.28)} wag={0} face="sad" wet={1} f={f} ear={10} />
      </Street>
      <Rain f={f} o={1} n={100} />
    </g>
  );
};

// =====================================================================================================
// 8 · 503-568 · entra al bar buscando refugio; adentro se sacude
// =====================================================================================================
const FX8: CamFx = {
  start: 503,
  keys: [
    {f: 503, x: 480, y: 1124, z: 1.22},
    {f: 504, x: 540, y: 1169, z: 1.342, d: 26},
    {f: 530, x: 540, y: 1591, z: 1.403, d: 0},
    {f: 531, x: 540, y: 1616, z: 1.562, d: 36},
  ],
  punches: [{f: 535, a: 0.12}],
  shakes: [{f: 536, a: 6}],
  push: 0.0006,
};
export const Scene8: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX8, f));
  if (f < 530) {
    const u = clamp((f - 503) / 24);
    const open = smoother(clamp((f - 503) / 8));
    return (
      <g>
        <Street cam={cam} f={f} mood="night" facades={<BarFront x={540} y={STREET_Y} s={0.95} night garland f={f} open={open} />}>
          <g opacity={1 - clamp((f - 524) / 5)}>
            <Dog x={lerp(200, 520, u)} y={lerp(1460, 1395, smoother(clamp((u - 0.6) / 0.4)))} s={lerp(1.1, 0.8, clamp((u - 0.6) / 0.4))} walk={walkPh(f)} wet={1} face="sad" f={f} />
          </g>
          <rect x={540 - 60} y={STREET_Y - 4} width={120} height={60} fill={YEL} opacity={0.25 * open} />
        </Street>
        <Rain f={f} o={0.9} n={90} />
      </g>
    );
  }
  const sh = clamp((f - 532) / 3) * (1 - clamp((f - 558) / 6));
  return (
    <BarInside cam={cam} f={f}>
      <CafeTable x={140} y={1640} s={1.1} />
      <CafeTable x={960} y={1640} s={1.1} />
      <Folk k={0} x={40} y={1660} s={1} face="wow" />
      <Folk k={4} x={1060} y={1660} s={1} flip face="smile" />
      <Dog x={540} y={1640} s={1.5} f={f} wet={1 - sh * 0.6} shake={sh} face={sh > 0.3 ? 'happy' : 'sad'} />
    </BarInside>
  );
};

// =====================================================================================================
// 9 · 568-629 · los clientes sonríen: nadie sabía de dónde venía
// =====================================================================================================
const FX9: CamFx = {
  start: 568,
  keys: [
    {f: 568, x: 330, y: 1451, z: 1.403},
    {f: 569, x: 760, y: 1460, z: 1.464, d: 60},
  ],
  punches: [{f: 595, a: 0.06}],
  push: 0.0006,
};
export const Scene9: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX9, f));
  const q = f >= 590 ? back((f - 590) / 8, 2.2) : 0;
  return (
    <BarInside cam={cam} f={f}>
      {[180, 400, 900].map((x, i) => (
        <Folk key={i} k={i + 1} x={x} y={1640} s={1} face={i === 1 ? 'think' : 'smile'} flip={x > 640} blink={blinkAt(f, 9 + i)} />
      ))}
      {q > 0 && <QMark x={400} y={1240} s={0.6 * q} />}
      <Dog x={640} y={1640} s={1.3} pose="sit" f={f} face="normal" wag={f * 0.2} blink={blinkAt(f, 19)} />
    </BarInside>
  );
};

// =====================================================================================================
// 10 · 629-675 · «Lo llamaron Fernando»: zoom lento a la cara
// =====================================================================================================
const FX10: CamFx = {
  start: 629,
  keys: [
    {f: 629, x: 580, y: 1600, z: 1.0},
    {f: 630, x: 630, y: 1515, z: 1.6, d: 46, e: 'inout'},
  ],
  punches: [{f: 644, a: 0.05}],
  push: 0.0004,
  drift: 10,
};
export const Scene10: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX10, f));
  return (
    <BarInside cam={cam} f={f}>
      <Halo x={650} y={1340} r={300} o={clamp((f - 640) / 10)} />
      <Dog x={540} y={1700} s={2.4} pose="sit" f={f} face={f >= 644 ? 'happy' : 'normal'} wag={f * 0.35} blink={blinkAt(f, 10)} />
    </BarInside>
  );
};

// =====================================================================================================
// 11 · 675-761 · el mozo le acerca un plato: «y Fernando se quedó... para siempre»
// =====================================================================================================
const FX11: CamFx = {
  start: 675,
  keys: [
    {f: 675, x: 560, y: 1475, z: 1.525},
    {f: 676, x: 600, y: 1451, z: 1.403, d: 50},
    {f: 730, x: 560, y: 1423, z: 1.196, d: 30, e: 'inout'},
  ],
  punches: [{f: 734, a: 0.05}],
  push: 0.0005,
};
export const Scene11: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX11, f));
  const W0 = {x: 760, y: 1680, s: 1.15};
  const py = track(f, [[675, 1500], [700, 1560]]);
  const px = track(f, [[675, 640], [700, 600]]);
  const down = f >= 704;
  const ra = reachP(W0.x, W0.y, W0.s, 1, down ? 680 : px, down ? 1520 : py - 10, 1, true);
  const h = handAtP(W0.x, W0.y, W0.s, 1, ra, true);
  const eat = f >= 712 ? Math.abs(Math.sin(f * 0.5)) : 0;
  return (
    <BarInside cam={cam} f={f}>
      <Halo x={460} y={1500} r={340} o={clamp((f - 726) / 12) * 0.9} />
      <Waiter x={W0.x} y={W0.y} s={W0.s} flip face="smile" pose={pose({ra, la: [12, 8]})} blink={blinkAt(f, 11)} />
      <Plate x={down ? 600 : h.x} y={down ? 1700 : h.y + 6} s={1} full={down ? 1 - clamp((f - 712) / 50) * 0.7 : 1} />
      <circle cx={h.x} cy={h.y} r={15} fill={WHITE} stroke={INK} strokeWidth={8} />
      <Dog x={430} y={1700} s={1.45} pose={f >= 708 ? 'stand' : 'sit'} f={f} face="happy" wag={f * 0.6} tilt={eat * 20} />
      <ScreenRect fill="none" />
    </BarInside>
  );
};

export const unused1 = {BAR_FLOOR, Flowers};
