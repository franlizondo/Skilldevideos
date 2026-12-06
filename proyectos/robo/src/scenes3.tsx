// Escenas 26-37: cómo cayeron y el cierre en bucle.
import React from 'react';
import {CamFx, Layer, camera, clamp, lerp, rand, smoother} from './cam';
import {INK, WHITE, YEL, YEL2, Stick, Pose} from './draw';
import {Lab, SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {reachP} from './rig';
import {Bubble, Bulb, Cuffs, FollowBtn, Logo, Sparkle} from './art';
import {QMark} from './cuba';
import {Bars, FLIP_SCREEN, FlipPhone, MoneyBag, NIGHT, NightHouse, Note, PatrolCar, Safe, Van, MONEY} from './banco';
import {Glare, Hostage, NOTE0, NoteWorld, OldLady, Robber, Wife, crossed, pose, slow} from './cast';
import {CAM0} from './scenes1';
import {TOTAL} from './story';

const NightSky: React.FC = () => (
  <g>
    <ScreenRect fill={NIGHT} />
    {Array.from({length: 40}).map((_, i) => (
      <circle key={i} cx={rand(i, 1) * 1080} cy={rand(i, 2) * 1000} r={3 + rand(i, 3) * 4} fill={WHITE} opacity={0.6} />
    ))}
  </g>
);

// =====================================================================================================
// 26 · 2327-2476 · se llevaron unos 19 millones de dólares; la camioneta se aleja de noche
// =====================================================================================================
const FX26: CamFx = {
  start: 2327,
  keys: [
    {f: 2327, x: 540, y: 1200, z: 1.0},
    {f: 2328, x: 600, y: 1200, z: 1.1, d: 40},
    {f: 2371, x: 540, y: 1100, z: 1.0, d: 14, e: 'out'},
    {f: 2445, x: 760, y: 1250, z: 1.3, d: 12, e: 'out'},
  ],
  punches: [{f: 2351, a: 0.1}, {f: 2371, a: 0.08}, {f: 2445, a: 0.12}],
  push: 0.0006,
};
export const Scene26: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX26, f));
  const g = f - 2327;
  const vx = lerp(-300, 1500, clamp((g - 50) / 90) ** 1.5);
  const bags = f >= 2351 ? back((f - 2351) / 8, 2) : 0;
  return (
    <g>
      <NightSky />
      <Layer cam={cam} p={0.15}>
        <circle cx={820} cy={340} r={80} fill="#FFF6C8" stroke={INK} strokeWidth={8} />
      </Layer>
      <Layer cam={cam} p={0.55}>
        {Array.from({length: 7}).map((_, i) => (
          <g key={i}>
            <rect x={-300 + i * 260} y={1400 - 420 - (i % 3) * 120} width={240} height={420 + (i % 3) * 120} fill="#2B3557" stroke={INK} strokeWidth={8} />
            {[0, 1, 2, 3].map((k) => (
              <rect key={k} x={-260 + i * 260 + (k % 2) * 110} y={1400 - 360 - (i % 3) * 120 + Math.floor(k / 2) * 130} width={60} height={80} fill={rand(i * 4 + k, 3) < 0.5 ? YEL2 : '#151B33'} stroke={INK} strokeWidth={5} />
            ))}
          </g>
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1400} width={2800} height={900} fill="#2B2F3A" stroke={INK} strokeWidth={10} />
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={-600 + i * 400} y={1620} width={200} height={16} fill={WHITE} opacity={0.5} />
        ))}
        {[200, 900].map((cx, i) => (
          <g key={i}>
            <line x1={cx} y1={1400} x2={cx} y2={800} stroke={INK} strokeWidth={14} />
            <path d={`M${cx},800 L${cx + 80},800`} stroke={INK} strokeWidth={14} />
            <path d={`M${cx + 80},810 L${cx - 60},1400 L${cx + 220},1400 Z`} fill={YEL2} opacity={0.12} />
          </g>
        ))}
        {bags > 0 && vx < 200 && [0, 1, 2].map((i) => <MoneyBag key={i} x={380 + i * 160} y={1580 - (i % 2) * 30} s={0.7 * bags} />)}
        <Van x={vx} y={1660} s={0.95} f={f} />
        {Array.from({length: 6}).map((_, i) => {
          const t = ((g * 2 + i * 23) % 60) / 60;
          return vx > 200 ? (
            <rect key={i} x={vx - 300 - t * 300} y={1500 + t * 140 + (i % 3) * 30} width={60} height={30} rx={4} fill={MONEY} stroke={INK} strokeWidth={4} transform={`rotate(${t * 200 + i * 40} ${vx - 300 - t * 300} ${1500 + t * 140})`} opacity={1 - t} />
          ) : null;
        })}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 27 · 2476-2612 · la esposa se enteró de que su marido pensaba irse con el botín
