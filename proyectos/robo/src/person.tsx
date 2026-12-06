// Personajes stickman del short «El Gritón»: cabeza blanca redonda, contorno negro grueso, ropa según el papel.
import React from 'react';
import {INK, WHITE, YEL, Limb, Pose, POSE_STAND} from './draw';

export const HOOD = '#2F3644'; // buzo de Julio
export const SUIT = '#1A1D24';
export const POLICE = '#1F3C88';
export const SHIRT = '#CFE8FF';
export const HAIR = '#111111';

export type Outfit = 'hoodie' | 'suit' | 'shirt' | 'police' | 'robe' | 'coat' | 'leather' | 'guayabera' | 'vest' | 'none';
export type PFace = 'normal' | 'wink' | 'wow' | 'smile' | 'think' | 'happy' | 'frown' | 'sad' | 'grin' | 'scared';
export type Hair = 'julio' | 'bob' | 'gray' | 'slick' | 'white' | 'young' | 'pony' | 'bun' | 'none';

const d2r = (a: number) => (a * Math.PI) / 180;
function limb(x: number, y: number, side: number, [a1, a2]: Limb, l1: number, l2: number) {
  const t1 = d2r(a1) * side;
  const x1 = x + Math.sin(t1) * l1;
  const y1 = y + Math.cos(t1) * l1;
  const t2 = t1 + d2r(a2) * side;
  const x2 = x1 + Math.sin(t2) * l2;
  const y2 = y1 + Math.cos(t2) * l2;
  return {pts: `${x},${y} ${x1},${y1} ${x2},${y2}`, hand: [x2, y2] as [number, number], elbow: [x1, y1] as [number, number], sh: [x, y] as [number, number]};
}

const COL: Record<Outfit, string> = {hoodie: HOOD, suit: SUIT, shirt: SHIRT, police: POLICE, robe: '#15161A', coat: WHITE, leather: '#7A4A2A', guayabera: '#F3EBD3', vest: '#1F2A44', none: INK};

const FaceG: React.FC<{face: PFace; blink: boolean; talk: number; glasses?: boolean; sunglasses?: boolean; look?: number}> = ({
  face,
  blink,
  talk,
  glasses,
  sunglasses,
  look = 0,
}) => {
  const ex = 18;
  const ey = -6;
  const big = face === 'wow' || face === 'scared' ? 9 : 6.5;
  const ln = {stroke: INK, strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const};
  const eye = (x: number, closed: boolean) =>
    closed ? <path d={`M${x - 8},${ey} Q${x},${ey + 6} ${x + 8},${ey}`} {...ln} /> : <circle cx={x + look * 5} cy={ey} r={big} fill={INK} />;
  let mouth: React.ReactNode;
  if (face === 'wow' || face === 'scared') mouth = <ellipse cx={0} cy={22} rx={9} ry={12 + 3 * talk} fill={INK} />;
  else if (face === 'frown' || face === 'sad') mouth = <path d={`M-14,${27 + 2 * talk} Q0,${16 - 3 * talk} 14,${27 + 2 * talk}`} {...ln} />;
  else if (face === 'smile' || face === 'wink') mouth = <path d={`M-16,14 Q0,${30 + 6 * talk} 16,14`} {...ln} />;
  else if (face === 'happy' || face === 'grin') mouth = <path d={`M-18,12 Q0,${34 + 6 * talk} 18,12 Z`} {...ln} fill={INK} />;
  else if (face === 'think') mouth = <path d="M-12,22 Q2,18 14,24" {...ln} />;
  else mouth = <path d={`M-12,20 Q0,${24 + 6 * talk} 12,20`} {...ln} />;
  return (
    <g>
      {sunglasses ? (
        <g>
          <rect x={-40} y={-20} width={34} height={24} rx={8} fill={INK} />
          <rect x={6} y={-20} width={34} height={24} rx={8} fill={INK} />
          <path d="M-6,-12 L6,-12 M-40,-14 L-52,-18 M40,-14 L52,-18" stroke={INK} strokeWidth={5} />
          <path d="M-34,-15 L-24,-15 M12,-15 L22,-15" stroke="#6B7690" strokeWidth={4} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {eye(-ex, blink)}
          {eye(ex, blink || face === 'wink')}
        </g>
      )}
      {glasses && !sunglasses && (
        <g fill="none" stroke={INK} strokeWidth={5}>
          <circle cx={-ex} cy={ey} r={16} />
          <circle cx={ex} cy={ey} r={16} />
          <path d={`M${-ex + 16},${ey} Q0,${ey - 6} ${ex - 16},${ey}`} />
        </g>
      )}
      {(face === 'frown' || face === 'think') && (
        <g {...ln}>
          <path d="M-32,-28 L-8,-20" />
          <path d="M8,-20 L32,-28" />
        </g>
      )}
      {(face === 'sad' || face === 'scared' || face === 'wow') && (
        <g {...ln}>
          <path d="M-32,-30 L-10,-36" />
          <path d="M10,-36 L32,-30" />
        </g>
      )}
      {mouth}
    </g>
  );
};

