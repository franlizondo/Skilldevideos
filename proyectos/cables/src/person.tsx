// Personajes stickman del short «El Gritón»: cabeza blanca redonda, contorno negro grueso, ropa según el papel.
import React from 'react';
import {INK, WHITE, YEL, Limb, Pose, POSE_STAND} from './draw';

export const HOOD = '#2F3644'; // buzo de Julio
export const SUIT = '#1A1D24';
export const POLICE = '#1F3C88';
export const SHIRT = '#CFE8FF';
export const HAIR = '#111111';

export type Outfit = 'hoodie' | 'suit' | 'shirt' | 'police' | 'robe' | 'coat' | 'leather' | 'guayabera' | 'vest' | 'king' | 'gown' | 'pope' | 'toga' | 'linen' | 'frock' | 'none';
export type PFace = 'normal' | 'wink' | 'wow' | 'smile' | 'think' | 'happy' | 'frown' | 'sad' | 'grin' | 'scared';
export type Hair = 'julio' | 'bob' | 'gray' | 'slick' | 'white' | 'young' | 'pony' | 'bun' | 'ginger' | 'redlong' | 'wig' | 'egypt' | 'none';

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

const COL: Record<Outfit, string> = {hoodie: HOOD, suit: SUIT, shirt: SHIRT, police: POLICE, robe: '#15161A', coat: WHITE, leather: '#7A4A2A', guayabera: '#F3EBD3', vest: '#1F2A44', king: '#D4A017', gown: '#C0392B', pope: WHITE, toga: '#F4EFE4', linen: '#F7F2E6', frock: '#2A2E3A', none: INK};
export const GINGER = '#C8501E';
export const GOLD = '#E8B923';
export const GOLD2 = '#B8860B';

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
  beard?: boolean; // barba colorada
  crown?: boolean;
  plumed?: boolean; // gorra negra con pluma
  mitre?: boolean; // mitra de obispo sobre la corona
  papal?: boolean; // sombrero alto blanco del Papa
  hood?: string; // tocado de época (color)
  fat?: number; // 0..1
  pearls?: boolean;
  cane?: boolean;
  tint?: string; // luz de color sobre la cara (verde del monitor)
  tintO?: number;
  tricorn?: boolean; // sombrero de tres picos
  bicorne?: boolean; // sombrero de soldado revolucionario
  whitebeard?: boolean; // barba blanca larga (Pitágoras)
  cravat?: boolean; // corbatín de encaje
  falcon?: boolean; // cabeza de halcón (Ra)
  sundisk?: number; // disco solar sobre la cabeza (brillo 0..1)
  isis?: boolean; // tocado de Isis
  wings?: number; // alas doradas abiertas (0..1)
  collar?: boolean; // collar egipcio dorado
  leopard?: boolean; // banda de piel de leopardo (sacerdote)
  cloak?: string; // capa con capucha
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
  beard,
  crown,
  plumed,
  mitre,
  papal,
  hood,
  fat = 0,
  pearls,
  cane,
  tricorn,
  bicorne,
  whitebeard,
  cravat,
  falcon,
  sundisk = 0,
  isis,
  wings = 0,
  collar,
  leopard,
  cloak,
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
          <polyline points={pts} stroke={INK} strokeWidth={outfit === 'king' ? 44 + 10 * fat : 32} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <polyline points={pts} stroke={c} strokeWidth={outfit === 'king' ? 30 + 10 * fat : 18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {outfit === 'king' && <polyline points={pts} stroke={GOLD2} strokeWidth={5} strokeDasharray="6 14" strokeLinecap="round" fill="none" />}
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
  const bot = outfit === 'robe' || cloak ? -14 : outfit === 'toga' ? -46 : outfit === 'linen' ? hipY + 66 : outfit === 'coat' || outfit === 'frock' ? hipY + 40 : hipY + 14;
  const wb = outfit === 'robe' || cloak ? 66 : outfit === 'toga' ? 60 : outfit === 'linen' ? 50 : outfit === 'coat' || outfit === 'frock' ? 52 : 42;
  const special = outfit === 'king' || outfit === 'gown' || outfit === 'pope';
  const bw = 46 + 54 * fat; // ancho de la panza del rey
  const specialTorso =
    outfit === 'king' ? (
      <g>
        <path d={`M-44,${shY - 6} Q0,${shY - 18} 44,${shY - 6} Q${bw + 6},${hipY - 50} ${bw - 6},${hipY + 26} Q0,${hipY + 44} ${-bw + 6},${hipY + 26} Q${-bw - 6},${hipY - 50} -44,${shY - 6} Z`} fill={c} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        {!back && <path d={`M-16,${shY - 6} L16,${shY - 6} L${10 + 20 * fat},${hipY + 30} L${-10 - 20 * fat},${hipY + 30} Z`} fill="#8C1C13" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
        {!back && [0, 1, 2, 3].map((i) => <circle key={i} cx={0} cy={shY + 20 + i * 24} r={5} fill={GOLD} stroke={INK} strokeWidth={3} />)}
        <path d={`M-50,${shY - 2} Q-30,${shY + 30} -24,${shY - 12} M50,${shY - 2} Q30,${shY + 30} 24,${shY - 12}`} stroke="#F3EBD3" strokeWidth={16} fill="none" strokeLinecap="round" />
        <path d={`M${-bw + 4},${hipY + 4} Q0,${hipY + 20} ${bw - 4},${hipY + 4}`} stroke={GOLD2} strokeWidth={8} fill="none" />
        <circle cx={-46} cy={shY - 2} r={18} fill={c} stroke={INK} strokeWidth={8} />
        <circle cx={46} cy={shY - 2} r={18} fill={c} stroke={INK} strokeWidth={8} />
      </g>
    ) : outfit === 'gown' ? (
      <g>
        <path d={`M-30,${hipY - 20} L30,${hipY - 20} Q60,${hipY + 60} 92,-4 Q0,10 -92,-4 Q-60,${hipY + 60} -30,${hipY - 20} Z`} fill={c} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d={`M-86,-12 Q0,2 86,-12`} stroke={GOLD} strokeWidth={8} fill="none" />
        {!back && <path d={`M-20,${hipY - 14} L0,-8 L20,${hipY - 14}`} fill="#F3EBD3" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.9} />}
        <path d={`M-34,${shY - 6} Q0,${shY - 14} 34,${shY - 6} L30,${hipY - 14} Q0,${hipY - 6} -30,${hipY - 14} Z`} fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {!back && <path d={`M-22,${shY - 2} L22,${shY - 2} L18,${shY + 14} L-18,${shY + 14} Z`} fill={WHITE} stroke={INK} strokeWidth={4} />}
        {!back && <path d={`M-22,${shY + 14} L22,${shY + 14}`} stroke={GOLD} strokeWidth={6} />}
        {pearls && !back && [0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={-24 + i * 8} cy={shY + 4 + 6 * Math.sin((i / 6) * Math.PI)} r={4.5} fill={WHITE} stroke={INK} strokeWidth={2} />)}
      </g>
    ) : outfit === 'pope' ? (
      <g>
        <path d={`M-36,${shY - 8} Q0,${shY - 16} 36,${shY - 8} L70,-2 Q0,8 -70,-2 Z`} fill={WHITE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        {!back && <path d={`M-12,${shY - 4} L-16,-4 M12,${shY - 4} L16,-4`} stroke={GOLD} strokeWidth={10} />}
        <path d={`M-46,${shY - 4} Q0,${shY + 40} 46,${shY - 4} Q0,${shY + 10} -46,${shY - 4} Z`} fill="#F3EBD3" stroke={INK} strokeWidth={6} />
      </g>
    ) : null;
  const torso = special ? specialTorso : clothed && (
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
      {!back && outfit === 'toga' && <path d={`M-34,${shY - 4} Q10,${shY + 60} 40,${hipY + 30} M30,${shY - 6} Q36,${shY + 50} 50,${hipY - 10}`} fill="none" stroke="#C9BFA8" strokeWidth={7} strokeLinecap="round" />}
      {!back && outfit === 'frock' && (
        <g>
          <path d={`M-20,${shY - 8} L-8,${hipY + 30} M20,${shY - 8} L8,${hipY + 30}`} stroke={INK} strokeWidth={6} />
          <path d={`M-14,${shY - 6} L14,${shY - 6} L8,${hipY + 20} L-8,${hipY + 20} Z`} fill="#E9DFC6" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {cravat && !back && <path d={`M-16,${shY - 6} Q0,${shY + 4} 16,${shY - 6} L10,${shY + 30} Q0,${shY + 40} -10,${shY + 30} Z`} fill={WHITE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
      {leopard && <path d={`M-34,${shY} L36,${hipY + 10}`} stroke="#D9A441" strokeWidth={26} strokeLinecap="round" />}
      {leopard && [0, 1, 2, 3].map((i) => <circle key={i} cx={-24 + i * 18} cy={shY + 10 + i * 24} r={4.5} fill="#3A2A10" />)}
      {collar && !back && <path d={`M-38,${shY - 6} Q0,${shY + 40} 38,${shY - 6} Q0,${shY + 14} -38,${shY - 6} Z`} fill={GOLD} stroke={INK} strokeWidth={5} />}
      {collar && !back && <path d={`M-30,${shY + 2} Q0,${shY + 30} 30,${shY + 2}`} stroke="#2E7FB8" strokeWidth={5} fill="none" />}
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
    ) : hair === 'ginger' ? (
      <path d="M-52,-6 C-58,-50 -28,-64 2,-62 C34,-62 58,-48 52,-6 C44,-30 26,-40 4,-40 C-20,-40 -40,-30 -52,-6 Z" fill={GINGER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ) : hair === 'redlong' ? (
      <path d="M-50,-8 C-54,-50 -26,-64 4,-62 C34,-60 54,-46 50,-8 C44,-36 26,-44 4,-44 C-18,-44 -38,-34 -50,-8 Z" fill="#D4552A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ) : hair === 'wig' ? (
      <g>
        <path d="M-52,-4 C-58,-52 -28,-68 2,-66 C34,-66 58,-52 52,-4 C46,-30 28,-44 2,-44 C-24,-44 -46,-30 -52,-4 Z" fill="#F2EFE8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {[-1, 1].map((d) => (
          <g key={d}>
            <ellipse cx={d * 56} cy={-6} rx={14} ry={10} fill="#F2EFE8" stroke={INK} strokeWidth={5} />
            <ellipse cx={d * 56} cy={14} rx={14} ry={10} fill="#F2EFE8" stroke={INK} strokeWidth={5} />
          </g>
        ))}
      </g>
    ) : hair === 'egypt' ? (
      <path d="M-58,44 C-68,-40 -40,-68 0,-66 C40,-68 68,-40 58,44 L42,44 L42,-14 L-42,-14 L-42,44 Z" fill="#141414" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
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
    ) : hair === 'egypt' ? (
      <path d="M-60,50 C-68,-40 -40,-68 0,-66 C40,-68 68,-40 60,50 Z" fill="#141414" stroke={INK} strokeWidth={6} />
    ) : hair === 'wig' ? (
      <path d="M-56,10 C-62,-50 -30,-68 0,-66 C30,-68 62,-50 56,10 C40,30 -40,30 -56,10 Z" fill="#F2EFE8" stroke={INK} strokeWidth={6} />
    ) : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${pose.lean ?? 0} 0 ${hipY})`}>
      {wings > 0 &&
        [-1, 1].map((d) => (
          <g key={d} transform={`translate(${d * 30} ${shY + 10}) scale(${d} 1) rotate(${-40 * wings + 30})`}>
            <path d="M0,0 C80,-60 220,-90 300,-40 C250,-30 230,0 260,10 C200,10 180,40 210,60 C150,55 120,80 140,100 C80,90 30,60 0,20 Z" fill={GOLD} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <path d="M40,10 C100,-20 180,-40 260,-30 M40,30 C100,20 160,20 220,40 M40,50 C90,50 120,70 150,90" stroke={GOLD2} strokeWidth={6} fill="none" />
          </g>
        ))}
      {cloak && <path d={`M-46,${shY - 10} Q0,${shY - 24} 46,${shY - 10} L74,-6 Q0,6 -74,-6 Z`} fill={cloak} stroke={INK} strokeWidth={10} strokeLinejoin="round" />}
      {!noLegs && outfit !== 'gown' && outfit !== 'pope' && (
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
      {cane && <path d={`M${ra.hand[0]},${ra.hand[1] - 14} L${ra.hand[0] + 10},0 M${ra.hand[0]},${ra.hand[1] - 14} Q${ra.hand[0] - 20},${ra.hand[1] - 30} ${ra.hand[0] - 26},${ra.hand[1] - 6}`} stroke="#5A3A1E" strokeWidth={11} fill="none" strokeLinecap="round" />}
      <g transform={`rotate(${pose.tilt ?? 0} 0 ${headY + 40})`}>
        <g transform={`translate(0 ${headY})`}>
          {hair === 'redlong' && <path d="M-50,-10 Q-72,40 -60,96 L-30,90 Q-40,40 -40,10 Z M50,-10 Q72,40 60,96 L30,90 Q40,40 40,10 Z" fill="#D4552A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
          {hair === 'pony' && !riot && <path d="M30,-30 Q78,-10 70,40 Q66,70 54,84 Q50,50 40,20 Z" fill="#2A1C12" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
          {hair === 'bun' && <circle cx={0} cy={-62} r={24} fill="#D9DDE3" stroke={INK} strokeWidth={6} />}
          <circle cx={0} cy={0} r={52} fill={WHITE} stroke={INK} strokeWidth={12} />
          {tint && <circle cx={0} cy={0} r={46} fill={tint} opacity={tintO} />}
          {falcon ? (
            <g>
              <circle cx={0} cy={0} r={52} fill="#6B4A2A" stroke={INK} strokeWidth={12} />
              <path d="M30,-6 Q78,0 70,34 Q56,18 34,20 Z" fill="#E8B923" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <circle cx={14} cy={-12} r={12} fill={WHITE} stroke={INK} strokeWidth={4} />
              <circle cx={17} cy={-12} r={6} fill={INK} />
              <path d="M2,0 Q8,26 -6,40 M-26,-16 Q-4,-24 28,-14" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d="M-52,-10 Q-70,50 -40,80 L-20,40 Z" fill="#2E5FA8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            </g>
          ) : back ? (
            hairBack
          ) : (
            <g>
              <FaceG face={face} blink={blink} talk={talk} glasses={glasses} sunglasses={sunglasses} look={look} />
              {!helmet && !riot && hairFront}
            </g>
          )}
          {hood && (
            <g>
              <path d="M-62,40 L-60,-30 Q0,-96 60,-30 L62,40 L48,40 L46,-24 Q0,-66 -46,-24 L-48,40 Z" fill={hood} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
              <path d="M-48,-22 Q0,-62 48,-22" stroke={GOLD} strokeWidth={7} fill="none" />
              {back && <path d="M-50,-30 Q0,-80 50,-30 L50,60 L-50,60 Z" fill={hood} stroke={INK} strokeWidth={7} />}
            </g>
          )}
          {beard && !back && (
            <path d="M-50,4 Q-46,62 0,70 Q46,62 50,4 Q36,30 22,26 Q12,38 0,34 Q-12,38 -22,26 Q-36,30 -50,4 Z" fill={GINGER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          )}
          {beard && !back && <path d="M-22,24 Q0,18 22,24" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}
          {whitebeard && !back && (
            <path d="M-50,0 Q-56,70 -20,120 Q0,140 20,120 Q56,70 50,0 Q36,30 20,26 Q10,38 0,34 Q-10,38 -20,26 Q-36,30 -50,0 Z" fill="#F4F4F2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          )}
          {whitebeard && !back && <path d="M-22,24 Q0,16 22,24" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}
          {tricorn && (
            <g>
              <path d="M-74,-30 Q-40,-50 0,-48 Q40,-50 74,-30 Q60,-90 0,-96 Q-60,-90 -74,-30 Z" fill="#161616" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <path d="M-70,-32 Q0,-58 70,-32" stroke={GOLD2} strokeWidth={5} fill="none" />
            </g>
          )}
          {bicorne && (
            <g>
              <path d="M-92,-34 Q0,-150 92,-34 Q0,-60 -92,-34 Z" fill="#161616" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <circle cx={0} cy={-74} r={16} fill="#1F4FB8" stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={-74} r={10} fill={WHITE} />
              <circle cx={0} cy={-74} r={5} fill="#D62828" />
            </g>
          )}
          {isis && (
            <g>
              <rect x={-46} y={-60} width={92} height={14} fill={GOLD} stroke={INK} strokeWidth={5} />
              <path d="M-24,-60 L-24,-110 L6,-110 L6,-90 L24,-90 L24,-60 Z" fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            </g>
          )}
          {sundisk > 0 && (
            <g>
              <circle cx={0} cy={-120} r={74} fill={YEL} opacity={0.35 * sundisk} />
              <circle cx={0} cy={-110} r={48} fill={sundisk > 0.5 ? '#FFB020' : '#B8732A'} stroke={INK} strokeWidth={8} />
              <path d="M-10,-62 Q-24,-84 -6,-96 Q8,-86 0,-70" fill="#D9A441" stroke={INK} strokeWidth={5} />
            </g>
          )}
          {cloak && (
            <path d="M-66,40 L-64,-24 Q0,-104 64,-24 L66,40 L50,40 L48,-18 Q0,-66 -48,-18 L-50,40 Z" fill={cloak} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          )}
          {crown && (
            <g>
              <path d="M-40,-44 L-46,-92 L-24,-70 L0,-104 L24,-70 L46,-92 L40,-44 Z" fill={GOLD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
              <rect x={-42} y={-52} width={84} height={14} fill={GOLD2} stroke={INK} strokeWidth={5} />
              <circle cx={0} cy={-62} r={7} fill="#C0392B" stroke={INK} strokeWidth={3} />
              {[-46, 0, 46].map((cx) => <circle key={cx} cx={cx} cy={cx === 0 ? -106 : -94} r={6} fill={WHITE} stroke={INK} strokeWidth={3} />)}
            </g>
          )}
          {mitre && (
            <g>
              <path d="M-34,-98 Q-40,-170 0,-200 Q40,-170 34,-98 Z" fill={WHITE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
              <path d="M0,-196 L0,-100 M-30,-140 L30,-140" stroke={GOLD} strokeWidth={8} />
            </g>
          )}
          {papal && (
            <g>
              <path d="M-38,-40 Q-44,-130 0,-150 Q44,-130 38,-40 Z" fill={WHITE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
              <path d="M-40,-60 Q0,-70 40,-60 M-42,-90 Q0,-100 42,-90" stroke={GOLD} strokeWidth={7} fill="none" />
              <path d="M0,-146 L0,-124 M-9,-136 L9,-136" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
            </g>
          )}
          {plumed && (
            <g transform="rotate(-10)">
              <path d="M30,-56 Q80,-110 96,-70 Q70,-84 44,-50 Z" fill={WHITE} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <ellipse cx={0} cy={-52} rx={66} ry={18} fill="#1A1A1A" stroke={INK} strokeWidth={6} />
              <ellipse cx={0} cy={-62} rx={44} ry={18} fill="#1A1A1A" stroke={INK} strokeWidth={6} />
              <circle cx={-26} cy={-54} r={6} fill={GOLD} stroke={INK} strokeWidth={3} />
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
