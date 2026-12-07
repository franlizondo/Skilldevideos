// Fernando, el perrito callejero blanco, y la utilería de Resistencia en los años 50.
import React from 'react';
import {clamp, rand} from './cam';
import {INK, WHITE, YEL, YEL2} from './draw';

export const SEPIA = '#F2D9A6';
export const SEPIA2 = '#E2BD7C';
export const ORANGE = '#FF8A3D';
export const ORANGE2 = '#FFB86B';
export const DUSK = '#6B3F5E';
export const NIGHT = '#141A30';
export const NIGHT2 = '#232B4A';
export const LAMP = '#FFC94D';
export const BRONZE = '#B07A3A';
export const BRONZE2 = '#7E5222';
export const LEATHER = '#7A4A2A';
export const GOLD = '#F2C14E';
export const BRICK = '#B5603A';
export const STONE = '#CDBFA6';
export const LEAF = '#5E8C3A';
export const LEAF2 = '#3F6B2A';

// ---------------------------------------------------------------------------------------------------
// FERNANDO (de perfil, mirando a la derecha; pies en y = 0; ~170 de alto con s = 1)
// ---------------------------------------------------------------------------------------------------
export type DogFace = 'normal' | 'happy' | 'sad' | 'proud' | 'alert' | 'wow';
export type DogPose = 'stand' | 'sit' | 'lie';
export type DogProps = {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  pose?: DogPose;
  walk?: number; // fase de la caminata (radianes); undefined = quieto
  wag?: number; // fase del meneo de cola
  face?: DogFace;
  blink?: boolean;
  collar?: boolean;
  glint?: number; // brillo de la chapita 0..1
  wet?: number; // 0..1 empapado
  shake?: number; // 0..1 se sacude (gotas)
  f?: number;
  tilt?: number; // giro de la cabeza (grados, + = nariz abajo)
  ear?: number; // giro extra de la oreja
  bronze?: boolean; // estatua
  shine?: number; // brillo del bronce
  lift?: number; // levantar la nariz (orgullo), grados
  coat?: [string, string, string?]; // otro perro: pelo, oreja, manchas
  turn?: number; // -1..1 escala horizontal para darse vuelta
};

const legPath = (x: number, y: number, a: number, len: number) => {
  const r = (a * Math.PI) / 180;
  return {x2: x + Math.sin(r) * len, y2: y + Math.cos(r) * len};
};

