// Escenas 1-10: gancho y origen.
import React from 'react';
import {Cam, CamFx, Layer, bump, camera, clamp, lerp, rand, smoother, track} from './cam';
import {INK, WHITE, YEL, YEL2, Pose} from './draw';
import {SceneProps, ScreenRect, back, blinkAt, talkAt} from './common';
import {Person, SIT} from './person';
import {reach, handAt, reachP, handAtP} from './rig';
import {
  AFRICA, BEIGE, CRT, ChairBack, Desk, Floppy, GREEN, GRL, GovBuilding, GreenText, Hills, House, Keyboard, LightPath, Magazine, MapGrid, Modem, NAM,
  NIGHT, NIGHT2, NightWindow, PA, Pin, Plane, RED, SAM, SCR, School, Block, Orb, RocketBase, NavalBase, crtCenter,
} from './art';

// =====================================================================================================
// cuarto de Julio de noche, visto de espaldas (el monitor al frente)
// =====================================================================================================
export const MON_B = {x: 540, y: 993, s: 1.1};
export const MON_B_C = crtCenter(MON_B.x, MON_B.y, MON_B.s);
export const RoomBack: React.FC<{f: number; cam: Cam; teen?: boolean; id: string; arms?: 'type' | 'rest'}> = ({f, cam, teen, id, arms = 'type'}) => {
  const J = {x: 540, y: 1740, s: 1.6};
  const sh = {x: J.x, y: J.y - 236 * J.s};
  const jit = (k: number) => (arms === 'type' ? 10 * Math.sin(f * 1.7 + k * 2) : 0);
  const pose: Pose = {
    la: [14 + jit(1) * 0.3, 20],
    ra: [14 + jit(3) * 0.3, 20],
    ll: [0, 0],
    rl: [0, 0],
    tilt: 3 * Math.sin(f * 0.05),
  };
  return (
    <g>
      <ScreenRect fill={NIGHT2} />
      <Layer cam={cam} p={0.7}>
        <NightWindow x={30} y={300} w={300} h={380} f={f} id={`${id}w`} />
        <g transform="translate(800 300)">
          <rect x={0} y={0} width={210} height={290} fill={INK} stroke={INK} strokeWidth={8} />
          <path d="M120,30 L60,150 L110,150 L80,260 L160,110 L110,110 L140,30 Z" fill={YEL} />
        </g>
        {teen &&
          [0, 1, 2].map((i) => <Magazine key={i} x={640 + i * 130} y={700 + (i % 2) * 40} s={0.6} rot={-8 + i * 7} color={[RED, '#2F7BFF', '#8C4A7D'][i]} seed={i} />)}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1520} width={2400} height={1200} fill="#141A30" />
        <ellipse cx={MON_B_C.x} cy={MON_B_C.y} rx={520} ry={420} fill="url(#greenGlow)" opacity={0.6} />
        <Desk x={540} y={1180} w={980} />
        <CRT x={MON_B.x} y={MON_B.y} s={MON_B.s} f={f} id={`${id}c`} seed={3} />
        <Modem x={880} y={1176} s={0.9} f={f} />
        {[0, 1, 2, 3].map((i) => (
          <Floppy key={i} x={170 + (i % 2) * 18} y={1150 - i * 16} s={0.75} rot={-6 + i * 5} color={['#2B2F3A', RED, '#2F7BFF', '#2B2F3A'][i]} />
        ))}
        {teen && [0, 1, 2, 3, 4].map((i) => <Floppy key={i} x={80 + i * 210} y={1600 + (i % 2) * 70} s={0.9} rot={rand(i, 5) * 60 - 30} color={['#2B2F3A', YEL, RED, '#2F7BFF', '#2B2F3A'][i]} />)}
        <Person x={J.x} y={J.y} s={J.s} back outfit="hoodie" hair="julio" pose={pose} noLegs />
        <ChairBack x={J.x} y={1700} s={1.25} />
      </Layer>
      <Layer cam={cam} p={1.3}>
        <circle cx={-60} cy={1900} r={180} fill={INK} opacity={0.6} />
      </Layer>
    </g>
  );
};

