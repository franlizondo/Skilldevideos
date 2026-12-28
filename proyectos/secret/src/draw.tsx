import React from 'react';
import {rand} from './cam';

export const INK = '#111111';
export const YEL = '#FFD21F';
export const YEL2 = '#FFE873';
export const SPACE = '#0B1A45';
export const SPACE2 = '#16296B';
export const SKY = '#CDEEFF';
export const WHITE = '#FFFFFF';
export const BLUE = '#2F7BFF';
export const OCEAN = '#3FA9F5';
export const LAND = '#8EDB6A';
export const GRASS = '#9BE07A';
export const SW = 12; // grosor de contorno de los personajes (en unidades del personaje)

const d2r = (a: number) => (a * Math.PI) / 180;

// ---------------------------------------------------------------- stickman
export type Limb = [number, number]; // [ángulo del primer tramo desde abajo, giro del segundo tramo] en grados
export type Pose = {la: Limb; ra: Limb; ll: Limb; rl: Limb; lean?: number; tilt?: number; bob?: number};
export type Face = 'normal' | 'wink' | 'wow' | 'smile' | 'think' | 'happy' | 'side';

export const POSE_STAND: Pose = {la: [12, 8], ra: [12, 8], ll: [6, 0], rl: [6, 0]};

export function limb(x: number, y: number, side: number, [a1, a2]: Limb, l1: number, l2: number) {
  // side: -1 = izquierda de la pantalla, +1 = derecha. Ángulo positivo = hacia afuera.
  const t1 = d2r(a1) * side;
  const x1 = x + Math.sin(t1) * l1;
  const y1 = y + Math.cos(t1) * l1;
  const t2 = t1 + d2r(a2) * side;
  const x2 = x1 + Math.sin(t2) * l2;
  const y2 = y1 + Math.cos(t2) * l2;
  return {pts: `${x},${y} ${x1},${y1} ${x2},${y2}`, hand: [x2, y2] as [number, number]};
}

