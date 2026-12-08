// Mundo Tudor: castillo, objetos y personajes del short de Enrique VIII.
import React from 'react';
import {Cam, Layer, clamp, rand} from './cam';
import {INK, WHITE, YEL, YEL2, Pose} from './draw';
import {GOLD, GOLD2, Person, PFace} from './person';
import {ScreenRect} from './common';

export const ROYAL = '#9B1B1B';
export const ROYAL2 = '#6E1010';
export const STONE = '#9A948A';
export const STONE2 = '#7A746B';
export const NAVY = '#1B2440';
export const PARCH = '#F1E2BC';
export const WAX = '#B3261E';
// color de cada esposa (siempre el mismo)
export const WIFE = ['#D62828', '#2E9E5B', '#7EC8E3', '#8E44AD', '#F48FB1', '#F39C12'];
export const WIFE_DARK = ['#8C1414', '#1D6B3C', '#4C98B5', '#5E2A75', '#C45C82', '#B86E00'];

export type CP = {x: number; y: number; s?: number; pose?: Pose; face?: PFace; blink?: boolean; talk?: number; flip?: boolean; look?: number; back?: boolean; noLegs?: boolean};

// ---------------------------------------------------------------- personajes
// Enrique: joven (delgado, gorra con pluma) o viejo (gordo, corona, bastón)
export const King: React.FC<CP & {age?: 'young' | 'mid' | 'old'; crown?: boolean; plumed?: boolean; mitre?: boolean; cane?: boolean}> = ({age = 'mid', crown, plumed, mitre, cane, ...p}) => (
  <Person
    outfit="king"
    hair="ginger"
    beard
    fat={age === 'young' ? 0 : age === 'mid' ? 0.45 : 1}
    crown={crown ?? (age !== 'young' && !plumed)}
    plumed={plumed ?? age === 'young'}
    mitre={mitre}
    cane={cane ?? age === 'old'}
    {...p}
  />
);
export const Wife: React.FC<CP & {n: number; pearls?: boolean}> = ({n, ...p}) => <Person outfit="gown" color={WIFE[n]} hood="#1A1A1A" hair="none" {...p} />;
export const Pope: React.FC<CP> = (p) => <Person outfit="pope" papal hair="none" {...p} />;
export const Isabel: React.FC<CP & {crown?: boolean}> = ({crown, ...p}) => <Person outfit="gown" color="#F7F3EA" hair="redlong" pearls crown={crown} {...p} />;
export const Edward: React.FC<CP> = (p) => <Person outfit="king" hair="ginger" crown fat={0} {...p} />;
export const Courtier: React.FC<CP & {k?: number}> = ({k = 0, ...p}) => (
  <Person outfit={k % 2 ? 'gown' : 'suit'} color={['#3B2F5A', '#7A4A2A', '#2E4A3A', '#5A2A2A'][k % 4]} hood={k % 2 ? '#1A1A1A' : undefined} hair={k % 2 ? 'none' : 'slick'} {...p} />
);

