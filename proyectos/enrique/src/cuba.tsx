// Utilería del short de Fangio: La Habana 1958. Autos sin marcas, diarios y placa sin texto legible.
import React from 'react';
import {rand} from './cam';
import {INK, WHITE, YEL, YEL2} from './draw';
import {Person} from './person';

export const TURQ = '#2EC4C9';
export const TURQ2 = '#1C9AA6';
export const SUNSET = '#FF8A3D';
export const SUNSET2 = '#FFB86B';
export const NIGHTC = '#14213D';
export const RED = '#D62828';
export const CREAM = '#F3EBD3';
export const LEATHER = '#7A4A2A';
const ol = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// ---------------------------------------------------------------- rueda con rayos
const Wheel: React.FC<{x: number; y: number; r: number; f: number; spokes?: boolean; white?: boolean}> = ({x, y, r, f, spokes = true, white}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={INK} />
    {white && <circle r={r * 0.72} fill={WHITE} />}
    <circle r={r * 0.55} fill="#C8CDD8" stroke={INK} strokeWidth={6} />
    {spokes && (
      <g transform={`rotate(${f * 23})`}>
        {Array.from({length: 8}).map((_, i) => (
          <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.785) * r * 0.55} y2={Math.sin(i * 0.785) * r * 0.55} stroke={INK} strokeWidth={4} />
        ))}
      </g>
    )}
    <circle r={r * 0.14} fill={INK} />
  </g>
);