export const Dog: React.FC<DogProps> = ({
  x,
  y,
  s = 1,
  flip,
  pose = 'stand',
  walk,
  wag = 0,
  face = 'normal',
  blink,
  collar,
  glint = 0,
  wet = 0,
  shake = 0,
  f = 0,
  tilt = 0,
  ear = 0,
  bronze,
  shine = 0,
  lift = 0,
  coat,
  turn = 1,
}) => {
  const fur = coat ? coat[0] : bronze ? BRONZE : wet > 0.5 ? '#E6EAF0' : WHITE;
  const fur2 = coat ? coat[1] : bronze ? BRONZE2 : wet > 0.5 ? '#C9CED8' : '#E9E1D2';
  const furFar = coat ? coat[1] : bronze ? BRONZE2 : '#D8D2C6';
  const ink = INK;
  const bob = walk !== undefined ? Math.abs(Math.sin(walk)) * 4 : 0;
  const shk = shake > 0 ? Math.sin(f * 2.2) * 10 * shake : 0;
  const wagA = Math.sin(wag) * 22;
  const legs: React.ReactNode[] = [];
  const leg = (lx: number, ly: number, a: number, len: number, far: boolean, k: string) => {
    const p = legPath(lx, ly, a, len);
    legs.push(
      <g key={k}>
        <line x1={lx} y1={ly} x2={p.x2} y2={p.y2} stroke={ink} strokeWidth={24} strokeLinecap="round" />
        <line x1={lx} y1={ly} x2={p.x2} y2={p.y2} stroke={far ? furFar : fur} strokeWidth={12} strokeLinecap="round" />
      </g>,
    );
  };
  let body: React.ReactNode;
  let head = {x: 70, y: -118};
  let tailBase = {x: -66, y: -84};
  const farLegs: React.ReactNode[] = [];
  if (pose === 'stand') {
    const w = walk ?? 0;
    const sw = walk !== undefined ? 20 : 0;
    leg(40, -68, sw * Math.sin(w + Math.PI), 62, true, 'ff');
    leg(-42, -66, sw * Math.sin(w), 60, true, 'bf');
    farLegs.push(...legs.splice(0));
    leg(50, -66, sw * Math.sin(w), 62, false, 'fn');
    leg(-50, -64, sw * Math.sin(w + Math.PI), 60, false, 'bn');
    body = (
      <g>
        <ellipse cx={0} cy={-80} rx={72} ry={34} fill={fur} stroke={ink} strokeWidth={10} />
        {/* pelo desprolijo */}
        <path d="M-40,-112 l8,-10 l5,9 l8,-9 l4,9 M-4,-114 l7,-9 l4,9" stroke={ink} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M-60,-58 l-4,10 M-30,-48 l-2,10 M20,-48 l2,9" stroke={ink} strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={-14} cy={-88} rx={18} ry={12} fill={fur2} opacity={0.8} />
        {coat?.[2] && <ellipse cx={-30} cy={-84} rx={26} ry={18} fill={coat[2]} />}
        {coat?.[2] && <ellipse cx={24} cy={-70} rx={14} ry={12} fill={coat[2]} />}
      </g>
    );
  } else if (pose === 'sit') {
    head = {x: 46, y: -150};
    tailBase = {x: -52, y: -24};
    leg(30, -84, -2, 84, true, 'ff');
    farLegs.push(...legs.splice(0));
    leg(42, -84, 2, 84, false, 'fn');
    body = (
      <g>
        <ellipse cx={0} cy={-76} rx={40} ry={64} transform="rotate(28 0 -76)" fill={fur} stroke={ink} strokeWidth={10} />
        <ellipse cx={-26} cy={-34} rx={36} ry={30} fill={fur} stroke={ink} strokeWidth={10} />
        <ellipse cx={-6} cy={-6} rx={26} ry={9} fill={fur} stroke={ink} strokeWidth={8} />
        <path d="M-50,-104 l-10,-4 l8,-6 M-58,-70 l-10,-2" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M14,-118 l4,10 M24,-98 l6,8" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      </g>
    );
  } else {
    head = {x: 78, y: -64};
    tailBase = {x: -66, y: -34};
    body = (
      <g>
        <ellipse cx={0} cy={-30} rx={74} ry={30} fill={fur} stroke={ink} strokeWidth={10} />
        <ellipse cx={74} cy={-8} rx={30} ry={10} fill={fur} stroke={ink} strokeWidth={8} />
        <ellipse cx={-40} cy={-8} rx={26} ry={10} fill={fur} stroke={ink} strokeWidth={8} />
        <path d="M-40,-62 l8,-10 l5,9 l8,-9 l4,9" stroke={ink} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    );
  }
  const hx = head.x;
  const hy = head.y;
  const closed = blink || face === 'happy' || face === 'proud';
  const earA = (face === 'sad' ? 14 : face === 'alert' ? -26 : face === 'wow' ? -20 : 0) + ear + (walk !== undefined ? Math.sin(walk * 2) * 6 : 0) + shk * 1.5;
  const tail = (
    <g transform={`rotate(${wagA} ${tailBase.x} ${tailBase.y})`}>
      <path
        d={`M${tailBase.x},${tailBase.y} Q${tailBase.x - 34},${tailBase.y - 20} ${tailBase.x - 30},${tailBase.y - 58}`}
        stroke={ink}
        strokeWidth={20}
        fill="none"
        strokeLinecap="round"
      />
      <path d={`M${tailBase.x},${tailBase.y} Q${tailBase.x - 34},${tailBase.y - 20} ${tailBase.x - 30},${tailBase.y - 58}`} stroke={fur} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={`M${tailBase.x - 30},${tailBase.y - 58} l-6,-8 M${tailBase.x - 30},${tailBase.y - 58} l4,-9`} stroke={ink} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
  const eye =
    face === 'happy' ? (
      <path d={`M${hx + 4},${hy - 6} Q${hx + 11},${hy - 15} ${hx + 18},${hy - 6}`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
    ) : closed ? (
      <path d={`M${hx + 4},${hy - 8} L${hx + 19},${hy - 8}`} stroke={ink} strokeWidth={5} strokeLinecap="round" />
    ) : (
      <g>
        <circle cx={hx + 12} cy={hy - 8} r={face === 'wow' || face === 'alert' ? 8 : 6.5} fill={ink} />
        <circle cx={hx + 14} cy={hy - 11} r={2.2} fill={WHITE} />
      </g>
    );
  const brow =
    face === 'sad' ? (
      <path d={`M${hx + 2},${hy - 24} L${hx + 20},${hy - 18}`} stroke={ink} strokeWidth={5} strokeLinecap="round" />
    ) : face === 'proud' ? (
      <path d={`M${hx + 2},${hy - 20} L${hx + 20},${hy - 24}`} stroke={ink} strokeWidth={5} strokeLinecap="round" />
    ) : face === 'wow' ? (
      <path d={`M${hx + 4},${hy - 26} Q${hx + 12},${hy - 32} ${hx + 20},${hy - 26}`} stroke={ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    ) : null;
  const headG = (
    <g transform={`rotate(${tilt - lift + shk} ${hx - 14} ${hy + 12})`}>
      <circle cx={hx} cy={hy} r={36} fill={fur} stroke={ink} strokeWidth={10} />
      {/* pelo desprolijo de la cabeza */}
      <path d={`M${hx - 18},${hy - 32} l4,-12 l6,10 l5,-12 l5,11`} stroke={ink} strokeWidth={5} fill={fur} strokeLinejoin="round" strokeLinecap="round" />
      {/* hocico */}
      <ellipse cx={hx + 34} cy={hy + 10} rx={24} ry={17} fill={fur} stroke={ink} strokeWidth={9} />
      <ellipse cx={hx + 22} cy={hy + 8} rx={16} ry={12} fill={fur} />
      <ellipse cx={hx + 56} cy={hy + 5} rx={9} ry={7.5} fill={ink} />
      <circle cx={hx + 58} cy={hy + 2} r={2.4} fill={WHITE} opacity={bronze ? 0.3 : 0.8} />
      {face === 'wow' ? (
        <ellipse cx={hx + 42} cy={hy + 24} rx={6} ry={7} fill={ink} />
      ) : (
        <path d={`M${hx + 30},${hy + 22} Q${hx + 40},${hy + 27} ${hx + 50},${hy + 21}`} stroke={ink} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      )}
      {face === 'happy' && !bronze && <path d={`M${hx + 36},${hy + 25} q4,14 12,2`} fill="#F28B9B" stroke={ink} strokeWidth={4} />}
      {eye}
      {brow}
      {/* oreja caída */}
      <g transform={`rotate(${earA} ${hx - 14} ${hy - 26})`}>
        <path
          d={`M${hx - 10},${hy - 30} Q${hx - 40},${hy - 26} ${hx - 36},${hy + 16} Q${hx - 26},${hy + 26} ${hx - 14},${hy + 2} Q${hx - 8},${hy - 14} ${hx - 10},${hy - 30} Z`}
          fill={fur2}
          stroke={ink}
          strokeWidth={9}
          strokeLinejoin="round"
        />
      </g>
      {bronze && shine > 0 && <ellipse cx={hx + 20} cy={hy - 18} rx={14} ry={7} fill={YEL2} opacity={0.6 * shine} transform={`rotate(-20 ${hx + 20} ${hy - 18})`} />}
    </g>
  );
  const neck = pose === 'sit' ? {a: {x: 22, y: -134}, b: {x: 40, y: -110}, tag: {x: 40, y: -104}} : pose === 'lie' ? {a: {x: 52, y: -60}, b: {x: 68, y: -38}, tag: {x: 68, y: -32}} : {a: {x: 44, y: -104}, b: {x: 62, y: -82}, tag: {x: 62, y: -76}};
  const collarG = collar && (
    <g>
      <path d={`M${neck.a.x},${neck.a.y} Q${(neck.a.x + neck.b.x) / 2 - 4},${(neck.a.y + neck.b.y) / 2 + 6} ${neck.b.x},${neck.b.y}`} stroke={ink} strokeWidth={17} fill="none" strokeLinecap="round" />
      <path d={`M${neck.a.x},${neck.a.y} Q${(neck.a.x + neck.b.x) / 2 - 4},${(neck.a.y + neck.b.y) / 2 + 6} ${neck.b.x},${neck.b.y}`} stroke={bronze ? BRONZE2 : LEATHER} strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle cx={neck.tag.x} cy={neck.tag.y + 8} r={9} fill={bronze ? BRONZE : GOLD} stroke={ink} strokeWidth={5} />
      {glint > 0 && (
        <g transform={`translate(${neck.tag.x + 4} ${neck.tag.y + 4}) scale(${glint}) rotate(${f * 3})`}>
          <path d="M0,-30 L5,-5 L30,0 L5,5 L0,30 L-5,5 L-30,0 L-5,-5 Z" fill={YEL2} stroke={ink} strokeWidth={3} />
        </g>
      )}
    </g>
  );
  const drops =
    wet > 0 || shake > 0
      ? Array.from({length: 10}).map((_, i) => {
          const ph = (f * 0.06 + rand(i, 3)) % 1;
          if (shake > 0) {
            const a = rand(i, 5) * Math.PI * 2;
            const r = 60 + ph * 140;
            return <ellipse key={i} cx={Math.cos(a) * r * 1.3} cy={-90 + Math.sin(a) * r * 0.8} rx={6} ry={9} fill="#9FD3FF" stroke={ink} strokeWidth={3} opacity={shake * (1 - ph)} />;
          }
          return <ellipse key={i} cx={-60 + rand(i, 1) * 130} cy={-50 + ph * 50} rx={4} ry={7} fill="#9FD3FF" stroke={ink} strokeWidth={2.5} opacity={wet * (1 - ph)} />;
        })
      : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s * turn} ${s}) translate(0 ${-bob}) rotate(${shk * 0.5} 0 -70)`}>
      {farLegs}
      {tail}
      {legs.slice(0, 0)}
      {body}
      {legs}
      {collarG}
      {headG}
      {wet > 0.5 && !shake && (
        <path d="M-50,-108 l-3,10 M-20,-112 l-2,11 M10,-112 l1,11 M40,-104 l3,10" stroke={ink} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      )}
      {drops}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------------
// UTILERÍA
// ---------------------------------------------------------------------------------------------------
// farol de calle con luz cálida
export const Lamp: React.FC<{x: number; y: number; s?: number; on?: number; f?: number}> = ({x, y, s = 1, on = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 && <circle cx={0} cy={-560} r={170} fill={LAMP} opacity={(0.18 + 0.03 * Math.sin(f * 0.3)) * on} />}
    {on > 0 && <circle cx={0} cy={-560} r={90} fill={LAMP} opacity={0.25 * on} />}
    <rect x={-12} y={-520} width={24} height={520} fill="#2B2B33" stroke={INK} strokeWidth={6} />
    <rect x={-30} y={-20} width={60} height={20} fill="#2B2B33" stroke={INK} strokeWidth={6} />
    <path d="M-40,-520 L40,-520 L28,-600 L-28,-600 Z" fill={on > 0 ? LAMP : '#E8E0C8'} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-50,-600 L50,-600 L0,-640 Z" fill="#2B2B33" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M0,-520 L0,-600" stroke={INK} strokeWidth={4} />
  </g>
);

// mesa redonda de bar con dos sillas (de frente)
export const CafeTable: React.FC<{x: number; y: number; s?: number; cups?: boolean}> = ({x, y, s = 1, cups = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((d) => (
      <g key={d} transform={`translate(${d * 120} 0)`}>
        <path d={`M${-d * 30},-200 L${-d * 30},-110 M${-d * 30},-110 L${d * 30},-110 L${d * 34},0 M${-d * 30},-110 L${-d * 34},0`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
        <rect x={-36} y={-118} width={72} height={14} rx={6} fill="#8A5A2E" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <rect x={-8} y={-150} width={16} height={150} fill="#2B2B33" stroke={INK} strokeWidth={5} />
    <path d="M-50,0 L50,0" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <ellipse cx={0} cy={-156} rx={100} ry={18} fill={WHITE} stroke={INK} strokeWidth={8} />
    {cups && (
      <g>
        <rect x={-50} y={-196} width={26} height={34} rx={4} fill={WHITE} stroke={INK} strokeWidth={5} />
        <path d="M30,-200 L44,-200 L42,-162 L32,-162 Z" fill="#F7E3A0" stroke={INK} strokeWidth={5} />
      </g>
    )}
  </g>
);

// guitarra (cuerpo centrado en x,y; mástil hacia la derecha arriba con rot = -30)
export const GUITAR_HOLE = {x: 0, y: 0};
export const Guitar: React.FC<{x: number; y: number; s?: number; rot?: number; strum?: number}> = ({x, y, s = 1, rot = -30, strum = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={40} y={-10} width={200} height={20} fill="#5A3A1E" stroke={INK} strokeWidth={6} />
    <rect x={232} y={-18} width={46} height={36} rx={6} fill="#5A3A1E" stroke={INK} strokeWidth={6} />
    {[-12, 0, 12].map((d) => (
      <circle key={d} cx={256} cy={d} r={3} fill={INK} />
    ))}
    <path d="M-110,0 C-110,-80 -40,-70 -20,-46 C0,-70 60,-70 70,0 C60,70 0,70 -20,46 C-40,70 -110,80 -110,0 Z" fill="#E0A04A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <circle cx={0} cy={0} r={22} fill="#2B1A0C" stroke={INK} strokeWidth={6} />
    <rect x={-80} y={-14} width={14} height={28} fill="#5A3A1E" stroke={INK} strokeWidth={4} />
    {[-6, 0, 6].map((d) => (
      <line key={d} x1={-73} y1={d + Math.sin(strum * 3 + d) * strum * 2} x2={262} y2={d} stroke="#F3EBD3" strokeWidth={1.6} />
    ))}
  </g>
);

// bandoneón (fuelle que respira)
export const Bandoneon: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0.5}) => {
  const w = 50 + 60 * open;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w - 46} y={-50} width={46} height={100} rx={8} fill="#2B2B33" stroke={INK} strokeWidth={7} />
      <rect x={w} y={-50} width={46} height={100} rx={8} fill="#2B2B33" stroke={INK} strokeWidth={7} />
      <rect x={-w} y={-44} width={2 * w} height={88} fill="#8C2F2F" stroke={INK} strokeWidth={6} />
      {Array.from({length: 7}).map((_, i) => (
        <line key={i} x1={-w + ((i + 1) * 2 * w) / 8} y1={-44} x2={-w + ((i + 1) * 2 * w) / 8} y2={44} stroke={INK} strokeWidth={3} />
      ))}
      {[-24, 0, 24].map((d) => (
        <circle key={d} cx={-w - 23} cy={d} r={5} fill={WHITE} />
      ))}
      {[-24, 0, 24].map((d) => (
        <circle key={d} cx={w + 23} cy={d} r={5} fill={WHITE} />
      ))}
    </g>
  );
};

// nota musical (crooked: torcida y verdosa, desafinada)
export const MNote: React.FC<{x: number; y: number; s?: number; rot?: number; sour?: boolean; o?: number}> = ({x, y, s = 1, rot = 0, sour, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    {sour ? (
      <g>
        <path d="M14,0 Q22,-30 10,-50 Q28,-70 16,-96 L30,-86" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={0} cy={4} rx={18} ry={13} transform="rotate(-40 0 4)" fill="#9BCB5A" stroke={INK} strokeWidth={6} />
      </g>
    ) : (
      <g>
        <path d="M14,0 L14,-80 L44,-70 L44,-50 L14,-60" stroke={INK} strokeWidth={8} fill={YEL} strokeLinejoin="round" />
        <ellipse cx={0} cy={2} rx={18} ry={13} transform="rotate(-25 0 2)" fill={YEL} stroke={INK} strokeWidth={6} />
      </g>
    )}
  </g>
);

// árbol grande de plaza
export const Tree: React.FC<{x: number; y: number; s?: number; f?: number; seed?: number; tint?: string}> = ({x, y, s = 1, f = 0, seed = 1, tint = LEAF}) => {
  const sway = Math.sin(f * 0.03 + seed) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-30,0 L-22,-300 L-60,-380 M-22,-300 L20,-390 M22,-300 L30,0" stroke={INK} strokeWidth={10} fill="#6B4A2A" strokeLinejoin="round" />
      <path d="M-30,0 L-20,-300 L22,-300 L30,0 Z" fill="#6B4A2A" stroke={INK} strokeWidth={10} />
      <g transform={`rotate(${sway} 0 -300)`}>
        {[
          [-120, -420, 120],
          [100, -440, 130],
          [0, -540, 150],
          [-60, -350, 100],
          [80, -360, 100],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx + (rand(i, seed) - 0.5) * 30} cy={cy} r={r} fill={i % 2 ? tint : LEAF2} stroke={INK} strokeWidth={10} />
        ))}
      </g>
    </g>
  );
};

// ramo de flores
export const Flowers: React.FC<{x: number; y: number; s?: number; rot?: number; seed?: number}> = ({x, y, s = 1, rot = 0, seed = 0}) => {
  const cols = ['#FFFFFF', YEL, '#F28B9B', '#FF8A3D', '#E8E0FF'];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0,0 L-14,-60 M0,0 L0,-66 M0,0 L14,-60" stroke={LEAF2} strokeWidth={6} strokeLinecap="round" />
      <path d="M-14,-10 L14,-10 L6,10 L-6,10 Z" fill="#F3EBD3" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[
        [-14, -64],
        [0, -72],
        [14, -64],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={12} fill={cols[(seed + i) % cols.length]} stroke={INK} strokeWidth={4} />
          <circle cx={cx} cy={cy} r={4} fill={i === 1 ? ORANGE : YEL} />
        </g>
      ))}
    </g>
  );
};

// estatua: pedestal de piedra con el perrito de bronce sentado
export const Statue: React.FC<{x: number; y: number; s?: number; f?: number; shine?: number; flip?: boolean; pose?: DogPose}> = ({x, y, s = 1, f = 0, shine = 0, flip, pose = 'sit'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-40} width={240} height={40} fill="#B9AA8E" stroke={INK} strokeWidth={9} />
    <rect x={-95} y={-200} width={190} height={160} fill={STONE} stroke={INK} strokeWidth={9} />
    <rect x={-110} y={-222} width={220} height={26} fill="#B9AA8E" stroke={INK} strokeWidth={9} />
    <rect x={-60} y={-150} width={120} height={60} rx={6} fill={BRONZE} stroke={INK} strokeWidth={6} opacity={0.85} />
    <Dog x={0} y={-222} s={1.05} pose={pose} bronze collar face="normal" f={f} shine={shine} flip={flip} />
  </g>
);

// plato con comida
export const Plate: React.FC<{x: number; y: number; s?: number; full?: number}> = ({x, y, s = 1, full = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {full > 0 && <ellipse cx={0} cy={-14} rx={36 * full} ry={14 * full} fill="#C9702E" stroke={INK} strokeWidth={5} />}
    <ellipse cx={0} cy={-4} rx={60} ry={14} fill={WHITE} stroke={INK} strokeWidth={7} />
  </g>
);

// lluvia en coordenadas de pantalla
export const Rain: React.FC<{f: number; o?: number; n?: number; slant?: number}> = ({f, o = 1, n = 90, slant = -0.25}) =>
  o > 0 ? (
    <g opacity={o} stroke="#BFD7FF" strokeWidth={4} strokeLinecap="round">
      {Array.from({length: n}).map((_, i) => {
        const sp = 46 + rand(i, 2) * 30;
        const yy = ((rand(i, 1) * 2100 + f * sp) % 2100) - 100;
        const xx = (rand(i, 3) * 1300 - 100 - yy * slant) % 1300;
        const len = 50 + rand(i, 4) * 40;
        return <line key={i} x1={xx} y1={yy} x2={xx + len * slant} y2={yy + len} opacity={0.45 + 0.4 * rand(i, 5)} />;
      })}
    </g>
  ) : null;

// relámpago
export const Bolt: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) =>
  o > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M0,0 L-40,160 L10,150 L-30,330 L60,120 L10,130 L40,0 Z" fill={YEL2} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </g>
  ) : null;

// fachada de bar de los 50: toldo, ventanal con luz, puerta y guirnalda de Nochebuena opcional
export const BAR_DOOR = {x: 0, y: -170}; // centro de la puerta (local)
export const BarFront: React.FC<{x: number; y: number; s?: number; night?: boolean; f?: number; garland?: boolean; open?: number; color?: string}> = ({
  x,
  y,
  s = 1,
  night,
  f = 0,
  garland,
  open = 0,
  color = '#C9774A',
}) => {
  const glow = night ? LAMP : '#F7E3A0';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-420} y={-620} width={840} height={620} fill={night ? '#6B3E2A' : color} stroke={INK} strokeWidth={10} />
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M-420,${-560 + i * 62} L420,${-560 + i * 62}`} stroke={INK} strokeWidth={3} opacity={0.18} />
      ))}
      {/* toldo a rayas */}
      <path d="M-440,-470 L440,-470 L400,-390 L-400,-390 Z" fill={YEL} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {Array.from({length: 8}).map((_, i) => (
        <path key={i} d={`M${-440 + i * 110 + 55},-470 L${-440 + i * 110 + 110},-470 L${-400 + i * 100 + 100},-390 L${-400 + i * 100 + 50},-390 Z`} fill={INK} opacity={0.85} />
      ))}
      {/* ventanales */}
      {[-260, 260].map((cx) => (
        <g key={cx}>
          {night && <rect x={cx - 150} y={-370} width={300} height={260} fill={LAMP} opacity={0.35} transform={`translate(0 ${-2 * Math.sin(f * 0.2)})`} />}
          <rect x={cx - 120} y={-350} width={240} height={220} fill={glow} stroke={INK} strokeWidth={9} />
          <path d={`M${cx},-350 L${cx},-130 M${cx - 120},-250 L${cx + 120},-250`} stroke={INK} strokeWidth={6} />
          {/* siluetas adentro */}
          {[0, 1].map((k) => (
            <g key={k} opacity={0.55}>
              <circle cx={cx - 60 + k * 110} cy={-200} r={22} fill="#6B3E2A" />
              <rect x={cx - 80 + k * 110} y={-178} width={40} height={48} rx={12} fill="#6B3E2A" />
            </g>
          ))}
        </g>
      ))}
      {/* puerta */}
      <rect x={-80} y={-340} width={160} height={340} fill={night ? LAMP : '#F7E3A0'} stroke={INK} strokeWidth={9} />
      <g transform={`translate(-80 0) scale(${1 - 0.8 * open} 1)`}>
        <rect x={0} y={-340} width={160} height={340} fill="#5A3A1E" stroke={INK} strokeWidth={9} />
        <rect x={24} y={-310} width={112} height={140} fill={glow} stroke={INK} strokeWidth={6} />
        <circle cx={136} cy={-160} r={8} fill={GOLD} stroke={INK} strokeWidth={4} />
      </g>
      {/* cartel sin letras */}
      <rect x={-200} y={-590} width={400} height={90} rx={12} fill="#2B2B33" stroke={INK} strokeWidth={8} />
      <circle cx={-140} cy={-545} r={18} fill={YEL} />
      <circle cx={140} cy={-545} r={18} fill={YEL} />
      <path d="M-90,-545 L90,-545" stroke={YEL} strokeWidth={14} strokeLinecap="round" strokeDasharray="1 30" />
      {garland && (
        <g>
          <path d="M-430,-480 Q-215,-420 0,-480 Q215,-420 430,-480" stroke={LEAF2} strokeWidth={10} fill="none" />
          {Array.from({length: 13}).map((_, i) => {
            const t = i / 12;
            const gx = -430 + t * 860;
            const gy = -480 + 60 * Math.sin(Math.PI * ((t * 2) % 1));
            const c = ['#E8382E', YEL, '#2F7BFF', '#F28B9B'][i % 4];
            const on = (Math.floor(f / 8) + i) % 3 !== 0;
            return <circle key={i} cx={gx} cy={gy + 10} r={10} fill={on ? c : '#555'} stroke={INK} strokeWidth={4} />;
          })}
        </g>
      )}
    </g>
  );
};

