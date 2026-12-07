// Escenas 16-27: las seis esposas (cartas que se dan vuelta) y el truco para recordarlas.
import React from 'react';
import {Cam, CamFx, Layer, camera, clamp, lerp, smoother} from './cam';
import {INK, WHITE, YEL, YEL2} from './draw';
import {SceneProps, ScreenRect, back, blinkAt} from './common';
import {reachP} from './rig';
import {Sparkle} from './art';
import {GOLD} from './person';
import {
  Baby,
  Candle,
  Card,
  CrownObj,
  DarkTower,
  FallenCrown,
  GlamFace,
  HALL_FLOOR,
  Hall,
  King,
  Letter,
  PortraitFrame,
  ROYAL,
  ROYAL2,
  Raven,
  SunIcon,
  TornPaper,
  WIFE,
  Wife,
  pose,
  slow,
} from './tudor';

// fondo de las cartas: terciopelo real con rayos dorados
const CardBg: React.FC<{cam: Cam; f: number; c?: string}> = ({cam, f, c = ROYAL2}) => (
  <g>
    <ScreenRect fill={c} />
    <Layer cam={cam} p={0.3}>
      <g transform={`translate(540 900) rotate(${f * 0.3})`} opacity={0.18}>
        {Array.from({length: 16}).map((_, i) => (
          <path key={i} d="M0,0 L-140,-1700 L140,-1700 Z" fill={GOLD} transform={`rotate(${(i * 360) / 16})`} />
        ))}
      </g>
    </Layer>
    <Layer cam={cam} p={0.6}>
      {Array.from({length: 24}).map((_, i) => (
        <circle key={i} cx={-200 + (i % 6) * 300 + ((Math.floor(i / 6) % 2) * 150)} cy={200 + Math.floor(i / 6) * 450} r={10} fill={GOLD} opacity={0.35} />
      ))}
    </Layer>
  </g>
);

export const CARD = {x: 540, y: 900};
const CAMC = {x: 540, y: 1150, z: 1.0};
const flipAt = (f: number, a: number) => smoother(clamp((f - a) / 9));

// =====================================================================================================
// 16 · 1314-1399 · carta de Ana Bolena (verde) con una hija: Isabel
// =====================================================================================================
const FX16: CamFx = {
  start: 1314,
  keys: [
    {f: 1314, ...CAMC, z: 1.05},
    {f: 1315, x: 540, y: 1120, z: 1.12, d: 70},
  ],
  punches: [{f: 1333, a: 0.08}, {f: 1354, a: 0.1}, {f: 1375, a: 0.12}],
  push: 0.0005,
};
const AnaBaby: React.FC<{f: number; face?: 'smile' | 'happy' | 'sad'}> = ({f, face = 'smile'}) => {
  const P = {x: 0, y: 400, s: 1.45};
  const b = {x: 20, y: P.y - 190 * P.s};
  return (
    <g>
      <Wife n={1} x={P.x} y={P.y} s={P.s} face={face} pose={pose({la: reachP(P.x, P.y, P.s, -1, b.x - 50, b.y + 10, 1), ra: reachP(P.x, P.y, P.s, 1, b.x + 50, b.y + 10, 1)})} blink={blinkAt(f, 17)} />
      <Baby x={b.x} y={b.y} s={0.85} rot={-6} />
    </g>
  );
};
export const Scene16: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX16, f));
  const fl = flipAt(f, 1322);
  return (
    <g>
      <CardBg cam={cam} f={f} />
      <Layer cam={cam} p={1}>
        <Card x={CARD.x} y={CARD.y} flip={fl} color={WIFE[1]}>
          <AnaBaby f={f} />
          {f >= 1375 && [0, 1, 2].map((i) => <Sparkle key={i} x={-160 + i * 160} y={-260 + 20 * Math.sin(f * 0.2 + i)} s={0.6} />)}
        </Card>
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 17 · 1399-1469 · «y eso no le gustó nada»: el rey le da la espalda
// =====================================================================================================
const FX17: CamFx = {
  start: 1399,
  keys: [
    {f: 1399, x: 540, y: 1360, z: 1.3},
    {f: 1400, x: 600, y: 1340, z: 1.22, d: 40},
    {f: 1433, x: 520, y: 1320, z: 1.45, d: 10, e: 'out'},
  ],
  punches: [{f: 1433, a: 0.1}],
  push: 0.0005,
};
export const Scene17: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX17, f));
  const turn = f >= 1428;
  const A = {x: 380, y: HALL_FLOOR + 80, s: 1.3};
  const K = {x: 780 + (turn ? (f - 1428) * 3 : 0), y: HALL_FLOOR + 80, s: 1.3};
  const b = {x: A.x + 20, y: A.y - 190 * A.s};
  return (
    <Hall cam={cam} f={f}>
      <Wife n={1} x={A.x} y={A.y} s={A.s} face={turn ? 'sad' : 'smile'} pose={pose({la: reachP(A.x, A.y, A.s, -1, b.x - 50, b.y + 10, 1), ra: reachP(A.x, A.y, A.s, 1, b.x + 50, b.y + 10, 1)})} blink={blinkAt(f, 18)} />
      <Baby x={b.x} y={b.y} s={0.9} rot={-6} />
      <King x={K.x} y={K.y} s={K.s} age="mid" flip={!turn} back={turn} face="frown" blink={blinkAt(f, 19)} />
      {turn && (
        <g transform={`translate(${K.x + 80} ${K.y - 430 * K.s})`}>
          <path d="M-20,-40 L20,-40 L-20,0 L20,0" stroke={INK} strokeWidth={10} fill="none" strokeLinejoin="round" opacity={0.8} />
        </g>
      )}
    </Hall>
  );
};