// ---------------------------------------------------------------- auto de carrera antiguo (motor adelante, de costado, mira a la derecha)
export const RaceCar: React.FC<{x: number; y: number; s?: number; f: number; color?: string; driver?: boolean; old?: boolean; tilt?: number}> = ({
  x,
  y,
  s = 1,
  f,
  color = RED,
  driver = true,
  tilt = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    {driver && (
      <g transform="translate(-60 -110)">
        <Person x={0} y={150} s={0.62} outfit="leather" helmet goggles face="normal" pose={{la: [70, 30], ra: [80, 20], ll: [0, 0], rl: [0, 0]}} noLegs />
      </g>
    )}
    <path
      d="M-330,-70 Q-340,-110 -250,-118 L120,-124 Q290,-120 320,-80 Q336,-56 318,-36 L-300,-30 Q-340,-36 -330,-70 Z"
      fill={color}
      {...ol}
      strokeWidth={11}
    />
    <path d="M-100,-122 Q-60,-160 -10,-124" fill="#9FD8E8" {...ol} strokeWidth={7} />
    <ellipse cx={300} cy={-78} rx={18} ry={30} fill={INK} />
    {[0, 1, 2, 3].map((i) => (
      <line key={i} x1={292} y1={-100 + i * 14} x2={308} y2={-100 + i * 14} stroke="#C8CDD8" strokeWidth={4} />
    ))}
    <circle cx={60} cy={-80} r={34} fill={WHITE} stroke={INK} strokeWidth={7} />
    <path d="M-240,-96 L200,-100" stroke={YEL} strokeWidth={8} opacity={0.9} />
    <path d="M140,-40 Q180,-20 220,-36" fill="none" stroke="#8E97AB" strokeWidth={10} strokeLinecap="round" />
    <Wheel x={-200} y={-10} r={78} f={f} />
    <Wheel x={200} y={-10} r={78} f={f} />
  </g>
);

// ---------------------------------------------------------------- auto clásico de los 50 (de costado, mira a la derecha)
export const ClassicCar: React.FC<{x: number; y: number; s?: number; f: number; color?: string; roof?: string; people?: number; flip?: boolean}> = ({
  x,
  y,
  s = 1,
  f,
  color = TURQ,
  roof = WHITE,
  people = 0,
  flip,
}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    {Array.from({length: people}).map((_, i) => (
      <g key={i} transform={`translate(${-60 + i * 110} -150)`}>
        <circle r={36} fill={WHITE} stroke={INK} strokeWidth={8} />
        <circle cx={12} cy={-6} r={5} fill={INK} />
      </g>
    ))}
    <path d="M-150,-120 Q-120,-210 -30,-212 L90,-212 Q150,-210 180,-120 Z" fill={roof} {...ol} strokeWidth={10} />
    <path d="M-110,-126 Q-90,-190 -30,-192 L20,-192 L20,-126 Z M40,-126 L40,-192 L90,-192 Q130,-190 150,-126 Z" fill="#9FD8E8" opacity={0.85} {...ol} strokeWidth={6} />
    <path d="M-330,-60 L-340,-140 L-300,-110 Q-200,-130 -150,-122 L230,-124 Q320,-118 336,-80 L340,-34 Q340,-20 320,-20 L-320,-20 Q-336,-26 -330,-60 Z" fill={color} {...ol} strokeWidth={11} />
    <path d="M-320,-76 L320,-82" stroke={WHITE} strokeWidth={12} />
    <path d="M-320,-76 L320,-82" stroke={INK} strokeWidth={3} />
    <rect x={-350} y={-38} width={60} height={22} rx={10} fill="#E3E6EC" stroke={INK} strokeWidth={6} />
    <rect x={300} y={-40} width={56} height={22} rx={10} fill="#E3E6EC" stroke={INK} strokeWidth={6} />
    <circle cx={326} cy={-92} r={14} fill={YEL2} stroke={INK} strokeWidth={6} />
    <Wheel x={-200} y={-14} r={56} f={f} spokes={false} white />
    <Wheel x={200} y={-14} r={56} f={f} spokes={false} white />
  </g>
);

// ---------------------------------------------------------------- palmera
export const Palm: React.FC<{x: number; y: number; s?: number; f: number; lean?: number}> = ({x, y, s = 1, f, lean = 8}) => {
  const sway = Math.sin(f * 0.05 + x * 0.01) * 4;
  const tx = lean * 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-18,0 Q${tx * 0.4},-300 ${tx},-560 L${tx + 26},-560 Q${tx * 0.4 + 30},-300 18,0 Z`} fill="#A0703F" {...ol} strokeWidth={9} />
      {Array.from({length: 9}).map((_, i) => (
        <line key={i} x1={-14 + (tx * i) / 9} y1={-60 * i - 20} x2={16 + (tx * i) / 9} y2={-60 * i - 30} stroke={INK} strokeWidth={5} />
      ))}
      <g transform={`translate(${tx + 13} -560) rotate(${sway})`}>
        {[-160, -120, -70, -20, 20, 70, 120, 160, 200].map((a, i) => (
          <path
            key={i}
            transform={`rotate(${a})`}
            d="M0,0 Q110,-60 230,10 Q120,-20 0,12 Z"
            fill={i % 2 ? '#3E9B4F' : '#4FB860'}
            {...ol}
            strokeWidth={7}
          />
        ))}
        <circle cx={-10} cy={14} r={16} fill="#6B4A2A" stroke={INK} strokeWidth={5} />
        <circle cx={14} cy={18} r={16} fill="#6B4A2A" stroke={INK} strokeWidth={5} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- frente de edificios coloniales (Malecón)
export const Facades: React.FC<{x: number; y: number; n?: number; seed?: number; night?: boolean; w?: number}> = ({x, y, n = 8, seed = 1, night, w = 300}) => {
  const cols = ['#F7B2AD', '#FFD58A', '#9EDCD0', '#F4A261', '#B5C7F2', '#F6E3A8', '#E07A5F', '#A8DADC'];
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const h = 520 + rand(i, seed) * 360;
        const bx = x + i * w;
        const c = cols[(i + seed) % cols.length];
        return (
          <g key={i}>
            <rect x={bx} y={y - h} width={w} height={h} fill={night ? '#2B3557' : c} {...ol} strokeWidth={8} />
            <rect x={bx - 8} y={y - h - 26} width={w + 16} height={30} fill={night ? '#3A4466' : WHITE} {...ol} strokeWidth={6} />
            {[0, 1, 2].map((k) => (
              <g key={k}>
                <path
                  d={`M${bx + 28 + k * ((w - 56) / 3)},${y - 40} L${bx + 28 + k * ((w - 56) / 3)},${y - 190} Q${bx + 28 + k * ((w - 56) / 3) + (w - 96) / 6},${y - 250} ${bx + 28 + (k + 1) * ((w - 56) / 3) - 20},${y - 190} L${bx + 28 + (k + 1) * ((w - 56) / 3) - 20},${y - 40}`}
                  fill={night ? '#151B33' : '#5A4632'}
                  opacity={0.85}
                  {...ol}
                  strokeWidth={5}
                />
              </g>
            ))}
            {Array.from({length: Math.floor((h - 300) / 150)}).map((_, r) => (
              <g key={r}>
                {[0, 1].map((k) => (
                  <g key={k}>
                    <rect x={bx + 40 + k * (w / 2)} y={y - 340 - r * 150} width={w / 2 - 80} height={100} fill={night ? (rand(i * 7 + r * 2 + k, 5) < 0.5 ? YEL2 : '#151B33') : '#2E6F73'} {...ol} strokeWidth={5} />
                    <rect x={bx + 30 + k * (w / 2)} y={y - 240 - r * 150} width={w / 2 - 60} height={14} fill={night ? '#3A4466' : WHITE} stroke={INK} strokeWidth={4} />
                  </g>
                ))}
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
};

// muro del Malecón + mar
export const SeaWall: React.FC<{x0: number; x1: number; y: number; f: number; night?: boolean}> = ({x0, x1, y, f, night}) => (
  <g>
    <rect x={x0} y={y - 260} width={x1 - x0} height={260} fill={night ? '#16305A' : TURQ} />
    {Array.from({length: 30}).map((_, i) => (
      <path
        key={i}
        d={`M${x0 + ((i * 173 + f * 2) % (x1 - x0))},${y - 60 - (i % 5) * 40} q30,-16 60,0`}
        fill="none"
        stroke={WHITE}
        strokeWidth={6}
        opacity={0.6}
      />
    ))}
    <rect x={x0} y={y - 30} width={x1 - x0} height={60} fill="#D9D2C0" {...ol} strokeWidth={8} />
    {Array.from({length: Math.ceil((x1 - x0) / 120)}).map((_, i) => (
      <line key={i} x1={x0 + i * 120} y1={y - 30} x2={x0 + i * 120} y2={y + 30} stroke="#A8A08C" strokeWidth={5} />
    ))}
  </g>
);

export const Sun: React.FC<{x: number; y: number; r?: number; color?: string}> = ({x, y, r = 120, color = SUNSET2}) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.5} fill={color} opacity={0.3} />
    <circle cx={x} cy={y} r={r} fill={color} stroke={INK} strokeWidth={10} />
  </g>
);

// ---------------------------------------------------------------- copa
export const Trophy: React.FC<{x: number; y: number; s?: number; glint?: number}> = ({x, y, s = 1, glint = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glint > 0 && <circle cx={0} cy={-150} r={150} fill={YEL2} opacity={0.35 * glint} />}
    <path d="M-80,-250 Q-150,-250 -140,-190 Q-130,-150 -70,-140 M80,-250 Q150,-250 140,-190 Q130,-150 70,-140" fill="none" stroke={INK} strokeWidth={20} />
    <path d="M-80,-250 Q-150,-250 -140,-190 Q-130,-150 -70,-140 M80,-250 Q150,-250 140,-190 Q130,-150 70,-140" fill="none" stroke={YEL} strokeWidth={9} />
    <path d="M-95,-270 L95,-270 Q95,-130 0,-110 Q-95,-130 -95,-270 Z" fill={YEL} {...ol} strokeWidth={10} />
    <rect x={-14} y={-112} width={28} height={50} fill={YEL} stroke={INK} strokeWidth={8} />
    <rect x={-60} y={-64} width={120} height={24} rx={6} fill={YEL} stroke={INK} strokeWidth={8} />
    <rect x={-80} y={-40} width={160} height={40} rx={6} fill="#3A2A1C" stroke={INK} strokeWidth={8} />
    <path d="M-60,-250 Q-50,-170 -10,-140" fill="none" stroke={WHITE} strokeWidth={10} opacity={0.7} strokeLinecap="round" />
    {glint > 0 && (
      <path transform={`translate(50 -230) scale(${glint})`} d="M0,-40 Q6,-6 40,0 Q6,6 0,40 Q-6,6 -40,0 Q-6,-6 0,-40 Z" fill={WHITE} stroke={INK} strokeWidth={4} />
    )}
  </g>
);

export const PodiumSteps: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-390} y={-140} width={260} height={140} fill={WHITE} {...ol} strokeWidth={10} />
    <rect x={130} y={-100} width={260} height={100} fill={WHITE} {...ol} strokeWidth={10} />
    <rect x={-130} y={-220} width={260} height={220} fill={YEL} {...ol} strokeWidth={10} />
    <circle cx={0} cy={-120} r={40} fill={WHITE} stroke={INK} strokeWidth={8} />
    <rect x={-6} y={-140} width={12} height={40} fill={INK} />
  </g>
);

// ---------------------------------------------------------------- montañas de noche con fogatas
export const Fire: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => {
  const fl = 1 + 0.12 * Math.sin(f * 0.7 + x);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-40} r={160} fill={SUNSET} opacity={0.18} />
      <path d="M-60,0 L60,-20 M-60,-20 L60,0" stroke="#5B3519" strokeWidth={18} strokeLinecap="round" />
      <path d={`M-40,-10 Q-50,${-70 * fl} -10,${-120 * fl} Q-6,${-70 * fl} 10,${-80 * fl} Q20,${-130 * fl} 30,${-150 * fl} Q60,${-70 * fl} 40,-10 Z`} fill={SUNSET} {...ol} strokeWidth={7} />
      <path d={`M-18,-14 Q-20,${-50 * fl} 0,${-80 * fl} Q20,${-50 * fl} 18,-14 Z`} fill={YEL2} />
    </g>
  );
};
export const Mountains: React.FC<{y: number; color?: string; seed?: number; h?: number}> = ({y, color = '#1B2A4A', seed = 1, h = 600}) => {
  const pts: string[] = [];
  for (let i = 0; i <= 14; i++) pts.push(`${-800 + i * 200},${y - (0.4 + rand(i, seed) * 0.6) * h}`);
  return <path d={`M-800,${y + 1200} L${pts.join(' L')} L2000,${y + 1200} Z`} fill={color} {...ol} strokeWidth={10} />;
};

// ---------------------------------------------------------------- lobby del hotel años 50
export const Chandelier: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f * 0.03) * 2})`}>
    <line x1={0} y1={-400} x2={0} y2={0} stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={40} r={170} fill={YEL2} opacity={0.18} />
    <path d="M-150,0 Q0,90 150,0" fill="none" stroke="#C9A061" strokeWidth={14} />
    <path d="M-150,0 Q0,90 150,0" fill="none" stroke={INK} strokeWidth={4} />
    {[-150, -75, 0, 75, 150].map((cx, i) => (
      <g key={i}>
        <rect x={cx - 10} y={-34 + (i % 2 ? 30 : 0)} width={20} height={40} fill={WHITE} stroke={INK} strokeWidth={4} />
        <ellipse cx={cx} cy={-44 + (i % 2 ? 30 : 0)} rx={10} ry={16} fill={YEL2} stroke={INK} strokeWidth={3} />
      </g>
    ))}
    {[-100, -40, 40, 100].map((cx, i) => (
      <path key={i} d={`M${cx},40 l-10,24 l10,24 l10,-24 Z`} fill="#BFE6FF" stroke={INK} strokeWidth={3} />
    ))}
  </g>
);
export const Armchair: React.FC<{x: number; y: number; s?: number; color?: string; flip?: boolean}> = ({x, y, s = 1, color = '#B5452F', flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <rect x={-110} y={-260} width={220} height={190} rx={50} fill={color} {...ol} strokeWidth={10} />
    <rect x={-130} y={-120} width={260} height={90} rx={30} fill={color} {...ol} strokeWidth={10} />
    <rect x={-150} y={-170} width={50} height={140} rx={24} fill={color} {...ol} strokeWidth={9} />
    <rect x={100} y={-170} width={50} height={140} rx={24} fill={color} {...ol} strokeWidth={9} />
    <path d="M-110,-30 L-120,0 M110,-30 L120,0" stroke={INK} strokeWidth={10} strokeLinecap="round" />
  </g>
);
export const Pot: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-60, -30, 0, 30, 60].map((a, i) => (
      <path key={i} transform={`rotate(${a + Math.sin(f * 0.04 + i) * 3})`} d="M0,-80 Q40,-200 0,-330 Q-40,-200 0,-80 Z" fill={i % 2 ? '#3E9B4F' : '#4FB860'} {...ol} strokeWidth={6} />
    ))}
    <path d="M-60,-90 L60,-90 L44,0 L-44,0 Z" fill="#E9ECF2" {...ol} strokeWidth={8} />
  </g>
);
export const Lobby: React.FC<{f: number; night?: boolean}> = ({f}) => {
  const tiles: React.ReactNode[] = [];
  for (let r = 0; r < 10; r++)
    for (let c = -6; c < 14; c++) tiles.push(<rect key={`${r}_${c}`} x={c * 120} y={1380 + r * 120} width={120} height={120} fill={(r + c) % 2 ? '#F3EBD3' : '#2B2B2B'} />);
  return (
    <g>
      <rect x={-800} y={-400} width={2700} height={1800} fill="#E9D8A6" />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={-700 + i * 260} y={-400} width={20} height={1800} fill="#D9C48C" />
      ))}
      <rect x={-800} y={1300} width={2700} height={80} fill="#7A4A26" stroke={INK} strokeWidth={8} />
      {tiles}
      {[-300, 140, 940, 1380].map((cx, i) => (
        <g key={i}>
          <rect x={cx - 50} y={200} width={100} height={1110} fill="#F6EED8" {...ol} strokeWidth={9} />
          <rect x={cx - 70} y={170} width={140} height={40} fill="#C9A061" {...ol} strokeWidth={7} />
          <rect x={cx - 70} y={1290} width={140} height={30} fill="#C9A061" {...ol} strokeWidth={7} />
        </g>
      ))}
      <g transform="translate(540 300)">
        <path d="M-260,700 L-260,100 Q-260,-100 0,-120 Q260,-100 260,100 L260,700 Z" fill={NIGHTC} {...ol} strokeWidth={12} />
        {Array.from({length: 14}).map((_, i) => (
          <circle key={i} cx={-220 + rand(i, 3) * 440} cy={-40 + rand(i, 4) * 300} r={4} fill={WHITE} opacity={0.7} />
        ))}
        <Palm x={-140} y={720} s={0.8} f={f} lean={6} />
        <path d="M-260,520 L260,520" stroke="#3A4466" strokeWidth={6} />
        <path d="M0,-120 L0,700 M-260,280 L260,280" stroke={INK} strokeWidth={10} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- diario (sin texto legible)