// =====================================================================================================
// cuarto de Julio de noche, visto desde el monitor (Julio de frente, la ventana detrás)
// =====================================================================================================
export const WIN_F = {x: 640, y: 230, w: 360, h: 430};
export const RoomFront: React.FC<{
  f: number;
  cam: Cam;
  id: string;
  teen?: boolean;
  face?: 'normal' | 'smile' | 'wow' | 'frown' | 'scared' | 'sad' | 'grin';
  look?: number;
  typing?: number;
  pose?: Pose;
  noPC?: boolean;
  extra?: React.ReactNode;
  front?: React.ReactNode;
  tilt?: number;
}> = ({f, cam, id, teen, face = 'normal', look = 0, typing = 1, pose, noPC, extra, front, tilt = 0}) => {
  const J = {x: 540, y: 1412, s: 2};
  const jit = (k: number) => 9 * typing * Math.sin(f * 1.9 + k * 2.3);
  const p: Pose = pose ?? {
    la: reachP(J.x, J.y, J.s, -1, 440 + jit(1), 1215 + jit(2), 1),
    ra: reachP(J.x, J.y, J.s, 1, 640 + jit(3), 1215 + jit(4), 1),
    ll: [0, 0],
    rl: [0, 0],
    tilt: tilt + 2 * Math.sin(f * 0.06),
  };
  const hl = handAtP(J.x, J.y, J.s, -1, p.la);
  const hr = handAtP(J.x, J.y, J.s, 1, p.ra);
  return (
    <g>
      <ScreenRect fill={NIGHT2} />
      <Layer cam={cam} p={0.7}>
        <NightWindow x={WIN_F.x} y={WIN_F.y} w={WIN_F.w} h={WIN_F.h} f={f} id={`${id}w`} />
        <g transform="translate(70 300)">
          <rect x={0} y={0} width={230} height={310} fill={INK} stroke={INK} strokeWidth={8} />
          <circle cx={115} cy={130} r={70} fill={GREEN} opacity={0.85} />
          <rect x={30} y={240} width={170} height={22} rx={6} fill={GREEN} opacity={0.6} />
        </g>
        {teen &&
          [0, 1, 2, 3].map((i) => <Magazine key={i} x={130 + (i % 2) * 150} y={760 + Math.floor(i / 2) * 230} s={0.75} rot={-10 + i * 8} color={[RED, '#2F7BFF', '#8C4A7D', YEL][i]} seed={i} />)}
        {extra}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-600} y={1300} width={2400} height={1400} fill="#141A30" />
        <Desk x={540} y={1200} w={1040} />
        {!noPC && <Modem x={890} y={1196} s={0.95} f={f} />}
        {[0, 1, 2].map((i) => (
          <Floppy key={i} x={150 + i * 12} y={1170 - i * 16} s={0.75} rot={-8 + i * 7} color={['#2B2F3A', RED, YEL][i]} />
        ))}
        {teen &&
          [0, 1, 2, 3, 4, 5].map((i) => (
            <Floppy key={i} x={60 + i * 190} y={1380 + (i % 3) * 60} s={1} rot={rand(i, 8) * 70 - 35} color={['#2B2F3A', YEL, RED, '#2F7BFF', '#2B2F3A', RED][i]} />
          ))}
        <Person
          x={J.x}
          y={J.y}
          s={J.s}
          outfit="hoodie"
          hair="julio"
          pose={p}
          face={face}
          look={look}
          blink={blinkAt(f, 2)}
          noLegs
          tint={noPC ? undefined : GREEN}
          tintO={0.22}
        />
        {!noPC && <Keyboard x={540} y={1232} s={1.3} f={f} typing={typing} />}
        {!noPC && (
          <g>
            <circle cx={hl.x} cy={hl.y} r={26} fill={WHITE} stroke={INK} strokeWidth={12} />
            <circle cx={hr.x} cy={hr.y} r={26} fill={WHITE} stroke={INK} strokeWidth={12} />
          </g>
        )}
        {front}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 1 · 0-61 · «En 1995»: plano del monitor verde que se abre hasta Julio de espaldas
// =====================================================================================================
const FX1: CamFx = {
  start: 0,
  keys: [
    {f: 0, x: MON_B_C.x, y: MON_B_C.y + 20, z: 3.0},
    {f: 26, x: 540, y: 1060, z: 1.05, d: 30, e: 'inout'},
  ],
  push: 0.0012,
  drift: 14,
};
export const CAM0 = camera(FX1, 0);
export const Scene1World: React.FC<{f: number; cam: Cam}> = ({f, cam}) => <RoomBack f={f} cam={cam} id="r1" />;
export const Scene1: React.FC<SceneProps> = ({f, mod}) => <Scene1World f={f} cam={mod(camera(FX1, f))} />;

// =====================================================================================================
// 2 · 61-128 · Julio de frente tecleando (corte al teclado en «entró»), la cámara va hacia la ventana
// =====================================================================================================
const FX2: CamFx = {
  start: 61,
  keys: [
    {f: 61, x: 540, y: 900, z: 1.2},
    {f: 64, x: 560, y: 870, z: 1.4, d: 34},
    {f: 98, x: 540, y: 1240, z: 2.5, d: 0},
    {f: 99, x: 520, y: 1230, z: 2.7, d: 12},
    {f: 112, x: 700, y: 640, z: 1.15, d: 0},
    {f: 113, x: WIN_F.x + WIN_F.w / 2, y: WIN_F.y + WIN_F.h / 2, z: 1.6, d: 15, e: 'in'},
  ],
  punches: [{f: 98, a: 0.12}],
  push: 0.001,
};
export const target2 = () => ({x: WIN_F.x + WIN_F.w / 2, y: WIN_F.y + WIN_F.h / 2});
export const Scene2: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX2, f));
  return <RoomFront f={f} cam={cam} id="r2" face={f < 98 ? 'normal' : 'smile'} />;
};