// =====================================================================================================
const W27 = {x: 400, y: 1760, s: 2.0};
const FX27: CamFx = {
  start: 2476,
  keys: [
    {f: 2476, x: 540, y: 1150, z: 1.0},
    {f: 2477, x: 480, y: 1150, z: 1.15, d: 30},
    {f: 2485, x: W27.x, y: W27.y - 296 * W27.s + 140, z: 1.6, d: 10, e: 'out'},
    {f: 2546, x: 600, y: 950, z: 1.1, d: 14, e: 'inout'},
    {f: 2591, x: 640, y: 700, z: 1.5, d: 10, e: 'out'},
  ],
  punches: [{f: 2485, a: 0.12}, {f: 2546, a: 0.08}, {f: 2591, a: 0.12}],
  push: 0.0006,
};
const Kitchen: React.FC<{cam: ReturnType<typeof camera>; f: number; children?: React.ReactNode}> = ({cam, children}) => (
  <g>
    <ScreenRect fill="#BDE8F5" />
    <Layer cam={cam} p={0.7}>
      <rect x={-800} y={-400} width={2700} height={1800} fill="#BDE8F5" />
      {Array.from({length: 40}).map((_, i) => (
        <rect key={i} x={-700 + (i % 10) * 260} y={600 + Math.floor(i / 10) * 140} width={250} height={130} fill="#E9F6FB" stroke="#9ACFE0" strokeWidth={5} />
      ))}
      <rect x={-800} y={1150} width={2700} height={60} fill="#5A3E28" stroke={INK} strokeWidth={8} />
      <g transform="translate(860 300)">
        <rect x={0} y={0} width={240} height={300} fill={NIGHT} stroke={INK} strokeWidth={10} />
        <circle cx={160} cy={80} r={34} fill="#FFF6C8" />
      </g>
    </Layer>
    <Layer cam={cam} p={1}>
      <rect x={-800} y={1700} width={2700} height={700} fill="#C8B08A" stroke={INK} strokeWidth={10} />
      {children}
    </Layer>
  </g>
);
export const Scene27: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX27, f));
  const bub = f >= 2540 ? back((f - 2540) / 8, 2) : 0;
  const walk = clamp((f - 2552) / 50);
  return (
    <Kitchen cam={cam} f={f}>
      <Wife x={W27.x} y={W27.y} s={W27.s} face="frown" blink={blinkAt(f, 27)} pose={{...crossed(W27.x, W27.y, W27.s), tilt: 4 * Math.sin(f * 0.1)}} />
      {bub > 0 && (
        <g transform={`translate(640 640) scale(${bub})`}>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={-260 + i * 50} cy={300 - i * 60} r={14 + i * 8} fill={WHITE} stroke={INK} strokeWidth={6} />
          ))}
          <ellipse cx={0} cy={0} rx={300} ry={230} fill={WHITE} stroke={INK} strokeWidth={10} />
          <clipPath id="bub27">
            <ellipse cx={0} cy={0} rx={290} ry={220} />
          </clipPath>
          <g clipPath="url(#bub27)">
            <rect x={-300} y={110} width={600} height={140} fill="#D9D2C0" />
            {/* el marido se va con el botín */}
            <Robber k={0} x={lerp(-120, 220, walk)} y={140} s={0.8} flip={false} face="grin" pose={{la: [10 + 16 * Math.sin(f * 0.5), 10], ra: [30, 20], ll: [8 + 20 * Math.sin(f * 0.5), 0], rl: [8 - 20 * Math.sin(f * 0.5), 0]}} />
            <MoneyBag x={lerp(-50, 290, walk)} y={90} s={0.5} />
          </g>
        </g>
      )}
    </Kitchen>
  );
};

