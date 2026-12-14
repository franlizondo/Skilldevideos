// Piezas comunes: océano en corte, cable con pulsos de luz, celular gigante, presentador.
import React from 'react';
import {rand} from './cam';
import {blinkAt, talkAt} from './common';
import {INK, Pose, Stick, WHITE, YEL, YEL2} from './draw';
import {Glow} from './kit';

export const OC1 = '#1E8FE0'; // agua clara
export const OC2 = '#0B4A9E';
export const OC3 = '#06245C'; // agua profunda
export const SAND = '#E8CF97';
export const SAND2 = '#C9AE73';
export const CYAN = '#7FE6FF';
export const CABLE = '#2B2F38';

export const pose = (p: Partial<Pose>): Pose => ({la: [12, 8], ra: [12, 8], ll: [6, 0], rl: [6, 0], ...p});

// presentador: científico con guardapolvo y anteojos redondos
export const Doc: React.FC<{x: number; y: number; s: number; g: number; t: number; face?: 'normal' | 'wow' | 'smile' | 'think' | 'happy' | 'wink'; pose?: Pose; flip?: boolean; talk?: boolean}> = ({
  x,
  y,
  s,
  g,
  t,
  face = 'smile',
  pose: ps,
  flip,
  talk = true,
}) => <Stick x={x} y={y} s={s} coat glasses face={face} pose={ps} flip={flip} blink={blinkAt(t, 5)} talk={talk ? talkAt(g) * 0.6 : 0} />;