export const Newspaper: React.FC<{x: number; y: number; s?: number; rot?: number; seed?: number}> = ({x, y, s = 1, rot = 0, seed = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-210} y={-280} width={420} height={560} fill="#F4F0E4" {...ol} strokeWidth={10} />
    <rect x={-180} y={-250} width={360} height={56} fill={INK} />
    <rect x={-180} y={-180} width={360} height={14} fill="#888" />
    <rect x={-180} y={-150} width={200} height={190} fill="#D8D2C0" stroke={INK} strokeWidth={6} />
    <g transform="translate(-80 -50)">
      <circle r={52} fill={WHITE} stroke={INK} strokeWidth={8} />
      <path d="M-46,-14 C-48,-46 -24,-56 4,-54 C30,-52 46,-40 44,-14 C38,-30 26,-38 6,-40 C-14,-40 -30,-32 -46,-14 Z" fill="#3A2A1E" stroke={INK} strokeWidth={5} />
      <circle cx={-16} cy={-2} r={6} fill={INK} />
      <circle cx={16} cy={-2} r={6} fill={INK} />
      <path d="M-12,22 Q0,28 12,22" fill="none" stroke={INK} strokeWidth={5} />
      <path d="M-40,70 L-50,98 L50,98 L40,70 Z" fill={LEATHER} stroke={INK} strokeWidth={5} />
    </g>
    {Array.from({length: 7}).map((_, i) => (
      <rect key={i} x={40} y={-150 + i * 28} width={120 + (rand(i, seed) - 0.5) * 30} height={10} fill="#B8B3A4" />
    ))}
    {Array.from({length: 7}).map((_, i) => (
      <rect key={'b' + i} x={-180} y={60 + i * 28} width={360 - rand(i, seed + 2) * 80} height={10} fill="#B8B3A4" />
    ))}
  </g>
);