// =====================================================================================================
// 28 · 2612-2656 · ...y llamó a la fiscalía (zoom al celular)
// =====================================================================================================
const W28 = {x: 420, y: 1760, s: 2.0};
const PH28 = {x: 720, y: 1050, s: 1.2, rot: 8};
const FX28: CamFx = {
  start: 2612,
  keys: [
    {f: 2612, x: 540, y: 1100, z: 1.0},
    {f: 2613, x: 600, y: 1080, z: 1.15, d: 20},
    {f: 2629, x: PH28.x, y: PH28.y + FLIP_SCREEN.y * PH28.s, z: 1.6, d: 18, e: 'inout'},
  ],
  punches: [{f: 2612, a: 0.1}, {f: 2629, a: 0.08}],
  push: 0.0006,
};
export const target28 = () => ({x: PH28.x, y: PH28.y + FLIP_SCREEN.y * PH28.s});
export const Scene28: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX28, f));
  return (
    <Kitchen cam={cam} f={f}>
      <Wife
        x={W28.x}
        y={W28.y}
        s={W28.s}
        face="frown"
        talk={talkAt(f) * 0.3}
        blink={blinkAt(f, 28)}
        pose={pose({la: [14, 10], ra: reachP(W28.x, W28.y, W28.s, 1, PH28.x - 30, PH28.y + 40, 1)})}
      />
      <FlipPhone x={PH28.x} y={PH28.y} s={PH28.s} rot={PH28.rot} f={f} ring />
    </Kitchen>
  );
};

// =====================================================================================================
// 29 · 2656-2716 · patrulleros en varias casas: así cayó toda la banda (esposas)
// =====================================================================================================
export const source29 = {x: 540, y: 1000};
const FX29: CamFx = {
  start: 2656,
  keys: [
    {f: 2656, x: 540, y: 1100, z: 1.2},
    {f: 2668, x: 540, y: 1150, z: 0.85, d: 24, e: 'out'},
    {f: 2698, x: 540, y: 960, z: 1.2, d: 0},
    {f: 2699, x: 540, y: 960, z: 1.35, d: 16},
  ],
  punches: [{f: 2665, a: 0.08}, {f: 2698, a: 0.16}],
  shakes: [{f: 2698, a: 44}],
  push: 0.0006,
};
export const Scene29: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX29, f));
  if (f >= 2698) {
    const c = back((f - 2698) / 6, 2.4);
    return (
      <g>
        <ScreenRect fill="#1A1D24" />
        <Glare o={clamp(1 - (f - 2698) / 6) * 0.6} />
        <Layer cam={cam} p={1}>
          <g transform={`translate(540 860) scale(${2.4 * c}) rotate(${-8 + 8 * c})`}>
            <Cuffs x={0} y={0} s={1} />
          </g>
          {[0, 1, 2].map((i) => (
            <Sparkle key={i} x={540 + Math.cos(i * 2.1) * 330} y={860 + Math.sin(i * 2.1) * 260} s={c} />
          ))}
        </Layer>
      </g>
    );
  }
  const houses = [
    {x: 140, y: 1350, c: '#F7B2AD'},
    {x: 540, y: 1250, c: '#9EDCD0'},
    {x: 940, y: 1350, c: '#FFD58A'},
  ];
  return (
    <g>
      <NightSky />
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1300} width={2800} height={1000} fill="#2B2F3A" stroke={INK} strokeWidth={10} />
        {houses.map((h, i) => (
          <NightHouse key={i} x={h.x} y={h.y} s={0.9} c={h.c} />
        ))}
        {houses.map((h, i) => {
          const arr = smoother(clamp((f - 2660 - i * 6) / 20));
          return <PatrolCar key={i} x={lerp(h.x - 900 * (i === 2 ? -1 : 1), h.x, arr)} y={1560 + (i % 2) * 120} s={0.6} f={f} k={i} flip={i === 2} roll={f * 0.1 * (1 - arr)} />;
        })}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 30 · 2716-2864 · «solo plata y no amores»... y los atrapó un problema de amores (cámara lenta final)