// océano en corte: superficie en `top`, fondo en `bot`
export const Ocean: React.FC<{t: number; top: number; bot: number; id: string; sky?: string[]; x0?: number; w?: number; fish?: boolean; scroll?: number}> = ({
  t,
  top,
  bot,
  id,
  sky = ['#9FD8FF', '#D8F0FF'],
  x0 = -400,
  w = 1880,
  fish = true,
  scroll = 0,
}) => {
  const wave: string[] = [];
  for (let x = x0; x <= x0 + w; x += 30) wave.push(`${x},${top + 10 * Math.sin((x + scroll) * 0.02 + t * 0.12)}`);
  const sea: string[] = [];
  for (let x = x0; x <= x0 + w; x += 40) sea.push(`${x},${bot + 24 * Math.sin((x + scroll) * 0.006) + 12 * Math.sin((x + scroll) * 0.017)}`);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={OC1} />
          <stop offset="0.5" stopColor={OC2} />
          <stop offset="1" stopColor={OC3} />
        </linearGradient>
      </defs>
      <rect x={x0} y={top - 3000} width={w} height={3000} fill={`url(#${id}s)`} />
      <path d={`M${x0},${bot + 400} L${wave.join(' L')} L${x0 + w},${bot + 400} Z`} fill={`url(#${id}w)`} stroke={INK} strokeWidth={8} />
      {/* rayos de luz bajo la superficie */}
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${x0 + ((i * 520 - scroll * 0.3) % w + w) % w},${top} l-120,${(bot - top) * 0.7} l90,0 Z`} fill={WHITE} opacity={0.06} />
      ))}
      {fish &&
        Array.from({length: 6}).map((_, i) => {
          const y = top + (bot - top) * (0.2 + 0.6 * rand(i, 3));
          const dir = rand(i, 4) > 0.5 ? 1 : -1;
          const x = x0 + ((((rand(i, 5) * w + dir * t * (2 + 2 * rand(i, 6)) - scroll * 0.6) % w) + w) % w);
          const s = 0.6 + 0.6 * rand(i, 7);
          return (
            <g key={i} transform={`translate(${x} ${y + 8 * Math.sin(t * 0.1 + i)}) scale(${dir * s} ${s})`}>
              <path d="M-40,0 Q0,-26 34,0 Q0,26 -40,0 Z M-40,0 L-62,-18 L-62,18 Z" fill={i % 2 ? YEL : '#FF9F43'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <circle cx={18} cy={-4} r={4} fill={INK} />
            </g>
          );
        })}
      {Array.from({length: 10}).map((_, i) => {
        const u = ((t * 0.006 + rand(i, 8)) % 1 + 1) % 1;
        const x = x0 + ((rand(i, 9) * w - scroll * 0.8) % w + w) % w;
        return <circle key={`b${i}`} cx={x + 10 * Math.sin(t * 0.1 + i)} cy={bot - u * (bot - top)} r={5 + 6 * rand(i, 10)} fill="none" stroke={WHITE} strokeWidth={3} opacity={0.5 * (1 - u)} />;
      })}
      {/* fondo marino */}
      <path d={`M${x0},${bot + 3000} L${sea.join(' L')} L${x0 + w},${bot + 3000} Z`} fill={SAND} stroke={INK} strokeWidth={8} />
      {Array.from({length: 26}).map((_, i) => {
        const x = x0 + ((rand(i, 11) * w - scroll) % w + w) % w;
        return <circle key={`s${i}`} cx={x} cy={bot + 60 + rand(i, 12) * 300} r={4 + 5 * rand(i, 13)} fill={SAND2} />;
      })}
      {Array.from({length: 7}).map((_, i) => {
        const x = x0 + ((rand(i, 14) * w - scroll) % w + w) % w;
        const y = bot + 24 * Math.sin((x + scroll) * 0.006) + 12 * Math.sin((x + scroll) * 0.017);
        const h = 90 + 80 * rand(i, 15);
        return (
          <path
            key={`a${i}`}
            d={`M${x},${y} q${-20 + 14 * Math.sin(t * 0.08 + i)},${-h * 0.5} 0,${-h} M${x + 14},${y} q${20 + 14 * Math.sin(t * 0.08 + i + 1)},${-h * 0.4} 0,${-h * 0.8}`}
            stroke="#2E9E5B"
            strokeWidth={12}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};
export const seabedY = (x: number, bot: number, scroll = 0) => bot + 24 * Math.sin((x + scroll) * 0.006) + 12 * Math.sin((x + scroll) * 0.017);

// cable apoyado en un camino; los pulsos de luz viajan por él
export const LitCable: React.FC<{d: string; t: number; w?: number; speed?: number; on?: number; n?: number; id: string}> = ({d, t, w = 22, speed = 0.012, on = 1, n = 6}) => (
  <g>
    <path d={d} stroke={INK} strokeWidth={w + 12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={CABLE} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    {on > 0 &&
      Array.from({length: n}).map((_, i) => {
        const u = ((t * speed + i / n) % 1 + 1) % 1;
        return <path key={i} d={d} pathLength={1} strokeDasharray={`0.025 2`} strokeDashoffset={-u} stroke={YEL} strokeWidth={w * 0.55} fill="none" strokeLinecap="round" opacity={on} />;
      })}
    {on > 0 &&
      Array.from({length: n}).map((_, i) => {
        const u = ((t * speed + i / n) % 1 + 1) % 1;
        return <path key={`g${i}`} d={d} pathLength={1} strokeDasharray={`0.04 2`} strokeDashoffset={-u + 0.008} stroke={YEL} strokeWidth={w * 2.2} fill="none" strokeLinecap="round" opacity={0.25 * on} />;
      })}
  </g>
);

// celular gigante con chat
export const BigPhone: React.FC<{x: number; y: number; s?: number; rot?: number; msgs?: number; children?: React.ReactNode}> = ({x, y, s = 1, rot = 0, msgs = 2, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-170} y={-330} width={340} height={660} rx={46} fill={INK} />
    <rect x={-150} y={-300} width={300} height={600} rx={26} fill="#EAF6FF" />
    <rect x={-150} y={-300} width={300} height={70} rx={26} fill={OC2} />
    <circle cx={-100} cy={-265} r={20} fill={WHITE} stroke={INK} strokeWidth={4} />
    {msgs >= 1 && <rect x={-130} y={-200} width={170} height={60} rx={22} fill={WHITE} stroke={INK} strokeWidth={5} />}
    {msgs >= 2 && <rect x={-40} y={-120} width={170} height={60} rx={22} fill={YEL} stroke={INK} strokeWidth={5} />}
    {msgs >= 3 && <rect x={-130} y={-40} width={200} height={60} rx={22} fill={WHITE} stroke={INK} strokeWidth={5} />}
    <rect x={-130} y={220} width={260} height={56} rx={28} fill={WHITE} stroke={INK} strokeWidth={5} />
    <circle cx={100} cy={248} r={20} fill={YEL} stroke={INK} strokeWidth={4} />
    {children}
  </g>
);

// burbuja de mensaje (sobre volador)
export const Msg: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M-90,-56 Q-90,-80 -66,-80 L66,-80 Q90,-80 90,-56 L90,26 Q90,50 66,50 L-20,50 L-56,86 L-50,50 L-66,50 Q-90,50 -90,26 Z" fill={YEL} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-40 + i * 40} cy={-14} r={12} fill={INK} />
    ))}
  </g>
);

// ojo de buey con el mar y el cable (pared del laboratorio)
export const Porthole: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => (
  <g>
    <defs>
      <clipPath id="porth">
        <circle cx={x} cy={y} r={r} />
      </clipPath>
    </defs>
    <circle cx={x} cy={y} r={r + 30} fill="#B9C3CC" stroke={INK} strokeWidth={10} />
    <g clipPath="url(#porth)">
      <g transform={`translate(${x - 540 * 0.42} ${y - 960 * 0.42 - 40}) scale(0.42)`}>
        <Ocean t={t} top={500} bot={1300} id="ph" fish />
        <LitCable id="phc" t={t} d={`M-400,${1320} C200,1300 700,1340 1480,1310`} w={30} />
      </g>
    </g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={10} />
    {Array.from({length: 8}).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return <circle key={i} cx={x + Math.cos(a) * (r + 15)} cy={y + Math.sin(a) * (r + 15)} r={8} fill={INK} />;
    })}
    <path d={`M${x - r * 0.6},${y - r * 0.5} q${r * 0.2},${-r * 0.25} ${r * 0.45},${-r * 0.3}`} stroke={WHITE} strokeWidth={14} fill="none" opacity={0.6} strokeLinecap="round" />
  </g>
);

export const Glint: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 2} fill={YEL} opacity={0.2} />
    <circle cx={x} cy={y} r={r} fill={YEL2} />
  </g>
);
export const unusedSea = {Glow, CYAN};