const Eyes: React.FC<{face: Face; blink: boolean; glasses: boolean}> = ({face, blink, glasses}) => {
  const ex = 18;
  const ey = -6;
  const big = face === 'wow' ? 9 : 6.5;
  const eye = (x: number, closed: boolean) =>
    closed ? (
      <path d={`M${x - 8},${ey} Q${x},${ey + 6} ${x + 8},${ey}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : (
      <circle cx={x} cy={ey} r={big} fill={INK} />
    );
  return (
    <g>
      {eye(-ex, blink)}
      {eye(ex, blink || face === 'wink')}
      {glasses && (
        <g fill="none" stroke={INK} strokeWidth={5}>
          <circle cx={-ex} cy={ey} r={16} />
          <circle cx={ex} cy={ey} r={16} />
          <path d={`M${-ex + 16},${ey} Q0,${ey - 6} ${ex - 16},${ey}`} />
          <path d={`M${-ex - 16},${ey - 2} L${-46},${ey - 8}`} />
          <path d={`M${ex + 16},${ey - 2} L${46},${ey - 8}`} />
        </g>
      )}
      {face === 'think' && <path d="M8,-30 L32,-26" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      {face === 'wow' && (
        <g stroke={INK} strokeWidth={5} strokeLinecap="round">
          <path d="M-30,-30 L-8,-34" />
          <path d="M8,-34 L30,-30" />
        </g>
      )}
    </g>
  );
};

const Mouth: React.FC<{face: Face; talk: number}> = ({face, talk}) => {
  const p = {stroke: INK, strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const};
  if (face === 'wow') return <ellipse cx={0} cy={22} rx={9} ry={12 + 3 * talk} fill={INK} />;
  if (face === 'smile' || face === 'happy' || face === 'wink')
    return (
      <path
        d={`M-16,14 Q0,${30 + 6 * talk} 16,14 ${face === 'happy' ? 'Z' : ''}`}
        {...p}
        fill={face === 'happy' ? INK : 'none'}
      />
    );
  if (face === 'think') return <path d="M-12,22 Q2,18 14,24" {...p} />;
  return <path d={`M-12,20 Q0,${24 + 6 * talk} 12,20`} {...p} />;
};

// camiseta de fútbol: c1 principal, c2 secundario (rayas o mitad), número en el pecho
// hombro de los jugadores con camiseta (desde el centro del cuello) y largo de brazo
export const JSH = 46;
export const JSY = 12;
export const JL1 = 72;
export const JL2 = 66;
export type Jersey = {c1: string; c2?: string; kind?: 'plain' | 'stripes' | 'half'; num?: string; numC?: string; shorts?: string};
const JerseyG: React.FC<{j: Jersey; shY: number; hipY: number}> = ({j, shY, hipY}) => {
  const id = `jz${j.c1.replace('#', '')}${(j.c2 ?? '').replace('#', '')}${j.kind ?? ''}`;
  const body = `M-34,${shY - 8} L34,${shY - 8} L58,${shY + 16} L48,${shY + 40} L40,${shY + 30} L40,${hipY + 8} L-40,${hipY + 8} L-40,${shY + 30} L-48,${shY + 40} L-58,${shY + 16} Z`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d={`M-40,${hipY + 4} L40,${hipY + 4} L44,${hipY + 44} L4,${hipY + 44} L0,${hipY + 24} L-4,${hipY + 44} L-44,${hipY + 44} Z`} fill={j.shorts ?? INK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={body} fill={j.c1} />
      <g clipPath={`url(#${id})`}>
        {j.kind === 'stripes' && [-36, -12, 12, 36].map((x) => <rect key={x} x={x - 7} y={shY - 20} width={14} height={hipY - shY + 40} fill={j.c2 ?? WHITE} />)}
        {j.kind === 'half' && <rect x={0} y={shY - 20} width={70} height={hipY - shY + 40} fill={j.c2 ?? WHITE} />}
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M-16,${shY - 8} Q0,${shY + 8} 16,${shY - 8}`} fill="none" stroke={INK} strokeWidth={6} />
      {j.num && (
        <text x={0} y={shY + 66} textAnchor="middle" fontFamily="Club" fontSize={48} fill={j.numC ?? INK} stroke={INK} strokeWidth={j.numC ? 5 : 0} paintOrder="stroke">
          {j.num}
        </text>
      )}
    </g>
  );
};

export const Stick: React.FC<{
  x: number;
  y: number; // pies
  s?: number;
  pose?: Pose;
  face?: Face;
  blink?: boolean;
  talk?: number;
  coat?: boolean;
  glasses?: boolean;
  einstein?: boolean;
  flip?: boolean;
  headOnly?: boolean;
  jersey?: Jersey;
  hat?: 'mil' | 'hard' | 'pirate' | 'bandana' | 'band';
  shoes?: string;
}> = ({x, y, s = 1, pose = POSE_STAND, face = 'normal', blink = false, talk = 0, coat, glasses, einstein, flip, headOnly, jersey, hat, shoes}) => {
  const hipY = -128 + (pose.bob ?? 0);
  const shY = -236 + (pose.bob ?? 0);
  const headY = -296 + (pose.bob ?? 0);
  const st = {stroke: INK, strokeWidth: SW, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
  const shx = jersey ? JSH : coat ? 30 : 0; // con guardapolvo o camiseta los brazos salen del borde del hombro
  const sy = jersey ? shY + JSY : shY;
  const [a1, a2] = jersey ? [JL1, JL2] : [62, 58];
  const la = limb(-shx, sy, -1, pose.la, a1, a2);
  const ra = limb(shx, sy, 1, pose.ra, a1, a2);
  const hx = jersey ? 18 : 0;
  const ll = limb(-hx, hipY + (jersey ? 30 : 0), -1, pose.ll, jersey ? 56 : 66, jersey ? 58 : 62);
  const rl = limb(hx, hipY + (jersey ? 30 : 0), 1, pose.rl, jersey ? 56 : 66, jersey ? 58 : 62);
  // con camiseta: brazos y piernas blancos con contorno (se ven sobre el fondo oscuro del estadio), manos y botines
  const skin = (pts: string, w = 22) => (
    <g>
      <polyline points={pts} stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <polyline points={pts} stroke={WHITE} strokeWidth={w - 10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
  const boot = (l: {hand: [number, number]}, side: number) =>
    shoes ? (
      <g>
        <path d={`M${l.hand[0] - 14},${l.hand[1] - 10} Q${l.hand[0] + 8},${l.hand[1] - 16} ${l.hand[0] + 30},${l.hand[1] + 2} L${l.hand[0] + 30},${l.hand[1] + 12} L${l.hand[0] - 18},${l.hand[1] + 12} Z`} fill={shoes} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M${l.hand[0] - 18},${l.hand[1] + 8} L${l.hand[0] + 30},${l.hand[1] + 8}`} stroke={WHITE} strokeWidth={4} />
      </g>
    ) : (
      <ellipse cx={l.hand[0] + side * 8} cy={l.hand[1] + 2} rx={20} ry={11} fill={INK} />
    );
  const handG = (l: {hand: [number, number]}) => <circle cx={l.hand[0]} cy={l.hand[1]} r={13} fill={WHITE} stroke={INK} strokeWidth={6} />;
  if (jersey && !headOnly)
    return (
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${pose.lean ?? 0} 0 ${hipY})`}>
        {skin(ll.pts)}
        {skin(rl.pts)}
        {boot(ll, -1)}
        {boot(rl, 1)}
        <JerseyG j={jersey} shY={shY} hipY={hipY} />
        {skin(la.pts, 20)}
        {skin(ra.pts, 20)}
        {handG(la)}
        {handG(ra)}
        <g transform={`rotate(${pose.tilt ?? 0} 0 ${headY + 40})`}>
          <g transform={`translate(0 ${headY})`}>
            <circle cx={0} cy={0} r={52} fill={WHITE} stroke={INK} strokeWidth={SW} />
            <Eyes face={face} blink={blink} glasses={!!glasses} />
            <Mouth face={face} talk={talk} />
            {hat === 'mil' && (
              <g>
                <path d="M-60,-22 Q0,-38 60,-22 L54,-8 L-54,-8 Z" fill="#4B5A3C" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-48,-26 Q-40,-74 0,-78 Q40,-74 48,-26 Z" fill="#5C6B4A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-62,-10 Q-20,6 30,-6 L64,-8" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
                <circle cx={0} cy={-44} r={9} fill={YEL} stroke={INK} strokeWidth={4} />
              </g>
            )}
            {hat === 'pirate' && (
              <g>
                <path d="M-96,-30 Q-60,-52 0,-50 Q60,-52 96,-30 Q70,-120 0,-118 Q-70,-120 -96,-30 Z" fill="#141414" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-96,-30 Q0,-70 96,-30" fill="none" stroke={YEL} strokeWidth={7} />
                <circle cx={0} cy={-84} r={13} fill={WHITE} stroke={INK} strokeWidth={3} />
                <path d="M-14,-66 L14,-58 M14,-66 L-14,-58" stroke={WHITE} strokeWidth={5} strokeLinecap="round" />
              </g>
            )}
            {hat === 'bandana' && (
              <g>
                <path d="M-52,-14 Q-50,-60 0,-58 Q50,-60 52,-14 Q0,-30 -52,-14 Z" fill="#B23A2E" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <path d="M50,-22 L74,-6 L62,8 Z" fill="#B23A2E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <circle cx={-20} cy={-36} r={5} fill={WHITE} />
                <circle cx={14} cy={-42} r={5} fill={WHITE} />
              </g>
            )}
            {hat === 'band' && (
              <g>
                <path d="M-52,-22 Q0,-40 52,-22 L50,-4 Q0,-22 -50,-4 Z" fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <path d="M-48,-14 L-78,-2 L-70,-24 Z" fill={YEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <path d="M-50,-12 L-84,-20 L-74,2 Z" fill={YEL} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              </g>
            )}
            {hat === 'hard' && (
              <g>
                <path d="M-54,-18 Q-50,-74 0,-76 Q50,-74 54,-18 Z" fill="#E8A33A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-66,-16 L66,-16" stroke={INK} strokeWidth={12} strokeLinecap="round" />
                <path d="M0,-76 L0,-24" stroke={INK} strokeWidth={5} opacity={0.5} />
              </g>
            )}
          </g>
        </g>
      </g>
    );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${pose.lean ?? 0} 0 ${hipY})`}>
      {!headOnly && (
        <g>
          {coat ? skin(ll.pts) : <polyline points={ll.pts} {...st} />}
          {coat ? skin(rl.pts) : <polyline points={rl.pts} {...st} />}
          {coat && boot(ll, -1)}
          {coat && boot(rl, 1)}
          {jersey ? (
            <JerseyG j={jersey} shY={shY} hipY={hipY} />
          ) : coat ? (
            <g>
              <path
                d={`M-30,${shY - 6} L30,${shY - 6} L50,${hipY + 30} L-50,${hipY + 30} Z`}
                fill={WHITE}
                stroke={INK}
                strokeWidth={9}
                strokeLinejoin="round"
              />
              <path d={`M-18,${shY - 6} L0,${shY + 34} L18,${shY - 6}`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <path d={`M0,${shY + 34} L0,${hipY + 30}`} stroke={INK} strokeWidth={5} />
              <rect x={14} y={shY + 50} width={22} height={14} rx={3} fill={YEL} stroke={INK} strokeWidth={4} />
            </g>
          ) : (
            <line x1={0} y1={shY - 10} x2={0} y2={hipY} {...st} />
          )}
          {coat ? skin(la.pts, 20) : <polyline points={la.pts} {...st} />}
          {coat ? skin(ra.pts, 20) : <polyline points={ra.pts} {...st} />}
          {coat && handG(la)}
          {coat && handG(ra)}
        </g>
      )}
      <g transform={`rotate(${pose.tilt ?? 0} 0 ${headY + 40})`}>
        <g transform={`translate(0 ${headY})`}>
          {einstein && (
            <path
              d="M-58,10 L-74,-6 L-62,-14 L-80,-30 L-60,-34 L-70,-56 L-44,-50 L-46,-76 L-22,-62 L-14,-86 L4,-64 L20,-88 L28,-62 L50,-78 L48,-52 L74,-58 L62,-34 L84,-26 L64,-12 L78,6 L58,8"
              fill={WHITE}
              stroke={INK}
              strokeWidth={7}
              strokeLinejoin="round"
            />
          )}
          <circle cx={0} cy={0} r={52} fill={WHITE} stroke={INK} strokeWidth={SW} />
          <Eyes face={face} blink={blink} glasses={!!glasses} />
          {einstein && (
            <path
              d="M-30,14 Q-24,4 -10,8 Q0,2 10,8 Q24,4 30,14 Q22,22 10,18 Q0,24 -10,18 Q-22,22 -30,14 Z"
              fill={WHITE}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
          )}
          <g transform={einstein ? 'translate(0 8)' : undefined}>
            <Mouth face={face} talk={talk} />
          </g>
          {hat === 'mil' && (
              <g>
                <path d="M-60,-22 Q0,-38 60,-22 L54,-8 L-54,-8 Z" fill="#4B5A3C" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-48,-26 Q-40,-74 0,-78 Q40,-74 48,-26 Z" fill="#5C6B4A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-62,-10 Q-20,6 30,-6 L64,-8" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
                <circle cx={0} cy={-44} r={9} fill={YEL} stroke={INK} strokeWidth={4} />
              </g>
            )}
            {hat === 'pirate' && (
              <g>
                <path d="M-96,-30 Q-60,-52 0,-50 Q60,-52 96,-30 Q70,-120 0,-118 Q-70,-120 -96,-30 Z" fill="#141414" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-96,-30 Q0,-70 96,-30" fill="none" stroke={YEL} strokeWidth={7} />
                <circle cx={0} cy={-84} r={13} fill={WHITE} stroke={INK} strokeWidth={3} />
                <path d="M-14,-66 L14,-58 M14,-66 L-14,-58" stroke={WHITE} strokeWidth={5} strokeLinecap="round" />
              </g>
            )}
            {hat === 'bandana' && (
              <g>
                <path d="M-52,-14 Q-50,-60 0,-58 Q50,-60 52,-14 Q0,-30 -52,-14 Z" fill="#B23A2E" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <path d="M50,-22 L74,-6 L62,8 Z" fill="#B23A2E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <circle cx={-20} cy={-36} r={5} fill={WHITE} />
                <circle cx={14} cy={-42} r={5} fill={WHITE} />
              </g>
            )}
            {hat === 'hard' && (
              <g>
                <path d="M-54,-18 Q-50,-74 0,-76 Q50,-74 54,-18 Z" fill="#E8A33A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-66,-16 L66,-16" stroke={INK} strokeWidth={12} strokeLinecap="round" />
                <path d="M0,-76 L0,-24" stroke={INK} strokeWidth={5} opacity={0.5} />
              </g>
            )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- celular + mapa
export const MapScreen: React.FC<{x: number; y: number; w: number; h: number; dot?: [number, number] | null; f: number; dotScale?: number}> = ({
  x,
  y,
  w,
  h,
  dot,
  f,
  dotScale = 1,
}) => {
  const roads: React.ReactNode[] = [];
  for (let i = 0; i < 7; i++) {
    const yy = y + (i + 0.5) * (h / 7) + (rand(i, 3) - 0.5) * 40;
    roads.push(<line key={'h' + i} x1={x - 20} y1={yy} x2={x + w + 20} y2={yy + (rand(i, 4) - 0.5) * 60} stroke={WHITE} strokeWidth={i === 3 ? 0 : 16} />);
  }
  for (let i = 0; i < 4; i++) {
    const xx = x + (i + 0.5) * (w / 4) + (rand(i, 5) - 0.5) * 50;
    roads.push(<line key={'v' + i} x1={xx} y1={y - 20} x2={xx + (rand(i, 6) - 0.5) * 80} y2={y + h + 20} stroke={WHITE} strokeWidth={16} />);
  }
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < 6; i++) {
    blocks.push(
      <rect
        key={i}
        x={x + rand(i, 7) * (w - 120)}
        y={y + rand(i, 8) * (h - 140)}
        width={80 + rand(i, 9) * 70}
        height={60 + rand(i, 10) * 80}
        rx={10}
        fill={LAND}
        opacity={0.8}
      />,
    );
  }
  const pulse = (f % 30) / 30;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#E8F6FF" />
      {blocks}
      {roads}
      <path
        d={`M${x - 20},${y + h * 0.62} C${x + w * 0.3},${y + h * 0.5} ${x + w * 0.6},${y + h * 0.62} ${x + w + 20},${y + h * 0.48}`}
        stroke={YEL}
        strokeWidth={26}
        fill="none"
      />
      <path
        d={`M${x - 20},${y + h * 0.62} C${x + w * 0.3},${y + h * 0.5} ${x + w * 0.6},${y + h * 0.62} ${x + w + 20},${y + h * 0.48}`}
        stroke={INK}
        strokeWidth={3}
        strokeDasharray="18 22"
        fill="none"
        opacity={0.35}
      />
      {dot && (
        <g transform={`translate(${dot[0]} ${dot[1]}) scale(${dotScale})`}>
          <circle r={26 + 46 * pulse} fill={BLUE} opacity={0.35 * (1 - pulse)} />
          <circle r={44} fill={BLUE} opacity={0.2} />
          <circle r={28} fill={BLUE} stroke={WHITE} strokeWidth={8} />
        </g>
      )}
    </g>
  );
};

export const PHONE = {cx: 540, cy: 1000, w: 620, h: 1240, inset: 30};
export const SCREEN = {
  x: PHONE.cx - PHONE.w / 2 + PHONE.inset,
  y: PHONE.cy - PHONE.h / 2 + PHONE.inset,
  w: PHONE.w - 2 * PHONE.inset,
  h: PHONE.h - 2 * PHONE.inset,
};

export const Phone: React.FC<{children?: React.ReactNode; id: string}> = ({children, id}) => {
  const {cx, cy, w, h} = PHONE;
  return (
    <g>
      <rect x={cx - w / 2 + 14} y={cy - h / 2 + 22} width={w} height={h} rx={70} fill={INK} opacity={0.18} />
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={70} fill={INK} />
      <clipPath id={id}>
        <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx={44} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <rect x={cx - 70} y={cy - h / 2 + 46} width={140} height={30} rx={15} fill={INK} />
    </g>
  );
};

// ---------------------------------------------------------------- reloj
export const Clock: React.FC<{x: number; y: number; r: number; a: number; b?: number; face?: string; sw?: number}> = ({
  x,
  y,
  r,
  a,
  b,
  face = WHITE,
  sw = 10,
}) => {
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * Math.PI * 2;
    ticks.push(
      <line
        key={i}
        x1={Math.sin(t) * r * 0.78}
        y1={-Math.cos(t) * r * 0.78}
        x2={Math.sin(t) * r * 0.9}
        y2={-Math.cos(t) * r * 0.9}
        stroke={INK}
        strokeWidth={i % 3 === 0 ? sw * 0.9 : sw * 0.5}
        strokeLinecap="round"
      />,
    );
  }
  const hand = (ang: number, len: number, w: number, c = INK) => (
    <line x1={0} y1={0} x2={Math.sin(d2r(ang)) * len} y2={-Math.cos(d2r(ang)) * len} stroke={c} strokeWidth={w} strokeLinecap="round" />
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={face} stroke={INK} strokeWidth={sw} />
      {ticks}
      {hand(b ?? a / 12, r * 0.5, sw * 0.9)}
      {hand(a, r * 0.72, sw * 0.55, '#E23B2E')}
      <circle r={sw * 0.8} fill={INK} />
    </g>
  );
};

