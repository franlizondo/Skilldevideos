import React from 'react';
import {Cam, CamFx, Layer, camera, clamp, easeIn, easeOut, lerp, rand, smoother, track} from './cam';
import {
  BLUE, Clock, Earth, GRASS, INK, LAND, MapScreen, PHONE, Phone, Question, SCREEN, SKY, SPACE, SPACE2, Satellite,
  SpeedLines, Stars, Stick, WHITE, Waves, Wifi, YEL, Pose,
} from './draw';
import {Lab, SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {LOOP_HANDOFF, TOTAL} from './story';
import {PresenterWorld, camS11} from './scenesB';

// =====================================================================================================
// 1 · 0-184 · Celular con el puntito azul, Einstein guiña, el puntito sale volando
// =====================================================================================================
export const FX1: CamFx = {
  start: 0,
  keys: [
    {f: 0, x: 540, y: 960, z: 1.25},
    {f: 6, z: 1.42, y: 990, d: 56},
    {f: 64, x: 650, y: 1080, z: 0.8},
    {f: 98, x: 720, y: 930, z: 1.18, d: 16, e: 'out'},
    {f: 128, x: 540, y: 1000, z: 2.0},
    {f: 147, x: 650, y: 880, z: 1.55, d: 14, e: 'out'},
  ],
  punches: [{f: 64, a: 0.18, until: 98}],
  shakes: [{f: 151, a: 42}],
};
export const CAM0 = camera(FX1, 0);

const dotPos = (f: number): [number, number] | null => {
  if (f < 145) return [540, 1000];
  const u = easeIn((f - 145) / 20, 2.2);
  if (u >= 1) return null;
  return [lerp(540, 1800, u), lerp(1000, -300, u) - 260 * Math.sin(Math.PI * u)];
};

export const PhoneWorld: React.FC<{f: number; cam: Cam; screenExtra?: React.ReactNode; mapOpacity?: number}> = ({
  f,
  cam,
  screenExtra,
  mapOpacity = 1,
}) => {
  const dp = dotPos(f);
  const flying = f >= 145 && dp;
  const eU = (f - 64) / 9;
  const eY = f < 64 ? 900 : (1 - back(eU, 2.2)) * 900;
  const trail = [];
  if (flying) {
    for (let k = 1; k <= 4; k++) {
      const p = dotPos(f - k * 1.5);
      if (p) trail.push(<circle key={k} cx={p[0]} cy={p[1]} r={22 - k * 3} fill={BLUE} opacity={0.5 - k * 0.1} />);
    }
  }
  return (
    <g>
      <ScreenRect fill={SKY} />
      <Layer cam={cam} p={0.35}>
        <g opacity={0.5}>
          {Array.from({length: 10}).map((_, i) => (
            <circle key={i} cx={-200 + rand(i, 41) * 1500} cy={rand(i, 42) * 2000} r={60 + rand(i, 43) * 120} fill={WHITE} />
          ))}
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <Phone id="ph1">
          <g opacity={mapOpacity}>
            <MapScreen x={SCREEN.x} y={SCREEN.y} w={SCREEN.w} h={SCREEN.h} dot={flying ? null : dp} f={f} />
          </g>
          {screenExtra}
        </Phone>
        {trail}
        {flying && dp && (
          <g transform={`translate(${dp[0]} ${dp[1]})`}>
            <circle r={34} fill={BLUE} opacity={0.25} />
            <circle r={22} fill={BLUE} stroke={WHITE} strokeWidth={7} />
          </g>
        )}
        {f >= 64 && f < 184 && (
          <Stick
            x={900}
            y={1730 + eY}
            s={1.75}
            einstein
            flip
            face={f >= 84 && f < 102 ? 'wink' : f >= 150 ? 'wow' : 'smile'}
            blink={blinkAt(f, 3)}
            pose={{la: [20, 10], ra: f >= 84 && f < 110 ? [150, -40] : [25, 15], ll: [6, 0], rl: [6, 0], tilt: f >= 84 && f < 102 ? -8 : 0}}
          />
        )}
      </Layer>
    </g>
  );
};

export const Scene1: React.FC<SceneProps> = ({f, mod}) => {
  if (f < 0) return <LoopEnd f={f} mod={mod} />;
  return <PhoneWorld f={f} cam={mod(camera(FX1, f))} />;
};

// Final del video (cuadros negativos de la escena 1): la escena 11 se ve dentro de la pantalla del celular y la
// cámara se aleja hasta el encuadre del cuadro 0, para que el video se sienta en bucle.
const LoopEnd: React.FC<SceneProps> = ({f, mod}) => {
  const g = TOTAL + f; // cuadro global
  const span = TOTAL - LOOP_HANDOFF;
  const u = smoother((g - LOOP_HANDOFF) / span);
  const zh = 1080 / SCREEN.w;
  const cam: Cam = {
    x: lerp(PHONE.cx, CAM0.x, u),
    y: lerp(PHONE.cy, CAM0.y, u),
    z: Math.exp(lerp(Math.log(zh), Math.log(CAM0.z), u)),
    r: lerp(0, CAM0.r, u),
  };
  const k = SCREEN.w / 1080;
  const inner = camS11(g);
  const mapO = clamp((g - 1830) / 16);
  return (
    <PhoneWorld
      f={f}
      cam={mod(cam)}
      mapOpacity={mapO}
      screenExtra={
        <g opacity={1 - mapO}>
          <g transform={`translate(${PHONE.cx - 540 * k} ${PHONE.cy - 960 * k}) scale(${k})`}>
            <PresenterWorld f={g} cam={inner} />
          </g>
        </g>
      }
    />
  );
};

// =====================================================================================================
// 2 · 184-269 · El presentador se rasca la cabeza
// =====================================================================================================
const FX2: CamFx = {
  start: 184,
  keys: [
    {f: 184, x: 540, y: 1150, z: 0.95},
    {f: 192, x: 540, y: 950, z: 1.45, d: 50},
    {f: 239, x: 560, y: 900, z: 2.0},
  ],
  push: 0.0012,
};

export const Scene2: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX2, f));
  const scratch = 72 + 15 * Math.sin(f * 0.7);
  const pose: Pose = {la: [14, 12], ra: [118, scratch], ll: [7, 0], rl: [7, 0], tilt: 8, lean: 2};
  const q = (t: number, x: number, y: number, rot: number, s: number) => {
    const u = (f - t) / 7;
    if (u < 0) return null;
    return <Question key={t} x={x} y={y - 20 * Math.sin((f - t) * 0.12)} s={s * back(u, 2.5)} rot={rot + 6 * Math.sin((f - t) * 0.1)} />;
  };
  return (
    <Lab cam={cam}>
      <Stick x={540} y={1625} s={2.3} coat glasses pose={pose} face="think" blink={blinkAt(f, 7)} talk={talkAt(f) * 0.6} />
      {q(189, 270, 760, -14, 1.7)}
      {q(208, 820, 640, 12, 2.1)}
      {q(227, 850, 1000, 18, 1.5)}
    </Lab>
  );
};