// =====================================================================================================
const FX30: CamFx = {
  start: 2716,
  keys: [
    {f: 2716, x: 540, y: 960, z: 1.0},
    {f: 2717, x: 560, y: 940, z: 1.15, d: 50},
    {f: 2776, x: 650, y: 920, z: 1.6, d: 12, e: 'out'},
    {f: 2824, x: 650, y: 930, z: 2.0, d: 40, e: 'inout'},
  ],
  punches: [{f: 2737, a: 0.06}, {f: 2776, a: 0.12}, {f: 2843, a: 0.12}],
  push: 0.0004,
};
export const Scene30: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX30, f));
  const g = slow(f, 2820, 2864, 0.4);
  const hi = Math.max(clamp((f - 2774) / 8), 0) * (0.85 + 0.15 * Math.sin(g * 0.3));
  return (
    <g>
      <ScreenRect fill="#6B4A2A" />
      <Layer cam={cam} p={0.6}>
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={-400} y1={-200 + i * 220} x2={1500} y2={-260 + i * 220} stroke="#5A3E28" strokeWidth={10} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <Note x={540} y={1000} s={1.5} rot={-3} ink={1} hi={hi} />
        {f >= 2843 &&
          [0, 1, 2, 3, 4].map((i) => {
            const u = clamp((g - 2843 - i * 2) / 30);
            return (
              <path key={i} transform={`translate(${700 + Math.cos(i * 1.3) * 200 * u} ${900 - u * 300 + Math.sin(i * 1.3) * 60}) scale(${1.4 * (1 - u * 0.4)})`} d="M0,20 C-30,-5 -30,-30 -12,-34 C-4,-36 0,-28 0,-24 C0,-28 4,-36 12,-34 C30,-30 30,-5 0,20 Z" fill="#E63946" stroke={INK} strokeWidth={4} opacity={1 - u} />
            );
          })}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 31 · 2864-2967 · todos fueron condenados... y hoy ya están libres
// =====================================================================================================
const FX31: CamFx = {
  start: 2864,
  keys: [
    {f: 2864, x: 540, y: 960, z: 1.2},
    {f: 2865, x: 540, y: 1000, z: 1.05, d: 40},
    {f: 2935, x: 540, y: 1050, z: 0.95, d: 20, e: 'out'},
  ],
  punches: [{f: 2882, a: 0.12}, {f: 2943, a: 0.1}],
  shakes: [{f: 2882, a: 28}],
  push: 0.0006,
};
export const Scene31: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX31, f));
  const open = smoother(clamp((f - 2920) / 20));
  const out = clamp((f - 2935) / 30);
  const people = (
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
          const x = lerp(260 + i * 140, 140 + i * 200, out);
          const y = lerp(1500, 1840, out);
          return (
            <g key={i} filter={out < 0.3 ? 'url(#silh)' : undefined}>
              <Robber k={i} x={x} y={y} s={lerp(1.1, 1.3, out)} face={out > 0 ? 'smile' : 'sad'} pose={pose({la: [14, 10], ra: [14, 10]})} />
            </g>
          );
        })}
    </g>
  );
  return (
    <g>
      <ScreenRect fill="#3A3F4B" />
      <Layer cam={cam} p={1}>
        <rect x={-800} y={-400} width={2700} height={2800} fill="#5A5E6A" />
        {Array.from({length: 30}).map((_, i) => (
          <rect key={i} x={-600 + (i % 6) * 400 + (Math.floor(i / 6) % 2) * 200} y={-200 + Math.floor(i / 6) * 200} width={390} height={190} fill="#6A6E7A" stroke="#4A4E5A" strokeWidth={6} />
        ))}
        <rect x={-800} y={1650} width={2700} height={700} fill="#8C93A8" stroke={INK} strokeWidth={10} />
        <rect x={180} y={700} width={720} height={820} fill="#2B2F3A" />
        {out > 0 && <rect x={180} y={700} width={720} height={820} fill={YEL2} opacity={0.25 * out} />}
        {out <= 0 && people}
        <Bars x={180} y={700} w={720} h={820} open={open} />
        {out > 0 && people}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 32 · 2967-3055 · la mayor parte del botín nunca apareció (caja fuerte vacía)
// =====================================================================================================
const FX32: CamFx = {
  start: 2967,
  keys: [
    {f: 2967, x: 540, y: 1000, z: 0.95},
    {f: 2968, x: 540, y: 980, z: 1.3, d: 85, e: 'inout'},
  ],
  punches: [{f: 2998, a: 0.08}, {f: 3010, a: 0.12}],
  push: 0.0004,
};
export const Scene32: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX32, f));
  const q = f >= 3010 ? back((f - 3010) / 8, 2.2) : 0;
  return (
    <g>
      <ScreenRect fill="#1A1D24" />
      <Layer cam={cam} p={0.5}>
        <path d="M480,-300 L600,-300 L1000,1700 L80,1700 Z" fill={YEL2} opacity={0.12} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1500} width={2700} height={900} fill="#2B2F3A" />
        <Safe x={540} y={1500} s={1.3} open={1} />
        {q > 0 && <QMark x={540} y={760 + 12 * Math.sin(f * 0.15)} s={q * 1.3} />}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 33 · 3055-3175 · muchos dueños perdieron los ahorros de toda su vida