// =====================================================================================================
// 3 · 128-261 · Mapa de América: desde Buenos Aires la línea sube hasta EE. UU.; vuelta a la casa
// =====================================================================================================
const BA = PA(-58.4, -34.6);
const DC = PA(-77, 38.9);
export const source3 = {x: BA[0], y: BA[1]};
const ROUTE3P: [number, number][] = [[BA[0], BA[1]], [BA[0] + 260, BA[1] - 400], [DC[0] + 380, DC[1] + 500], [DC[0], DC[1]]];
const ROUTE3 = `M${BA[0]},${BA[1]} C${BA[0] + 260},${BA[1] - 400} ${DC[0] + 380},${DC[1] + 500} ${DC[0]},${DC[1]}`;
export const bez3 = (P: [number, number][], t: number): [number, number] => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]) as [number, number];
};
const FX3: CamFx = {
  start: 128,
  keys: [
    {f: 128, x: BA[0], y: BA[1], z: 2.4},
    {f: 131, x: 640, y: 980, z: 0.6, d: 30, e: 'inout'},
    {f: 162, x: DC[0] + 20, y: DC[1] + 30, z: 1.4, d: 18},
    {f: 200, x: BA[0], y: BA[1] - 40, z: 3.0, d: 0},
    {f: 201, x: BA[0], y: BA[1] - 60, z: 3.6, d: 60},
  ],
  punches: [{f: 236, a: 0.12}],
  push: 0.0008,
};
export const Scene3: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX3, f));
  const prog = smoother((f - 132) / 32);
  const alarm = f >= 162 ? 1 : 0;
  const rocket = f >= 165 ? back((f - 165) / 8, 2) : 0;
  const ship = f >= 172 ? back((f - 172) / 8, 2) : 0;
  return (
    <g>
      <Layer cam={cam} p={1}>
        <MapGrid P={PA} land={[NAM, GRL, SAM]} />
        <LightPath d={ROUTE3} prog={prog} color={YEL} w={10} />
        {alarm > 0 && (
          <g>
            {[0, 1, 2].map((k) => {
              const u = ((f - 162 + k * 8) % 24) / 24;
              return <circle key={k} cx={DC[0]} cy={DC[1]} r={30 + u * 160} fill="none" stroke={RED} strokeWidth={10} opacity={1 - u} />;
            })}
            <Pin x={DC[0]} y={DC[1]} on={1} f={f} color={RED} s={1.2} />
          </g>
        )}
        {rocket > 0 && (
          <g transform={`translate(${DC[0] - 150} ${DC[1] - 120}) scale(${0.16 * rocket})`}>
            <RocketBase x={0} y={0} f={f} lit={1} />
          </g>
        )}
        {ship > 0 && (
          <g transform={`translate(${DC[0] + 170} ${DC[1] - 40}) scale(${0.15 * ship})`}>
            <NavalBase x={0} y={0} f={f} lit={1} />
          </g>
        )}
        <Pin x={BA[0]} y={BA[1]} on={1} f={f} color={GREEN} s={0.6} />
        <g transform={`translate(${BA[0]} ${BA[1] - 12})`}>
          <House x={0} y={0} s={0.12} f={f} />
        </g>
        {prog > 0 && prog < 1 && <Orb x={bez3(ROUTE3P, prog)[0]} y={bez3(ROUTE3P, prog)[1]} r={14} f={f} />}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 4 · 261-407 · Edificios de gobierno con alarmas rojas; aparecen los agentes del FBI
// =====================================================================================================
const AG = [
  {x: 250, y: 2150, s: 2.0},
  {x: 540, y: 2190, s: 2.15},
  {x: 830, y: 2150, s: 2.0},
];
const FX4: CamFx = {
  start: 261,
  keys: [
    {f: 261, x: 540, y: 950, z: 0.8},
    {f: 264, x: 540, y: 1000, z: 0.86, d: 30},
    {f: 295, x: 540, y: 1180, z: 0.9, d: 8, e: 'out'},
    {f: 337, x: 540, y: AG[1].y - 296 * AG[1].s + 60, z: 2.6, d: 0},
    {f: 338, x: 540, y: AG[1].y - 296 * AG[1].s + 40, z: 3.0, d: 38},
    {f: 377, x: 540, y: 1260, z: 1.05, d: 0},
    {f: 378, x: 560, y: 1240, z: 0.98, d: 30},
  ],
  punches: [{f: 299, a: 0.22}],
  shakes: [{f: 299, a: 26}],
  push: 0.0008,
};
export const Scene4: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX4, f));
  const flash = 0.05 + 0.04 * Math.sin(f * 0.4);
  return (
    <g>
      <ScreenRect fill="#0A1230" />
      <Layer cam={cam} p={0.4}>
        {Array.from({length: 30}).map((_, i) => (
          <circle key={i} cx={-300 + rand(i, 2) * 1700} cy={-200 + rand(i, 3) * 900} r={3 + rand(i, 4) * 3} fill={WHITE} opacity={0.6} />
        ))}
        <Block x={-300} y={1300} w={320} h={700} seed={1} lit={0.3} />
        <Block x={1060} y={1300} w={340} h={760} seed={2} lit={0.3} />
      </Layer>
      <Layer cam={cam} p={0.7}>
        <GovBuilding x={-160} y={1340} s={0.6} f={f + 20} dome={false} />
        <GovBuilding x={1240} y={1340} s={0.6} f={f + 50} dome={false} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1440} width={2700} height={1400} fill="#1A2033" />
        <GovBuilding x={540} y={1450} s={1.0} f={f} />
        {AG.map((a, i) => {
          const u = f >= 295 + i * 3 ? back((f - 295 - i * 3) / 9, 1.8) : 0;
          if (u <= 0) return null;
          const pose: Pose =
            f >= 377
              ? {la: [20, 20], ra: reachP(a.x, a.y, a.s, 1, a.x + 60, a.y - 330 * a.s, -1), ll: [7, 0], rl: [7, 0], tilt: (i - 1) * 10}
              : {la: [14, 8], ra: [14, 8], ll: [7, 0], rl: [7, 0]};
          return (
            <g key={i} transform={`translate(0 ${(1 - u) * 600})`}>
              <Person x={a.x} y={a.y} s={a.s} outfit="suit" sunglasses pose={pose} face={f >= 377 ? 'frown' : 'normal'} talk={i === 1 ? talkAt(f) * 0.3 : 0} />
            </g>
          );
        })}
        {f >= 337 && f < 377 && (
          <g>
            <clipPath id="sg4">
              <rect x={540 - 40 * AG[1].s} y={AG[1].y - 296 * AG[1].s - 20 * AG[1].s} width={34 * AG[1].s} height={24 * AG[1].s} rx={8 * AG[1].s} />
              <rect x={540 + 6 * AG[1].s} y={AG[1].y - 296 * AG[1].s - 20 * AG[1].s} width={34 * AG[1].s} height={24 * AG[1].s} rx={8 * AG[1].s} />
            </clipPath>
            <g clipPath="url(#sg4)">
              <rect x={400} y={1400} width={300} height={120} fill={SCR} />
              <GreenText x={460} y={1550} w={180} h={60} f={f} lh={9} seed={5} />
              <rect x={540 - 40 * AG[1].s} y={AG[1].y - 296 * AG[1].s - 20 * AG[1].s} width={80 * AG[1].s} height={30 * AG[1].s} fill={GREEN} opacity={0.15} />
            </g>
          </g>
        )}
      </Layer>
      <rect x={-200} y={-200} width={1480} height={2320} fill={RED} opacity={flash} />
    </g>
  );
};

