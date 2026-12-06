// Utilería del short del robo al banco (Buenos Aires, verano de 2006). Sin logos ni texto legible.
import React from 'react';
import {rand} from './cam';
import {INK, WHITE, YEL, YEL2} from './draw';

export const SIREN_R = '#E63946';
export const SIREN_B = '#2F7BFF';
export const NAVY = '#1F2A44';
export const CREAM = '#F1E6CF';
export const SKYD = '#8FD3FF';
export const NIGHT = '#141A30';
export const MONEY = '#7BC47F';
const ol = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// alterna rojo/azul (2 veces por segundo)
export const sirenOn = (f: number, k = 0) => Math.floor((f + k * 7) / 8) % 2 === 0;

// ---------------------------------------------------------------- frente del banco de barrio elegante
export const BankFacade: React.FC<{x: number; y: number; s?: number; f: number; inside?: number}> = ({x, y, s = 1, f, inside = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-460} y={-760} width={920} height={760} fill={CREAM} {...ol} strokeWidth={12} />
    <rect x={-490} y={-800} width={980} height={60} fill="#E0D2B4" {...ol} strokeWidth={10} />
    <path d="M-500,-800 L0,-900 L500,-800 Z" fill="#E0D2B4" {...ol} strokeWidth={10} />
    {/* cartel sin texto: placa azul con una moneda dorada */}
    <rect x={-170} y={-730} width={340} height={90} rx={10} fill={NAVY} {...ol} strokeWidth={8} />
    <circle cx={0} cy={-685} r={30} fill={YEL} stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-685} r={16} fill="none" stroke="#B88A00" strokeWidth={5} />
    {[-380, -150, 150, 380].map((cx, i) => (
      <g key={i}>
        <rect x={cx - 34} y={-620} width={68} height={620} fill="#F8F1E2" {...ol} strokeWidth={9} />
        <rect x={cx - 46} y={-640} width={92} height={28} fill="#E0D2B4" {...ol} strokeWidth={7} />
      </g>
    ))}
    {[-265, 265].map((cx, i) => (
      <g key={i}>
        <rect x={cx - 70} y={-540} width={140} height={300} fill="#8EC9E6" {...ol} strokeWidth={8} />
        <path d={`M${cx - 50},-520 L${cx - 10},-470 M${cx + 10},-500 L${cx + 50},-450`} stroke={WHITE} strokeWidth={8} opacity={0.7} />
        {inside > 0 && <rect x={cx - 70} y={-540} width={140} height={300} fill={sirenOn(f, i) ? SIREN_R : SIREN_B} opacity={0.25 * inside} />}
      </g>
    ))}
    <rect x={-100} y={-400} width={200} height={400} fill="#6FB2D2" {...ol} strokeWidth={10} />
    <line x1={0} y1={-400} x2={0} y2={0} stroke={INK} strokeWidth={8} />
    <rect x={-30} y={-220} width={16} height={60} rx={6} fill="#C9A061" stroke={INK} strokeWidth={4} />
    <rect x={14} y={-220} width={16} height={60} rx={6} fill="#C9A061" stroke={INK} strokeWidth={4} />
    <rect x={-160} y={-12} width={320} height={24} fill="#D0C6B0" stroke={INK} strokeWidth={6} />
  </g>
);