// ---------------------------------------------------------------- salón del castillo (piedra, tapices, chimenea)
export const HALL_FLOOR = 1500;
export const Fire: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => {
      const h = 120 + 30 * Math.sin(f * 0.4 + i * 2);
      return (
        <path
          key={i}
          d={`M${-60 + i * 40},0 Q${-80 + i * 40},${-h * 0.5} ${-40 + i * 40 + 8 * Math.sin(f * 0.5 + i)},${-h} Q${-10 + i * 40},${-h * 0.5} ${-20 + i * 40},0 Z`}
          fill={i === 1 ? YEL : '#FF7A1A'}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      );
    })}
    <rect x={-90} y={-10} width={180} height={24} rx={8} fill="#5A3A1E" stroke={INK} strokeWidth={6} />
  </g>
);
export const Tapestry: React.FC<{x: number; y: number; w?: number; h?: number; color?: string; seed?: number}> = ({x, y, w = 260, h = 420, color = ROYAL, seed = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 - 10} y={-10} width={w + 20} height={20} rx={8} fill={GOLD2} stroke={INK} strokeWidth={6} />
    <path d={`M${-w / 2},0 L${w / 2},0 L${w / 2},${h} L${w / 4},${h - 30} L0,${h} L${-w / 4},${h - 30} L${-w / 2},${h} Z`} fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M${-w / 2 + 20},20 L${w / 2 - 20},20 L${w / 2 - 20},${h - 50} L${-w / 2 + 20},${h - 50} Z`} fill="none" stroke={GOLD} strokeWidth={6} />
    {/* rosa Tudor */}
    <g transform={`translate(0 ${h * 0.42})`}>
      {Array.from({length: 5}).map((_, i) => (
        <circle key={i} cx={Math.cos((i * 2 * Math.PI) / 5 + seed) * 34} cy={Math.sin((i * 2 * Math.PI) / 5 + seed) * 34} r={30} fill="#E8382E" stroke={INK} strokeWidth={5} />
      ))}
      {Array.from({length: 5}).map((_, i) => (
        <circle key={i} cx={Math.cos((i * 2 * Math.PI) / 5 + seed + 0.6) * 16} cy={Math.sin((i * 2 * Math.PI) / 5 + seed + 0.6) * 16} r={16} fill={WHITE} stroke={INK} strokeWidth={4} />
      ))}
      <circle cx={0} cy={0} r={10} fill={GOLD} stroke={INK} strokeWidth={4} />
    </g>
  </g>
);
export const ArchWindow: React.FC<{x: number; y: number; s?: number; night?: boolean}> = ({x, y, s = 1, night}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-80,0 L-80,-260 Q0,-360 80,-260 L80,0 Z" fill={night ? NAVY : '#BFE3FF'} stroke={INK} strokeWidth={10} />
    <path d="M0,-330 L0,0 M-80,-150 L80,-150" stroke={INK} strokeWidth={7} />
    {!night && <path d="M-50,-60 L-20,-230" stroke={WHITE} strokeWidth={12} opacity={0.6} />}
  </g>
);
export const Hall: React.FC<{cam: Cam; f: number; fire?: boolean; children?: React.ReactNode; fore?: React.ReactNode; night?: boolean; tint?: string}> = ({cam, f, fire = true, children, fore, night, tint}) => {
  const tiles: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++)
    for (let c = -8; c < 18; c++) tiles.push(<rect key={`${r}_${c}`} x={c * 140} y={HALL_FLOOR + r * 140} width={140} height={140} fill={(r + c) % 2 ? '#C9A97A' : '#8A6A48'} />);
  return (
    <g>
      <ScreenRect fill={STONE} />
      <Layer cam={cam} p={0.6}>
        <rect x={-1200} y={-600} width={3500} height={2200} fill={STONE} />
        {Array.from({length: 18}).map((_, r) =>
          Array.from({length: 16}).map((__, c) => (
            <rect key={`${r}_${c}`} x={-1200 + c * 220 + (r % 2) * 110} y={-600 + r * 110} width={216} height={106} fill={(r * 7 + c * 3) % 5 === 0 ? '#A39D93' : STONE} stroke={STONE2} strokeWidth={4} />
          )),
        )}
        <ArchWindow x={-180} y={900} s={1} night={night} />
        <ArchWindow x={1260} y={900} s={1} night={night} />
        <Tapestry x={200} y={300} color={ROYAL} seed={1} />
        <Tapestry x={880} y={300} color="#1F3C88" seed={2} />
        {/* chimenea */}
        <g transform="translate(540 1240)">
          <rect x={-260} y={-440} width={520} height={60} fill={STONE2} stroke={INK} strokeWidth={10} />
          <rect x={-230} y={-380} width={60} height={380} fill={STONE2} stroke={INK} strokeWidth={10} />
          <rect x={170} y={-380} width={60} height={380} fill={STONE2} stroke={INK} strokeWidth={10} />
          <rect x={-170} y={-380} width={340} height={380} fill="#2A1C12" stroke={INK} strokeWidth={10} />
          {fire && <circle cx={0} cy={-60} r={200} fill="#FF8A3D" opacity={0.18 + 0.04 * Math.sin(f * 0.3)} />}
          {fire && <Fire x={0} y={0} s={1} f={f} />}
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-1200} y={HALL_FLOOR} width={3500} height={1200} fill="#8A6A48" />
        {tiles}
        <line x1={-1200} y1={HALL_FLOOR} x2={2300} y2={HALL_FLOOR} stroke={INK} strokeWidth={10} />
        {/* alfombra real */}
        <path d={`M380,${HALL_FLOOR} L700,${HALL_FLOOR} L900,${HALL_FLOOR + 1000} L180,${HALL_FLOOR + 1000} Z`} fill={ROYAL} stroke={INK} strokeWidth={8} />
        <path d={`M410,${HALL_FLOOR} L230,${HALL_FLOOR + 1000} M670,${HALL_FLOOR} L850,${HALL_FLOOR + 1000}`} stroke={GOLD} strokeWidth={8} />
        {children}
      </Layer>
      {tint && <ScreenRect fill={tint} />}
      {fore && (
        <Layer cam={cam} p={1.3}>
          {fore}
        </Layer>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- objetos
export const Throne: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-130,0 L-130,-520 Q-130,-600 -60,-620 L0,-680 L60,-620 Q130,-600 130,-520 L130,0 Z" fill={ROYAL} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <path d="M-100,-200 L-100,-500 Q0,-560 100,-500 L100,-200 Z" fill={ROYAL2} stroke={GOLD} strokeWidth={8} />
    <rect x={-170} y={-230} width={340} height={70} rx={14} fill={GOLD} stroke={INK} strokeWidth={10} />
    <rect x={-180} y={-260} width={50} height={260} rx={10} fill={GOLD} stroke={INK} strokeWidth={10} />
    <rect x={130} y={-260} width={50} height={260} rx={10} fill={GOLD} stroke={INK} strokeWidth={10} />
    <circle cx={0} cy={-650} r={18} fill={GOLD} stroke={INK} strokeWidth={6} />
  </g>
);
export const THRONE_SEAT = -230; // altura del asiento (local)

// corona suelta (objeto)
export const CrownObj: React.FC<{x: number; y: number; s?: number; rot?: number; glint?: number; f?: number}> = ({x, y, s = 1, rot = 0, glint = 0, f = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-80,0 L-92,-96 L-48,-52 L0,-120 L48,-52 L92,-96 L80,0 Z" fill={GOLD} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-84} y={-18} width={168} height={26} rx={6} fill={GOLD2} stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-40} r={13} fill="#C0392B" stroke={INK} strokeWidth={5} />
    <circle cx={-46} cy={-30} r={9} fill="#2E6BD6" stroke={INK} strokeWidth={4} />
    <circle cx={46} cy={-30} r={9} fill="#2E9E5B" stroke={INK} strokeWidth={4} />
    {[-92, 0, 92].map((cx) => (
      <circle key={cx} cx={cx} cy={cx === 0 ? -124 : -100} r={11} fill={WHITE} stroke={INK} strokeWidth={5} />
    ))}
    {glint > 0 && (
      <g transform={`translate(40 -80) scale(${glint}) rotate(${f * 3})`}>
        <path d="M0,-40 L7,-7 L40,0 L7,7 L0,40 L-7,7 L-40,0 L-7,-7 Z" fill={YEL2} stroke={INK} strokeWidth={4} />
      </g>
    )}
  </g>
);
export const Cushion: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150,0 Q-160,-60 -120,-70 L120,-70 Q160,-60 150,0 Q0,20 -150,0 Z" fill={ROYAL} stroke={INK} strokeWidth={10} />
    {[-150, 150].map((cx) => (
      <circle key={cx} cx={cx} cy={-10} r={14} fill={GOLD} stroke={INK} strokeWidth={5} />
    ))}
    <rect x={-40} y={0} width={80} height={200} fill={GOLD2} stroke={INK} strokeWidth={8} />
    <rect x={-80} y={190} width={160} height={30} fill={GOLD} stroke={INK} strokeWidth={8} />
  </g>
);

// carta de pergamino con sello de lacre (sin texto); torn 0..1 la separa en dos mitades
export const Letter: React.FC<{x: number; y: number; s?: number; rot?: number; torn?: number; seal?: boolean}> = ({x, y, s = 1, rot = 0, torn = 0, seal = true}) => {
  const half = (side: -1 | 1) => {
    const tear = 'L10,-150 L-8,-100 L12,-50 L-10,0 L8,50 L-12,100 L6,150';
    const d =
      side < 0
        ? `M-150,-150 ${tear.replace(/L/g, 'L')} L-150,150 Z`
        : `M150,-150 ${tear} L150,150 Z`;
    const dx = side * 70 * torn;
    const r = side * 18 * torn;
    return (
      <g transform={`translate(${dx} ${10 * torn}) rotate(${r})`}>
        <path d={d} fill={PARCH} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        {[-100, -60, -20, 20, 60].map((yy, i) => (
          <path key={i} d={`M${side < 0 ? -120 : 30},${yy} q20,-10 40,0 t40,0 t${side < 0 ? 30 : 30},0`} stroke="#8A6A48" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
        ))}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {torn > 0 ? (
        <g>
          {half(-1)}
          {half(1)}
        </g>
      ) : (
        <g>
          <rect x={-150} y={-150} width={300} height={300} fill={PARCH} stroke={INK} strokeWidth={10} />
          {[-100, -60, -20, 20, 60].map((yy, i) => (
            <path key={i} d={`M-120,${yy} q20,-10 40,0 t40,0 t40,0 t40,0 t40,0`} stroke="#8A6A48" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
          ))}
        </g>
      )}
      {seal && (
        <g transform={`translate(${-70 * torn} ${100 + 10 * torn}) rotate(${-18 * torn})`}>
          <circle cx={0} cy={0} r={34} fill={WAX} stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={0} r={20} fill="none" stroke="#7A1410" strokeWidth={5} />
          <path d="M-8,-6 L0,-14 L8,-6 L0,8 Z" fill="#7A1410" />
        </g>
      )}
    </g>
  );
};

// reloj de arena (rot en grados; sand 0..1 = arena arriba)
export const Hourglass: React.FC<{x: number; y: number; s?: number; rot?: number; sand?: number; f?: number}> = ({x, y, s = 1, rot = 0, sand = 0.5, f = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-110} y={-200} width={220} height={30} rx={8} fill="#7A4A2A" stroke={INK} strokeWidth={9} />
    <rect x={-110} y={170} width={220} height={30} rx={8} fill="#7A4A2A" stroke={INK} strokeWidth={9} />
    <path d="M-80,-170 L80,-170 Q80,-60 12,0 Q80,60 80,170 L-80,170 Q-80,60 -12,0 Q-80,-60 -80,-170 Z" fill="#DFF3FF" stroke={INK} strokeWidth={9} />
    <path d={`M${-70 * sand},${-30 - 120 * sand} L${70 * sand},${-30 - 120 * sand} L12,-6 L-12,-6 Z`} fill={GOLD} />
    <path d={`M-70,160 L70,160 L${70 * (1 - sand)},${160 - 110 * (1 - sand)} L${-70 * (1 - sand)},${160 - 110 * (1 - sand)} Z`} fill={GOLD} />
    {sand > 0.02 && <line x1={0} y1={-4} x2={0} y2={150} stroke={GOLD} strokeWidth={5} strokeDasharray={`10 ${6 + (f % 4)}`} />}
    {[-1, 1].map((d) => (
      <rect key={d} x={d * 96 - 8} y={-172} width={16} height={344} fill="#7A4A2A" stroke={INK} strokeWidth={6} />
    ))}
  </g>
);

// caballo de torneo con gualdrapa (mira a la derecha; pies en y)
export const Horse: React.FC<{x: number; y: number; s?: number; f: number; gallop?: number; color?: string}> = ({x, y, s = 1, f, gallop = 1, color = ROYAL}) => {
  const ph = f * 0.45 * gallop;
  const leg = (lx: number, a: number, k: string) => {
    const r = (a * Math.PI) / 180;
    return (
      <g key={k}>
        <line x1={lx} y1={-150} x2={lx + Math.sin(r) * 150} y2={-150 + Math.cos(r) * 150} stroke={INK} strokeWidth={26} strokeLinecap="round" />
        <line x1={lx} y1={-150} x2={lx + Math.sin(r) * 150} y2={-150 + Math.cos(r) * 150} stroke="#F3EBD3" strokeWidth={14} strokeLinecap="round" />
      </g>
    );
  };
  const bob = Math.abs(Math.sin(ph)) * 12 * gallop;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`}>
      {leg(-110, 25 * Math.sin(ph) * gallop, 'a')}
      {leg(110, -25 * Math.sin(ph + 1) * gallop, 'b')}
      <path d="M-180,-230 Q-240,-200 -250,-110" stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-230} rx={190} ry={90} fill="#F3EBD3" stroke={INK} strokeWidth={10} />
      {/* cuello y cabeza */}
      <path d="M130,-270 L210,-410 Q260,-430 290,-380 L300,-340 Q280,-320 250,-340 L200,-280 Z" fill="#F3EBD3" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <circle cx={250} cy={-385} r={7} fill={INK} />
      <path d="M215,-420 L222,-450 L236,-418" fill="#F3EBD3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* gualdrapa */}
      <path d="M-200,-280 Q0,-320 200,-280 L190,-150 Q150,-170 110,-140 Q60,-170 0,-140 Q-60,-170 -110,-140 Q-150,-170 -200,-150 Z" fill={color} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-190,-170 Q0,-190 190,-170" stroke={GOLD} strokeWidth={8} fill="none" />
      {leg(-80, -25 * Math.sin(ph) * gallop, 'c')}
      {leg(140, 25 * Math.sin(ph + 1) * gallop, 'd')}
    </g>
  );
};