// =====================================================================================================
// 3 · 269-465 · De una persona en la calle a la Tierra con satélites (gran zoom out continuo)
// =====================================================================================================
const P0 = {x: 0.35, y: -1001.55};
const Z0 = 300;
const Z1 = 0.4;
const zoomOut3 = (f: number) => smoother((f - 296) / 128);
export const cam3 = (f: number): Cam => {
  const zA = track(f, [
    [269, Z0],
    [296, Z0 * 0.82],
  ]);
  const u = zoomOut3(f);
  const z = Math.exp(lerp(Math.log(zA), Math.log(Z1), u)) * (1 + 0.0012 * Math.max(0, f - 424));
  const s = clamp((1 / z - 1 / Z0) / (1 / Z1 - 1 / Z0));
  const t = f - 269;
  return {
    x: lerp(P0.x + 0.002 * t, 0, s) + Math.sin(t * 0.05) * 6 / z,
    y: lerp(P0.y, 0, s) + Math.sin(t * 0.04) * 4 / z,
    z,
    r: lerp(0, 8, smoother((f - 380) / 80)),
  };
};

const ORBITS = [
  {rx: 1650, inc: 0.55, rot: -25, n: 2, ph: 0},
  {rx: 1720, inc: 0.4, rot: 35, n: 2, ph: 1.7},
  {rx: 1600, inc: 0.75, rot: 85, n: 2, ph: 3.1},
];
const orbitPt = (o: (typeof ORBITS)[0], th: number) => {
  const x = Math.cos(th) * o.rx;
  const y = Math.sin(th) * o.rx * o.inc;
  const a = (o.rot * Math.PI) / 180;
  return {x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a), front: Math.sin(th) > 0};
};