// ---------------------------------------------------------------- living de los 50
export const Radio: React.FC<{x: number; y: number; s?: number; f: number; on?: number; id: string}> = ({x, y, s = 1, f, on = 1, id}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 &&
      [0, 1, 2].map((k) => {
        const u = ((f + k * 10) % 30) / 30;
        return <path key={k} d={`M${160 + u * 80},${-200} Q${200 + u * 110},-130 ${160 + u * 80},-60`} fill="none" stroke={YEL} strokeWidth={10} strokeLinecap="round" opacity={(1 - u) * on} />;
      })}
    <path d="M-170,0 L-170,-170 Q-170,-300 0,-300 Q170,-300 170,-170 L170,0 Z" fill="#8A5A2B" {...ol} strokeWidth={11} />
    <clipPath id={id}>
      <path d="M-120,-150 Q-120,-250 0,-250 Q120,-250 120,-150 L120,-110 L-120,-110 Z" />
    </clipPath>
    <path d="M-120,-150 Q-120,-250 0,-250 Q120,-250 120,-150 L120,-110 L-120,-110 Z" fill="#E9D8A6" stroke={INK} strokeWidth={6} />
    <g clipPath={`url(#${id})`}>
      {Array.from({length: 9}).map((_, i) => (
        <line key={i} x1={-120 + i * 30} y1={-260} x2={-120 + i * 30} y2={-100} stroke="#8A5A2B" strokeWidth={8} />
      ))}
    </g>
    <rect x={-120} y={-96} width={240} height={44} rx={8} fill={on > 0 ? YEL2 : '#D8CFA8'} stroke={INK} strokeWidth={6} />
    {Array.from({length: 9}).map((_, i) => (
      <line key={i} x1={-100 + i * 25} y1={-90} x2={-100 + i * 25} y2={-80} stroke={INK} strokeWidth={3} />
    ))}
    <line x1={-20 + 30 * Math.sin(f * 0.02)} y1={-94} x2={-20 + 30 * Math.sin(f * 0.02)} y2={-56} stroke={RED} strokeWidth={5} />
    <circle cx={-90} cy={-26} r={18} fill="#5B3519" stroke={INK} strokeWidth={5} />
    <circle cx={90} cy={-26} r={18} fill="#5B3519" stroke={INK} strokeWidth={5} />
  </g>
);
export const RADIO_GRILL = {x: 0, y: -180}; // centro de la rejilla (local)