// laúd
export const Lute: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = -30}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={40} y={-10} width={170} height={20} fill="#5A3A1E" stroke={INK} strokeWidth={6} />
    <path d="M200,-12 L250,-34 L262,-14 L210,12 Z" fill="#5A3A1E" stroke={INK} strokeWidth={6} />
    <ellipse cx={-20} cy={0} rx={90} ry={70} fill="#D9A066" stroke={INK} strokeWidth={9} />
    <circle cx={10} cy={0} r={18} fill="#5A3A1E" stroke={INK} strokeWidth={5} />
    {[-5, 5].map((d) => (
      <line key={d} x1={-80} y1={d} x2={250} y2={d * 0.4 - 20 * 0} stroke="#F3EBD3" strokeWidth={1.6} />
    ))}
  </g>
);

// bebé envuelto (rosa o celeste)
export const Baby: React.FC<{x: number; y: number; s?: number; boy?: boolean; rot?: number}> = ({x, y, s = 1, boy, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={38} fill={boy ? '#9FD3FF' : '#F7B8CF'} stroke={INK} strokeWidth={8} />
    <path d="M-30,-30 Q-10,10 -40,34" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
    <circle cx={50} cy={-8} r={30} fill={WHITE} stroke={INK} strokeWidth={7} />
    <path d="M42,-14 l0,0 M60,-14 l0,0" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <path d="M44,2 Q52,8 60,2" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

// vela (out 0..1 se apaga con humo)
export const Candle: React.FC<{x: number; y: number; s?: number; f: number; out?: number}> = ({x, y, s = 1, f, out = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={16} fill={GOLD2} stroke={INK} strokeWidth={7} />
    <rect x={-30} y={-180} width={60} height={180} fill="#F7F0DC" stroke={INK} strokeWidth={8} />
    <path d="M0,-180 L0,-196" stroke={INK} strokeWidth={5} />
    {out < 1 && (
      <g opacity={1 - out} transform={`translate(0 -196) scale(${1 - 0.6 * out})`}>
        <circle cx={0} cy={-20} r={60} fill={YEL} opacity={0.2} />
        <path d={`M0,0 Q-22,-20 ${2 * Math.sin(f * 0.5)},-60 Q22,-20 0,0 Z`} fill="#FF9F1A" stroke={INK} strokeWidth={5} />
        <path d="M0,-4 Q-8,-16 0,-32 Q8,-16 0,-4 Z" fill={YEL2} />
      </g>
    )}
    {out > 0 &&
      [0, 1, 2].map((i) => {
        const t = ((f * 0.02 + i * 0.33) % 1) * out;
        return <path key={i} d={`M0,${-200 - t * 200} q${16 * Math.sin(f * 0.1 + i)},-20 0,-40 q${-16 * Math.sin(f * 0.1 + i)},-20 0,-40`} stroke="#BBB" strokeWidth={6} fill="none" opacity={(1 - t) * out} />;
      })}
  </g>
);

// tarjeta que se da vuelta (flip 0 = dorso, 1 = frente)
export const Card: React.FC<{x: number; y: number; s?: number; flip: number; color: string; children?: React.ReactNode; gray?: number}> = ({x, y, s = 1, flip, color, children, gray = 0}) => {
  const k = Math.cos(Math.PI * (1 - clamp(flip)));
  const front = k > 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.abs(k) * s} ${s})`}>
      <rect x={-300} y={-420} width={600} height={840} rx={40} fill={front ? '#FFF6E0' : color} stroke={INK} strokeWidth={14} />
      {front ? (
        <g>
          <rect x={-270} y={-390} width={540} height={780} rx={26} fill="none" stroke={color} strokeWidth={22} />
          <g filter={gray > 0 ? 'url(#gray)' : undefined}>{children}</g>
          {gray > 0 && <rect x={-280} y={-400} width={560} height={800} rx={30} fill="#555" opacity={0.35 * gray} />}
        </g>
      ) : (
        <g>
          <rect x={-250} y={-370} width={500} height={740} rx={24} fill="none" stroke={GOLD} strokeWidth={10} />
          <circle cx={0} cy={0} r={90} fill={GOLD} stroke={INK} strokeWidth={8} />
          <path d="M-40,20 L-48,-40 L-20,-14 L0,-56 L20,-14 L48,-40 L40,20 Z" fill={ROYAL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

// cuervo
export const Raven: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean}> = ({x, y, s = 1, f, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-60,-40 Q-20,-80 30,-60 L70,-70 L50,-50 Q40,-10 0,0 L-70,10 Z" fill="#141414" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={34} cy={-58} r={5} fill={YEL} />
    <path d="M-10,0 L-14,30 M10,0 L8,30" stroke="#141414" strokeWidth={6} />
    <path d={`M-40,-40 Q-20,${-90 - 10 * Math.sin(f * 0.2)} 10,-50`} fill="#2A2A2A" stroke={INK} strokeWidth={4} />
  </g>
);

// la Torre de Londres de noche, oscura, con cuervo
export const DarkTower: React.FC<{cam: Cam; f: number; children?: React.ReactNode}> = ({cam, f, children}) => (
  <g>
    <ScreenRect fill="#0E1222" />
    <Layer cam={cam} p={0.15}>
      <circle cx={780} cy={420} r={110} fill="#E8E4D0" opacity={0.9} />
      <circle cx={820} cy={400} r={100} fill="#0E1222" />
      {Array.from({length: 30}).map((_, i) => (
        <circle key={i} cx={rand(i, 1) * 1400 - 160} cy={rand(i, 2) * 900} r={2 + rand(i, 3) * 3} fill={WHITE} opacity={0.5} />
      ))}
    </Layer>
    <Layer cam={cam} p={0.5}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${-400 + i * 900},${1000 + 40 * Math.sin(f * 0.02 + i)} q200,-60 400,0 t400,0`} stroke="#2A3050" strokeWidth={60} fill="none" opacity={0.6} />
      ))}
    </Layer>
    <Layer cam={cam} p={1}>
      {/* torre cuadrada con cuatro torrecillas */}
      <g transform="translate(540 1500)">
        <rect x={-320} y={-760} width={640} height={760} fill="#262A3A" stroke={INK} strokeWidth={12} />
        {[-320, 240].map((tx) => (
          <g key={tx}>
            <rect x={tx} y={-900} width={80} height={140} fill="#262A3A" stroke={INK} strokeWidth={10} />
            <path d={`M${tx - 10},-900 L${tx + 40},-990 L${tx + 90},-900 Z`} fill="#1A1D2A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          </g>
        ))}
        {Array.from({length: 7}).map((_, i) => (
          <rect key={i} x={-300 + i * 90} y={-800} width={50} height={40} fill="#262A3A" stroke={INK} strokeWidth={8} />
        ))}
        {[-180, 0, 180].map((wx) =>
          [-560, -320].map((wy) => <path key={`${wx}${wy}`} d={`M${wx - 30},${wy} L${wx - 30},${wy - 70} Q${wx},${wy - 110} ${wx + 30},${wy - 70} L${wx + 30},${wy} Z`} fill={wx === 0 && wy === -320 ? '#E8B923' : '#0E1222'} stroke={INK} strokeWidth={7} opacity={wx === 0 && wy === -320 ? 0.5 + 0.2 * Math.sin(f * 0.2) : 1} />),
        )}
        <path d="M-90,0 L-90,-150 Q0,-230 90,-150 L90,0 Z" fill="#0E1222" stroke={INK} strokeWidth={10} />
      </g>
      <rect x={-1000} y={1500} width={3000} height={900} fill="#1A1D2A" stroke={INK} strokeWidth={10} />
      {children}
    </Layer>
  </g>
);