// =====================================================================================================
// 5 · 407-487 · Jujuy, norte argentino: paneo por los cerros de colores, la escuela (sepia que se va)
// =====================================================================================================
const sepiaVals = (k: number) => {
  const id = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
  const sp = [0.393, 0.769, 0.189, 0, 0, 0.349, 0.686, 0.168, 0, 0, 0.272, 0.534, 0.131, 0, 0, 0, 0, 0, 1, 0];
  return id.map((v, i) => lerp(v, sp[i], k).toFixed(3)).join(' ');
};
export const Sepia: React.FC<{id: string; k: number; children: React.ReactNode}> = ({id, k, children}) => (
  <g>
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values={sepiaVals(k)} />
    </filter>
    <g filter={`url(#${id})`}>{children}</g>
  </g>
);
const FX5: CamFx = {
  start: 407,
  keys: [
    {f: 407, x: 200, y: 900, z: 0.95},
    {f: 409, x: 760, y: 960, z: 0.92, d: 52, e: 'inout'},
    {f: 449, x: 560, y: 1060, z: 1.1, d: 30},
  ],
  punches: [{f: 430, a: 0.12}],
  push: 0.0008,
};
export const Scene5: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX5, f));
  const k = lerp(1, 0.12, smoother((f - 410) / 30));
  return (
    <Sepia id="sep5" k={k}>
      <ScreenRect fill="#9FD6F2" />
      <Layer cam={cam} p={0.3}>
        <circle cx={860} cy={360} r={110} fill={YEL2} stroke={INK} strokeWidth={10} />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={100 + i * 420 + f * 0.6} cy={260 + i * 60} rx={130} ry={44} fill={WHITE} stroke={INK} strokeWidth={8} />
        ))}
      </Layer>
      <Layer cam={cam} p={0.55}>
        <Hills x={0} y={1180} s={1} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1300} width={3000} height={1400} fill="#D9B27A" />
        <line x1={-800} y1={1300} x2={2200} y2={1300} stroke={INK} strokeWidth={10} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i} transform={`translate(${-300 + i * 330} 1330)`}>
            <path d="M0,0 L0,-150 M0,-110 L-30,-130 M0,-80 L30,-100" stroke="#3E7D44" strokeWidth={14} strokeLinecap="round" />
          </g>
        ))}
        <School x={560} y={1560} s={1.05} />
      </Layer>
    </Sepia>
  );
};