export const LivingRoom: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={-800} y={-400} width={2700} height={1800} fill="#F2C9A0" />
    {Array.from({length: 30}).map((_, i) => (
      <circle key={i} cx={-700 + (i % 10) * 260} cy={-200 + Math.floor(i / 10) * 300 + (i % 2) * 130} r={22} fill="#E8B486" />
    ))}
    <g transform="translate(140 260)">
      <rect x={0} y={0} width={300} height={460} fill="#16305A" {...ol} strokeWidth={10} />
      <circle cx={210} cy={110} r={44} fill="#FFF6C8" />
      <path d="M0,0 L0,460 M300,0 L300,460" stroke="#2E8B57" strokeWidth={40} />
      {Array.from({length: 9}).map((_, i) => (
        <line key={i} x1={-20} y1={30 + i * 50} x2={20} y2={30 + i * 50} stroke={INK} strokeWidth={4} />
      ))}
    </g>
    <rect x={-800} y={1150} width={2700} height={900} fill="#9B6234" />
    {Array.from({length: 20}).map((_, i) => (
      <line key={i} x1={-800 + i * 140} y1={1150} x2={-900 + i * 160} y2={2100} stroke="#7A4A26" strokeWidth={5} />
    ))}
    <ellipse cx={540} cy={1500} rx={620} ry={180} fill="#C8553D" stroke={INK} strokeWidth={8} />
    <ellipse cx={540} cy={1500} rx={520} ry={130} fill="none" stroke={YEL2} strokeWidth={8} />
    <g transform="translate(860 1150)">
      <line x1={0} y1={0} x2={0} y2={-640} stroke={INK} strokeWidth={10} />
      <path d="M-90,-640 L90,-640 L60,-760 L-60,-760 Z" fill={YEL2} {...ol} strokeWidth={8} />
      <circle cx={0} cy={-600} r={200} fill={YEL2} opacity={0.18} />
      <ellipse cx={0} cy={0} rx={70} ry={16} fill={INK} />
    </g>
  </g>
);
export const Sofa: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-380} y={-300} width={760} height={200} rx={60} fill={TURQ2} {...ol} strokeWidth={11} />
    <rect x={-420} y={-140} width={840} height={110} rx={40} fill={TURQ2} {...ol} strokeWidth={11} />
    <rect x={-450} y={-220} width={80} height={190} rx={36} fill={TURQ2} {...ol} strokeWidth={10} />
    <rect x={370} y={-220} width={80} height={190} rx={36} fill={TURQ2} {...ol} strokeWidth={10} />
    <line x1={0} y1={-280} x2={0} y2={-150} stroke={INK} strokeWidth={6} />
    <path d="M-380,-30 L-390,10 M380,-30 L390,10" stroke={INK} strokeWidth={12} strokeLinecap="round" />
  </g>
);
export const SideTable: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-20} width={340} height={26} rx={8} fill="#6B4A2A" {...ol} strokeWidth={9} />
    <path d="M-130,6 L-150,250 M130,6 L150,250" stroke={INK} strokeWidth={14} strokeLinecap="round" />
  </g>
);