// ---------------------------------------------------------------- satélite (de frente / de costado)
export const Satellite: React.FC<{x: number; y: number; s?: number; rot?: number; clockA?: number; glow?: boolean}> = ({
  x,
  y,
  s = 1,
  rot = 0,
  clockA,
  glow,
}) => {
  const panel = (px: number) => (
    <g>
      <rect x={px} y={-46} width={150} height={92} rx={6} fill="#1E3FA8" stroke={INK} strokeWidth={9} />
      {[1, 2].map((i) => (
        <line key={i} x1={px + i * 50} y1={-46} x2={px + i * 50} y2={46} stroke="#6FA0FF" strokeWidth={4} />
      ))}
      <line x1={px} y1={0} x2={px + 150} y2={0} stroke="#6FA0FF" strokeWidth={4} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {glow && <circle r={150} fill={YEL} opacity={0.18} />}
      <line x1={-200} y1={0} x2={200} y2={0} stroke={INK} strokeWidth={10} />
      {panel(-250)}
      {panel(100)}
      <rect x={-78} y={-70} width={156} height={140} rx={16} fill={YEL} stroke={INK} strokeWidth={10} />
      <line x1={0} y1={70} x2={0} y2={102} stroke={INK} strokeWidth={9} />
      <path d="M-30,96 Q0,130 30,96 Z" fill={WHITE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {clockA !== undefined && <Clock x={0} y={-4} r={46} a={clockA} sw={6} />}
    </g>
  );
};

// ---------------------------------------------------------------- Tierra
export const Earth: React.FC<{x: number; y: number; r: number; spin?: number; ns?: boolean}> = ({x, y, r, spin = 0, ns = true}) => {
  const id = `earth${Math.round(r)}`;
  const blobs = [
    'M-0.55,-0.6 C-0.2,-0.85 0.25,-0.75 0.3,-0.45 C0.35,-0.2 0.05,-0.1 -0.1,0.1 C-0.3,0.35 -0.6,0.2 -0.7,-0.1 C-0.8,-0.35 -0.7,-0.5 -0.55,-0.6 Z',
    'M0.35,0.05 C0.6,-0.1 0.85,0.1 0.8,0.35 C0.75,0.6 0.5,0.75 0.3,0.6 C0.15,0.45 0.15,0.2 0.35,0.05 Z',
    'M-0.35,0.55 C-0.2,0.45 0,0.6 -0.05,0.8 C-0.15,0.95 -0.4,0.85 -0.35,0.55 Z',
    'M-0.12,-1.2 L0.75,-1.2 L0.62,-0.78 C0.45,-0.7 0.3,-0.82 0.15,-0.72 C0,-0.65 -0.08,-0.8 -0.12,-0.9 Z',
  ];
  const ve = ns ? ('non-scaling-stroke' as const) : undefined;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.08} fill="#7FD3FF" opacity={0.25} />
      <clipPath id={id}>
        <circle r={r} />
      </clipPath>
      <circle r={r} fill={OCEAN} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${((spin % 2) - 1) * r * 0.3} 0) scale(${r})`}>
          {blobs.map((d, i) => (
            <path key={i} d={d} fill={LAND} stroke={INK} strokeWidth={ns ? 5 : 0.012} vectorEffect={ve} />
          ))}
        </g>
        <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.9} fill={WHITE} opacity={0.08} />
      </g>
      <circle r={r} fill="none" stroke={INK} strokeWidth={ns ? 8 : r * 0.02} vectorEffect={ve} />
    </g>
  );
};

// ---------------------------------------------------------------- estrellas
export const Stars: React.FC<{n: number; x0: number; y0: number; w: number; h: number; seed?: number; size?: number}> = ({
  n,
  x0,
  y0,
  w,
  h,
  seed = 1,
  size = 4,
}) => (
  <g>
    {Array.from({length: n}).map((_, i) => (
      <circle
        key={i}
        cx={x0 + rand(i, seed) * w}
        cy={y0 + rand(i, seed + 1) * h}
        r={size * (0.4 + rand(i, seed + 2))}
        fill={WHITE}
        opacity={0.35 + 0.65 * rand(i, seed + 3)}
      />
    ))}
  </g>
);

// ---------------------------------------------------------------- ondas de señal
export const Waves: React.FC<{x: number; y: number; f: number; dir?: number; color?: string; s?: number; period?: number}> = ({
  x,
  y,
  f,
  dir = 90,
  color = YEL,
  s = 1,
  period = 16,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${dir - 90}) scale(${s})`}>
    {[0, 1, 2].map((k) => {
      const u = (((f + (k * period) / 3) % period) + period) % period / period;
      const r = 40 + u * 220;
      return (
        <path
          key={k}
          d={`M${-r * 0.55},${r * 0.83} A${r},${r} 0 0 0 ${r * 0.55},${r * 0.83}`}
          stroke={color}
          strokeWidth={14 * (1 - u * 0.5)}
          fill="none"
          strokeLinecap="round"
          opacity={1 - u}
        />
      );
    })}
  </g>
);