// =====================================================================================================
// 6 · 487-664 · 1986: el taller del colegio; Julio con 12 años ve su primera computadora
// =====================================================================================================
const KID = {x: 330, y: 1290, s: 1.25};
const PC6 = {x: 690, y: 1000, s: 0.85};
export const PC6C = crtCenter(PC6.x, PC6.y, PC6.s);
const FX6: CamFx = {
  start: 487,
  keys: [
    {f: 487, x: 540, y: 1000, z: 0.92},
    {f: 490, x: 520, y: 980, z: 1.0, d: 46},
    {f: 539, x: KID.x + 30, y: KID.y - 296 * KID.s + 120, z: 2.3, d: 0},
    {f: 540, x: KID.x + 40, y: KID.y - 296 * KID.s + 130, z: 2.5, d: 30},
    {f: 571, x: PC6C.x, y: PC6C.y + 80, z: 2.0, d: 0},
    {f: 572, x: PC6C.x, y: PC6C.y + 60, z: 2.3, d: 26},
    {f: 618, x: 560, y: 960, z: 0.9, d: 0},
    {f: 619, x: PC6C.x - 40, y: PC6C.y + 40, z: 1.5, d: 45, e: 'in'},
  ],
  punches: [{f: 597, a: 0.14}],
  push: 0.0009,
};
export const target6 = () => ({x: PC6C.x, y: PC6C.y});
export const Scene6: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX6, f));
  const amazed = f >= 530;
  const walk = clamp((f - 560) / 30);
  const kx = lerp(KID.x, KID.x + 60, smoother(walk));
  const pose: Pose = amazed
    ? {la: [40, 60], ra: reachP(kx, KID.y, KID.s, 1, PC6.x - 170, PC6.y + 40, -1), ll: [6, 0], rl: [6, 0], tilt: 8}
    : {la: [12, 8], ra: [12, 8], ll: [6, 0], rl: [6, 0]};
  return (
    <Sepia id="sep6" k={0.18}>
      <ScreenRect fill="#EFE2C2" />
      <Layer cam={cam} p={0.75}>
        <rect x={60} y={380} width={560} height={320} rx={10} fill="#2E5A3E" stroke="#7A4A26" strokeWidth={22} />
        <path d="M110,470 q40,-40 80,0 t80,0 M110,560 q30,-30 60,0 t60,0 t60,0 M360,450 L560,450 M360,520 L520,520" stroke={WHITE} strokeWidth={6} fill="none" opacity={0.7} />
        <circle cx={850} cy={480} r={70} fill={WHITE} stroke={INK} strokeWidth={9} />
        <path d="M850,480 L850,436 M850,480 L880,496" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <Person x={780} y={1150} s={0.7} outfit="none" face="smile" blink={blinkAt(f, 4)} />
        <Person x={920} y={1150} s={0.66} outfit="none" face="normal" blink={blinkAt(f, 8)} />
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1290} width={3000} height={1400} fill="#B98A5A" />
        {Array.from({length: 16}).map((_, i) => (
          <line key={i} x1={-800 + i * 180} y1={1290} x2={-1200 + i * 260} y2={2600} stroke="#9B7046" strokeWidth={6} />
        ))}
        <rect x={420} y={1130} width={560} height={30} fill="#8A5A2B" stroke={INK} strokeWidth={9} />
        <rect x={450} y={1160} width={24} height={130} fill="#8A5A2B" stroke={INK} strokeWidth={7} />
        <rect x={925} y={1160} width={24} height={130} fill="#8A5A2B" stroke={INK} strokeWidth={7} />
        <CRT x={PC6.x} y={PC6.y} s={PC6.s} f={f} id="pc6" color={BEIGE} seed={8} />
        <Keyboard x={PC6.x} y={1140} s={0.6} f={f} typing={0} />
        <Person x={kx} y={KID.y} s={KID.s} outfit="hoodie" hair="julio" pose={pose} face={amazed ? 'wow' : 'normal'} blink={!amazed && blinkAt(f, 3)} tint={amazed ? GREEN : undefined} tintO={0.2} />
        {amazed &&
          [0, 1, 2].map((i) => {
            const u = ((f - 530 + i * 9) % 27) / 27;
            return <circle key={i} cx={kx + 10} cy={KID.y - 296 * KID.s} r={70 + u * 90} fill="none" stroke={YEL} strokeWidth={8} opacity={(1 - u) * 0.8} />;
          })}
      </Layer>
    </Sepia>
  );
};