const SatsOrbit: React.FC<{f: number; front: boolean; o: number}> = ({f, front, o}) => (
  <g opacity={o}>
    {ORBITS.map((ob, i) =>
      Array.from({length: ob.n}).map((_, j) => {
        const th = ob.ph + (j * Math.PI * 2) / ob.n + f * 0.045 * (i % 2 ? -1 : 1);
        const p = orbitPt(ob, th);
        if (p.front !== front) return null;
        const tr = [];
        for (let k = 1; k <= 10; k++) {
          const q = orbitPt(ob, th - k * 0.03 * (i % 2 ? -1 : 1));
          tr.push(`${q.x},${q.y}`);
        }
        return (
          <g key={`${i}_${j}`}>
            <polyline points={`${p.x},${p.y} ${tr.join(' ')}`} fill="none" stroke={YEL} strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0.9} />
            <Satellite x={p.x} y={p.y} s={0.75} rot={th * 20} />
          </g>
        );
      }),
    )}
  </g>
);

export const Scene3: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(cam3(f));
  const lz = Math.log(cam.z);
  const sky = clamp((lz - Math.log(2)) / (Math.log(60) - Math.log(2)));
  const city = clamp((lz - Math.log(4)) / (Math.log(40) - Math.log(4)));
  const sat = clamp((Math.log(4) - lz) / (Math.log(4) - Math.log(1.2)));
  const bg = sky >= 1 ? SKY : sky <= 0 ? SPACE : mix(SPACE, SKY, sky);
  const look = f >= 300;
  const bld: React.ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const x = -9 + i * 1.6 + rand(i, 31) * 0.5;
    if (Math.abs(x - 0.35) < 1.2) continue;
    const h = 2.2 + rand(i, 32) * 3.2;
    const w = 1.1 + rand(i, 33) * 0.4;
    bld.push(
      <g key={i}>
        <rect x={x - w / 2} y={-1000.1 - h} width={w} height={h} fill={i % 3 === 0 ? '#FFF6CC' : WHITE} stroke={INK} strokeWidth={0.05} />
        {Array.from({length: Math.floor(h / 0.6)}).map((_, k) => (
          <rect key={k} x={x - w / 2 + 0.2} y={-1000.1 - h + 0.3 + k * 0.6} width={w - 0.4} height={0.28} fill={YEL} stroke={INK} strokeWidth={0.03} />
        ))}
      </g>,
    );
  }
  const clouds = Array.from({length: 26}).map((_, i) => {
    const x = (rand(i, 51) - 0.5) * 70;
    const y = -1006 - rand(i, 52) * 40;
    const s = 1.5 + rand(i, 53) * 6;
    return (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-1,0 Q-1,-0.6 -0.4,-0.6 Q-0.2,-1 0.3,-0.8 Q0.9,-0.8 0.9,-0.3 Q1.2,0 0.9,0 Z" fill={WHITE} stroke={INK} strokeWidth={5} vectorEffect="non-scaling-stroke" opacity={0.95} />
      </g>
    );
  });
  // satélite que pasa rozando la cámara (en pantalla)
  const fly = (f - 394) / 20;
  return (
    <g>
      <ScreenRect fill={bg} />
      <g opacity={1 - sky}>
        <Layer cam={{...cam, x: cam.x * 0.0, y: cam.y * 0.0, z: 1}} p={0.1}>
          <Stars n={160} x0={-300} y0={-300} w={1680} h={2520} seed={3} />
        </Layer>
      </g>
      <Layer cam={cam} p={1}>
        <SatsOrbit f={f} front={false} o={sat} />
        <Earth x={0} y={0} r={1000} spin={f * 0.002} />
        <g opacity={city}>
          <rect x={-60} y={-1000.12} width={120} height={0.5} fill="#8A8A8A" />
          <rect x={-60} y={-1000.12} width={120} height={0.05} fill={INK} />
          {bld}
          <Stick x={0.35} y={-1000.1} s={0.0046} face={look ? 'wow' : 'normal'} blink={blinkAt(f, 11)} pose={{la: [18, 10], ra: [18, 10], ll: [6, 0], rl: [6, 0], tilt: look ? -14 : 0}} />
        </g>
        <g opacity={clamp((lz - Math.log(0.8)) / 1.2)}>{clouds}</g>
        <SatsOrbit f={f} front={true} o={sat} />
      </Layer>
      {fly > 0 && fly < 1 && (
        <g filter="url(#mbFly)">
          <Satellite x={lerp(-700, 1800, fly)} y={lerp(1250, 350, fly)} s={2.6} rot={-20 + 25 * fly} />
        </g>
      )}
      {f >= 398 && f < 440 && <SpeedLines x={-200} y={200} w={1480} h={1500} f={f} n={16} o={0.55 * (1 - clamp((f - 420) / 20))} />}
    </g>
  );
};

