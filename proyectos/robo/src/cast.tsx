// Personajes y fondos comunes del short del robo.
import React from 'react';
import {Cam, Layer, clamp, rand} from './cam';
import {INK, WHITE, YEL, YEL2, Pose, POSE_STAND} from './draw';
import {Person, PFace} from './person';
import {ScreenRect} from './common';
import {reachP} from './rig';
import {Facades, Palm, Sun, SUNSET2} from './cuba';
import {CREAM, Note, SIREN_B, SIREN_R, sirenOn} from './banco';

type P = {
  x: number;
  y: number;
  s?: number;
  pose?: Pose;
  face?: PFace;
  blink?: boolean;
  talk?: number;
  flip?: boolean;
  look?: number;
  noLegs?: boolean;
  back?: boolean;
};

export const pose = (p: Partial<Pose>): Pose => ({...POSE_STAND, ...p});
// brazos cruzados (enojo)
export const crossed = (x: number, y: number, s: number): Pose => ({
  ...POSE_STAND,
  la: reachP(x, y, s, -1, x + 34 * s, y - 175 * s, 1),
  ra: reachP(x, y, s, 1, x - 34 * s, y - 160 * s, 1),
});

// el negociador: traje gris, anteojos y bigote, muy calmado
export const GRAY = '#8C93A0';
export const Negotiator: React.FC<P> = (p) => <Person outfit="suit" color={GRAY} hair="slick" glasses mustache {...p} />;
// el cerebro: pelo largo atado, manos con pintura
export const Brain: React.FC<P> = (p) => <Person outfit="shirt" color="#3A4466" hair="pony" paint {...p} />;
// otro de la banda
export const Robber: React.FC<P & {k?: number}> = ({k = 0, ...p}) => (
  <Person outfit="suit" color={['#2B2F3A', '#3B2F2A', '#2F3A33'][k % 3]} hair={(['young', 'julio', 'slick'] as const)[k % 3]} {...p} />
);
// policía con casco y chaleco
export const Cop: React.FC<P> = (p) => <Person outfit="vest" riot {...p} />;
// rehenes con ropa de oficina de verano
const SUMMER = ['#FFE0A3', '#BDE8F5', '#F7C6D9', '#D7F0C2', '#FFFFFF', '#E7D4FF'];
const HAIRS = ['bob', 'young', 'bob', 'slick', 'gray', 'julio'] as const;
export const Hostage: React.FC<P & {k?: number}> = ({k = 0, ...p}) => <Person outfit="shirt" color={SUMMER[k % SUMMER.length]} hair={HAIRS[k % HAIRS.length]} {...p} />;
export const Wife: React.FC<P> = (p) => <Person outfit="shirt" color="#F15BB5" hair="bob" {...p} />;
export const OldLady: React.FC<P> = (p) => <Person outfit="shirt" color="#C8B6E2" hair="bun" glasses {...p} />;

// cámara lenta
export const slow = (f: number, a: number, b: number, k = 0.3) => (f < a ? f : f < b ? a + (f - a) * k : a + (b - a) * k + (f - b));

export const Scroll: React.FC<{off: number; period: number; children: React.ReactNode}> = ({off, period, children}) => {
  const o = ((off % period) + period) % period;
  return (
    <g>
      <g transform={`translate(${-o} 0)`}>{children}</g>
      <g transform={`translate(${period - o} 0)`}>{children}</g>
    </g>
  );
};

export const Glare: React.FC<{o: number; c?: string}> = ({o, c = WHITE}) =>
  o > 0.01 ? (
    <g opacity={clamp(o)}>
      <ScreenRect fill={c} />
    </g>
  ) : null;