// retrato con marco dorado (glam: versión «favorecida»)
export const PortraitFrame: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode; id: string}> = ({x, y, s = 1, children, id}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-210} y={-280} width={420} height={560} rx={12} fill={GOLD} stroke={INK} strokeWidth={14} />
    <rect x={-170} y={-240} width={340} height={480} fill="#3A2A44" stroke={INK} strokeWidth={8} />
    <clipPath id={id}>
      <rect x={-170} y={-240} width={340} height={480} />
    </clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
    {[-210, 210].map((cx) =>
      [-280, 280].map((cy) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={22} fill={GOLD2} stroke={INK} strokeWidth={7} />),
    )}
  </g>
);

// la Ana del retrato: idealizada (mejillas, pestañas, brillos)
export const GlamFace: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Wife n={3} x={0} y={0} s={1} face="smile" />
    <g transform="translate(0 -296)">
      <circle cx={-30} cy={14} r={10} fill="#FF9EB5" opacity={0.8} />
      <circle cx={30} cy={14} r={10} fill="#FF9EB5" opacity={0.8} />
      <path d="M-30,-14 l-10,-10 M-22,-16 l-4,-12 M30,-14 l10,-10 M22,-16 l4,-12" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d="M-10,20 Q0,28 10,20" stroke="#D62828" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${-90 + i * 90} ${-420 + 30 * Math.sin(f * 0.15 + i)}) scale(${0.6 + 0.2 * Math.sin(f * 0.3 + i)})`}>
        <path d="M0,-30 L6,-6 L30,0 L6,6 L0,30 L-6,6 L-30,0 L-6,-6 Z" fill={YEL2} stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </g>
);

// iglesia inglesa con la bandera de San Jorge
export const EnglishChurch: React.FC<{x: number; y: number; s?: number; f: number; rise?: number}> = ({x, y, s = 1, f, rise = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(0 ${(1 - rise) * 400})`}>
    <rect x={-300} y={-340} width={480} height={340} fill="#D9CBB0" stroke={INK} strokeWidth={10} />
    <path d="M-320,-340 L-60,-520 L200,-340 Z" fill="#8A5A3A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={180} y={-620} width={160} height={620} fill="#D9CBB0" stroke={INK} strokeWidth={10} />
    {Array.from({length: 4}).map((_, i) => (
      <rect key={i} x={180 + i * 44} y={-660} width={28} height={40} fill="#D9CBB0" stroke={INK} strokeWidth={7} />
    ))}
    {[-200, -60, 80].map((wx) => (
      <path key={wx} d={`M${wx - 30},-60 L${wx - 30},-200 Q${wx},-250 ${wx + 30},-200 L${wx + 30},-60 Z`} fill="#BFE3FF" stroke={INK} strokeWidth={8} />
    ))}
    <path d="M220,0 L220,-120 Q260,-170 300,-120 L300,0 Z" fill="#5A3A1E" stroke={INK} strokeWidth={8} />
    <line x1={260} y1={-660} x2={260} y2={-860} stroke={INK} strokeWidth={8} />
    <g transform={`translate(260 -860) skewY(${3 * Math.sin(f * 0.2)})`}>
      <rect x={0} y={0} width={150} height={100} fill={WHITE} stroke={INK} strokeWidth={6} />
      <rect x={60} y={0} width={30} height={100} fill="#D62828" />
      <rect x={0} y={35} width={150} height={30} fill="#D62828" />
    </g>
  </g>
);