// fachadas bajas de los 50, en fila
export const OldFacades: React.FC<{x: number; y: number; n?: number; seed?: number; night?: boolean}> = ({x, y, n = 6, seed = 1, night}) => {
  const cols = night ? ['#3A2E44', '#2E3550', '#463048', '#33304A'] : ['#E8B07A', '#D98E5F', '#F0C890', '#C9774A', '#E2A36B'];
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({length: n}).map((_, i) => {
        const h = 380 + Math.floor(rand(i, seed) * 4) * 60;
        const c = cols[Math.floor(rand(i, seed + 1) * cols.length)];
        return (
          <g key={i} transform={`translate(${i * 300} 0)`}>
            <rect x={0} y={-h} width={300} height={h} fill={c} stroke={INK} strokeWidth={9} />
            <rect x={-6} y={-h - 26} width={312} height={30} fill={night ? '#2A2338' : '#B9AA8E'} stroke={INK} strokeWidth={8} />
            {[60, 180].map((wx, k) => (
              <g key={k}>
                <rect x={wx} y={-h + 70} width={70} height={130} fill={night ? (rand(i * 2 + k, seed) > 0.4 ? LAMP : '#1A1E33') : '#6B8FA8'} stroke={INK} strokeWidth={7} />
                <path d={`M${wx - 8},${-h + 64} L${wx + 78},${-h + 64}`} stroke={INK} strokeWidth={7} />
              </g>
            ))}
            {i % 2 === 0 && <rect x={115} y={-170} width={70} height={170} fill={night ? '#2A2338' : '#7A4A2A'} stroke={INK} strokeWidth={7} />}
          </g>
        );
      })}
    </g>
  );
};