// ---------------------------------------------------------------- patrullero (de costado, mira a la derecha)
export const PatrolCar: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; k?: number; roll?: number}> = ({x, y, s = 1, f, flip, k = 0, roll = 0}) => {
  const on = sirenOn(f, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <circle cx={-30} cy={-250} r={150} fill={on ? SIREN_R : SIREN_B} opacity={0.22} />
      <path d="M-170,-120 Q-140,-200 -60,-205 L90,-205 Q150,-200 180,-120 Z" fill={WHITE} {...ol} strokeWidth={10} />
      <path d="M-130,-126 Q-110,-184 -60,-186 L0,-186 L0,-126 Z M20,-126 L20,-186 L80,-186 Q130,-184 150,-126 Z" fill="#9FD8E8" {...ol} strokeWidth={6} />
      <rect x={-80} y={-232} width={110} height={26} rx={8} fill={on ? SIREN_R : '#7A2228'} {...ol} strokeWidth={6} />
      <rect x={30} y={-232} width={70} height={26} rx={8} fill={on ? '#1A3A80' : SIREN_B} {...ol} strokeWidth={6} />
      <path d="M-320,-50 L-320,-110 Q-260,-126 -170,-122 L230,-124 Q320,-118 330,-80 L334,-34 Q334,-20 316,-20 L-310,-20 Q-326,-24 -320,-50 Z" fill={WHITE} {...ol} strokeWidth={11} />
      <rect x={-318} y={-86} width={648} height={26} fill="#1F4FA8" />
      <path d="M-320,-50 L-320,-110 Q-260,-126 -170,-122 L230,-124 Q320,-118 330,-80 L334,-34 Q334,-20 316,-20 L-310,-20 Q-326,-24 -320,-50 Z" fill="none" {...ol} strokeWidth={11} />
      <circle cx={318} cy={-96} r={12} fill={YEL2} stroke={INK} strokeWidth={5} />
      {[-200, 200].map((cx) => (
        <g key={cx} transform={`translate(${cx} -16) rotate(${roll * 20})`}>
          <circle r={54} fill={INK} />
          <circle r={26} fill="#C8CDD8" stroke={INK} strokeWidth={5} />
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- helicóptero
export const Helicopter: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean; light?: boolean}> = ({x, y, s = 1, f, flip, light}) => {
  const b = Math.abs(Math.cos(f * 1.3));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${-6 + 2 * Math.sin(f * 0.1)})`}>
      {light && <path d="M40,40 L-140,700 L260,700 Z" fill={YEL2} opacity={0.18} />}
      <path d="M-120,-10 L-330,-30 L-330,10 L-120,30 Z" fill="#3A4466" {...ol} strokeWidth={8} />
      <rect x={-360} y={-70} width={30} height={80} rx={8} fill="#3A4466" {...ol} strokeWidth={6} />
      <ellipse cx={0} cy={0} rx={150} ry={80} fill="#3A4466" {...ol} strokeWidth={10} />
      <path d="M30,-60 Q130,-50 140,10 L30,10 Z" fill="#9FD8E8" {...ol} strokeWidth={7} />
      <path d="M-90,90 L110,90 M-60,70 L-70,90 M70,70 L80,90" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={0} y1={-80} x2={0} y2={-104} stroke={INK} strokeWidth={10} />
      <ellipse cx={0} cy={-108} rx={260 * b + 20} ry={14} fill="#5A6280" opacity={0.7} stroke={INK} strokeWidth={5} />
      <circle cx={-345} cy={-30} r={30 * Math.abs(Math.sin(f * 1.7)) + 6} fill="#5A6280" opacity={0.6} />
    </g>
  );
};

// ---------------------------------------------------------------- cámara de televisión en trípode (sin logo)
export const TVCam: React.FC<{x: number; y: number; s?: number; f: number; flip?: boolean}> = ({x, y, s = 1, f, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M0,-260 L-110,0 M0,-260 L110,0 M0,-260 L0,0" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <rect x={-150} y={-380} width={250} height={120} rx={16} fill="#2B2F3A" {...ol} strokeWidth={10} />
    <rect x={100} y={-360} width={70} height={80} rx={8} fill="#3A4466" {...ol} strokeWidth={8} />
    <circle cx={180} cy={-320} r={34} fill="#9FD8E8" stroke={INK} strokeWidth={8} />
    <rect x={-120} y={-420} width={120} height={40} rx={8} fill="#3A4466" {...ol} strokeWidth={7} />
    <circle cx={-110} cy={-350} r={12} fill={Math.floor(f / 15) % 2 ? SIREN_R : '#7A2228'} stroke={INK} strokeWidth={4} />
  </g>
);

// ---------------------------------------------------------------- tele de tubo (2006)
export const TVSet: React.FC<{x: number; y: number; s?: number; f: number; children?: React.ReactNode; id: string}> = ({x, y, s = 1, f, children, id}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-260} y={-420} width={520} height={400} rx={30} fill="#3A3F4B" {...ol} strokeWidth={12} />
    <clipPath id={id}>
      <rect x={-220} y={-380} width={360} height={320} rx={30} />
    </clipPath>
    <rect x={-220} y={-380} width={360} height={320} rx={30} fill="#8FD3FF" />
    <g clipPath={`url(#${id})`}>
      <g transform="translate(-220 -653) scale(0.333)">{children}</g>
      <rect x={-220} y={-380} width={360} height={320} fill={sirenOn(f) ? SIREN_R : SIREN_B} opacity={0.12} />
      {Array.from({length: 16}).map((_, i) => (
        <line key={i} x1={-220} y1={-380 + i * 20} x2={140} y2={-380 + i * 20} stroke={INK} strokeWidth={2} opacity={0.15} />
      ))}
    </g>
    <rect x={-220} y={-380} width={360} height={320} rx={30} fill="none" stroke={INK} strokeWidth={9} />
    <circle cx={200} cy={-320} r={22} fill="#2B2F3A" stroke={INK} strokeWidth={6} />
    <circle cx={200} cy={-250} r={22} fill="#2B2F3A" stroke={INK} strokeWidth={6} />
    <circle cx={200} cy={-120} r={8} fill={SIREN_R} />
    <rect x={-200} y={-20} width={60} height={30} fill="#2B2F3A" stroke={INK} strokeWidth={6} />
    <rect x={140} y={-20} width={60} height={30} fill="#2B2F3A" stroke={INK} strokeWidth={6} />
  </g>
);

// ---------------------------------------------------------------- pistola de juguete (tapón naranja)
export const ToyGun: React.FC<{x: number; y: number; s?: number; rot?: number; glow?: number}> = ({x, y, s = 1, rot = 0, glow = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {glow > 0 && <circle cx={190} cy={-30} r={70} fill="#FF8A3D" opacity={0.35 * glow} />}
    <path d="M-120,-60 L170,-60 L170,0 L-20,0 L-40,140 Q-44,160 -64,160 L-110,160 Q-130,160 -126,140 L-110,0 L-120,0 Z" fill="#2B2B2B" {...ol} strokeWidth={10} />
    <path d="M-20,0 Q10,60 -30,70" fill="none" stroke={INK} strokeWidth={10} />
    <rect x={170} y={-64} width={46} height={68} rx={10} fill="#FF8A3D" {...ol} strokeWidth={9} />
    <line x1={-100} y1={-40} x2={150} y2={-40} stroke="#555" strokeWidth={6} />
    {[0, 1, 2].map((i) => (
      <line key={i} x1={-96 + i * 14} y1={40} x2={-90 + i * 14} y2={130} stroke="#555" strokeWidth={5} />
    ))}
  </g>
);

// ---------------------------------------------------------------- teléfonos
export const DeskPhone: React.FC<{x: number; y: number; s?: number; lifted?: boolean}> = ({x, y, s = 1, lifted}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150,0 L-120,-110 L120,-110 L150,0 Z" fill="#E9E2CF" {...ol} strokeWidth={10} />
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={-60 + (i % 3) * 44} y={-96 + Math.floor(i / 3) * 22} width={32} height={16} rx={4} fill={WHITE} stroke={INK} strokeWidth={4} />
    ))}
    {!lifted && <path d="M-160,-120 Q-160,-170 -110,-170 L110,-170 Q160,-170 160,-120 L120,-120 Q100,-140 0,-140 Q-100,-140 -120,-120 Z" fill="#E9E2CF" {...ol} strokeWidth={10} />}
    <path d="M150,-30 q40,10 30,50 q-10,40 30,50" fill="none" stroke={INK} strokeWidth={6} />
  </g>
);
export const PHONE_KEYS = {x: 0, y: -60}; // centro del teclado (local)
export const Handset: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-20,-90 Q-40,-90 -40,-70 L-40,70 Q-40,90 -20,90 L10,90 L10,60 L-10,60 L-10,-60 L10,-60 L10,-90 Z" fill="#E9E2CF" {...ol} strokeWidth={8} />
  </g>
);
// celular de tapa (2006)
export const FlipPhone: React.FC<{x: number; y: number; s?: number; rot?: number; f?: number; ring?: boolean}> = ({x, y, s = 1, rot = 0, f = 0, ring}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {ring &&
      [0, 1].map((k) => {
        const u = ((f + k * 8) % 16) / 16;
        return <circle key={k} cx={0} cy={-60} r={80 + u * 80} fill="none" stroke={YEL} strokeWidth={10} opacity={1 - u} />;
      })}
    <rect x={-60} y={-190} width={120} height={150} rx={20} fill="#8C93A8" {...ol} strokeWidth={9} />
    <rect x={-42} y={-172} width={84} height={100} rx={8} fill="#BFE6FF" stroke={INK} strokeWidth={6} />
    <rect x={-60} y={-36} width={120} height={160} rx={20} fill="#8C93A8" {...ol} strokeWidth={9} />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={-40 + (i % 3) * 30} y={0 + Math.floor(i / 3) * 30} width={20} height={18} rx={4} fill={WHITE} stroke={INK} strokeWidth={3} />
    ))}
  </g>
);
export const FLIP_SCREEN = {x: 0, y: -122};