export type PersonProps = {
  x: number;
  y: number; // pies
  s?: number;
  pose?: Pose;
  face?: PFace;
  blink?: boolean;
  talk?: number;
  outfit?: Outfit;
  hair?: Hair;
  glasses?: boolean;
  sunglasses?: boolean;
  cap?: boolean;
  headset?: boolean;
  helmet?: boolean; // casco de carrera antiguo con antiparras
  goggles?: boolean; // antiparras puestas sobre los ojos
  armband?: boolean; // brazalete rojo y negro
  mustache?: boolean;
  riot?: boolean; // casco policial con visera
  paint?: boolean; // manos con pintura (artista)
  color?: string; // color de la ropa (reemplaza el del atuendo)
  back?: boolean; // de espaldas
  flip?: boolean;
  look?: number;
  noLegs?: boolean;
  tint?: string; // luz de color sobre la cara (verde del monitor)
  tintO?: number;
};

export const Person: React.FC<PersonProps> = ({
  x,
  y,
  s = 1,
  pose = POSE_STAND,
  face = 'normal',
  blink = false,
  talk = 0,
  outfit = 'none',
  hair = 'none',
  glasses,
  sunglasses,
  cap,
  headset,
  helmet,
  goggles,
  armband,
  mustache,
  riot,
  paint,
  color,
  back,
  flip,
  look,
  noLegs,
  tint,
  tintO = 0.25,
}) => {
  const bob = pose.bob ?? 0;
  const hipY = -128 + bob;
  const shY = -236 + bob;
  const headY = -296 + bob;
  const st = {stroke: INK, strokeWidth: 12, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none'};
  const shx = outfit !== 'none' ? 30 : 0; // los brazos salen del borde del hombro
  const la = limb(-shx, shY, -1, pose.la, 62, 58);
  const ra = limb(shx, shY, 1, pose.ra, 62, 58);
  const ll = limb(0, hipY, -1, pose.ll, 66, 62);
  const rl = limb(0, hipY, 1, pose.rl, 66, 62);
  const c = color ?? COL[outfit];
  const clothed = outfit !== 'none';
  const sleeve = (pts: string, hand: [number, number], k: string) => (
    <g key={k}>
      {clothed ? (
        <g>
          <polyline points={pts} stroke={INK} strokeWidth={32} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <polyline points={pts} stroke={c} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      ) : (
        <polyline points={pts} {...st} />
      )}
      {clothed && <circle cx={hand[0]} cy={hand[1]} r={13} fill={WHITE} stroke={INK} strokeWidth={7} />}
      {paint && (
        <g>
          <circle cx={hand[0] - 5} cy={hand[1] - 3} r={6} fill="#2F7BFF" />
          <circle cx={hand[0] + 5} cy={hand[1] + 4} r={5} fill="#E63946" />
          <circle cx={hand[0] + 3} cy={hand[1] - 6} r={4} fill={YEL} />
        </g>
      )}
    </g>
  );
  const robe = outfit === 'robe' || outfit === 'coat';
  const bot = outfit === 'robe' ? -14 : outfit === 'coat' ? hipY + 40 : hipY + 14;
  const wb = outfit === 'robe' ? 66 : outfit === 'coat' ? 52 : 42;
  const torso = clothed && (
    <g>
      <path d={`M-36,${shY - 8} Q0,${shY - 16} 36,${shY - 8} L${wb},${bot} Q0,${bot + 8} ${-wb},${bot} Z`} fill={c} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {!back && outfit === 'hoodie' && (
        <g>
          <path d={`M-26,${hipY - 40} L26,${hipY - 40} L32,${hipY + 4} L-32,${hipY + 4} Z`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M-12,${shY - 6} L-14,${shY + 40} M12,${shY - 6} L14,${shY + 40}`} stroke={YEL} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      {!back && (outfit === 'suit' || outfit === 'police') && (
        <g>
          <path d={`M-18,${shY - 10} L0,${shY + 40} L18,${shY - 10} Z`} fill={WHITE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M-6,${shY - 4} L6,${shY - 4} L8,${shY + 30} L0,${shY + 42} L-8,${shY + 30} Z`} fill={outfit === 'suit' ? INK : '#0E1F4D'} />
          <path d={`M-18,${shY - 10} L0,${shY + 40} M18,${shY - 10} L0,${shY + 40}`} stroke={INK} strokeWidth={6} />
          {outfit === 'police' && <circle cx={-22} cy={shY + 40} r={10} fill={YEL} stroke={INK} strokeWidth={4} />}
        </g>
      )}
      {!back && outfit === 'shirt' && (
        <g>
          <path d={`M-22,${shY - 10} L0,${shY + 10} L22,${shY - 10} L14,${shY + 14} L0,${shY + 8} L-14,${shY + 14} Z`} fill={WHITE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M0,${shY + 10} L0,${bot - 4}`} stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={6} cy={shY + 34 + i * 26} r={3.5} fill={INK} />
          ))}
        </g>
      )}
      {!back && outfit === 'leather' && (
        <g>
          <path d={`M-30,${shY - 10} L-6,${shY + 26} L-26,${shY + 30} Z M30,${shY - 10} L6,${shY + 26} L26,${shY + 30} Z`} fill="#5E3820" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M-6,${shY + 26} L6,${shY + 26}`} stroke={INK} strokeWidth={4} />
          <path d={`M0,${shY + 26} L0,${bot - 4}`} stroke="#C9A061" strokeWidth={5} />
          <path d={`M-30,${hipY - 30} L-12,${hipY - 30} M12,${hipY - 30} L30,${hipY - 30}`} stroke={INK} strokeWidth={4} />
        </g>
      )}
      {!back && outfit === 'guayabera' && (
        <g>
          <path d={`M-22,${shY - 10} L0,${shY + 10} L22,${shY - 10} L14,${shY + 14} L0,${shY + 8} L-14,${shY + 14} Z`} fill={WHITE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M-18,${shY + 20} L-20,${bot - 6} M18,${shY + 20} L20,${bot - 6} M0,${shY + 10} L0,${bot - 4}`} stroke="#C8BB98" strokeWidth={4} />
          <rect x={-30} y={hipY - 36} width={18} height={16} rx={3} fill="none" stroke="#C8BB98" strokeWidth={4} />
          <rect x={12} y={hipY - 36} width={18} height={16} rx={3} fill="none" stroke="#C8BB98" strokeWidth={4} />
        </g>
      )}
      {outfit === 'vest' && (
        <g>
          <rect x={-40} y={shY + 36} width={80} height={16} fill={YEL} stroke={INK} strokeWidth={4} />
          {!back && <path d={`M-14,${shY - 8} L0,${shY + 8} L14,${shY - 8}`} fill="none" stroke={INK} strokeWidth={5} />}
          <path d={`M-30,${hipY - 34} L-12,${hipY - 34} M12,${hipY - 34} L30,${hipY - 34}`} stroke={INK} strokeWidth={5} />
        </g>
      )}
      {!back && outfit === 'robe' && <path d={`M-14,${shY - 10} L0,${shY + 20} L14,${shY - 10}`} fill={WHITE} stroke={INK} strokeWidth={5} />}
      {!back && outfit === 'coat' && (
        <g>
          <path d={`M-18,${shY - 6} L0,${shY + 34} L18,${shY - 6}`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M0,${shY + 34} L0,${bot}`} stroke={INK} strokeWidth={5} />
        </g>
      )}
      {outfit === 'hoodie' && (
        <path d={`M-40,${shY - 4} Q-46,${shY - 40} -20,${shY - 30} M40,${shY - 4} Q46,${shY - 40} 20,${shY - 30}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      )}
    </g>
  );
  const hairFront =
    hair === 'julio' ? (
      <path
        d="M-53,-4 C-60,-48 -30,-66 2,-64 C36,-64 60,-44 53,-6 L44,-20 L36,-10 L28,-26 L16,-16 L6,-30 L-6,-18 L-18,-30 L-28,-16 L-38,-26 L-46,-10 Z"
        fill={HAIR}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
    ) : hair === 'slick' || hair === 'white' ? (
      <g>
        <path d="M-50,-14 C-52,-50 -26,-62 6,-60 C34,-58 52,-46 50,-14 C44,-34 30,-44 8,-46 C-14,-46 -34,-38 -50,-14 Z" fill={hair === 'white' ? '#E8EAEE' : '#3A2A1E'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-30,-44 Q0,-58 30,-48 M-24,-36 Q4,-50 36,-40" fill="none" stroke={hair === 'white' ? '#B8BDC8' : '#1A120C'} strokeWidth={4} strokeLinecap="round" />
      </g>
    ) : hair === 'pony' ? (
      <path d="M-50,-8 C-54,-50 -26,-64 4,-62 C34,-60 54,-46 50,-8 C44,-36 26,-46 4,-46 C-18,-46 -38,-34 -50,-8 Z" fill="#2A1C12" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ) : hair === 'bun' ? (
      <path d="M-50,-8 C-54,-50 -26,-64 4,-62 C34,-60 54,-46 50,-8 C40,-30 24,-40 0,-40 C-24,-40 -40,-30 -50,-8 Z" fill="#D9DDE3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ) : hair === 'young' ? (
      <path d="M-52,-10 C-58,-52 -28,-66 2,-64 C34,-64 58,-48 52,-10 C44,-30 30,-38 10,-36 L4,-46 L-8,-34 C-28,-34 -44,-26 -52,-10 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ) : hair === 'bob' ? (
      <path d="M-56,30 C-66,-40 -40,-66 0,-64 C40,-66 66,-40 56,30 L40,30 C44,-10 30,-30 0,-34 C-30,-30 -44,-10 -40,30 Z" fill="#3B2A1E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ) : hair === 'gray' ? (
      <g fill="#D9DDE3" stroke={INK} strokeWidth={5}>
        <path d="M-54,-2 Q-70,-20 -52,-40 Q-60,-12 -44,-10 Z" />
        <path d="M54,-2 Q70,-20 52,-40 Q60,-12 44,-10 Z" />
      </g>
    ) : null;
  const hairBack =
    hair === 'julio' ? (
      <path d="M-53,0 C-60,-50 -30,-66 0,-64 C30,-66 60,-50 53,0 C52,30 40,48 22,52 L14,40 L4,54 L-6,40 L-16,52 L-26,40 C-44,40 -52,26 -53,0 Z" fill={HAIR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ) : hair === 'slick' || hair === 'white' || hair === 'young' ? (
      <path d="M-53,0 C-60,-50 -30,-66 0,-64 C30,-66 60,-50 53,0 C40,20 -40,20 -53,0 Z" fill={hair === 'white' ? '#E8EAEE' : hair === 'young' ? HAIR : '#3A2A1E'} stroke={INK} strokeWidth={6} />
    ) : hair === 'bob' ? (
      <path d="M-56,30 C-66,-40 -40,-66 0,-64 C40,-66 66,-40 56,30 Z" fill="#3B2A1E" stroke={INK} strokeWidth={6} />
    ) : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${pose.lean ?? 0} 0 ${hipY})`}>
      {!noLegs && (
        <g>
          <polyline points={ll.pts} {...st} strokeWidth={clothed ? 16 : 12} />
          <polyline points={rl.pts} {...st} strokeWidth={clothed ? 16 : 12} />
        </g>
      )}
      {outfit === 'hoodie' && back && <ellipse cx={0} cy={shY + 6} rx={46} ry={26} fill={HOOD} stroke={INK} strokeWidth={8} />}
      {clothed ? torso : <line x1={0} y1={shY - 10} x2={0} y2={hipY} {...st} />}
      {robe && clothed ? null : null}
      {sleeve(la.pts, la.hand, 'l')}
      {armband && clothed && (() => {
        const mx = la.sh[0] + (la.elbow[0] - la.sh[0]) * 0.55;
        const my = la.sh[1] + (la.elbow[1] - la.sh[1]) * 0.55;
        const ang = (Math.atan2(la.elbow[1] - la.sh[1], la.elbow[0] - la.sh[0]) * 180) / Math.PI;
        return (
          <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
            <rect x={-12} y={-17} width={12} height={34} fill="#D62828" stroke={INK} strokeWidth={4} />
            <rect x={0} y={-17} width={12} height={34} fill={INK} stroke={INK} strokeWidth={4} />
          </g>
        );
      })()}
      {sleeve(ra.pts, ra.hand, 'r')}
      <g transform={`rotate(${pose.tilt ?? 0} 0 ${headY + 40})`}>
        <g transform={`translate(0 ${headY})`}>
          {hair === 'pony' && !riot && <path d="M30,-30 Q78,-10 70,40 Q66,70 54,84 Q50,50 40,20 Z" fill="#2A1C12" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
          {hair === 'bun' && <circle cx={0} cy={-62} r={24} fill="#D9DDE3" stroke={INK} strokeWidth={6} />}
          <circle cx={0} cy={0} r={52} fill={WHITE} stroke={INK} strokeWidth={12} />
          {tint && <circle cx={0} cy={0} r={46} fill={tint} opacity={tintO} />}
          {back ? (
            hairBack
          ) : (
            <g>
              <FaceG face={face} blink={blink} talk={talk} glasses={glasses} sunglasses={sunglasses} look={look} />
              {!helmet && !riot && hairFront}
            </g>
          )}
          {mustache && !back && <path d="M-26,14 Q-14,4 0,10 Q14,4 26,14 Q14,20 0,15 Q-14,20 -26,14 Z" fill="#2A1C12" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
          {helmet && (
            <g>
              <path d="M-58,-4 C-62,-60 -30,-78 0,-78 C30,-78 62,-60 58,-4 L44,-8 C42,-40 24,-52 0,-52 C-24,-52 -42,-40 -44,-8 Z" fill="#E9E2CF" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
              <path d="M-58,-4 L-62,30 L-46,30 L-44,-8 M58,-4 L62,30 L46,30 L44,-8" fill="#7A4A2A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <path d="M-10,-78 L10,-78 L8,-54 L-8,-54 Z" fill="#D62828" />
              {goggles ? (
                <g>
                  <path d="M-56,-8 L56,-8" stroke="#5E3820" strokeWidth={10} />
                  <circle cx={-18} cy={-6} r={17} fill="#9FD8E8" stroke={INK} strokeWidth={7} />
                  <circle cx={18} cy={-6} r={17} fill="#9FD8E8" stroke={INK} strokeWidth={7} />
                  <path d="M-26,-14 L-16,-14 M10,-14 L20,-14" stroke={WHITE} strokeWidth={4} strokeLinecap="round" />
                </g>
              ) : (
                <g>
                  <path d="M-50,-46 L50,-46" stroke="#5E3820" strokeWidth={8} />
                  <circle cx={-18} cy={-50} r={13} fill="#9FD8E8" stroke={INK} strokeWidth={6} />
                  <circle cx={18} cy={-50} r={13} fill="#9FD8E8" stroke={INK} strokeWidth={6} />
                </g>
              )}
            </g>
          )}
          {riot && (
            <g>
              <path d="M-60,6 C-64,-62 -30,-80 0,-80 C30,-80 64,-62 60,6 L46,6 C44,-36 26,-50 0,-50 C-26,-50 -44,-36 -46,6 Z" fill="#1F2A44" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
              {!back && <path d="M-50,-30 Q0,-44 50,-30 L50,24 Q0,34 -50,24 Z" fill="#9FD8E8" opacity={0.35} stroke={INK} strokeWidth={5} />}
            </g>
          )}
          {cap && (
            <g>
              <path d="M-52,-26 L-56,-58 Q0,-86 56,-58 L52,-26 Z" fill={POLICE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
              <path d="M-56,-26 Q0,-36 62,-26 L70,-16 Q0,-22 -56,-16 Z" fill={INK} />
              {!back && <circle cx={0} cy={-50} r={9} fill={YEL} stroke={INK} strokeWidth={3} />}
            </g>
          )}
          {headset && (
            <g>
              <path d="M-56,-4 Q-58,-72 0,-74 Q58,-72 56,-4" fill="none" stroke={INK} strokeWidth={10} />
              <rect x={-68} y={-20} width={22} height={40} rx={8} fill={INK} />
              <rect x={46} y={-20} width={22} height={40} rx={8} fill={INK} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

export const SIT: Pose = {la: [30, 40], ra: [30, 40], ll: [80, -80], rl: [80, -80]};