// casa de gobierno (fachada simple, sin letras)
export const CasaGob: React.FC<{x: number; y: number; s?: number; dusk?: boolean}> = ({x, y, s = 1, dusk}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-460} y={-420} width={920} height={420} fill={dusk ? '#C98F7A' : '#EDE3CF'} stroke={INK} strokeWidth={10} />
    <path d="M-200,-420 L0,-540 L200,-420 Z" fill={dusk ? '#B57A68' : '#E0D4BA'} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-400 + i * 110} y={-380} width={34} height={340} fill={dusk ? '#E0B09A' : WHITE} stroke={INK} strokeWidth={7} />
    ))}
    <rect x={-480} y={-40} width={960} height={40} fill={dusk ? '#A87060' : '#D4C6AA'} stroke={INK} strokeWidth={9} />
    <path d="M0,-540 L0,-640" stroke={INK} strokeWidth={8} />
    <path d="M0,-640 L80,-625 L0,-605 Z" fill="#7FB8E8" stroke={INK} strokeWidth={5} />
  </g>
);

// faros de auto a lo lejos (sólo luz)
export const Headlights: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {[-60, 60].map((dx) => (
      <g key={dx}>
        <circle cx={dx} cy={0} r={90} fill={LAMP} opacity={0.18} />
        <circle cx={dx} cy={0} r={46} fill={YEL2} opacity={0.5} />
        <circle cx={dx} cy={0} r={20} fill={WHITE} />
      </g>
    ))}
  </g>
);