// =====================================================================================================
// 18 · 1469-1573 · condenada (1536): la torre oscura y el cuervo, en cámara lenta
// =====================================================================================================
const WIN = {x: 540, y: 1135};
export const target18 = (_f: number) => WIN;
const towerFx = (a: number): CamFx => ({
  start: a,
  keys: [
    {f: a, x: 560, y: 1080, z: 1.0},
    {f: a + 1, x: 580, y: 1130, z: 1.25, d: 80, e: 'inout'},
  ],
  punches: [{f: a + 8, a: 0.06}],
  push: 0.0006,
  drift: 6,
});
const TowerScene: React.FC<{f: number; mod: SceneProps['mod']; a: number; b: number; caw: number}> = ({f, mod, a, b, caw}) => {
  // cámara lenta: la acción va al 35 % durante el plano
  const g = slow(f, a + 4, b, 0.35);
  const cam = mod(camera(towerFx(a), g));
  const fly = clamp((g - caw) / 30);
  return (
    <DarkTower cam={cam} f={g}>
      <Raven x={720 + fly * 400} y={740 - 70 * fly - 4 * Math.sin(g * 0.3) * fly} s={1.6} f={g * (fly > 0 ? 3 : 0.4)} />
      {g >= caw && g < caw + 10 && (
        <g transform="translate(820 620)" opacity={1 - (g - caw) / 10}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${20 + i * 20},${-20 - i * 20} q20,-10 30,-30`} stroke={WHITE} strokeWidth={8} fill="none" strokeLinecap="round" />
          ))}
        </g>
      )}
      <rect x={-1000} y={-1000} width={3000} height={4000} fill="#000" opacity={0.15 + 0.1 * Math.sin(g * 0.05)} />
    </DarkTower>
  );
};
export const Scene18: React.FC<SceneProps> = ({f, mod}) => <TowerScene f={f} mod={mod} a={1469} b={1573} caw={1490} />;

// =====================================================================================================
// 19 · 1573-1681 · Juana Seymour (celeste): por fin, un varón
// =====================================================================================================
const JuanaCard: React.FC<{f: number; face?: 'smile' | 'happy'}> = ({f, face = 'happy'}) => {
  const P = {x: 0, y: 400, s: 1.45};
  const b = {x: 20, y: P.y - 190 * P.s};
  return (
    <g>
      <Wife n={2} x={P.x} y={P.y} s={P.s} face={face} pose={pose({la: reachP(P.x, P.y, P.s, -1, b.x - 50, b.y + 10, 1), ra: reachP(P.x, P.y, P.s, 1, b.x + 50, b.y + 10, 1)})} blink={blinkAt(f, 20)} />
      <Baby x={b.x} y={b.y} s={0.85} rot={-6} boy />
    </g>
  );
};
const FX19: CamFx = {
  start: 1573,
  keys: [
    {f: 1573, ...CAMC, z: 1.05},
    {f: 1574, x: 540, y: 1130, z: 1.1, d: 60},
    {f: 1666, x: 540, y: 1100, z: 1.3, d: 8, e: 'out'},
  ],
  punches: [{f: 1610, a: 0.08}, {f: 1669, a: 0.14}],
  push: 0.0005,
};
export const Scene19: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX19, f));
  const fl = flipAt(f, 1584);
  const c = f >= 1666 ? back((f - 1666) / 8, 2.4) : 0;
  return (
    <g>
      <CardBg cam={cam} f={f} />
      <Layer cam={cam} p={1}>
        <Card x={CARD.x} y={CARD.y} flip={fl} color={WIFE[2]}>
          <JuanaCard f={f} />
          {c > 0 && <CrownObj x={20} y={60} s={0.35 * c} glint={1} f={f} />}
        </Card>
        {c > 0 && [0, 1, 2, 3].map((i) => <Sparkle key={i} x={300 + i * 160} y={500 + 30 * Math.sin(f * 0.2 + i)} s={0.7} />)}
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 20 · 1681-1759 · murió después del parto: la vela se apaga y la carta se vuelve gris
// =====================================================================================================
const CARD20 = {x: 430, y: 900};
const CANDLE = {x: 880, y: 1080};
export const target20 = (_f: number) => ({x: 540, y: 900});
const FX20: CamFx = {
  start: 1681,
  keys: [
    {f: 1681, x: 540, y: 1100, z: 1.3},
    {f: 1682, x: 700, y: 1000, z: 1.5, d: 12, e: 'out'},
    {f: 1700, x: 540, y: 1130, z: 1.0, d: 40, e: 'inout'},
  ],
  punches: [{f: 1694, a: 0.08}],
  push: 0.0004,
};
export const Scene20: React.FC<SceneProps> = ({f, mod}) => {
  const g = slow(f, 1684, 1700, 0.4);
  const cam = mod(camera(FX20, g));
  const out = clamp((f - 1693) / 6);
  const gray = clamp((f - 1698) / 16);
  return (
    <g>
      <CardBg cam={cam} f={f} c={lerp(0, 1, gray) > 0.5 ? '#2A1A1A' : ROYAL2} />
      <Layer cam={cam} p={1}>
        <Card x={CARD20.x} y={CARD20.y} s={0.9} flip={1} color={WIFE[2]} gray={gray}>
          <JuanaCard f={f} face="smile" />
        </Card>
        <Candle x={CANDLE.x} y={CANDLE.y} s={0.9} f={f} out={out} />
      </Layer>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#000" opacity={0.3 * gray} />
    </g>
  );
};

// =====================================================================================================
// 21 · 1759-1904 · Ana de Cleves (violeta): el retrato demasiado favorecedor
// =====================================================================================================
const PORT = {x: 540, y: 880};
export const source21 = {x: PORT.x, y: PORT.y - 60};
const FX21: CamFx = {
  start: 1759,
  keys: [
    {f: 1759, x: 540, y: 1000, z: 1.6},
    {f: 1760, x: 540, y: 1050, z: 1.3, d: 60, e: 'inout'},
    {f: 1838, x: 540, y: 840, z: 2.0, d: 6, e: 'out'},
    {f: 1866, x: 540, y: 1000, z: 1.4, d: 8, e: 'out'},
  ],
  punches: [{f: 1786, a: 0.08}, {f: 1840, a: 0.14}, {f: 1868, a: 0.14}],
  push: 0.0005,
};
const Wall: React.FC<{cam: Cam; f: number; children?: React.ReactNode}> = ({cam, f, children}) => (
  <Hall cam={cam} f={f} fire={false}>
    {children}
  </Hall>
);
const Portrait: React.FC<{f: number; x?: number; y?: number; s?: number}> = ({f, x = PORT.x, y = PORT.y, s = 1}) => (
  <PortraitFrame x={x} y={y} s={s} id={`port${Math.round(x)}`}>
    <rect x={-170} y={-240} width={340} height={480} fill="#F3D9E8" />
    <GlamFace x={0} y={380} s={1.1} f={f} />
  </PortraitFrame>
);
export const Scene21: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX21, f));
  const glow = f >= 1866 ? 0.5 + 0.5 * Math.sin(f * 0.4) : 0;
  return (
    <Wall cam={cam} f={f}>
      <circle cx={PORT.x} cy={PORT.y} r={380} fill={YEL2} opacity={0.25 + 0.25 * glow} />
      <Portrait f={f} />
      {f >= 1866 && [0, 1, 2, 3, 4].map((i) => <Sparkle key={i} x={PORT.x - 300 + i * 150} y={PORT.y - 340 + 40 * Math.sin(f * 0.25 + i)} s={0.7} />)}
    </Wall>
  );
};

// =====================================================================================================
// 22 · 1904-2044 · en persona no le gustó; anuló el casamiento a los seis meses
// =====================================================================================================
const P22 = {x: 290, y: 940, s: 0.8};
const A22 = {x: 630, y: HALL_FLOOR + 80, s: 1.25};
const K22 = {x: 900, y: HALL_FLOOR + 80, s: 1.25};
export const target22 = (_f: number) => ({x: A22.x, y: A22.y - 296 * A22.s});
const FX22: CamFx = {
  start: 1904,
  keys: [
    {f: 1904, x: 460, y: 1250, z: 1.15},
    {f: 1905, x: 470, y: 1250, z: 1.2, d: 18},
    {f: 1925, x: 560, y: 1240, z: 1.3, d: 6, e: 'out'},
    {f: 1949, x: 820, y: 1230, z: 1.45, d: 8, e: 'out'},
    {f: 1972, x: 760, y: 1250, z: 1.3, d: 8, e: 'out'},
    {f: 2006, x: 660, y: 1250, z: 1.2, d: 14},
  ],
  punches: [{f: 1925, a: 0.12}, {f: 1951, a: 0.12}, {f: 1974, a: 0.1}, {f: 2008, a: 0.08}],
  shakes: [{f: 1974, a: 14}],
  push: 0.0004,
};
export const Scene22: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX22, f));
  const dis = f >= 1949;
  const torn = smoother(clamp((f - 1972) / 8));
  const doc = {x: K22.x - 150, y: K22.y - 220 * K22.s};
  const marks = f >= 2006 ? Math.min(6, Math.floor((f - 2006) / 4) + 1) : 0;
  return (
    <Wall cam={cam} f={f}>
      <Portrait f={f} x={P22.x} y={P22.y} s={P22.s} />
      <Wife n={3} x={A22.x} y={A22.y} s={A22.s} face={f >= 1960 ? 'frown' : 'smile'} blink={blinkAt(f, 21)} />
      <King
        x={K22.x}
        y={K22.y}
        s={K22.s}
        age="mid"
        flip
        face={dis ? (f >= 1972 ? 'frown' : 'sad') : 'happy'}
        pose={pose({la: reachP(K22.x, K22.y, K22.s, -1, doc.x - 40, doc.y, 1, true), ra: reachP(K22.x, K22.y, K22.s, 1, doc.x + 40, doc.y, 1, true)})}
        blink={blinkAt(f, 22)}
      />
      {dis && f < 1972 && (
        <g transform={`translate(${K22.x + 50} ${K22.y - 340 * K22.s})`}>
          <path d="M0,0 Q-14,26 0,36 Q14,26 0,0 Z" fill="#7EC8E3" stroke={INK} strokeWidth={5} />
        </g>
      )}
      <Letter x={doc.x} y={doc.y} s={0.32} torn={torn} seal />
      {marks > 0 && (
        <g transform={`translate(${A22.x - 240} 760)`}>
          {Array.from({length: marks}).map((_, i) => (
            <circle key={i} cx={i * 80} cy={0} r={26} fill={i === marks - 1 ? YEL : WHITE} stroke={INK} strokeWidth={8} />
          ))}
        </g>
      )}
    </Wall>
  );
};

// =====================================================================================================
// 23 · 2044-2101 · Catalina Howard (rosa)
// =====================================================================================================
const FX23: CamFx = {
  start: 2044,
  keys: [
    {f: 2044, ...CAMC, z: 1.05},
    {f: 2045, x: 540, y: 1120, z: 1.15, d: 50},
  ],
  punches: [{f: 2068, a: 0.1}, {f: 2101 - 6, a: 0.06}],
  push: 0.0005,
};
export const Scene23: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX23, f));
  const fl = flipAt(f, 2052);
  return (
    <g>
      <CardBg cam={cam} f={f} />
      <Layer cam={cam} p={1}>
        <Card x={CARD.x} y={CARD.y} flip={fl} color={WIFE[4]}>
          <Wife n={4} x={0} y={400} s={1.45} face="happy" pose={pose({la: [150, -20], ra: [30, 40]})} blink={blinkAt(f, 23)} />
          {[0, 1].map((i) => (
            <path key={i} d="M0,0 C-20,-20 -40,0 0,30 C40,0 20,-20 0,0 Z" transform={`translate(${-150 + i * 300} ${-200 + 10 * Math.sin(f * 0.2 + i)}) scale(1.4)`} fill="#F48FB1" stroke={INK} strokeWidth={4} />
          ))}
        </Card>
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 24 · 2101-2164 · también condenada: otra vez la torre
// =====================================================================================================
export const target24 = (_f: number) => WIN;
export const Scene24: React.FC<SceneProps> = ({f, mod}) => <TowerScene f={f} mod={mod} a={2101} b={2164} caw={2118} />;

// =====================================================================================================
// 25 · 2164-2269 · Catalina Parr (naranja) cuida al rey viejo con bastón: sobrevivió
// =====================================================================================================
const FX25: CamFx = {
  start: 2164,
  keys: [
    {f: 2164, ...CAMC, z: 1.05},
    {f: 2165, x: 540, y: 1130, z: 1.1, d: 60},
    {f: 2210, x: 540, y: 1100, z: 1.25, d: 10, e: 'out'},
  ],
  punches: [{f: 2191, a: 0.08}, {f: 2212, a: 0.12}, {f: 2249, a: 0.08}],
  push: 0.0005,
};
export const Scene25: React.FC<SceneProps> = ({f, mod}) => {
  const cam = mod(camera(FX25, f));
  const fl = flipAt(f, 2174);
  const K = {x: -120, y: 400, s: 1.15};
  const P = {x: 150, y: 400, s: 1.2};
  const arm = {x: K.x + 40, y: K.y - 200 * K.s};
  const sun = f >= 2210 ? back((f - 2210) / 8, 2.2) : 0;
  return (
    <g>
      <CardBg cam={cam} f={f} />
      <Layer cam={cam} p={1}>
        <Card x={CARD.x} y={CARD.y} flip={fl} color={WIFE[5]}>
          {sun > 0 && <SunIcon x={160} y={-250} s={0.9 * sun} f={f} />}
          <King x={K.x} y={K.y} s={K.s} age="old" face="sad" pose={pose({ra: [30, 20], tilt: 4 * Math.sin(f * 0.1)})} blink={blinkAt(f, 24)} />
          <Wife n={5} x={P.x} y={P.y} s={P.s} flip face="smile" pose={pose({ra: reachP(P.x, P.y, P.s, 1, arm.x, arm.y, 1, true)})} blink={blinkAt(f, 25)} />
        </Card>
      </Layer>
    </g>
  );
};

// =====================================================================================================
// 26-27 · las seis en fila y el truco: divorciada, decapitada, muerta, divorciada, decapitada, sobreviviente
// =====================================================================================================
const ROW = (i: number) => ({x: 100 + i * 330, y: 1500, s: 1.05});
const ICON_F = [2351, 2381, 2411, 2437, 2464, 2494];
const Gallery: React.FC<{cam: Cam; f: number; icons: boolean}> = ({cam, f, icons}) => (
  <g>
    <ScreenRect fill={YEL} />
    <Layer cam={cam} p={0.3}>
      <g opacity={0.12} fill={INK}>
        {Array.from({length: 60}).map((_, i) => (
          <circle key={i} cx={-500 + (i % 12) * 220} cy={200 + Math.floor(i / 12) * 300} r={9} />
        ))}
      </g>
    </Layer>
    <Layer cam={cam} p={1}>
      <rect x={-1200} y={1500} width={4200} height={1200} fill="#F2B800" />
      <line x1={-1200} y1={1500} x2={3000} y2={1500} stroke={INK} strokeWidth={10} />
      {WIFE.map((c, i) => {
        const P = ROW(i);
        const on = icons && f >= ICON_F[i] - 1;
        const k = on ? back((f - ICON_F[i] + 1) / 7, 2.6) : 0;
        const ic = {x: P.x, y: P.y - 296 * P.s - 230};
        const sad = on && (i === 1 || i === 2 || i === 4);
        return (
          <g key={i}>
            <rect x={P.x - 140} y={P.y - 520} width={280} height={540} rx={30} fill={c} opacity={0.25} />
            <Wife n={i} x={P.x} y={P.y} s={P.s} face={on ? (i === 5 ? 'happy' : sad ? 'sad' : 'frown') : 'smile'} blink={blinkAt(f, 30 + i)} />
            {k > 0 && (
              <g transform={`translate(${ic.x} ${ic.y}) scale(${k})`}>
                <circle r={110} fill={WHITE} stroke={INK} strokeWidth={10} />
                {i === 0 || i === 3 ? <TornPaper x={0} y={0} s={1.2} /> : i === 1 || i === 4 ? <FallenCrown x={0} y={10} s={0.9} /> : i === 2 ? <Candle x={0} y={70} s={0.5} f={f} out={1} /> : <SunIcon x={0} y={0} s={0.85} f={f} />}
              </g>
            )}
          </g>
        );
      })}
    </Layer>
  </g>
);
const FX26: CamFx = {
  start: 2269,
  keys: [
    {f: 2269, x: 380, y: 1460, z: 1.0},
    {f: 2270, x: 1400, y: 1470, z: 0.98, d: 80, e: 'inout'},
  ],
  punches: [{f: 2301, a: 0.06}, {f: 2318, a: 0.08}],
  push: 0.0004,
};
export const Scene26: React.FC<SceneProps> = ({f, mod}) => <Gallery cam={mod(camera(FX26, f))} f={f} icons={false} />;

const camAt = (i: number) => {
  const P = ROW(i);
  return {x: P.x, y: P.y - 296 * P.s + 310 / 1.15 - 40, z: 1.15};
};
const FX27: CamFx = {
  start: 2351,
  keys: [
    {f: 2351, ...camAt(0)},
    ...ICON_F.slice(1).map((a, i) => ({f: a - 6, ...camAt(i + 1), d: 6, e: 'out' as const})),
    {f: 2506, x: 1000, y: 1500, z: 0.9, d: 10, e: 'inout' as const},
  ],
  punches: ICON_F.map((a) => ({f: a, a: 0.12})),
  push: 0.0003,
};
export const Scene27: React.FC<SceneProps> = ({f, mod}) => <Gallery cam={mod(camera(FX27, f))} f={f} icons />;

export const unused2 = {lerp, HALL_FLOOR, ROYAL, GOLD};