// =====================================================================================================
const L33 = {x: 470, y: 1780, s: 2.0};
const FX33: CamFx = {
  start: 3055,
  keys: [
    {f: 3055, x: 540, y: 1200, z: 0.95},
    {f: 3056, x: 520, y: 1150, z: 1.05, d: 30},
    {f: 3089, x: L33.x + 60, y: L33.y - 296 * L33.s + 160, z: 1.6, d: 60, e: 'inout'},
  ],
  punches: [{f: 3089, a: 0.08}, {f: 3157, a: 0.1}],
  push: 0.0004,
  drift: 12,
};
export const Scene33: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX33, f));
  const bx = {x: L33.x + 170, y: L33.y - 170 * L33.s};
  return (
    <g>
      <ScreenRect fill="#3A3F4B" />
      <Layer cam={cam} p={0.7}>
        <rect x={-800} y={-400} width={2700} height={2400} fill="#4A4E5A" />
        {Array.from({length: 60}).map((_, i) => (
          <rect key={i} x={-400 + (i % 12) * 130} y={300 + Math.floor(i / 12) * 100} width={130} height={100} fill={rand(i, 5) < 0.4 ? '#1A1D24' : '#8C93A8'} stroke={INK} strokeWidth={6} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1780} width={2700} height={600} fill="#6A6E7A" stroke={INK} strokeWidth={10} />
        <OldLady
          x={L33.x}
          y={L33.y}
          s={L33.s}
          face="sad"
          blink={blinkAt(f, 33)}
          pose={pose({la: reachP(L33.x, L33.y, L33.s, -1, bx.x - 150, bx.y + 20, 1), ra: reachP(L33.x, L33.y, L33.s, 1, bx.x + 60, bx.y + 20, 1), tilt: 8})}
        />
        {/* cajita de seguridad vacía */}
        <g transform={`translate(${bx.x - 50} ${bx.y})`}>
          <path d="M-140,-30 L120,-30 L140,40 L-120,40 Z" fill="#B8BDC8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M-120,-30 L100,-30 L112,10 L-108,10 Z" fill="#1A1D24" />
        </g>
        {f >= 3120 && <circle cx={L33.x - 24} cy={L33.y - 296 * L33.s + 30 * L33.s + ((f - 3120) % 30) * 4} r={9} fill="#5BC0EB" stroke={INK} strokeWidth={3} />}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 34 · 3175-3266 · ¿fueron genios... o simplemente ladrones?
// =====================================================================================================
const P34 = {x: 540, y: 1625, s: 2.3};
const FX34: CamFx = {
  start: 3175,
  keys: [
    {f: 3175, x: 540, y: 1040, z: 0.95},
    {f: 3177, x: 540, y: 1000, z: 1.05, d: 30},
    {f: 3182, x: 300, y: 800, z: 1.3, d: 10, e: 'out'},
    {f: 3227, x: 780, y: 800, z: 1.3, d: 10, e: 'out'},
  ],
  punches: [{f: 3182, a: 0.12}, {f: 3227, a: 0.12}],
  push: 0.0006,
};
export const Scene34: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX34, f));
  const bulb = f >= 3182 ? back((f - 3182) / 7, 2.2) : 0;
  const cuffs = f >= 3227 ? back((f - 3227) / 7, 2.2) : 0;
  const w = Math.sin(f * 0.12) * 0.5;
  const ps: Pose = {la: [100 + 20 * w, -30], ra: [100 - 20 * w, -30], ll: [7, 0], rl: [7, 0], tilt: 6 * w};
  return (
    <Lab cam={cam}>
      <Stick x={P34.x} y={P34.y} s={P34.s} coat glasses pose={ps} face="think" blink={blinkAt(f, 34)} talk={talkAt(f) * 0.5} />
      {bulb > 0 && <Bulb x={260} y={720 - 40 * w} s={1.1 * bulb} f={f} />}
      {cuffs > 0 && <Cuffs x={830} y={720 + 40 * w} s={1.1 * cuffs} />}
    </Lab>
  );
};