// cielo de verano
export const SummerSky: React.FC<{cam: Cam}> = ({cam}) => (
  <g>
    <ScreenRect fill="#8FD3FF" />
    <Layer cam={cam} p={0.15}>
      <Sun x={850} y={330} r={120} color={YEL2} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${150 + i * 380} ${200 + (i % 2) * 120})`} opacity={0.9}>
          <ellipse cx={0} cy={0} rx={110} ry={40} fill={WHITE} />
          <ellipse cx={50} cy={-24} rx={70} ry={40} fill={WHITE} />
        </g>
      ))}
    </Layer>
  </g>
);

// avenida con palmeras (fondo de exteriores de día)
export const Avenue: React.FC<{cam: Cam; f: number; scroll?: number; children?: React.ReactNode; fore?: React.ReactNode}> = ({cam, f, scroll = 0, children, fore}) => (
  <g>
    <SummerSky cam={cam} />
    <Layer cam={cam} p={0.4}>
      <Scroll off={scroll * 0.4} period={2700}>
        <Facades x={-300} y={1250} n={9} seed={8} />
      </Scroll>
    </Layer>
    <Layer cam={cam} p={0.7}>
      <Scroll off={scroll * 0.7} period={1400}>
        {[0, 1].map((i) => (
          <Palm key={i} x={150 + i * 700} y={1360} s={0.9} f={f} lean={i ? -6 : 6} />
        ))}
      </Scroll>
    </Layer>
    <Layer cam={cam} p={1}>
      <rect x={-1200} y={1350} width={3600} height={140} fill="#D9D2C0" stroke={INK} strokeWidth={8} />
      <rect x={-1200} y={1490} width={3600} height={900} fill="#5A5E6A" stroke={INK} strokeWidth={8} />
      <Scroll off={scroll} period={400}>
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-800 + i * 400} y={1700} width={200} height={18} fill={WHITE} opacity={0.8} />
        ))}
      </Scroll>
      {children}
    </Layer>
    {fore && (
      <Layer cam={cam} p={1.3}>
        {fore}
      </Layer>
    )}
  </g>
);

// salón del banco por dentro: piso de mármol, mostrador, ventanales con la luz de las sirenas
export const HALL_FLOOR = 1320;
export const HallBg: React.FC<{cam: Cam; f: number; siren?: number; empty?: boolean; children?: React.ReactNode; fore?: React.ReactNode}> = ({cam, f, siren = 1, children, fore}) => {
  const tiles: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = -6; c < 15; c++) tiles.push(<rect key={`${r}_${c}`} x={c * 130} y={HALL_FLOOR + r * 130} width={130} height={130} fill={(r + c) % 2 ? '#E9E4DA' : '#CFC7B8'} />);
  return (
    <g>
      <ScreenRect fill={CREAM} />
      <Layer cam={cam} p={0.6}>
        <rect x={-800} y={-400} width={2700} height={1800} fill={CREAM} />
        {[-260, 300, 860].map((cx, i) => (
          <g key={i}>
            <rect x={cx - 170} y={160} width={340} height={620} fill="#8EC9E6" stroke={INK} strokeWidth={10} />
            <rect x={cx - 170} y={160} width={340} height={620} fill={sirenOn(f, i) ? SIREN_R : SIREN_B} opacity={0.35 * siren} />
            <path d={`M${cx},160 L${cx},780 M${cx - 170},420 L${cx + 170},420`} stroke={INK} strokeWidth={8} />
            <path d={`M${cx - 130},200 L${cx - 60},300`} stroke={WHITE} strokeWidth={10} opacity={0.6} />
          </g>
        ))}
        <rect x={-800} y={860} width={2700} height={40} fill="#C9A061" stroke={INK} strokeWidth={8} />
        {/* mostrador */}
        <rect x={-300} y={900} width={1700} height={420} fill="#7A5A3A" stroke={INK} strokeWidth={10} />
        <rect x={-320} y={880} width={1740} height={40} fill="#5A3E28" stroke={INK} strokeWidth={8} />
        {Array.from({length: 6}).map((_, i) => (
          <rect key={i} x={-240 + i * 280} y={960} width={200} height={300} fill="#8A6A48" stroke={INK} strokeWidth={6} />
        ))}
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={HALL_FLOOR} width={2700} height={1100} fill="#E9E4DA" />
        {tiles}
        <rect x={-800} y={HALL_FLOOR} width={2700} height={1100} fill={sirenOn(f) ? SIREN_R : SIREN_B} opacity={0.06 * siren} />
        <line x1={-800} y1={HALL_FLOOR} x2={1900} y2={HALL_FLOOR} stroke={INK} strokeWidth={10} />
        {children}
      </Layer>
      {fore && (
        <Layer cam={cam} p={1.3}>
          {fore}
        </Layer>
      )}
    </g>
  );
};

// mesa del salón (vista de frente)
export const Table: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 520}) => (
  <g>
    <rect x={x - w / 2} y={y - 26} width={w} height={34} rx={6} fill="#6B4A2A" stroke={INK} strokeWidth={10} />
    <rect x={x - w / 2 + 30} y={y + 8} width={24} height={300} fill="#6B4A2A" stroke={INK} strokeWidth={8} />
    <rect x={x + w / 2 - 54} y={y + 8} width={24} height={300} fill="#6B4A2A" stroke={INK} strokeWidth={8} />
  </g>
);

// mundo de la escena 1 (y del final, para el bucle): la nota sobre la mesa en el banco vacío
export const NOTE0 = {x: 540, y: 1128, s: 0.42, rot: -5};
export const NoteWorld: React.FC<{g: number; cam: Cam}> = ({g, cam}) => (
  <HallBg cam={cam} f={g}>
    {/* sillas vacías */}
    {[160, 920].map((cx, i) => (
      <g key={i} transform={`translate(${cx} ${HALL_FLOOR + 220})`}>
        <rect x={-70} y={-260} width={140} height={150} rx={20} fill="#3A4466" stroke={INK} strokeWidth={9} />
        <rect x={-80} y={-120} width={160} height={40} rx={10} fill="#3A4466" stroke={INK} strokeWidth={9} />
        <path d="M-60,-80 L-70,0 M60,-80 L70,0" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      </g>
    ))}
    <Table x={540} y={1240} w={560} />
    <g transform="translate(640 1214)">
      <rect x={-40} y={-90} width={80} height={90} rx={10} fill="#5A6280" stroke={INK} strokeWidth={7} />
      <path d="M-20,-90 L-30,-150 M10,-90 L20,-160" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M20,-160 L24,-180" stroke={YEL} strokeWidth={8} strokeLinecap="round" />
    </g>
    <Note x={NOTE0.x} y={NOTE0.y} s={NOTE0.s} rot={NOTE0.rot} ink={1} />
    {Array.from({length: 6}).map((_, i) => (
      <circle key={i} cx={(rand(i, 3) * 1080 + g * 0.6) % 1080} cy={400 + rand(i, 4) * 800} r={4} fill={WHITE} opacity={0.5} />
    ))}
  </HallBg>
);

export const unusedCast = {SUNSET2, YEL};