// destello suave alrededor de algo
export const Halo: React.FC<{x: number; y: number; r: number; o?: number; c?: string}> = ({x, y, r, o = 1, c = YEL2}) =>
  o > 0 ? (
    <g opacity={clamp(o)}>
      <circle cx={x} cy={y} r={r} fill={c} opacity={0.18} />
      <circle cx={x} cy={y} r={r * 0.6} fill={c} opacity={0.25} />
    </g>
  ) : null;

// mesa del veterinario con un cajón de collares
export const VetTable: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-170} width={300} height={24} fill={WHITE} stroke={INK} strokeWidth={8} />
    <path d="M-130,-146 L-130,0 M130,-146 L130,0" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <rect x={-110} y={-230} width={110} height={60} fill="#8A5A2E" stroke={INK} strokeWidth={7} />
    {[-90, -60, -30].map((cx) => (
      <circle key={cx} cx={cx} cy={-236} r={10} fill="none" stroke={LEATHER} strokeWidth={7} />
    ))}
    <rect x={30} y={-214} width={80} height={44} rx={6} fill={WHITE} stroke={INK} strokeWidth={6} />
    <path d="M70,-206 L70,-178 M56,-192 L84,-192" stroke="#E8382E" strokeWidth={8} strokeLinecap="round" />
  </g>
);

// guirnalda de lamparitas cruzando la calle (fiestas)
export const Bulbs: React.FC<{x0: number; x1: number; y: number; sag?: number; f: number; n?: number}> = ({x0, x1, y, sag = 80, f, n = 14}) => (
  <g>
    <path d={`M${x0},${y} Q${(x0 + x1) / 2},${y + 2 * sag} ${x1},${y}`} stroke={INK} strokeWidth={5} fill="none" />
    {Array.from({length: n}).map((_, i) => {
      const t = (i + 0.5) / n;
      const bx = x0 + (x1 - x0) * t;
      const by = y + 2 * sag * t * (1 - t) * 2 * 0.5 * 2;
      const on = (Math.floor(f / 6) + i) % 4 !== 0;
      return (
        <g key={i}>
          {on && <circle cx={bx} cy={by + 14} r={26} fill={LAMP} opacity={0.3} />}
          <circle cx={bx} cy={by + 14} r={11} fill={on ? [YEL, '#FF8A3D', '#F28B9B', WHITE][i % 4] : '#777'} stroke={INK} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

export const unusedPerro = {ORANGE2, BRICK, SEPIA2};