// ---------------------------------------------------------------- íconos
export const Wifi: React.FC<{x: number; y: number; s?: number; cross?: number}> = ({x, y, s = 1, cross = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150} fill={YEL} stroke={INK} strokeWidth={12} />
    <g fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round">
      <path d="M-90,-20 Q0,-100 90,-20" />
      <path d="M-58,12 Q0,-40 58,12" />
      <path d="M-26,44 Q0,24 26,44" />
    </g>
    <circle cx={0} cy={74} r={14} fill={INK} />
    {cross > 0 && (
      <line
        x1={-100}
        y1={-100}
        x2={-100 + 200 * cross}
        y2={-100 + 200 * cross}
        stroke="#E23B2E"
        strokeWidth={26}
        strokeLinecap="round"
      />
    )}
  </g>
);

export const Question: React.FC<{x: number; y: number; s: number; rot?: number; o?: number}> = ({x, y, s, rot = 0, o = 1}) => (
  <text
    x={0}
    y={0}
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
    fontFamily="Club"
    fontSize={150}
    textAnchor="middle"
    fill={WHITE}
    stroke={INK}
    strokeWidth={12}
    paintOrder="stroke"
    opacity={o}
  >
    ?
  </text>
);

// flecha circular (adelante = horario, atrás = antihorario)
export const CircArrow: React.FC<{x: number; y: number; r: number; dir: 1 | -1; color?: string; rot?: number}> = ({
  x,
  y,
  r,
  dir,
  color = YEL,
  rot = 0,
}) => {
  const a0 = d2r(-140);
  const a1 = d2r(140);
  const p = (a: number) => [Math.sin(a) * r, -Math.cos(a) * r];
  const [sx, sy] = p(dir === 1 ? a0 : a1);
  const [ex, ey] = p(dir === 1 ? a1 : a0);
  const tip = dir === 1 ? a1 : a0;
  const tx = Math.cos(tip) * dir;
  const ty = Math.sin(tip) * dir;
  const [hx, hy] = [ex, ey];
  const nx = -ty;
  const ny = tx;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path
        d={`M${sx},${sy} A${r},${r} 0 1 ${dir === 1 ? 1 : 0} ${ex},${ey}`}
        fill="none"
        stroke={INK}
        strokeWidth={30}
        strokeLinecap="round"
      />
      <path
        d={`M${sx},${sy} A${r},${r} 0 1 ${dir === 1 ? 1 : 0} ${ex},${ey}`}
        fill="none"
        stroke={color}
        strokeWidth={16}
        strokeLinecap="round"
      />
      <path
        d={`M${hx + tx * 44},${hy + ty * 44} L${hx + nx * 34},${hy + ny * 34} L${hx - nx * 34},${hy - ny * 34} Z`}
        fill={color}
        stroke={INK}
        strokeWidth={8}
        strokeLinejoin="round"
      />
    </g>
  );
};

