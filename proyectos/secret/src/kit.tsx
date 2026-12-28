// Piezas comunes de los decorados stickman (mundo vertical de 1080x1920).
import React from 'react';
import {rand} from './cam';
import {INK, WHITE, YEL, YEL2} from './draw';
import {GOLD, GOLD2, Person, PersonProps} from './person';

export type SP = {t: number; g: number};
export {INK, WHITE, YEL, YEL2, GOLD, GOLD2};

// fondo con degradado vertical
export const Sky: React.FC<{id: string; stops: string[]}> = ({id, stops}) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        {stops.map((c, i) => (
          <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
        ))}
      </linearGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#${id})`} />
  </g>
);

// resplandor radial
export const Glow: React.FC<{id: string; x: number; y: number; r: number; c?: string; o?: number}> = ({id, x, y, r, c = YEL, o = 0.6}) => (
  <g>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={c} stopOpacity={o} />
        <stop offset="1" stopColor={c} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

// antorcha con llama que titila
export const Torch: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 0}) => {
  const h = 70 + 14 * Math.sin(t * 0.5 + seed * 2) + 8 * Math.sin(t * 1.3 + seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-40} r={110} fill={YEL} opacity={0.12} />
      <path d="M-14,0 L14,0 L8,90 L-8,90 Z" fill="#5A3A1E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-22,-4 L22,-4 L16,14 L-16,14 Z" fill={GOLD2} stroke={INK} strokeWidth={5} />
      <path d={`M-20,-6 Q-26,${-h * 0.5} ${4 * Math.sin(t * 0.7 + seed)},${-h} Q26,${-h * 0.5} 20,-6 Z`} fill="#FF7A1A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M-9,-6 Q-12,${-h * 0.35} ${2 * Math.sin(t * 0.9)},${-h * 0.6} Q12,${-h * 0.35} 9,-6 Z`} fill={YEL} />
    </g>
  );
};

// vela
export const Candle2: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-150} r={120} fill={YEL} opacity={0.14} />
    <rect x={-22} y={-120} width={44} height={120} fill="#F7F0DC" stroke={INK} strokeWidth={7} />
    <ellipse cx={0} cy={0} rx={50} ry={12} fill={GOLD2} stroke={INK} strokeWidth={6} />
    <path d={`M0,-122 Q-16,-140 ${2 * Math.sin(t * 0.5)},-176 Q16,-140 0,-122 Z`} fill="#FF9F1A" stroke={INK} strokeWidth={4} />
    <path d="M0,-126 Q-6,-136 0,-152 Q6,-136 0,-126 Z" fill={YEL2} />
  </g>
);

// columna griega
export const Column: React.FC<{x: number; y: number; h: number; w?: number; c?: string}> = ({x, y, h, w = 70, c = '#F1ECE2'}) => (
  <g>
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={8} />
    {[-0.25, 0, 0.25].map((k) => (
      <line key={k} x1={x + k * w} y1={y - h + 20} x2={x + k * w} y2={y - 20} stroke="#C9C1B0" strokeWidth={5} />
    ))}
    <rect x={x - w / 2 - 14} y={y - h - 26} width={w + 28} height={30} fill={c} stroke={INK} strokeWidth={7} />
    <rect x={x - w / 2 - 10} y={y - 16} width={w + 20} height={20} fill={c} stroke={INK} strokeWidth={6} />
  </g>
);

// columna egipcia con capitel de loto y jeroglíficos
export const EgyColumn: React.FC<{x: number; y: number; h: number; w?: number}> = ({x, y, h, w = 120}) => (
  <g>
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill="#C9A46A" stroke={INK} strokeWidth={8} />
    <path d={`M${x - w / 2 - 20},${y - h} Q${x},${y - h - 90} ${x + w / 2 + 20},${y - h} Z`} fill="#D9B77A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`translate(${x} ${y - h + 80 + i * ((h - 160) / 5)}) scale(0.5)`}>
        <Glyph k={i} />
      </g>
    ))}
    <rect x={x - w / 2} y={y - h + 30} width={w} height={14} fill="#2E7FB8" stroke={INK} strokeWidth={4} />
  </g>
);