// ---------------------------------------------------------------- pizzas, gaseosas, torta
export const PizzaStack: React.FC<{x: number; y: number; s?: number; n?: number; open?: number}> = ({x, y, s = 1, n = 3, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${(rand(i, 4) - 0.5) * 16} ${-i * 42})`}>
        <rect x={-130} y={-42} width={260} height={42} fill="#F6EED8" {...ol} strokeWidth={8} />
        <circle cx={0} cy={-21} r={12} fill={SIREN_R} stroke={INK} strokeWidth={4} />
      </g>
    ))}
    {open > 0 && (
      <g transform={`translate(0 ${-n * 42})`}>
        <ellipse cx={0} cy={-10} rx={110} ry={30} fill="#F4A261" stroke={INK} strokeWidth={6} />
        {[-50, 0, 50].map((cx) => (
          <circle key={cx} cx={cx} cy={-12} r={10} fill={SIREN_R} />
        ))}
      </g>
    )}
  </g>
);
export const Soda: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#3A1E10'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30,0 L-30,-150 Q-30,-190 -12,-210 L-12,-240 L12,-240 L12,-210 Q30,-190 30,-150 L30,0 Z" fill={c} {...ol} strokeWidth={8} />
    <rect x={-30} y={-120} width={60} height={40} fill={SIREN_R} stroke={INK} strokeWidth={5} />
    <rect x={-14} y={-256} width={28} height={18} rx={4} fill={SIREN_R} stroke={INK} strokeWidth={5} />
  </g>
);
export const Cake: React.FC<{x: number; y: number; s?: number; f: number; lit?: number}> = ({x, y, s = 1, f, lit = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {lit > 0 && <circle cx={0} cy={-250} r={90} fill={YEL2} opacity={0.3 * lit} />}
    <ellipse cx={0} cy={0} rx={190} ry={40} fill={WHITE} stroke={INK} strokeWidth={8} />
    <path d="M-150,-10 L-150,-150 Q0,-185 150,-150 L150,-10 Q0,25 -150,-10 Z" fill="#F7B2AD" {...ol} strokeWidth={10} />
    <path d="M-150,-150 Q-130,-110 -110,-150 Q-90,-110 -70,-150 Q-50,-110 -30,-150 Q-10,-110 10,-150 Q30,-110 50,-150 Q70,-110 90,-150 Q110,-110 130,-150 Q140,-120 150,-150" fill={WHITE} stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-150} rx={150} ry={34} fill={WHITE} stroke={INK} strokeWidth={8} />
    <rect x={-10} y={-230} width={20} height={80} fill={SIREN_B} stroke={INK} strokeWidth={5} />
    {lit > 0 && <path d={`M0,-235 Q-16,${-262 - 4 * Math.sin(f * 0.9)} 0,${-292 - 6 * Math.sin(f * 0.7)} Q16,-262 0,-235 Z`} fill="#FF8A3D" stroke={INK} strokeWidth={4} />}
  </g>
);
export const Note8: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-20,30 L-20,-50 L30,-64 L30,16" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx={-34} cy={30} rx={18} ry={13} fill={INK} />
    <ellipse cx={16} cy={16} rx={18} ry={13} fill={INK} />
  </g>
);

// ---------------------------------------------------------------- bóveda: pared de cajas de seguridad
export const BoxWall: React.FC<{x: number; y: number; cols: number; rows: number; f: number; open?: (i: number) => number}> = ({x, y, cols, rows, f, open}) => {
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const o = open ? open(i) : 0;
      const bx = x + c * 130;
      const by = y + r * 100;
      out.push(
        <g key={i}>
          <rect x={bx} y={by} width={130} height={100} fill={o > 0 ? '#1A1D24' : '#B8BDC8'} stroke={INK} strokeWidth={7} />
          {o <= 0 && <rect x={bx + 50} y={by + 40} width={30} height={20} rx={5} fill="#7A808E" stroke={INK} strokeWidth={4} />}
          {o > 0 && (
            <g>
              <path d={`M${bx},${by} L${bx - 40 * o},${by + 14} L${bx - 40 * o},${by + 86} L${bx},${by + 100} Z`} fill="#D0D4DD" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              {rand(i, 9) < 0.5 && <circle cx={bx + 65} cy={by + 70} r={10 + 6 * Math.sin(f * 0.2 + i)} fill={YEL2} opacity={0.5} />}
            </g>
          )}
        </g>,
      );
    }
  return <g>{out}</g>;
};
export const Gem: React.FC<{x: number; y: number; s?: number; c?: string; f?: number}> = ({x, y, s = 1, c = '#5BC0EB', f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-50,-20 L-24,-50 L24,-50 L50,-20 L0,50 Z" fill={c} {...ol} strokeWidth={7} />
    <path d="M-50,-20 L50,-20 M-24,-50 L-10,-20 L0,50 M24,-50 L10,-20" fill="none" stroke={INK} strokeWidth={4} />
    <path d="M-30,-40 L-20,-30" stroke={WHITE} strokeWidth={6} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 0.3)} />
  </g>
);
export const Necklace: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: 13}).map((_, i) => {
      const a = Math.PI * 0.1 + (Math.PI * 0.8 * i) / 12;
      return <circle key={i} cx={Math.cos(a) * 110} cy={Math.sin(a) * 80} r={16} fill="#F6F1E7" stroke={INK} strokeWidth={5} />;
    })}
    <Gem x={0} y={110} s={0.6} c="#E63946" />
  </g>
);
export const MoneyBag: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40,-150 Q0,-130 40,-150 L20,-110 Q120,-60 110,30 Q100,90 0,90 Q-100,90 -110,30 Q-120,-60 -20,-110 Z" fill="#C9B27C" {...ol} strokeWidth={10} />
    <path d="M-30,-110 Q0,-96 30,-110" fill="none" stroke={INK} strokeWidth={8} />
    <rect x={-50} y={-20} width={100} height={60} rx={8} fill={MONEY} stroke={INK} strokeWidth={6} />
  </g>
);

// agujero en el piso (sin herramientas a la vista)
export const Hole: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-170,0 L-150,-40 L-90,-60 L-40,-50 L20,-70 L90,-56 L150,-40 L180,0 L150,40 L80,56 L10,50 L-60,62 L-130,40 Z" fill="#B8A88A" {...ol} strokeWidth={9} />
    <path d="M-130,0 L-110,-28 L-60,-40 L0,-34 L70,-40 L120,-24 L140,4 L110,30 L40,40 L-30,34 L-100,30 Z" fill="#0A0A0A" />
    {glow > 0 && <ellipse cx={0} cy={0} rx={120} ry={30} fill={SIREN_B} opacity={0.15 * glow} />}
  </g>
);
// gomón (bote inflable) de costado
export const Raft: React.FC<{x: number; y: number; s?: number; f: number; c?: string}> = ({x, y, s = 1, f, c = '#F4A261'}) => (
  <g transform={`translate(${x} ${y + 6 * Math.sin(f * 0.12 + x)}) rotate(${2 * Math.sin(f * 0.09 + x)}) scale(${s})`}>
    <path d="M-200,-20 L180,-20 Q240,-20 240,30 Q240,80 180,80 L-200,80 Q-240,80 -240,30 Q-240,-20 -200,-20 Z" fill={c} {...ol} strokeWidth={10} />
    <path d="M-200,30 L200,30" stroke={INK} strokeWidth={5} opacity={0.4} />
    <rect x={-120} y={-40} width={60} height={24} fill="#5A3E28" stroke={INK} strokeWidth={5} />
    <path d="M60,-20 L120,-110" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d="M110,-120 L140,-90 L150,-140 Z" fill="#5A3E28" stroke={INK} strokeWidth={5} />
  </g>
);

// ---------------------------------------------------------------- policía: escudo
export const RiotShield: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-200} width={160} height={260} rx={22} fill="#BFE6FF" opacity={0.75} {...ol} strokeWidth={9} />
    <rect x={-50} y={-120} width={100} height={20} fill={YEL} stroke={INK} strokeWidth={4} />
  </g>
);

// manta con las armas de juguete prolijamente acomodadas
export const Blanket: React.FC<{x: number; y: number; s?: number; n?: number; f?: number}> = ({x, y, s = 1, n = 5, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-420,-140 L420,-160 L440,160 L-440,170 Z" fill="#5A7FB0" {...ol} strokeWidth={10} />
    {Array.from({length: 8}).map((_, i) => (
      <line key={i} x1={-420 + i * 110} y1={-150} x2={-430 + i * 112} y2={168} stroke="#4A6A9A" strokeWidth={10} />
    ))}
    {Array.from({length: n}).map((_, i) => (
      <ToyGun key={i} x={-320 + i * 160} y={-20 + (i % 2) * 6} s={0.42} rot={90} glow={0.4 + 0.4 * Math.sin(f * 0.2 + i)} />
    ))}
  </g>
);

// ---------------------------------------------------------------- la nota (garabatos, sin texto legible); hi = brillo en la palabra «amores»
export const Note: React.FC<{x: number; y: number; s?: number; rot?: number; hi?: number; ink?: number}> = ({x, y, s = 1, rot = 0, hi = 0, ink = 1}) => {
  const line = (yy: number, w: number, k: number) => {
    let d = `M${-150},${yy}`;
    for (let i = 0; i < 14; i++) d += ` q${w / 28},${-14 - 10 * rand(i + k * 20, 3)} ${w / 14},0`;
    return d;
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-200} y={-250} width={400} height={500} fill="#FFFDF4" {...ol} strokeWidth={10} />
      {Array.from({length: 9}).map((_, i) => (
        <line key={i} x1={-180} y1={-170 + i * 50} x2={180} y2={-170 + i * 50} stroke="#BFD8F0" strokeWidth={4} />
      ))}
      <line x1={-150} y1={-240} x2={-150} y2={240} stroke="#F7B2AD" strokeWidth={4} />
      {hi > 0 && <rect x={-10} y={-50} width={190} height={66} rx={18} fill={YEL} opacity={0.75 * hi} />}
      <g fill="none" stroke="#1E3A8A" strokeWidth={7} strokeLinecap="round" pathLength={1}>
        <path d={line(-130, 300, 1)} pathLength={1} strokeDasharray={`${Math.min(1, ink * 3)} 2`} />
        <path d={line(-70, 260, 2)} pathLength={1} strokeDasharray={`${Math.min(1, Math.max(0, ink * 3 - 1))} 2`} />
        <path d={line(-10, 140, 3)} pathLength={1} strokeDasharray={`${Math.min(1, Math.max(0, ink * 3 - 2))} 2`} />
      </g>
      <path
        d="M10,-10 q8,-18 16,0 q8,-18 16,0 q8,-18 16,0 q8,-18 16,0 q8,-18 16,0 q8,-18 16,0 q8,-18 16,0 q8,-18 16,0"
        fill="none"
        stroke={hi > 0 ? '#C1121F' : '#1E3A8A'}
        strokeWidth={hi > 0 ? 9 : 7}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={`${Math.min(1, Math.max(0, ink * 3 - 2))} 2`}
      />
      {hi > 0 && <path transform={`translate(130 -90) scale(${0.6 + 0.4 * hi})`} d="M0,20 C-30,-5 -30,-30 -12,-34 C-4,-36 0,-28 0,-24 C0,-28 4,-36 12,-34 C30,-30 30,-5 0,20 Z" fill="#E63946" stroke={INK} strokeWidth={4} opacity={hi} />}
    </g>
  );
};

// ---------------------------------------------------------------- camioneta (de costado)
export const Van: React.FC<{x: number; y: number; s?: number; f: number; c?: string}> = ({x, y, s = 1, f, c = '#E9ECF2'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-300,-30 L-300,-250 Q-300,-270 -280,-270 L140,-270 Q180,-270 210,-200 L300,-130 Q320,-110 320,-80 L320,-30 Z" fill={c} {...ol} strokeWidth={11} />
    <path d="M150,-250 L190,-180 L270,-130 L150,-130 Z" fill="#9FD8E8" {...ol} strokeWidth={7} />
    <line x1={130} y1={-260} x2={130} y2={-40} stroke={INK} strokeWidth={6} />
    <circle cx={300} cy={-60} r={14} fill={YEL2} stroke={INK} strokeWidth={5} />
    <rect x={-310} y={-110} width={16} height={36} fill={SIREN_R} stroke={INK} strokeWidth={4} />
    {[-180, 200].map((cx) => (
      <g key={cx} transform={`translate(${cx} -20) rotate(${f * 20})`}>
        <circle r={56} fill={INK} />
        <circle r={26} fill="#C8CDD8" stroke={INK} strokeWidth={5} />
        <line x1={-26} y1={0} x2={26} y2={0} stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);

// casita de noche con patrullero
export const NightHouse: React.FC<{x: number; y: number; s?: number; c?: string; lit?: boolean}> = ({x, y, s = 1, c = '#F7B2AD', lit = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-260} width={340} height={260} fill={c} {...ol} strokeWidth={10} />
    <path d="M-200,-250 L0,-400 L200,-250 Z" fill="#B5452F" {...ol} strokeWidth={10} />
    <rect x={-40} y={-150} width={80} height={150} fill="#6B4A2A" stroke={INK} strokeWidth={7} />
    <rect x={-140} y={-200} width={70} height={60} fill={lit ? YEL2 : NIGHT} stroke={INK} strokeWidth={6} />
    <rect x={70} y={-200} width={70} height={60} fill={lit ? YEL2 : NIGHT} stroke={INK} strokeWidth={6} />
  </g>
);

// rejas / portón de cárcel
export const Bars: React.FC<{x: number; y: number; w: number; h: number; open?: number}> = ({x, y, w, h, open = 0}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={10} />
    <g transform={`translate(${x} ${y}) scale(${1 - 0.85 * open} 1)`}>
      {Array.from({length: 8}).map((_, i) => (
        <rect key={i} x={20 + (i * (w - 40)) / 7 - 9} y={0} width={18} height={h} fill="#8C93A8" stroke={INK} strokeWidth={5} />
      ))}
      <rect x={0} y={h * 0.3} width={w} height={22} fill="#8C93A8" stroke={INK} strokeWidth={5} />
    </g>
  </g>
);

// caja fuerte vacía con la puerta abierta
export const Safe: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-420} width={400} height={420} rx={20} fill="#5A6280" {...ol} strokeWidth={12} />
    <rect x={-160} y={-380} width={320} height={340} rx={10} fill="#1A1D24" stroke={INK} strokeWidth={8} />
    <line x1={-160} y1={-210} x2={160} y2={-210} stroke="#3A3F4B" strokeWidth={8} />
    <g transform={`translate(160 -380) scale(${Math.cos(open * 1.25)} 1)`}>
      <rect x={-320} y={0} width={320} height={340} rx={10} fill="#7A82A0" {...ol} strokeWidth={10} />
      <circle cx={-160} cy={170} r={60} fill="#B8BDC8" stroke={INK} strokeWidth={8} />
      <path d="M-160,120 L-160,220 M-210,170 L-110,170" stroke={INK} strokeWidth={8} />
    </g>
    <rect x={-180} y={0} width={40} height={30} fill={INK} />
    <rect x={140} y={0} width={40} height={30} fill={INK} />
  </g>
);

// bala tachada
export const BulletX: React.FC<{x: number; y: number; s?: number; x2?: number}> = ({x, y, s = 1, x2 = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40,120 L-40,-40 Q-40,-130 0,-150 Q40,-130 40,-40 L40,120 Z" fill="#C9A061" {...ol} strokeWidth={10} />
    <rect x={-48} y={40} width={96} height={90} rx={6} fill="#D8B26A" {...ol} strokeWidth={9} />
    {x2 > 0 && (
      <g transform={`scale(${x2})`}>
        <path d="M-130,-130 L130,130 M130,-130 L-130,130" stroke={INK} strokeWidth={50} strokeLinecap="round" />
        <path d="M-130,-130 L130,130 M130,-130 L-130,130" stroke={SIREN_R} strokeWidth={30} strokeLinecap="round" />
      </g>
    )}
  </g>
);

// cartel de luz de sirena que barre (para fondos)
export const SirenWash: React.FC<{f: number; o?: number}> = ({f, o = 0.18}) => (
  <rect x={-400} y={-400} width={1900} height={2800} fill={sirenOn(f) ? SIREN_R : SIREN_B} opacity={o} />
);