// cúpula del Vaticano a lo lejos
export const Dome: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-160} width={600} height={160} fill="#E8DCC0" stroke={INK} strokeWidth={9} />
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-280 + i * 74} y={-150} width={22} height={140} fill={WHITE} stroke={INK} strokeWidth={5} />
    ))}
    <rect x={-140} y={-260} width={280} height={100} fill="#E8DCC0" stroke={INK} strokeWidth={9} />
    <path d="M-140,-260 Q-140,-470 0,-480 Q140,-470 140,-260 Z" fill="#B9C7CF" stroke={INK} strokeWidth={9} />
    <rect x={-20} y={-540} width={40} height={60} fill="#E8DCC0" stroke={INK} strokeWidth={7} />
    <path d="M0,-540 L0,-600 M-16,-580 L16,-580" stroke={INK} strokeWidth={7} />
  </g>
);

// mapa estilizado: Inglaterra arriba a la izquierda, Europa y la bota de Italia abajo a la derecha (sin nombres)
export const MAP_UK = {x: 330, y: 620};
export const MAP_ROME = {x: 760, y: 1380};
export const EuroMap: React.FC<{f: number; crack?: number}> = ({f, crack = 0}) => (
  <g>
    <rect x={-400} y={-200} width={1900} height={2400} fill="#3F8FC9" />
    {Array.from({length: 10}).map((_, i) => (
      <path key={i} d={`M${-300 + (i % 3) * 600},${200 * i} q40,-20 80,0 t80,0`} stroke={WHITE} strokeWidth={5} fill="none" opacity={0.3} transform={`translate(${(f * 0.5) % 80} 0)`} />
    ))}
    {/* Gran Bretaña */}
    <path d="M300,320 L360,300 L380,380 L420,420 L400,520 L460,600 L470,720 L420,780 L330,800 L240,790 L300,720 L260,660 L300,600 L250,520 L290,460 L260,400 Z" fill="#8EDB6A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {/* continente */}
    <path d="M560,700 L900,640 L1300,700 L1400,1000 L1300,1300 L1100,1260 L1000,1320 L900,1250 L820,1260 L700,1200 L600,1240 L520,1150 L560,1000 L520,860 Z" fill="#E8D9A0" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {/* Italia */}
    <path d="M700,1200 L820,1260 L900,1250 L880,1330 L960,1460 L1040,1520 L1060,1600 L1010,1580 L980,1640 L930,1560 L860,1460 L780,1400 L740,1300 Z" fill="#E8D9A0" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {/* marcadores: corona y llaves */}
    <g transform={`translate(${MAP_UK.x + 20} ${MAP_UK.y})`}>
      <circle r={44} fill={WHITE} stroke={INK} strokeWidth={7} />
      <path d="M-26,14 L-30,-20 L-14,-6 L0,-28 L14,-6 L30,-20 L26,14 Z" fill={GOLD} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
    <g transform={`translate(${MAP_ROME.x + 60} ${MAP_ROME.y})`}>
      <circle r={44} fill={WHITE} stroke={INK} strokeWidth={7} />
      <path d="M0,-30 L0,30 M-14,-30 L14,-30 L14,-14 L-14,-14 Z" stroke={INK} strokeWidth={5} fill={GOLD} />
      <path d="M-20,10 L20,10" stroke={INK} strokeWidth={6} />
    </g>
    {crack > 0 && <path d={`M${MAP_UK.x + 220},${MAP_UK.y - 300} L${MAP_UK.x + 170},${MAP_UK.y + 60} L${MAP_UK.x + 260},${MAP_UK.y + 120} L${MAP_UK.x + 200},${MAP_UK.y + 520}`} stroke="#0E1A3A" strokeWidth={30 * crack} fill="none" strokeLinejoin="round" />}
  </g>
);