// ---------------------------------------------------------------- mancha de aceite, bandera roja
export const OilStain: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-200,0 Q-180,-60 -60,-50 Q40,-80 160,-40 Q240,-10 170,30 Q60,70 -60,50 Q-200,50 -200,0 Z" fill="#141414" {...ol} strokeWidth={6} />
    {['#9B5DE5', '#00BBF9', '#F15BB5', '#FEE440'].map((c, i) => (
      <path
        key={i}
        d={`M${-140 + i * 30},${-10 + i * 6} Q${-40 + 10 * Math.sin(f * 0.1 + i)},${-40 + i * 8} ${100 - i * 20},${-6 + i * 6}`}
        fill="none"
        stroke={c}
        strokeWidth={7}
        opacity={0.8}
        strokeLinecap="round"
      />
    ))}
    <ellipse cx={-60} cy={-20} rx={40} ry={10} fill={WHITE} opacity={0.6} />
  </g>
);
export const RedFlag: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => {
  const pts: string[] = [];
  for (let i = 0; i <= 12; i++) pts.push(`${i * 30},${-560 + Math.sin(f * 0.5 - i * 0.6) * 20 * (i / 12)}`);
  const bot: string[] = [];
  for (let i = 12; i >= 0; i--) bot.push(`${i * 30},${-340 + Math.sin(f * 0.5 - i * 0.6) * 20 * (i / 12)}`);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f * 0.35) * 14} 0 0)`}>
      <line x1={0} y1={0} x2={0} y2={-580} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d={`M${pts.join(' L')} L${bot.join(' L')} Z`} fill={RED} {...ol} strokeWidth={8} />
    </g>
  );
};

// ---------------------------------------------------------------- iglesia, embajada y bandera argentina
export const Church: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-500} width={600} height={500} fill="#E9D8A6" {...ol} strokeWidth={10} />
    <path d="M-320,-500 L0,-680 L320,-500 Z" fill="#D9C48C" {...ol} strokeWidth={10} />
    <rect x={-80} y={-980} width={160} height={480} fill="#E9D8A6" {...ol} strokeWidth={10} />
    <path d="M-100,-980 L0,-1120 L100,-980 Z" fill="#B5452F" {...ol} strokeWidth={9} />
    <path d="M0,-1120 L0,-1210 M-30,-1180 L30,-1180" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <path d="M-40,-760 L-40,-860 Q0,-900 40,-860 L40,-760 Z" fill={NIGHTC} stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={-580} r={60} fill="#F6EED8" stroke={INK} strokeWidth={8} />
    <path d="M-90,0 L-90,-220 Q0,-320 90,-220 L90,0 Z" fill="#6B4A2A" {...ol} strokeWidth={9} />
  </g>
);
export const ArgFlag: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => {
  const wave = (i: number, yy: number) => `${i * 30},${yy + Math.sin(f * 0.18 - i * 0.5) * 14 * (i / 12)}`;
  const band = (y0: number, y1: number, c: string, k: number) => {
    const top = Array.from({length: 13}, (_, i) => wave(i, y0));
    const bot = Array.from({length: 13}, (_, i) => wave(12 - i, y1));
    return <path key={k} d={`M${top.join(' L')} L${bot.join(' L')} Z`} fill={c} />;
  };
  const sy = Math.sin(f * 0.18 - 6 * 0.5) * 14 * 0.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={30} x2={0} y2={-620} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <g transform="translate(0 -600)">
        {band(0, 80, '#74ACDF', 0)}
        {band(80, 160, WHITE, 1)}
        {band(160, 240, '#74ACDF', 2)}
        <circle cx={180} cy={120 + sy} r={26} fill="#F6B40E" stroke="#85340A" strokeWidth={4} />
        <path d={`M${wave(0, 0)} L${wave(12, 0)} L${wave(12, 240)} L${wave(0, 240)} Z`} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>
    </g>
  );
};
export const Embassy: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-420} y={-600} width={840} height={600} fill="#E9ECF2" {...ol} strokeWidth={11} />
    <rect x={-450} y={-640} width={900} height={50} fill="#D0D5DE" {...ol} strokeWidth={9} />
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-380 + (i % 4) * 200} y={-540 + Math.floor(i / 4) * 230} width={100} height={150} rx={6} fill={rand(i, 3) < 0.6 ? YEL2 : NIGHTC} stroke={INK} strokeWidth={7} />
    ))}
    <rect x={-80} y={-220} width={160} height={220} fill="#6B4A2A" {...ol} strokeWidth={9} />
    <rect x={-160} y={-20} width={320} height={30} fill="#C8CDD8" stroke={INK} strokeWidth={7} />
    <ArgFlag x={-30} y={-640} s={0.75} f={f} />
  </g>
);

// placa de bronce sin texto legible
export const Plaque: React.FC<{x: number; y: number; s?: number; glint?: number}> = ({x, y, s = 1, glint = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-220} y={-150} width={440} height={300} rx={20} fill="#B8863B" {...ol} strokeWidth={11} />
    <rect x={-195} y={-125} width={390} height={250} rx={12} fill="none" stroke="#7A5420" strokeWidth={6} />
    <circle cx={0} cy={-60} r={42} fill="#D8A75A" stroke="#7A5420" strokeWidth={6} />
    <path d="M-28,-60 Q0,-96 28,-60" fill="#7A5420" />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-150 + (i % 2) * 20} y={10 + i * 26} width={300 - (i % 2) * 40} height={10} rx={4} fill="#7A5420" />
    ))}
    {[-200, 200].map((cx) =>
      [-130, 130].map((cy) => <circle key={`${cx}_${cy}`} cx={cx} cy={cy} r={8} fill="#7A5420" />),
    )}
    {glint > 0 && <path d={`M${-200 + glint * 400},-150 l60,0 l-60,300 l-60,0 Z`} fill={WHITE} opacity={0.4} />}
  </g>
);

// mano grande (para apagar la imagen)
export const BigHand: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-600} y={-60} width={560} height={120} fill="#2B2F3A" {...ol} strokeWidth={12} />
    <circle cx={0} cy={0} r={90} fill={WHITE} {...ol} strokeWidth={12} />
    <path d="M40,-40 L170,-40 Q200,-40 200,-14 Q200,12 170,12 L60,12" fill={WHITE} {...ol} strokeWidth={12} />
  </g>
);

export const Pistol: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-10,-20 L90,-20 L90,6 L20,6 L14,50 L-14,50 L-10,6 Z" fill="#2A2A2A" {...ol} strokeWidth={6} />
  </g>
);
export const Notebook: React.FC<{x: number; y: number; s?: number; rot?: number; sign?: number}> = ({x, y, s = 1, rot = 0, sign = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-80} y={-60} width={160} height={120} rx={6} fill={WHITE} {...ol} strokeWidth={7} />
    <line x1={0} y1={-60} x2={0} y2={60} stroke={INK} strokeWidth={4} />
    <path d="M10,20 q10,-30 20,-5 t20,-10 t20,10" pathLength={1} strokeDasharray={`${sign} 2`} fill="none" stroke="#1E40AF" strokeWidth={6} strokeLinecap="round" />
  </g>
);
export const Glass: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-30,-70 L30,-70 L22,10 L-22,10 Z" fill="#FFE8A3" {...ol} strokeWidth={6} />
    <path d="M-30,-70 L30,-70 L28,-50 L-28,-50 Z" fill={WHITE} />
    <rect x={-6} y={10} width={12} height={40} fill={WHITE} stroke={INK} strokeWidth={5} />
    <rect x={-26} y={48} width={52} height={10} rx={4} fill={WHITE} stroke={INK} strokeWidth={5} />
  </g>
);

export const QMark: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <text x={0} y={0} transform={`translate(${x} ${y}) scale(${s})`} fontFamily="Club" fontSize={300} textAnchor="middle" fill={YEL} stroke={INK} strokeWidth={18} paintOrder="stroke" opacity={o}>
    ?
  </text>
);