// =====================================================================================================
// 35 · 3266-3315 · te leo en los comentarios
// =====================================================================================================
const FX35: CamFx = {
  start: 3266,
  keys: [
    {f: 3266, x: 540, y: 900, z: 1.1},
    {f: 3267, x: 600, y: 900, z: 1.0, d: 14, e: 'out'},
  ],
  punches: [{f: 3284, a: 0.1}],
  push: 0.0006,
};
export const Scene35: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX35, f));
  const bub = f >= 3268 ? back((f - 3268) / 8, 2.2) : 0;
  const head = {x: P34.x, y: P34.y - 296 * P34.s};
  const ps: Pose = {la: [14, 10], ra: reachP(P34.x, P34.y, P34.s, 1, head.x + 200, head.y - 120, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  return (
    <Lab cam={cam}>
      <Stick x={P34.x} y={P34.y} s={P34.s} coat glasses pose={ps} face="smile" blink={blinkAt(f, 35)} talk={talkAt(f) * 0.5} />
      {bub > 0 && <Bubble x={820} y={520} s={1.4 * bub} f={f} />}
    </Lab>
  );
};

// =====================================================================================================
// 36 · 3315-3366 · sigue a El Club del Dato
// =====================================================================================================
const FX36: CamFx = {
  start: 3315,
  keys: [
    {f: 3315, x: 600, y: 1000, z: 1.1},
    {f: 3317, x: 640, y: 1040, z: 0.98, d: 16, e: 'out'},
    {f: 3350, x: 600, y: 1000, z: 1.02, d: 14},
  ],
  punches: [{f: 3318, a: 0.1}, {f: 3334, a: 0.12}],
  push: 0.0006,
};
export const Scene36: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX36, f));
  const P = {x: 640, y: 1625, s: 2.3};
  const ps: Pose = {la: [14, 10], ra: reachP(P.x, P.y, P.s, 1, 790, 640, -1), ll: [7, 0], rl: [7, 0], tilt: -4};
  const follow = f >= 3318 ? back((f - 3318) / 8, 2.6) : 0;
  const logo = f >= 3332 ? back((f - 3332) / 8, 2.2) : 0;
  return (
    <Lab cam={cam}>
      <Stick x={P.x} y={P.y} s={P.s} coat glasses pose={ps} face="happy" blink={blinkAt(f, 36)} talk={talkAt(f) * 0.5} />
      {follow > 0 && <FollowBtn x={830} y={560} s={follow} />}
      {logo > 0 && <Logo x={560} y={400} s={0.86 * logo} rot={-3 + Math.sin(f * 0.05)} />}
    </Lab>
  );
};

// =====================================================================================================
// 37 · 3366-3510 · vuelta al banco vacío y zoom in hasta la nota del principio: bucle
// =====================================================================================================
export const Scene37: React.FC<SceneProps> = ({f, mod}) => {
  const g = f - (TOTAL - 1);
  const u = smoother((f - 3366) / (TOTAL - 1 - 3366));
  const c0 = {x: 540, y: 1080, z: 0.82, r: 0};
  const cam = mod({
    x: lerp(c0.x, CAM0.x, u),
    y: lerp(c0.y, CAM0.y, u),
    z: Math.exp(lerp(Math.log(c0.z), Math.log(CAM0.z), u)),
    r: lerp(c0.r, CAM0.r, u),
  });
  return <NoteWorld g={g} cam={cam} />;
};

export const unused3 = {Hostage, NOTE0, YEL, crossed, Sparkle};