// rayo
export const Bolt: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number}> = ({x, y, s = 1, o = 1, rot = 0}) =>
  o > 0 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <path d="M0,0 L-50,200 L14,186 L-36,420 L80,150 L16,164 L56,0 Z" fill={YEL2} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    </g>
  ) : null;

// galeón con banderas de San Jorge
export const Galleon: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y + 8 * Math.sin(f * 0.08 + x)}) rotate(${2 * Math.sin(f * 0.06 + x)}) scale(${s})`}>
    <path d="M-260,-60 L260,-60 L200,40 L-200,40 Z" fill="#7A4A2A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-260,-60 L-300,-130 L-180,-60 Z M260,-60 L300,-120 L190,-60 Z" fill="#5A3A1E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-120, 60].map((mx, i) => (
      <g key={mx}>
        <line x1={mx} y1={-60} x2={mx} y2={-420} stroke={INK} strokeWidth={10} />
        <path d={`M${mx - 100},-380 Q${mx},-330 ${mx + 100},-380 L${mx + 90},-180 Q${mx},-140 ${mx - 90},-180 Z`} fill="#F3EBD3" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <rect x={mx - 20} y={-310} width={40} height={110} fill="#D62828" opacity={0.85} />
        <rect x={mx - 70} y={-275} width={140} height={36} fill="#D62828" opacity={0.85} />
        <g transform={`translate(${mx} -420) skewY(${4 * Math.sin(f * 0.2 + i)})`}>
          <rect x={0} y={0} width={70} height={46} fill={WHITE} stroke={INK} strokeWidth={4} />
          <rect x={28} y={0} width={14} height={46} fill="#D62828" />
          <rect x={0} y={16} width={70} height={14} fill="#D62828" />
        </g>
      </g>
    ))}
  </g>
);

// íconos del truco para recordarlas
export const TornPaper: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <Letter x={x} y={y} s={0.3 * s} torn={0.6} seal={false} />;
export const FallenCrown: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <CrownObj x={x} y={y} s={0.5 * s} rot={-35} />;
export const SunIcon: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${f * 1.5})`}>
    {Array.from({length: 10}).map((_, i) => (
      <path key={i} d="M-12,-60 L0,-90 L12,-60 Z" fill={YEL} stroke={INK} strokeWidth={5} transform={`rotate(${i * 36})`} strokeLinejoin="round" />
    ))}
    <circle r={50} fill={YEL} stroke={INK} strokeWidth={8} />
  </g>
);

export const unusedTudor = {WAX, NAVY};

// ---------------------------------------------------------------- ayudas
export const pose = (p: Partial<Pose>): Pose => ({la: [12, 8], ra: [12, 8], ll: [6, 0], rl: [6, 0], ...p});
export const slow = (f: number, a: number, b: number, k = 0.3) => (f < a ? f : f < b ? a + (f - a) * k : a + (b - a) * k + (f - b));
export const Glare: React.FC<{o: number; c?: string}> = ({o, c = WHITE}) =>
  o > 0.01 ? (
    <g opacity={clamp(o)}>
      <ScreenRect fill={c} />
    </g>
  ) : null;
export const Ghost: React.FC<{o?: number; children: React.ReactNode}> = ({o = 0.6, children}) => (
  <g opacity={o} filter="url(#ghost)">
    {children}
  </g>
);