// líneas de velocidad
export const SpeedLines: React.FC<{x: number; y: number; w: number; h: number; f: number; n?: number; color?: string; dir?: number; o?: number}> = ({
  x,
  y,
  w,
  h,
  f,
  n = 14,
  color = WHITE,
  dir = 1,
  o = 0.8,
}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const len = 120 + rand(i, 21) * 260;
      const yy = y + rand(i, 22) * h;
      const sp = 40 + rand(i, 23) * 50;
      const xx = x + ((((rand(i, 24) * w - f * sp * dir) % (w + len)) + w + len) % (w + len)) - len;
      return <line key={i} x1={xx} y1={yy} x2={xx + len} y2={yy} stroke={color} strokeWidth={6 + rand(i, 25) * 6} strokeLinecap="round" />;
    })}
  </g>
);

// ---------------------------------------------------------------- auto (de costado)
export const Car: React.FC<{x: number; y: number; s?: number; f: number; tilt?: number}> = ({x, y, s = 1, f, tilt = 0}) => {
  const wheel = (wx: number) => (
    <g transform={`translate(${wx} 0) rotate(${f * 24})`}>
      <circle r={46} fill={INK} />
      <circle r={20} fill={WHITE} stroke={INK} strokeWidth={6} />
      <line x1={-20} y1={0} x2={20} y2={0} stroke={INK} strokeWidth={6} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <path d="M-190,-40 L-160,-100 L-70,-110 L-30,-180 L110,-180 L160,-105 L210,-90 L215,-30 L-195,-30 Z" fill={YEL} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <path d="M-15,-168 L40,-168 L40,-110 L-50,-110 Z" fill={SKY} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M54,-168 L102,-168 L140,-110 L54,-110 Z" fill={SKY} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <g transform="translate(14 -104)">
        <Stick x={0} y={0} s={0.34} headOnly face="smile" />
      </g>
      <rect x={196} y={-82} width={20} height={16} rx={4} fill={WHITE} stroke={INK} strokeWidth={5} />
      {wheel(-110)}
      {wheel(130)}
    </g>
  );
};