function mix(a: string, b: string, u: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], u))).join(',')})`;
}

// =====================================================================================================
// 4 · 465-596 · Travelling de costado con el satélite, punch-in al reloj atómico
// =====================================================================================================
export const satX4 = (f: number) => 540 + (f - 465) * 9;
const SAT4Y = 820;
const SAT4S = 1.5;
const FX4: CamFx = {
  start: 465,
  keys: [
    {f: 465, x: 140, y: 900, z: 0.92, r: -3},
    {f: 495, x: 0, y: 814, z: 2.5, d: 6, e: 'out'},
    {f: 527, x: 170, y: 1080, z: 0.72, r: 2},
    {f: 560, x: 60, y: 980, z: 0.95, d: 30},
  ],
  push: 0.0011,
};
export const clock4 = (f: number) => Math.floor((f - 465) / 15) * 30;
export const target4 = (f: number) => ({x: satX4(f), y: SAT4Y - 4 * SAT4S});

export const Scene4: React.FC<SceneProps> = ({f, mod}) => {
  const c = camera(FX4, f);
  const cam = mod({...c, x: c.x + satX4(f)});
  const sy = SAT4Y + 14 * Math.sin((f - 465) * 0.08);
  return (
    <g>
      <ScreenRect fill={SPACE} />
      <Layer cam={cam} p={0.15}>
        <Stars n={150} x0={-1500} y0={-600} w={4500} h={3200} seed={7} size={3} />
      </Layer>
      <Layer cam={cam} p={0.45}>
        <Stars n={90} x0={-1500} y0={-600} w={4500} h={3200} seed={9} size={5} />
      </Layer>
      <Layer cam={cam} p={0.55}>
        <Earth x={1500} y={4700} r={3000} spin={0.4 + f * 0.001} />
      </Layer>
      <Layer cam={cam} p={1}>
        {f >= 505 && <Waves x={satX4(f)} y={sy + 150 * SAT4S} f={f} dir={90} s={1.6} />}
        <SpeedLines x={satX4(f) - 1500} y={sy - 260} w={900} h={520} f={f} n={8} o={0.6} />
        <Satellite x={satX4(f)} y={sy} s={SAT4S} rot={-4 + 3 * Math.sin(f * 0.05)} clockA={clock4(f)} />
      </Layer>
      <Layer cam={cam} p={1.6}>
        {Array.from({length: 8}).map((_, i) => (
          <circle key={i} cx={-1000 + rand(i, 61) * 5000} cy={rand(i, 62) * 1900} r={6 + rand(i, 63) * 8} fill={YEL} opacity={0.6} />
        ))}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 5 · 596-825 · Plano picado: 4 satélites, círculos que se cruzan en el celular, wifi tachado
// =====================================================================================================
const PH5 = {x: 540, y: 1000};
const SATS5 = [
  {x: 175, y: 330, t: 596},
  {x: 915, y: 290, t: 629},
  {x: 140, y: 1660, t: 636},
  {x: 945, y: 1720, t: 645},
];
export const source5 = {x: SATS5[0].x, y: SATS5[0].y};
const FX5: CamFx = {
  start: 596,
  keys: [
    {f: 596, x: 540, y: 1000, z: 0.8, r: -4},
    {f: 663, x: 540, y: 760, z: 1.22, r: 3},
    {f: 700, x: 540, y: 1010, z: 0.84, r: -2, d: 34},
    {f: 776, x: 540, y: 1000, z: 1.9, r: 0, d: 5, e: 'out'},
    {f: 800, x: 540, y: 640, z: 1.45, r: -2, d: 6, e: 'out'},
  ],
  punches: [{f: 811, a: 0.22}],
  push: 0.0011,
};

export const Scene5: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX5, f));
  const circles = SATS5.map((s, i) => {
    const R = Math.hypot(s.x - PH5.x, s.y - PH5.y);
    const u = easeOut((f - (668 + i * 9)) / 70, 2);
    if (u <= 0) return null;
    return (
      <g key={i}>
        <circle cx={s.x} cy={s.y} r={R * u} fill={YEL} opacity={0.08} />
        <circle cx={s.x} cy={s.y} r={R * u} fill="none" stroke={INK} strokeWidth={22} />
        <circle cx={s.x} cy={s.y} r={R * u} fill="none" stroke={YEL} strokeWidth={11} />
      </g>
    );
  });
  const signals = SATS5.map((s, i) =>
    f >= s.t + 6 && f < 760
      ? [0, 1, 2].map((k) => {
          const u = (((f - s.t + k * 6) % 18) + 18) % 18 / 18;
          return <circle key={`${i}${k}`} cx={lerp(s.x, PH5.x, u)} cy={lerp(s.y, PH5.y, u)} r={13} fill={YEL} stroke={INK} strokeWidth={5} />;
        })
      : null,
  );
  const hit = f >= 776 ? back((f - 776) / 7, 3) : 0;
  return (
    <g>
      <ScreenRect fill="#E8F6FF" />
      <Layer cam={cam} p={0.85}>
        <MapScreen x={-700} y={-500} w={2480} h={3000} dot={null} f={f} />
        {Array.from({length: 14}).map((_, i) => (
          <circle key={i} cx={-500 + rand(i, 71) * 2100} cy={-300 + rand(i, 72) * 2600} r={50 + rand(i, 73) * 40} fill={GRASS} stroke={INK} strokeWidth={8} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        {signals}
        {circles}
        <g transform={`translate(${PH5.x} ${PH5.y}) rotate(14)`}>
          <rect x={-95} y={-180} width={190} height={360} rx={34} fill={INK} />
          <rect x={-80} y={-160} width={160} height={320} rx={22} fill="#E8F6FF" />
          <circle r={18 + 14 * hit} fill={BLUE} stroke={WHITE} strokeWidth={6} />
          {f >= 776 && <circle r={40 + (f - 776) * 14} fill="none" stroke={BLUE} strokeWidth={8} opacity={clamp(1 - (f - 776) / 14)} />}
        </g>
        {SATS5.map((s, i) => {
          const u = (f - s.t) / 7;
          if (i > 0 && u < 0) return null;
          return <Satellite key={i} x={s.x} y={s.y} s={0.62 * (i === 0 ? 1 : back(u, 2.4))} rot={-30 + i * 25} clockA={clock4(f) + i * 90} />;
        })}
        {f >= 802 && <Wifi x={540} y={600} s={0.95 * back((f - 802) / 7, 2.2)} cross={clamp((f - 811) / 6)} />}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 6 · 825-989 · Presentador sorprendido, cámara lenta en «lo más loco», pantalla dividida con dos relojes
// =====================================================================================================
const FX6: CamFx = {
  start: 825,
  keys: [
    {f: 825, x: 540, y: 1180, z: 0.92},
    {f: 838, x: 540, y: 1000, z: 1.25, d: 7, e: 'out'},
    {f: 845, z: 1.33, y: 980, d: 36, e: 'out'},
    {f: 882, z: 1.85, y: 930, d: 9, e: 'in'},
  ],
  shakes: [{f: 891, a: 26}],
};
// reloj del mundo: corre al 22 % durante «lo más loco»
const slow6 = (f: number) => {
  let w = 0;
  for (let k = 825; k < f; k++) w += k >= 845 && k < 882 ? 0.22 : 1;
  return w;
};

export const Scene6: React.FC<SceneProps> = ({f, mod}) => {
  if (f >= 901) return <Split f={f} mod={mod} />;
  const cam = mod(camera(FX6, f));
  const w = slow6(f);
  const pose: Pose = {la: [150, -35 + 8 * Math.sin(w * 0.4)], ra: [150, -35 + 8 * Math.sin(w * 0.4 + 1)], ll: [8, 0], rl: [8, 0], lean: -3, tilt: -4};
  return (
    <Lab cam={cam} rays={w * 1.6}>
      <Stick x={540} y={1625} s={2.3} coat glasses pose={pose} face="wow" blink={false} talk={talkAt(f) * 0.4} />
    </Lab>
  );
};

const Split: React.FC<SceneProps> = ({f, mod}) => {
  const t = f - 901;
  const slideT = (1 - easeOut(t / 7, 3)) * -1200;
  const slideB = (1 - easeOut(t / 7, 3)) * 1200;
  const pz = f >= 948 ? 1 + 0.14 * easeOut((f - 948) / 5) : 1;
  const camT = mod({x: 540 + t * 1.2, y: 480, z: (1 + t * 0.0016) * pz, r: -1 + 0.02 * t});
  const camB = mod({x: 540 - t * 1.2, y: 1440, z: (1 + t * 0.0016) * pz, r: 1 - 0.02 * t});
  return (
    <g>
      <clipPath id="top6">
        <path d="M-100,-100 L1180,-100 L1180,930 L-100,990 Z" />
      </clipPath>
      <clipPath id="bot6">
        <path d="M-100,990 L1180,930 L1180,2100 L-100,2100 Z" />
      </clipPath>
      <g clipPath="url(#top6)" transform={`translate(${slideT} 0)`}>
        <ScreenRect fill={SPACE} />
        <Layer cam={{...camT, y: camT.y}} p={0.3}>
          <Stars n={70} x0={-400} y0={-200} w={1900} h={1300} seed={13} />
        </Layer>
        <g transform="translate(0 -480)">
          <Layer cam={{...camT, y: camT.y + 480}} p={1}>
            <Satellite x={260} y={720} s={0.55} rot={-15} />
            <Clock x={600} y={960} r={250} a={t * 16} b={t * 1.4} />
            <SpeedLines x={-300} y={760} w={600} h={380} f={f} n={5} o={0.5} />
          </Layer>
        </g>
      </g>
      <g clipPath="url(#bot6)" transform={`translate(${slideB} 0)`}>
        <ScreenRect fill={SKY} />
        <g transform="translate(0 480)">
          <Layer cam={{...camB, y: camB.y - 480}} p={1}>
            <rect x={-600} y={1250} width={2300} height={600} fill={LAND} />
            <line x1={-600} y1={1250} x2={1700} y2={1250} stroke={INK} strokeWidth={10} />
            <g transform="translate(160 1250)">
              <path d="M-90,0 L-90,-130 L0,-210 L90,-130 L90,0 Z" fill={WHITE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
              <rect x={-30} y={-80} width={60} height={80} fill={YEL} stroke={INK} strokeWidth={8} />
            </g>
            <Clock x={480} y={960} r={250} a={t * 9} b={t * 0.8} />
          </Layer>
        </g>
      </g>
      <path d="M-100,990 L1180,930" stroke={INK} strokeWidth={34} />
      <path d="M-100,990 L1180,930" stroke={YEL} strokeWidth={12} />
    </g>
  );
};