// =====================================================================================================
// 7 · 664-704 · «Y quedó atrapado»: dentro de la pantalla, el chico flota entre letras verdes
// =====================================================================================================
export const source7 = {x: 540, y: 900};
const FX7: CamFx = {
  start: 664,
  keys: [
    {f: 664, x: 540, y: 900, z: 1.0, r: -4},
    {f: 666, x: 540, y: 880, z: 1.25, r: 4, d: 36},
  ],
  punches: [{f: 688, a: 0.16}],
  push: 0.001,
};
export const Scene7: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX7, f));
  const items: React.ReactNode[] = [];
  for (let i = 0; i < 40; i++) {
    const a = i * 0.7 + f * 0.05 * (i % 2 ? 1 : -1);
    const r = 120 + (i % 10) * 55;
    items.push(<rect key={i} x={540 + Math.cos(a) * r} y={900 + Math.sin(a) * r * 1.3} width={30 + rand(i, 3) * 70} height={14} rx={4} fill={GREEN} opacity={0.4 + 0.5 * rand(i, 4)} />);
  }
  const bars = Array.from({length: 9}).map((_, i) => <rect key={i} x={140 + i * 100} y={300} width={14} height={1240} fill={GREEN} opacity={0.18} />);
  return (
    <g>
      <ScreenRect fill={SCR} />
      <Layer cam={cam} p={0.5}>
        <GreenText x={-200} y={-200} w={1500} h={2400} f={f} seed={9} lh={40} speed={2} o={0.25} cursor={false} />
      </Layer>
      <Layer cam={cam} p={1}>
        {bars}
        {items}
        <g transform={`rotate(${Math.sin(f * 0.1) * 10} 540 900)`}>
          <Person x={540} y={1180} s={1.7} outfit="hoodie" hair="julio" face="happy" pose={{la: [130, 30], ra: [130, 30], ll: [30, -20], rl: [30, -20]}} tint={GREEN} tintO={0.25} />
        </g>
      </Layer>
      {Array.from({length: 40}).map((_, i) => (
        <rect key={i} x={0} y={i * 48} width={1080} height={10} fill="#000" opacity={0.15} />
      ))}
    </g>
  );
};