// ---------------------------------------------------------------- vaca
export const Cow: React.FC<{x: number; y: number; s?: number; blink?: boolean; chew?: number; look?: number}> = ({
  x,
  y,
  s = 1,
  blink,
  chew = 0,
  look = -1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150,-120 Q-210,-170 -230,-120 Q-200,-95 -150,-100 Z" fill={WHITE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M150,-120 Q210,-170 230,-120 Q200,-95 150,-100 Z" fill={WHITE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-90,-190 Q-110,-250 -70,-260" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M-90,-190 Q-110,-250 -70,-260" fill="none" stroke={YEL2} strokeWidth={10} strokeLinecap="round" />
    <path d="M90,-190 Q110,-250 70,-260" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M90,-190 Q110,-250 70,-260" fill="none" stroke={YEL2} strokeWidth={10} strokeLinecap="round" />
    <path d="M-150,-170 Q-160,40 -110,110 L110,110 Q160,40 150,-170 Q0,-230 -150,-170 Z" fill={WHITE} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <path d="M60,-185 Q120,-180 140,-120 Q100,-110 70,-140 Q50,-160 60,-185 Z" fill={INK} />
    <path d="M-140,-30 Q-110,-50 -100,-10 Q-120,10 -140,0 Z" fill={INK} />
    {[-55, 55].map((ex) =>
      blink ? (
        <path key={ex} d={`M${ex - 22},-70 Q${ex},-58 ${ex + 22},-70`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      ) : (
        <g key={ex}>
          <circle cx={ex} cy={-70} r={26} fill={WHITE} stroke={INK} strokeWidth={8} />
          <circle cx={ex + 10 * look} cy={-66} r={12} fill={INK} />
        </g>
      ),
    )}
    <ellipse cx={0} cy={62 + chew * 6} rx={120} ry={70} fill="#FFB3C1" stroke={INK} strokeWidth={12} />
    <ellipse cx={-42} cy={52} rx={14} ry={20} fill={INK} />
    <ellipse cx={42} cy={52} rx={14} ry={20} fill={INK} />
    <path d={`M-40,${100 + chew * 6} Q0,${112 + chew * 10} 40,${100 + chew * 6}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);