// jeroglíficos sencillos: ojo, ankh, pájaro, agua, junco, sol
export const Glyph: React.FC<{k: number; c?: string}> = ({k, c = GOLD}) => {
  const st = {stroke: INK, strokeWidth: 8, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  switch (k % 6) {
    case 0:
      return (
        <g>
          <path d="M-60,0 Q0,-44 60,0 Q0,40 -60,0 Z" fill={c} {...st} />
          <circle cx={0} cy={0} r={14} fill={INK} />
          <path d="M-10,20 L-24,58 M10,20 Q30,40 40,30" fill="none" {...st} />
        </g>
      );
    case 1:
      return (
        <g>
          <ellipse cx={0} cy={-40} rx={24} ry={30} fill="none" {...st} stroke={c} strokeWidth={14} />
          <path d="M-44,0 L44,0 M0,0 L0,70" {...st} stroke={c} strokeWidth={16} />
        </g>
      );
    case 2:
      return <path d="M-40,40 L-30,-10 Q-20,-50 10,-46 L40,-40 L14,-30 Q30,10 10,40 Z M-10,40 L-14,64 M10,40 L14,64" fill={c} {...st} />;
    case 3:
      return <path d="M-60,-10 l15,-15 l15,15 l15,-15 l15,15 l15,-15 l15,15 l15,-15 l15,15" fill="none" {...st} stroke={c} strokeWidth={12} />;
    case 4:
      return <path d="M0,60 L0,-40 Q20,-60 10,-70 Q-20,-60 0,-40 M0,20 L-24,0 M0,0 L24,-20" fill="none" {...st} stroke={c} strokeWidth={12} />;
    default:
      return (
        <g>
          <circle cx={0} cy={0} r={34} fill={c} {...st} />
          <circle cx={0} cy={0} r={10} fill={INK} />
        </g>
      );
  }
};

// capas de niebla
export const Fog: React.FC<{t: number; y: number; o?: number; c?: string}> = ({t, y, o = 0.35, c = '#D8DCE2'}) => (
  <g opacity={o}>
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={((i * 500 + t * (1 + i * 0.5)) % 1800) - 300} cy={y + i * 90} rx={600} ry={90} fill={c} />
    ))}
  </g>
);

// gente de una multitud (cabezas y hombros), filas de atrás hacia adelante
export const Crowd: React.FC<{y0: number; rows: number; t: number; s0?: number; color?: string; hats?: boolean; seed?: number; dy?: number}> = ({
  y0,
  rows,
  t,
  s0 = 0.5,
  color = '#3A3550',
  hats = true,
  seed = 1,
  dy = 90,
}) => (
  <g>
    {Array.from({length: rows}).map((_, r) => {
      const s = s0 * (1 + r * 0.35);
      const step = 120 * s;
      const n = Math.ceil(1500 / step) + 1;
      return (
        <g key={r}>
          {Array.from({length: n}).map((__, i) => {
            const x = -200 + i * step + (r % 2) * step * 0.5 + rand(i + r * 50, seed) * 30;
            const y = y0 + r * dy * (1 + r * 0.3) + 6 * Math.sin(t * 0.3 + i + r);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                <path d="M-60,140 L-50,40 Q0,10 50,40 L60,140 Z" fill={color} stroke={INK} strokeWidth={10} />
                <circle cx={0} cy={0} r={46} fill={WHITE} stroke={INK} strokeWidth={10} />
                {hats && rand(i, r + seed) > 0.4 && <path d="M-64,-14 Q0,-36 64,-14 Q50,-74 0,-80 Q-50,-74 -64,-14 Z" fill="#161616" stroke={INK} strokeWidth={6} />}
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

// mano suelta (para primeros planos)
export const Hand: React.FC<{x: number; y: number; s?: number; rot?: number; sleeve?: string; point?: boolean}> = ({x, y, s = 1, rot = 0, sleeve = '#2A2E3A', point}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-60,300 L-46,60 L46,60 L60,300 Z" fill={sleeve} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <path d="M-50,60 Q0,90 50,60 L40,30 Q0,50 -40,30 Z" fill={WHITE} stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={0} r={48} fill={WHITE} stroke={INK} strokeWidth={12} />
    {point && <path d="M-8,-40 L-8,-130 Q0,-146 8,-130 L8,-40" fill={WHITE} stroke={INK} strokeWidth={12} strokeLinejoin="round" />}
  </g>
);

export const P: React.FC<PersonProps> = (p) => <Person {...p} />;