// =====================================================================================================
// 8 · 704-769 · A los 16: Julio entre disquetes y revistas
// =====================================================================================================
const FX8: CamFx = {
  start: 704,
  keys: [
    {f: 704, x: 540, y: 1000, z: 0.82},
    {f: 706, x: 540, y: 960, z: 0.95, d: 26},
    {f: 732, x: 360, y: 900, z: 1.35, d: 0},
    {f: 733, x: 420, y: 880, z: 1.5, d: 36},
  ],
  punches: [{f: 711, a: 0.12}],
  push: 0.001,
};
export const Scene8: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX8, f));
  const falling = [0, 1, 2, 3].map((i) => {
    const u = (f - 704 - i * 12) / 40;
    if (u < 0 || u > 1) return null;
    return <Floppy key={i} x={200 + i * 230} y={-100 + u * 1700} s={0.9} rot={u * 300 + i * 40} color={[YEL, RED, '#2F7BFF', '#2B2F3A'][i]} />;
  });
  return <RoomFront f={f} cam={cam} id="r8" teen face={f >= 732 ? 'grin' : 'smile'} extra={null} front={<g>{falling}</g>} />;
};

// =====================================================================================================
// 9 · 769-842 · Los hackers argentinos: casas de noche y, debajo de la calle, el «underground»
// =====================================================================================================
const NODES9 = [
  {x: 150, y: 1500},
  {x: 540, y: 1650},
  {x: 930, y: 1500},
  {x: 330, y: 1950},
  {x: 760, y: 1960},
];
export const target9 = () => ({x: NODES9[1].x, y: NODES9[1].y - 90});
const FX9: CamFx = {
  start: 769,
  keys: [
    {f: 769, x: 540, y: 700, z: 0.95},
    {f: 771, x: 540, y: 760, z: 1.02, d: 30},
    {f: 806, x: 540, y: 1660, z: 0.85, d: 18, e: 'inout'},
    {f: 826, x: 540, y: 1600, z: 1.1, d: 16},
  ],
  punches: [{f: 812, a: 0.1}],
  push: 0.0008,
};
export const Scene9: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX9, f));
  const links: [number, number][] = [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 1],
    [1, 4],
    [4, 2],
  ];
  const houses = [150, 540, 930];
  return (
    <g>
      <ScreenRect fill="#0A1230" />
      <Layer cam={cam} p={0.5}>
        {Array.from({length: 26}).map((_, i) => (
          <circle key={i} cx={-200 + rand(i, 12) * 1500} cy={-300 + rand(i, 13) * 900} r={3 + rand(i, 14) * 3} fill={WHITE} opacity={0.6} />
        ))}
        <circle cx={880} cy={260} r={80} fill="#FFF6C8" />
      </Layer>
      <Layer cam={cam} p={1}>
        {houses.map((hx, i) => (
          <House key={i} x={hx} y={1060} s={0.85} f={f + i * 7} />
        ))}
        <rect x={-800} y={1060} width={2700} height={40} fill="#3A3F4B" stroke={INK} strokeWidth={8} />
        <rect x={-800} y={1100} width={2700} height={1600} fill="#2A1C14" />
        {Array.from({length: 40}).map((_, i) => (
          <circle key={i} cx={-300 + rand(i, 15) * 1700} cy={1150 + rand(i, 16) * 1100} r={6 + rand(i, 17) * 14} fill="#3A2A1E" />
        ))}
        {houses.map((hx, i) => (
          <LightPath key={'d' + i} d={`M${hx - 60},1060 L${hx - 60},1200 L${NODES9[i].x},${NODES9[i].y - 180}`} prog={smoother((f - 790) / 20)} color={GREEN} w={8} />
        ))}
        {links.map(([a, b], i) => (
          <LightPath key={i} d={`M${NODES9[a].x},${NODES9[a].y} L${NODES9[b].x},${NODES9[b].y}`} prog={smoother((f - 800 - i * 3) / 14)} color={GREEN} w={10} />
        ))}
        {NODES9.map((n, i) => (
          <g key={i}>
            <rect x={n.x - 150} y={n.y - 190} width={300} height={250} rx={30} fill="#130E0A" stroke={GREEN} strokeWidth={6} opacity={0.95} />
            <CRT x={n.x + 50} y={n.y - 50} s={0.32} f={f + i * 13} id={`n9${i}`} seed={i + 2} glow={0.6} />
            <Person x={n.x - 60} y={n.y + 30} s={0.5} outfit="hoodie" hair={i === 1 ? 'julio' : 'none'} back={false} face="smile" tint={GREEN} pose={{la: [50, 50], ra: [60, 40], ll: [6, 0], rl: [6, 0]}} />
          </g>
        ))}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 10 · 842-899 · Su apodo: «El Gritón», firma luminosa en la pantalla
// =====================================================================================================
export const source10 = {x: 540, y: 760};
const FX10: CamFx = {
  start: 842,
  keys: [
    {f: 842, x: 540, y: 900, z: 1.0},
    {f: 844, x: 540, y: 860, z: 1.12, d: 30},
    {f: 874, x: 540, y: 800, z: 1.12, d: 10, e: 'out'},
  ],
  punches: [{f: 874, a: 0.16}],
  push: 0.0012,
};
export const Scene10: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX10, f));
  const rev = smoother((f - 862) / 26);
  return (
    <g>
      <ScreenRect fill={SCR} />
      <Layer cam={cam} p={0.6}>
        <GreenText x={-100} y={-100} w={1300} h={2200} f={f} seed={4} lh={34} speed={1.2} o={0.22} cursor={false} />
      </Layer>
      <Layer cam={cam} p={1}>
        <defs>
          <filter id="glow10" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation={16} />
          </filter>
        </defs>
        <g transform="translate(540 790) rotate(-7) skewX(-12)">
          <clipPath id="rev10">
            <rect x={-500} y={-200} width={rev * 1000} height={320} />
          </clipPath>
          <g clipPath="url(#rev10)">
            <text x={0} y={0} textAnchor="middle" fontFamily="Club" fontSize={124} fill={GREEN} filter="url(#glow10)" opacity={0.9}>
              EL GRITÓN
            </text>
            <text x={0} y={0} textAnchor="middle" fontFamily="Club" fontSize={124} fill={WHITE} stroke={GREEN} strokeWidth={10} paintOrder="stroke">
              EL GRITÓN
            </text>
            <path d="M-400,50 Q-100,100 400,30" fill="none" stroke={GREEN} strokeWidth={12} strokeLinecap="round" />
          </g>
          {rev > 0 && rev < 1 && <circle cx={-500 + rev * 1000} cy={-40} r={22} fill={WHITE} stroke={GREEN} strokeWidth={8} />}
        </g>
      </Layer>
      {Array.from({length: 40}).map((_, i) => (
        <rect key={i} x={0} y={i * 48} width={1080} height={10} fill="#000" opacity={0.16} />
      ))}
    </g>
  );
};

export const unused1 = {bump, track, YEL2, NIGHT, AFRICA, Plane, SIT, Orb, CRT};
