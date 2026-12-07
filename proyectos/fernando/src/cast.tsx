// Personajes, fondos y mundos compartidos del short de Fernando.
import React from 'react';
import {Cam, Layer, clamp, rand} from './cam';
import {INK, WHITE, YEL, Pose, POSE_STAND} from './draw';
import {Person, PFace} from './person';
import {ScreenRect} from './common';
import {reachP, handAtP} from './rig';
import {Sun} from './cuba';
import {Bandoneon, DUSK, Flowers, Guitar, Lamp, ORANGE, ORANGE2, OldFacades, SEPIA, Statue, Tree, LAMP, NIGHT, NIGHT2} from './perro';

export type P = {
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

// ---------------------------------------------------------------- gente de los 50
const WARM = ['#E8D5B0', '#C9774A', '#7A8FA8', '#F3EBD3', '#9C6B4A', '#6B7F5A', '#D9A066'];
const HAIRS = ['slick', 'bob', 'gray', 'julio', 'young', 'bob', 'slick'] as const;
export const Folk: React.FC<P & {k?: number}> = ({k = 0, ...p}) => (
  <Person outfit={k % 3 === 0 ? 'suit' : 'shirt'} color={WARM[k % WARM.length]} hair={HAIRS[k % HAIRS.length]} mustache={k % 5 === 2} glasses={k % 7 === 4} {...p} />
);
export const Waiter: React.FC<P> = (p) => <Person outfit="shirt" color={WHITE} hair="slick" mustache {...p} />;
export const Vet: React.FC<P> = (p) => <Person outfit="coat" hair="gray" glasses {...p} />;
export const Mocker: React.FC<P> = (p) => <Person outfit="suit" color="#7A5A3A" hair="slick" mustache {...p} />;
export const Politician: React.FC<P> = (p) => <Person outfit="suit" color="#4A4E5A" hair="gray" mustache glasses {...p} />;
export const Artist: React.FC<P> = (p) => <Person outfit="shirt" color="#E8D5B0" hair="julio" paint {...p} />;
export const Kid: React.FC<P & {k?: number}> = ({k = 0, ...p}) => <Person outfit="shirt" color={['#FFD21F', '#9FD3FF', '#F28B9B'][k % 3]} hair={(['young', 'bob', 'julio'] as const)[k % 3]} {...p} />;

// guitarrista (de pie o sentado sin piernas); strum = fase del rasgueo
export const Guitarist: React.FC<P & {strum?: number; color?: string; sour?: boolean}> = ({x, y, s = 1, strum = 0, color = '#2B2F3A', face = 'smile', flip, ...p}) => {
  const d = flip ? -1 : 1;
  const gx = x + d * 6 * s;
  const gy = y - 150 * s;
  const strumY = gy + Math.sin(strum) * 14 * s;
  const neck = {x: x + d * 118 * s, y: y - 214 * s};
  const la = reachP(x, y, s, -1, gx - d * 4 * s, strumY, 1, flip);
  const ra = reachP(x, y, s, 1, neck.x, neck.y, 1, flip);
  const ps = pose({la, ra});
  const h1 = handAtP(x, y, s, -1, la, flip);
  const h2 = handAtP(x, y, s, 1, ra, flip);
  return (
    <g>
      <Person outfit="suit" color={color} hair="slick" mustache x={x} y={y} s={s} pose={ps} face={face} flip={flip} {...p} />
      <g transform={flip ? `translate(${gx} 0) scale(-1 1) translate(${-gx} 0)` : undefined}>
        <Guitar x={gx} y={gy} s={0.5 * s} rot={-28} strum={Math.abs(Math.sin(strum))} />
      </g>
      <circle cx={h1.x} cy={h1.y} r={13 * s} fill={WHITE} stroke={INK} strokeWidth={7 * s} />
      <circle cx={h2.x} cy={h2.y} r={13 * s} fill={WHITE} stroke={INK} strokeWidth={7 * s} />
    </g>
  );
};

// bandoneonista
export const Bandoneonist: React.FC<P & {breath?: number}> = ({x, y, s = 1, breath = 0.5, face = 'happy', ...p}) => {
  const by = y - 160 * s;
  const w = (50 + 60 * breath + 23) * 0.55 * s;
  const la = reachP(x, y, s, -1, x - w, by, 1);
  const ra = reachP(x, y, s, 1, x + w, by, 1);
  return (
    <g>
      <Person outfit="suit" color="#3B2F2A" hair="gray" x={x} y={y} s={s} pose={pose({la, ra})} face={face} {...p} />
      <Bandoneon x={x} y={by} s={0.55 * s} open={breath} />
    </g>
  );
};

// ---------------------------------------------------------------- cielos
export type Mood = 'day' | 'sunset' | 'dusk' | 'night';
export const SKIES: Record<Mood, [string, string]> = {
  day: ['#FFE3A8', '#FFF3D6'],
  sunset: ['#FF9E5A', '#FFD08A'],
  dusk: ['#5A3A5E', '#E07A4A'],
  night: [NIGHT, NIGHT2],
};
export const Sky: React.FC<{cam: Cam; mood: Mood; sun?: boolean}> = ({cam, mood, sun = true}) => {
  const [a, b] = SKIES[mood];
  return (
    <g>
      <ScreenRect fill={a} />
      <Layer cam={cam} p={0.1}>
        <rect x={-800} y={700} width={2700} height={900} fill={b} opacity={0.8} />
        {mood !== 'night' && sun && <Sun x={mood === 'day' ? 840 : 560} y={mood === 'day' ? 360 : 980} r={mood === 'day' ? 110 : 170} color={mood === 'day' ? '#FFF0B3' : ORANGE2} />}
        {mood === 'night' &&
          Array.from({length: 30}).map((_, i) => <circle key={i} cx={rand(i, 1) * 1400 - 160} cy={rand(i, 2) * 900} r={2 + rand(i, 3) * 3} fill={WHITE} opacity={0.6} />)}
        {mood !== 'night' &&
          [0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${120 + i * 420} ${260 + (i % 2) * 160})`} opacity={0.75}>
              <ellipse cx={0} cy={0} rx={120} ry={34} fill={mood === 'day' ? WHITE : '#FFC9A0'} />
              <ellipse cx={50} cy={-20} rx={70} ry={34} fill={mood === 'day' ? WHITE : '#FFC9A0'} />
            </g>
          ))}
      </Layer>
    </g>
  );
};

// ---------------------------------------------------------------- calle de Resistencia (vereda, faroles, fachadas)
export const STREET_Y = 1380; // línea de la vereda
export const Street: React.FC<{cam: Cam; f: number; mood: Mood; scroll?: number; children?: React.ReactNode; fore?: React.ReactNode; lamps?: boolean; facades?: React.ReactNode}> = ({
  cam,
  f,
  mood,
  scroll = 0,
  children,
  fore,
  lamps = true,
  facades,
}) => {
  const night = mood === 'night';
  return (
    <g>
      <Sky cam={cam} mood={mood} />
      <Layer cam={cam} p={0.45}>
        <Scroll off={scroll * 0.45} period={1800}>
          <OldFacades x={-300} y={1250} n={6} seed={4} night={night || mood === 'dusk'} />
        </Scroll>
      </Layer>
      <Layer cam={cam} p={1}>
        {facades}
        <rect x={-1400} y={STREET_Y} width={3900} height={140} fill={night ? '#3A3448' : '#D9C6A0'} stroke={INK} strokeWidth={8} />
        <rect x={-1400} y={STREET_Y + 140} width={3900} height={1000} fill={night ? '#22202E' : mood === 'dusk' ? '#6A4A50' : '#8A7A6A'} stroke={INK} strokeWidth={8} />
        <Scroll off={scroll} period={600}>
          {Array.from({length: 7}).map((_, i) => (
            <rect key={i} x={-1200 + i * 600} y={STREET_Y + 400} width={240} height={16} fill={night ? '#4A4458' : '#E8DCC0'} opacity={0.7} />
          ))}
        </Scroll>
        {lamps && (
          <Scroll off={scroll} period={900}>
            {[0, 1, 2].map((i) => (
              <Lamp key={i} x={-300 + i * 900} y={STREET_Y + 60} s={0.9} on={night || mood === 'dusk' ? 1 : 0} f={f + i * 7} />
            ))}
          </Scroll>
        )}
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

// alguien con un ramo de flores en la mano
export const Mourner: React.FC<{k: number; x: number; y: number; s: number; sad?: boolean; flowers?: boolean; back?: boolean}> = ({k, x, y, s, sad = true, flowers = true, back}) => {
  const fl = k % 2 ? 1 : -1;
  const ra = flowers ? reachP(x, y, s, 1, x + fl * 46 * s, y - 196 * s, 1, fl < 0) : ([12, 8] as [number, number]);
  const h = handAtP(x, y, s, 1, ra, fl < 0);
  return (
    <g>
      <Folk k={k} x={x} y={y} s={s} face={sad ? 'sad' : 'smile'} pose={pose({la: [12, 8], ra})} flip={fl < 0} back={back} />
      {flowers && !back && <Flowers x={h.x} y={h.y + 10 * s} s={0.85 * s} seed={k} rot={fl * 8} />}
      {flowers && <circle cx={h.x} cy={h.y} r={13 * s} fill={WHITE} stroke={INK} strokeWidth={7 * s} />}
    </g>
  );
};

// ---------------------------------------------------------------- interior del bar (cálido, madera, botellas)
export const BAR_FLOOR = 1420;
export const BarInside: React.FC<{cam: Cam; f: number; rain?: boolean; children?: React.ReactNode; fore?: React.ReactNode; garland?: boolean}> = ({cam, f, rain = true, children, fore, garland = true}) => (
  <g>
    <ScreenRect fill="#7A4A2A" />
    <Layer cam={cam} p={0.6}>
      <rect x={-900} y={-400} width={2900} height={2000} fill="#C98A52" />
      {Array.from({length: 24}).map((_, i) => (
        <rect key={i} x={-900 + i * 120} y={-400} width={8} height={2000} fill="#B07440" />
      ))}
      <rect x={-900} y={900} width={2900} height={500} fill="#8A5530" stroke={INK} strokeWidth={8} />
      {/* ventana con lluvia */}
      <g>
        <rect x={680} y={300} width={380} height={460} fill={rain ? NIGHT : '#9FD3FF'} stroke={INK} strokeWidth={12} />
        {rain &&
          Array.from({length: 14}).map((_, i) => {
            const yy = 300 + ((rand(i, 1) * 460 + f * 20) % 460);
            const xx = 690 + rand(i, 2) * 360;
            return <line key={i} x1={xx} y1={yy} x2={xx - 8} y2={Math.min(760, yy + 40)} stroke="#BFD7FF" strokeWidth={4} opacity={0.7} />;
          })}
        <path d="M870,300 L870,760 M680,530 L1060,530" stroke={INK} strokeWidth={9} />
      </g>
      {/* estante con botellas */}
      <rect x={-260} y={420} width={760} height={20} fill="#5A3A1E" stroke={INK} strokeWidth={7} />
      <rect x={-260} y={620} width={760} height={20} fill="#5A3A1E" stroke={INK} strokeWidth={7} />
      {Array.from({length: 14}).map((_, i) => {
        const bx = -230 + (i % 7) * 105;
        const by = i < 7 ? 420 : 620;
        const c = ['#3F6B2A', '#8C2F2F', '#D9A066', '#2E3550'][i % 4];
        return (
          <g key={i}>
            <rect x={bx} y={by - 110} width={46} height={110} rx={10} fill={c} stroke={INK} strokeWidth={6} />
            <rect x={bx + 14} y={by - 150} width={18} height={44} fill={c} stroke={INK} strokeWidth={5} />
          </g>
        );
      })}
      {/* cuadro y reloj */}
      <rect x={130} y={120} width={220} height={160} fill="#F2D9A6" stroke={INK} strokeWidth={10} />
      <path d="M150,260 L210,190 L250,230 L290,170 L330,260 Z" fill="#6B7F5A" />
      <circle cx={-120} cy={200} r={70} fill={WHITE} stroke={INK} strokeWidth={10} />
      <path d="M-120,200 L-120,150 M-120,200 L-90,215" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      {garland && <path d="M-600,80 Q-300,160 0,80 Q300,160 600,80 Q900,160 1200,80" stroke="#3F6B2A" strokeWidth={14} fill="none" />}
      {garland &&
        Array.from({length: 12}).map((_, i) => (
          <circle key={i} cx={-560 + i * 150} cy={110 + 20 * Math.abs(Math.sin(i * 1.57))} r={12} fill={['#E8382E', YEL, '#2F7BFF'][i % 3]} stroke={INK} strokeWidth={4} opacity={(Math.floor(f / 8) + i) % 3 ? 1 : 0.4} />
        ))}
      {/* mostrador */}
      <rect x={-700} y={980} width={1300} height={420} fill="#6B3E22" stroke={INK} strokeWidth={10} />
      <rect x={-720} y={960} width={1340} height={40} fill="#4A2A14" stroke={INK} strokeWidth={8} />
      {[-560, -280, 0, 280].map((px, i) => (
        <rect key={i} x={px} y={1040} width={200} height={300} fill="#7A4A2A" stroke={INK} strokeWidth={6} />
      ))}
    </Layer>
    <Layer cam={cam} p={1}>
      <rect x={-900} y={BAR_FLOOR} width={2900} height={1200} fill="#9C6B4A" />
      {Array.from({length: 10}).map((_, i) => (
        <rect key={i} x={-900} y={BAR_FLOOR + i * 90} width={2900} height={6} fill="#7A4A2A" />
      ))}
      <line x1={-900} y1={BAR_FLOOR} x2={2000} y2={BAR_FLOOR} stroke={INK} strokeWidth={10} />
      <rect x={-900} y={BAR_FLOOR} width={2900} height={1200} fill={LAMP} opacity={0.08} />
      {children}
    </Layer>
    {fore && (
      <Layer cam={cam} p={1.3}>
        {fore}
      </Layer>
    )}
  </g>
);

// ---------------------------------------------------------------- la plaza (escena 1, el entierro y el final)
export const PLAZA_Y = 1300; // suelo del fondo de la plaza
export const STATUE = {x: 540, y: 1420, s: 0.8};
// cabeza del perro de bronce (para encuadrar)
export const STATUE_DOG = {x: 550, y: 1170};
const CROWD: [number, number, number][] = [];
for (let r = 0; r < 4; r++)
  for (let c = 0; c < 9; c++) {
    const x = -260 + c * 200 + (r % 2) * 100 + (rand(r * 9 + c, 7) - 0.5) * 60;
    const y = 1340 + r * 170;
    if (Math.abs(x - STATUE.x) < (r >= 1 ? 220 : 170)) continue; // pasillo frente a la estatua
    CROWD.push([x, y, r * 9 + c]);
  }
export const PlazaWorld: React.FC<{
  g: number;
  cam: Cam;
  mood?: Mood;
  statue?: boolean;
  crowd?: number; // 0..1 cuánta gente
  flowers?: boolean;
  musicians?: boolean;
  kids?: React.ReactNode;
  shine?: number;
  sad?: boolean;
  children?: React.ReactNode;
}> = ({g, cam, mood = 'sunset', statue = true, crowd = 1, flowers = true, musicians, kids, shine = 0, sad = true, children}) => (
  <g>
    <Sky cam={cam} mood={mood} />
    <Layer cam={cam} p={0.35}>
      <OldFacades x={-600} y={1240} n={9} seed={2} night={mood === 'dusk'} />
    </Layer>
    <Layer cam={cam} p={0.6}>
      {[-200, 260, 820, 1280].map((tx, i) => (
        <Tree key={i} x={tx} y={1290} s={1.0} f={g} seed={i} />
      ))}
    </Layer>
    <Layer cam={cam} p={1}>
      <rect x={-1400} y={PLAZA_Y} width={3900} height={1300} fill={mood === 'dusk' ? '#B08A6A' : '#E8CFA0'} stroke={INK} strokeWidth={8} />
      {Array.from({length: 12}).map((_, i) => (
        <path key={i} d={`M${-1300 + i * 330},${PLAZA_Y} L${-1600 + i * 400},${PLAZA_Y + 1300}`} stroke={INK} strokeWidth={3} opacity={0.12} />
      ))}
      {[-150, 1230].map((lx, i) => (
        <Lamp key={i} x={lx} y={1420} s={1} on={mood === 'dusk' || mood === 'night' ? 1 : 0} f={g} />
      ))}
      {/* fila de atrás */}
      {crowd > 0 &&
        CROWD.filter(([, y]) => y < STATUE.y).map(([x, y, k]) => (
          <g key={k} opacity={crowd}>
            <Mourner k={k} x={x} y={y} s={0.82} sad={sad} flowers={flowers} />
          </g>
        ))}
      {statue && <Statue x={STATUE.x} y={STATUE.y} s={STATUE.s} f={g} shine={shine} />}
      {flowers && crowd > 0 && [-120, -60, 60, 130, 0].map((dx, i) => <Flowers key={i} x={STATUE.x + dx} y={STATUE.y + 10 + (i % 2) * 14} s={0.9} rot={(i - 2) * 25} seed={i} />)}
      {musicians && (
        <g>
          <Guitarist x={170} y={1620} s={0.9} face="sad" strum={0} />
          <Bandoneonist x={910} y={1620} s={0.9} face="sad" breath={0.3} />
        </g>
      )}
      {crowd > 0 &&
        CROWD.filter(([, y]) => y >= STATUE.y).map(([x, y, k]) => (
          <g key={k} opacity={crowd}>
            <Mourner k={k} x={x} y={y + 160} s={0.95} sad={sad} flowers={flowers} back={k % 3 === 0} />
          </g>
        ))}
      {kids}
      {children}
    </Layer>
  </g>
);

export const unusedCast = {YEL, DUSK, ORANGE, SEPIA, LAMP};
