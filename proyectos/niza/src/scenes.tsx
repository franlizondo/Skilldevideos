// Escenas del video «El robo de Niza». Mundo horizontal de 1920x1080 sobre papel crema. Sin violencia gráfica.
import React from 'react';
import {rand} from './cam';
import {INK, Jersey, WHITE, YEL} from './draw';
import {SP} from './kit';
import {Doc, Glow, Guy, clamp, easeBack, pose, smooth} from './world';
import {TOTAL, wf} from './story';

const PAPER = '#EFE6D0';
const PAPER2 = '#E2D6B8';
const LINE = '#CDBF9C';
const MUD = '#6B4A2B';
const MUD2 = '#8A6440';
const WATER = '#4E4230';
const STEEL = '#8D949B';
const STEEL2 = '#B9BFC4';
const RED = '#B23A32';
const GREEN = '#4F8F5A';
const J_SP: Jersey = {c1: '#3B3F46', shorts: '#2A2D33'};
const J_CREW: Jersey = {c1: '#5C5145', shorts: '#3A332B'};
const J_CREW2: Jersey = {c1: '#4E5A63', shorts: '#2F363C'};
const J_SUIT: Jersey = {c1: '#2F3440', shorts: '#2F3440'};
const J_CLI: Jersey = {c1: '#8E6E52', shorts: '#4A3D30'};
const J_CLI2: Jersey = {c1: '#6E7F8E', shorts: '#3C4650'};
const J_POL: Jersey = {c1: '#2E3D5C', shorts: '#232E45'};
const J_JUDGE: Jersey = {c1: '#1E1E22', shorts: '#1E1E22'};
const CREW = [J_CREW, J_CREW2, J_SP];

// ---------------------------------------------------------------- piezas
// hoja de papel crema con cuadrícula suave
const Paper: React.FC<{c?: string}> = ({c = PAPER}) => (
  <g>
    <rect x={-1200} y={-800} width={4320} height={2680} fill={c} />
    {Array.from({length: 40}).map((_, i) => (
      <path key={i} d={`M${-1200 + i * 110},-800 L${-1200 + i * 110},1880`} stroke={LINE} strokeWidth={2} opacity={0.35} />
    ))}
    {Array.from({length: 26}).map((_, i) => (
      <path key={`h${i}`} d={`M-1200,${-800 + i * 110} L3120,${-800 + i * 110}`} stroke={LINE} strokeWidth={2} opacity={0.35} />
    ))}
    <circle cx={1650} cy={180} r={90} fill="none" stroke="#D8C49A" strokeWidth={10} opacity={0.4} />
  </g>
);
// Spaggiari: stickman con boina y cámara de fotos colgando del cuello
const Spag: React.FC<{x: number; y: number; s?: number; t: number; face?: 'normal' | 'think' | 'smile' | 'wow'; ps?: Partial<Parameters<typeof pose>[0]>; flip?: boolean; dim?: number}> = ({x, y, s = 1, t, face = 'normal', ps = {}, flip, dim = 0}) => {
  const bob = ps.bob ?? 0;
  return (
    <g opacity={1 - dim}>
      <Guy x={x} y={y} s={s} j={J_SP} t={t} seed={9} face={face} pose={pose(ps)} flip={flip} />
      <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
        {/* boina */}
        <ellipse cx={-4} cy={-332 + bob} rx={62} ry={22} fill="#1E1E22" stroke={INK} strokeWidth={7} transform={`rotate(-8 0 ${-332 + bob})`} />
        <path d={`M-4,${-352 + bob} l4,-14`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        {/* correa y cámara */}
        <path d={`M-26,${-246 + bob} L-6,${-196 + bob} M26,${-246 + bob} L6,${-196 + bob}`} stroke={INK} strokeWidth={5} />
        <rect x={-34} y={-198 + bob} width={68} height={44} rx={8} fill="#2A2A2E" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-176 + bob} r={15} fill="#6F7B86" stroke={INK} strokeWidth={5} />
        <rect x={14} y={-206 + bob} width={14} height={8} fill="#2A2A2E" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};
const Pres: React.FC<{x: number; y: number; s: number; g: number; t: number; ps?: Partial<Parameters<typeof pose>[0]>; face?: 'normal' | 'think' | 'smile'; flip?: boolean}> = ({x, y, s, g, t, ps = {}, face = 'normal', flip}) => (
  <Doc x={x} y={y} s={s} g={g} t={t} face={face} pose={pose(ps)} flip={flip} talk={g > 3 && g < TOTAL - 20} />
);
// boca de cloaca con tapa corrida
const Manhole: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={150} ry={46} fill="#1A140E" stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={6} rx={120} ry={30} fill="#0C0907" />
    <g transform={`translate(${220 * open} ${10 * open})`}>
      <ellipse cx={0} cy={0} rx={150} ry={46} fill={STEEL} stroke={INK} strokeWidth={8} />
      {[-60, -20, 20, 60].map((xx) => (
        <path key={xx} d={`M${xx},-30 L${xx},30`} stroke="#5E666D" strokeWidth={6} />
      ))}
    </g>
  </g>
);
// fachada del banco
const BankFront: React.FC<{x: number; y: number; s?: number; door?: number; closed?: boolean}> = ({x, y, s = 1, door = 0, closed}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-420,-520 L0,-660 L420,-520 Z" fill={PAPER2} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-400} y={-520} width={800} height={60} fill={PAPER2} stroke={INK} strokeWidth={10} />
    {[-320, -170, 170, 320].map((xx) => (
      <g key={xx}>
        <rect x={xx - 34} y={-460} width={68} height={420} fill="#F6F0E2" stroke={INK} strokeWidth={8} />
        <path d={`M${xx - 12},-450 L${xx - 12},-50 M${xx + 12},-450 L${xx + 12},-50`} stroke={LINE} strokeWidth={4} />
      </g>
    ))}
    <rect x={-440} y={-40} width={880} height={40} fill={PAPER2} stroke={INK} strokeWidth={10} />
    {/* puerta */}
    <rect x={-90} y={-330} width={180} height={290} fill="#3A2E24" stroke={INK} strokeWidth={9} />
    <rect x={-90} y={-330} width={90 * (1 - door)} height={290} fill="#6A4E36" stroke={INK} strokeWidth={6} />
    <rect x={90 - 90 * (1 - door)} y={-330} width={90 * (1 - door)} height={290} fill="#6A4E36" stroke={INK} strokeWidth={6} />
    {closed && (
      <g transform="translate(0 -190)">
        <path d="M-26,0 L-26,-26 Q0,-62 26,-26 L26,0" fill="none" stroke={INK} strokeWidth={9} />
        <rect x={-40} y={-4} width={80} height={62} rx={8} fill={YEL} stroke={INK} strokeWidth={7} />
      </g>
    )}
  </g>
);
// grilla de cajas de seguridad (open: cuántas abiertas, 0..1)
const Boxes: React.FC<{x: number; y: number; cols: number; rows: number; w?: number; h?: number; open?: number; seed?: number; empty?: boolean}> = ({x, y, cols, rows, w = 70, h = 50, open = 0, seed = 1, empty}) => (
  <g>
    <rect x={x - 10} y={y - 10} width={cols * w + 20} height={rows * h + 20} fill={STEEL} stroke={INK} strokeWidth={8} />
    {Array.from({length: cols * rows}).map((_, i) => {
      const cx = x + (i % cols) * w;
      const cy = y + Math.floor(i / cols) * h;
      const o = rand(i, seed) < open;
      const kind = Math.floor(rand(i, seed + 3) * 3);
      return (
        <g key={i}>
          <rect x={cx + 3} y={cy + 3} width={w - 6} height={h - 6} fill={o ? '#2A2A2E' : STEEL2} stroke={INK} strokeWidth={4} />
          {!o && <circle cx={cx + w / 2} cy={cy + h / 2} r={6} fill={INK} />}
          {o && !empty && kind === 0 && <rect x={cx + 14} y={cy + 14} width={w - 28} height={h - 26} fill={GREEN} />}
          {o && !empty && kind === 1 && <circle cx={cx + w / 2} cy={cy + h / 2} r={10} fill={YEL} stroke={INK} strokeWidth={3} />}
          {o && !empty && kind === 2 && <rect x={cx + 16} y={cy + 12} width={w - 32} height={h - 22} fill={WHITE} stroke={INK} strokeWidth={2} />}
          {o && <rect x={cx + 3} y={cy + h - 4} width={w - 6} height={12} fill={STEEL2} stroke={INK} strokeWidth={3} transform={`rotate(${20} ${cx + 3} ${cy + h - 4})`} />}
        </g>
      );
    })}
  </g>
);
// la gran puerta de acero de la bóveda
const VaultDoor: React.FC<{x: number; y: number; r: number; open?: number; t?: number}> = ({x, y, r, open = 0, t = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 30} fill="#5E666D" stroke={INK} strokeWidth={12} />
    <circle r={r} fill={open > 0 ? '#1A1A1D' : STEEL} stroke={INK} strokeWidth={10} />
    <g transform={`translate(${r * 1.6 * open} 0) scale(${1 - 0.5 * open} 1)`}>
      <circle r={r} fill={STEEL} stroke={INK} strokeWidth={10} />
      <circle r={r * 0.75} fill="none" stroke="#6F777E" strokeWidth={8} />
      <g transform={`rotate(${t * 0.4})`}>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d={`M0,0 L0,${-r * 0.55}`} transform={`rotate(${a})`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        ))}
        <circle r={r * 0.18} fill={STEEL2} stroke={INK} strokeWidth={8} />
      </g>
      {Array.from({length: 12}).map((_, i) => (
        <circle key={i} cx={(r - 18) * Math.cos((i * Math.PI) / 6)} cy={(r - 18) * Math.sin((i * Math.PI) / 6)} r={9} fill="#5E666D" stroke={INK} strokeWidth={3} />
      ))}
    </g>
  </g>
);
// túnel de cloaca visto de frente (arco de ladrillo y agua)
const SewerArch: React.FC<{t: number; dark?: number}> = ({t, dark = 0.3}) => (
  <g>
    <rect x={-1200} y={-800} width={4320} height={2680} fill="#3A2C1E" />
    <path d="M-200,1080 L-200,420 Q960,-260 2120,420 L2120,1080 Z" fill={MUD} stroke={INK} strokeWidth={14} />
    {Array.from({length: 60}).map((_, i) => {
      const row = Math.floor(i / 10);
      const a = (Math.PI * ((i % 10) + (row % 2) * 0.5)) / 10;
      const rr = 1100 - row * 70;
      return <path key={i} d={`M${960 - rr * Math.cos(a)},${720 - rr * 0.62 * Math.sin(a)} l${40 * Math.sin(a)},${30 * Math.cos(a)}`} stroke={MUD2} strokeWidth={8} opacity={0.7} />;
    })}
    <path d="M140,580 Q960,80 1780,580 L1780,1080 L140,1080 Z" fill="#241A10" />
    {/* agua */}
    <rect x={-200} y={760} width={2320} height={400} fill={WATER} />
    {Array.from({length: 18}).map((_, i) => {
      const x = ((i * 160 + t * 2.2) % 2400) - 300;
      return <path key={i} d={`M${x},${790 + (i % 3) * 50} q30,-12 60,0 q30,12 60,0`} stroke="#7A6A4E" strokeWidth={5} fill="none" opacity={0.7} />;
    })}
    <rect x={-1200} y={-800} width={4320} height={2680} fill="#000" opacity={dark} />
  </g>
);
// corte transversal: calle, banco y cloaca (para la cámara que baja)
const Section: React.FC<{t: number; g: number; tunnel?: number; men?: boolean; lamp?: boolean; cable?: number}> = ({t, tunnel = 0, men, lamp, cable = 0}) => (
  <g>
    <rect x={-1200} y={-800} width={4320} height={1180} fill={PAPER} />
    {/* calle */}
    <rect x={-1200} y={380} width={4320} height={40} fill="#9B9384" stroke={INK} strokeWidth={8} />
    {/* tierra */}
    <rect x={-1200} y={420} width={4320} height={1500} fill={MUD2} />
    {Array.from({length: 70}).map((_, i) => (
      <circle key={i} cx={rand(i, 1) * 2400 - 200} cy={440 + rand(i, 2) * 640} r={4 + rand(i, 3) * 8} fill={MUD} opacity={0.6} />
    ))}
    {/* banco y bóveda */}
    <g transform="translate(560 380) scale(0.55)">
      <BankFront x={0} y={0} door={0} />
    </g>
    <rect x={380} y={470} width={360} height={220} fill={PAPER2} stroke={INK} strokeWidth={9} />
    <Boxes x={410} y={500} cols={4} rows={3} w={58} h={52} />
    {/* cloaca */}
    <rect x={-1200} y={880} width={4320} height={130} fill="#3A2C1E" stroke={INK} strokeWidth={9} />
    <rect x={-1200} y={950} width={4320} height={60} fill={WATER} />
    {Array.from({length: 14}).map((_, i) => (
      <path key={i} d={`M${((i * 180 + t * 1.5) % 2400) - 300},965 q25,-10 50,0 q25,10 50,0`} stroke="#7A6A4E" strokeWidth={4} fill="none" />
    ))}
    {/* túnel hacia la bóveda */}
    {tunnel > 0 && <path d={`M760,880 L${760 - 0 * tunnel},${880 - 190 * tunnel}`} stroke="#241A10" strokeWidth={70} strokeLinecap="round" />}
    {men && <Guy x={760} y={872} s={0.32} j={J_CREW} t={t} seed={3} pose={pose({la: [120 + 30 * Math.sin(t * 0.3), -20], ra: [100 - 30 * Math.sin(t * 0.3), -20]})} />}
    {/* farol del estacionamiento y cable */}
    {lamp && (
      <g>
        <path d="M1500,380 L1500,120 L1560,120" stroke={INK} strokeWidth={12} fill="none" />
        <circle cx={1570} cy={134} r={22} fill={YEL} stroke={INK} strokeWidth={6} />
        <Glow id="slamp" x={1570} y={134} r={170} c={YEL} o={0.3} />
        <rect x={1380} y={330} width={260} height={50} fill="#9B9384" stroke={INK} strokeWidth={6} />
        <path d="M1500,380 L1500,900 L760,900 L760,860" stroke={YEL} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={`${cable} 2`} />
      </g>
    )}
  </g>
);
// calendario de papel con fecha
const Calendar: React.FC<{x: number; y: number; s?: number; top: string; big: string; rot?: number}> = ({x, y, s = 1, top, big, rot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <rect x={-150} y={-170} width={300} height={340} rx={16} fill={WHITE} stroke={INK} strokeWidth={9} />
    <rect x={-150} y={-170} width={300} height={90} rx={16} fill={RED} stroke={INK} strokeWidth={9} />
    {[-90, 90].map((xx) => (
      <rect key={xx} x={xx - 10} y={-196} width={20} height={50} rx={8} fill={STEEL} stroke={INK} strokeWidth={5} />
    ))}
    <text x={0} y={-108} textAnchor="middle" fontFamily="Club" fontSize={50} fill={WHITE}>
      {top}
    </text>
    <text x={0} y={90} textAnchor="middle" fontFamily="Club" fontSize={big.length > 3 ? 96 : 150} fill={INK}>
      {big}
    </text>
  </g>
);
// reloj de pared
const Clock: React.FC<{x: number; y: number; r: number; t: number; speed?: number}> = ({x, y, r, t, speed = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={WHITE} stroke={INK} strokeWidth={10} />
    {Array.from({length: 12}).map((_, i) => (
      <path key={i} d={`M0,${-r + 12} L0,${-r + 30}`} transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ))}
    <path d={`M0,0 L0,${-r * 0.5}`} transform={`rotate(${t * 0.5 * speed})`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d={`M0,0 L0,${-r * 0.78}`} transform={`rotate(${t * 6 * speed})`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <circle r={8} fill={INK} />
  </g>
);
const Bulb: React.FC<{x: number; y: number; s?: number; on?: number}> = ({x, y, s = 1, on = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 && <circle r={110} fill={YEL} opacity={0.25 * on} />}
    <path d="M-50,10 Q-70,-60 0,-80 Q70,-60 50,10 L30,40 L-30,40 Z" fill={on > 0.5 ? YEL : WHITE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-30} y={40} width={60} height={30} fill={STEEL} stroke={INK} strokeWidth={6} />
    {on > 0.5 && [0, 45, 90, 135, 180].map((a) => <path key={a} d="M0,-110 L0,-140" transform={`rotate(${a - 90} 0 -10)`} stroke={INK} strokeWidth={7} strokeLinecap="round" />)}
  </g>
);
const QMark: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = YEL}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Club" fontSize={180 * s} fill={c} stroke={INK} strokeWidth={14 * s} paintOrder="stroke">
    ?
  </text>
);
const Bills: React.FC<{x: number; y: number; n: number; s?: number; seed?: number}> = ({x, y, n, s = 1, seed = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${x + (rand(i, seed) - 0.5) * 260 * s} ${y - i * 9 * s}) rotate(${(rand(i, seed + 1) - 0.5) * 30}) scale(${s})`}>
        <rect x={-70} y={-30} width={140} height={60} rx={6} fill={GREEN} stroke={INK} strokeWidth={5} />
        <circle r={14} fill="#8CC79A" stroke={INK} strokeWidth={3} />
      </g>
    ))}
  </g>
);
const Bag: React.FC<{x: number; y: number; s?: number; empty?: boolean}> = ({x, y, s = 1, empty}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={empty ? 'M-80,0 Q-100,-40 -60,-60 L60,-60 Q100,-40 80,0 Z' : 'M-80,0 Q-110,-110 -36,-140 L-46,-170 L46,-170 L36,-140 Q110,-110 80,0 Z'} fill="#B08A57" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {!empty && <path d="M-40,-142 L40,-142" stroke={INK} strokeWidth={8} />}
  </g>
);
const Raft: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y + 6 * Math.sin(t * 0.12)}) scale(${s})`}>
    <Guy x={-80} y={-20} s={0.5} j={J_CREW} t={t} seed={2} pose={pose({la: [70 + 30 * Math.sin(t * 0.2), 20], ra: [40, 20], ll: [80, -90], rl: [80, -90], bob: 70})} />
    <Guy x={70} y={-20} s={0.5} j={J_CREW2} t={t + 7} seed={4} pose={pose({la: [40, 20], ra: [70 + 30 * Math.sin(t * 0.2 + 1), 20], ll: [80, -90], rl: [80, -90], bob: 70})} />
    <path d={`M${-150},${-70 + 20 * Math.sin(t * 0.2)} L-190,40`} stroke="#5A4636" strokeWidth={10} strokeLinecap="round" />
    <rect x={-230} y={-40} width={460} height={70} rx={35} fill="#D9A520" stroke={INK} strokeWidth={9} />
    <rect x={-200} y={-30} width={400} height={20} rx={10} fill="#F0C84A" />
  </g>
);
const Moto: React.FC<{x: number; y: number; s?: number; t: number; rider?: boolean}> = ({x, y, s = 1, t, rider}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-120, 120].map((wx) => (
      <g key={wx}>
        <circle cx={wx} cy={-50} r={50} fill="#2A2A2E" stroke={INK} strokeWidth={8} />
        <circle cx={wx} cy={-50} r={18} fill={STEEL2} />
        <path d={`M${wx},-90 L${wx},-10`} transform={`rotate(${t * 12} ${wx} -50)`} stroke={STEEL2} strokeWidth={5} />
      </g>
    ))}
    <path d="M-120,-50 L-40,-110 L80,-110 L120,-50 M60,-110 L100,-170 L140,-170" stroke={INK} strokeWidth={14} fill="none" strokeLinejoin="round" />
    <rect x={-70} y={-140} width={110} height={36} rx={14} fill={RED} stroke={INK} strokeWidth={6} />
    {rider && <Spag x={-10} y={-40} s={0.55} t={t} face="wow" ps={{la: [100, -10], ra: [100, -10], ll: [70, -60], rl: [70, -60], lean: 18}} />}
  </g>
);
// renglones garabateados (texto ilegible)
const Scribble: React.FC<{x: number; y: number; w: number; lines: number; p?: number; c?: string; sw?: number}> = ({x, y, w, lines, p = 1, c = INK, sw = 6}) => (
  <g>
    {Array.from({length: lines}).map((_, i) => {
      const d = Array.from({length: Math.floor(w / 30)}).map((__, k) => `q15,${(k % 2 ? 1 : -1) * (10 + rand(i * 30 + k, 4) * 14)} 30,0`).join(' ');
      return <path key={i} d={`M${x},${y + i * 60} ${d}`} stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${clamp(p * lines - i)} 2`} />;
    })}
  </g>
);
const Bars: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} fill="none" stroke={INK} strokeWidth={10} />
    {Array.from({length: Math.floor(w / 40)}).map((_, i) => (
      <path key={i} d={`M${-w / 2 + 20 + i * 40},${-h} L${-w / 2 + 20 + i * 40},0`} stroke={STEEL} strokeWidth={10} />
    ))}
  </g>
);

// ---------------------------------------------------------------- 1. GANCHO
// un stickman frente a la boca de una cloaca (primer y último plano: igual para el bucle)
export const MANHOLE: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    {/* plano de calles dibujado */}
    {[260, 520, 780].map((y) => (
      <path key={y} d={`M-200,${y - 200} L2120,${y - 140}`} stroke={LINE} strokeWidth={6} opacity={0.6} />
    ))}
    <rect x={-1200} y={760} width={4320} height={1200} fill={PAPER2} />
    <path d="M-1200,760 L3120,760" stroke={INK} strokeWidth={8} />
    <Clock x={1560} y={300} r={110} t={t} />
    <Manhole x={1060} y={830} s={1.2} open={0.9} />
    <Spag x={700} y={860} s={1.05} t={t} face="think" ps={{la: [20, 10], ra: [30, 40]}} />
  </g>
);
// mapa de Niza dibujado: costa, calles, un alfiler
export const MAPNICE: React.FC<SP> = ({t, g}) => {
  const pin = easeBack(clamp((g - wf(0) - 4) / 14));
  return (
    <g>
      <Paper />
      <path d="M-200,760 Q300,700 700,780 Q1100,860 1500,760 Q1800,700 2120,740 L2120,1300 L-200,1300 Z" fill="#9CB8C8" stroke={INK} strokeWidth={10} />
      {Array.from({length: 12}).map((_, i) => (
        <path key={i} d={`M${((i * 200 + t) % 2300) - 200},${880 + (i % 3) * 60} q30,-12 60,0 q30,12 60,0`} stroke="#6F8FA2" strokeWidth={5} fill="none" />
      ))}
      {Array.from({length: 9}).map((_, i) => (
        <path key={`s${i}`} d={`M${200 + i * 190},140 L${160 + i * 200},${740 + (i % 2) * 40}`} stroke={MUD2} strokeWidth={6} opacity={0.6} />
      ))}
      {Array.from({length: 5}).map((_, i) => (
        <path key={`r${i}`} d={`M60,${200 + i * 120} L1860,${180 + i * 118}`} stroke={MUD2} strokeWidth={6} opacity={0.6} />
      ))}
      <g transform={`translate(980 520) scale(${pin})`}>
        <path d="M0,0 L-40,-80 Q0,-140 40,-80 Z" fill={RED} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={0} cy={-90} r={18} fill={WHITE} stroke={INK} strokeWidth={5} />
      </g>
      <Calendar x={360} y={420} s={0.9} top="JUL" big="14" rot={-6} />
    </g>
  );
};
// fiesta: banderines y gente en la calle
export const FIESTA: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <path d="M-200,180 Q960,320 2120,180" stroke={INK} strokeWidth={5} fill="none" />
    {Array.from({length: 22}).map((_, i) => {
      const x = -150 + i * 105;
      const y = 180 + 140 * Math.sin((Math.PI * (x + 200)) / 2320) - 10;
      return <path key={i} d={`M${x - 30},${y} L${x + 30},${y} L${x},${y + 60} Z`} fill={[YEL, RED, '#4F7FB8'][i % 3]} stroke={INK} strokeWidth={4} transform={`rotate(${4 * Math.sin(t * 0.1 + i)} ${x} ${y})`} />;
    })}
    <rect x={-1200} y={840} width={4320} height={1200} fill={PAPER2} />
    {Array.from({length: 9}).map((_, i) => (
      <Guy key={i} x={120 + i * 210} y={860 + (i % 2) * 20} s={0.8} j={[J_CLI, J_CLI2, J_CREW2][i % 3]} t={t + i * 9} seed={i} face="smile" pose={pose({ra: [150 + 15 * Math.sin(t * 0.25 + i), -20], la: [i % 2 ? 150 : 20, 0]})} />
    ))}
    {/* fuegos artificiales */}
    {[0, 1, 2].map((k) => {
      const u = ((t / 60 + k / 3) % 1 + 1) % 1;
      const x = 400 + k * 560;
      return (
        <g key={`f${k}`} opacity={1 - u}>
          {Array.from({length: 10}).map((_, i) => (
            <path key={i} d={`M${x},420 l${Math.cos((i * Math.PI) / 5) * 120 * u},${Math.sin((i * Math.PI) / 5) * 120 * u}`} stroke={[YEL, RED][k % 2]} strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
      );
    })}
  </g>
);
// el banco cierra hasta el lunes
export const BANK: React.FC<SP> = ({t, g}) => {
  const close = clamp((g - wf(41)) / 20);
  return (
    <g>
      <Paper />
      <rect x={-1200} y={880} width={4320} height={1200} fill={PAPER2} />
      <path d="M-1200,880 L3120,880" stroke={INK} strokeWidth={8} />
      <BankFront x={960} y={880} s={1.0} door={1 - close} closed={close > 0.9} />
      <Clock x={1600} y={340} r={100} t={t} speed={4} />
      <Calendar x={320} y={440} s={0.7} top="JUL" big="14" rot={-5} />
    </g>
  );
};
// corte: el banco arriba y la bóveda abajo, llena de cajas
export const VAULT: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <rect x={-1200} y={420} width={4320} height={1500} fill={MUD2} />
    <path d="M-1200,420 L3120,420" stroke={INK} strokeWidth={8} />
    <g transform="translate(960 420) scale(0.5)">
      <BankFront x={0} y={0} />
    </g>
    <rect x={560} y={480} width={800} height={380} fill={PAPER2} stroke={INK} strokeWidth={10} />
    <Boxes x={600} y={510} cols={10} rows={6} w={72} h={52} />
    <Glow id="vlt" x={960} y={660} r={420} c={YEL} o={0.12 + 0.04 * Math.sin(t * 0.1)} />
    {g > wf(66) && (
      <g>
        <Bills x={420} y={740} n={6} s={0.6} />
        <circle cx={1500} cy={720} r={34} fill={YEL} stroke={INK} strokeWidth={6} />
        <rect x={1560} y={680} width={90} height={110} fill={WHITE} stroke={INK} strokeWidth={6} />
      </g>
    )}
  </g>
);
// el lunes: los empleados abren la bóveda y está vacía
export const MONDAY: React.FC<SP> = ({t, g}) => {
  const open = smooth(clamp((g - wf(83)) / 24));
  const empty = g >= wf(94);
  return (
    <g>
      <Paper c="#E8DEC4" />
      <rect x={-1200} y={860} width={4320} height={1200} fill={PAPER2} />
      {empty ? <Boxes x={760} y={330} cols={7} rows={8} w={60} h={56} open={1} empty /> : <Boxes x={760} y={330} cols={7} rows={8} w={60} h={56} />}
      <VaultDoor x={1000} y={560} r={260} open={empty ? 1 : open * 0.15} t={t} />
      <Guy x={380} y={880} s={0.95} j={J_SUIT} t={t} seed={3} face={empty ? 'wow' : 'normal'} pose={pose({ra: [empty ? 150 : 80, -10], la: [empty ? 150 : 14, -10]})} />
      <Guy x={560} y={890} s={0.9} j={J_SUIT} t={t + 9} seed={6} face={empty ? 'wow' : 'normal'} pose={pose({ra: [empty ? 160 : 14, 0], la: [14, 10]})} />
      <Clock x={1640} y={300} r={90} t={t} />
    </g>
  );
};
// nadie rompió ninguna puerta ni ventana
export const INTACT: React.FC<SP> = ({t, g}) => {
  const a = clamp((g - wf(107)) / 10);
  const b = clamp((g - wf(111)) / 10);
  return (
    <g>
      <Paper />
      <g transform="translate(600 560)">
        <rect x={-150} y={-260} width={300} height={460} fill="#6A4E36" stroke={INK} strokeWidth={10} />
        <circle cx={100} cy={-20} r={14} fill={YEL} stroke={INK} strokeWidth={4} />
        <path d="M-90,60 l60,60 l120,-140" transform={`scale(${a})`} stroke={GREEN} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(1320 500)">
        <rect x={-180} y={-180} width={360} height={300} fill="#BFD4E0" stroke={INK} strokeWidth={10} />
        <path d="M0,-180 L0,120 M-180,-30 L180,-30" stroke={INK} strokeWidth={8} />
        <path d="M-90,60 l60,60 l120,-140" transform={`scale(${b})`} stroke={GREEN} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <QMark x={960} y={360 + 8 * Math.sin(t * 0.1)} s={0.8} />
    </g>
  );
};
// corte que baja: de la calle a la cloaca
export const DESCENT: React.FC<SP> = ({t, g}) => <Section t={t} g={g} />;

// ---------------------------------------------------------------- 2. EL HOMBRE
// el presentador muestra la foto del hombre
export const INTRO: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <g transform="translate(1180 470) rotate(3)">
      <rect x={-260} y={-300} width={520} height={600} fill={WHITE} stroke={INK} strokeWidth={10} />
      <rect x={-220} y={-260} width={440} height={440} fill="#D8CCB0" />
      <Spag x={0} y={200} s={0.95} t={t} face="normal" />
      <rect x={-40} y={-330} width={80} height={60} fill="#D9C79A" opacity={0.8} />
    </g>
    <Pres x={420} y={880} s={1.0} g={g} t={t} ps={{ra: [110, -10]}} />
  </g>
);
// el estudio de fotografía
export const STUDIO: React.FC<SP> = ({t, g}) => {
  const flash = Math.max(0, 1 - ((t % 70) / 6));
  return (
    <g>
      <Paper c="#E9DFC6" />
      <rect x={-1200} y={860} width={4320} height={1200} fill="#CDBF9C" />
      {/* fotos en la pared */}
      {Array.from({length: 6}).map((_, i) => (
        <g key={i} transform={`translate(${260 + i * 260} ${230 + (i % 2) * 40}) rotate(${(i % 3) - 1 * 3})`}>
          <rect x={-90} y={-70} width={180} height={140} fill={WHITE} stroke={INK} strokeWidth={6} />
          <rect x={-74} y={-56} width={148} height={100} fill={['#B9C7CF', '#D7C49B', '#C7B2A3'][i % 3]} />
          <circle cx={-20} cy={-10} r={18} fill={WHITE} stroke={INK} strokeWidth={4} />
        </g>
      ))}
      {/* lámpara de estudio */}
      <path d="M1580,860 L1580,520" stroke={INK} strokeWidth={10} />
      <path d="M1500,440 L1660,440 L1620,540 L1540,540 Z" fill={STEEL} stroke={INK} strokeWidth={8} />
      <circle cx={1580} cy={560} r={30} fill={flash > 0.2 ? WHITE : YEL} stroke={INK} strokeWidth={6} />
      <rect x={-1200} y={-800} width={4320} height={2680} fill={WHITE} opacity={0.35 * flash} />
      <Spag x={900} y={880} s={1.05} t={t} face="smile" ps={{la: [110, -60], ra: [110, -60]}} />
      <g opacity={g > wf(169) ? 0.25 : 0}>
        <rect x={-1200} y={-800} width={4320} height={2680} fill={PAPER2} />
      </g>
    </g>
  );
};
// fue paracaidista
export const PARA: React.FC<SP> = ({t}) => {
  const y = 260 + ((t * 1.2) % 260);
  return (
    <g>
      <Paper />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={(300 + i * 700 + t * 0.6) % 2200 - 100} cy={160 + i * 70} rx={160} ry={50} fill={WHITE} stroke={LINE} strokeWidth={6} />
      ))}
      <path d="M-200,980 Q960,900 2120,980 L2120,1300 L-200,1300 Z" fill="#B9C39A" stroke={INK} strokeWidth={8} />
      <g transform={`translate(960 ${y}) rotate(${4 * Math.sin(t * 0.06)})`}>
        <path d="M-260,-40 Q0,-300 260,-40 Q130,-80 0,-50 Q-130,-80 -260,-40 Z" fill={PAPER2} stroke={INK} strokeWidth={9} />
        {[-260, -90, 90, 260].map((x) => (
          <path key={x} d={`M${x},-46 L${x / 8},270`} stroke={INK} strokeWidth={4} />
        ))}
        <Spag x={0} y={460} s={0.62} t={t} face="normal" ps={{la: [150, 10], ra: [150, 10], ll: [10, 10], rl: [14, 10]}} />
      </g>
    </g>
  );
};
// disciplina y paciencia: el reloj y el plano
export const PATIENCE: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Clock x={1320} y={430} r={240} t={t} speed={2} />
    <Spag x={560} y={880} s={1.0} t={t} face="think" ps={{ra: [60, 90], la: [14, 10]}} />
  </g>
);
// ¿cómo se le ocurrió? muchas versiones
export const THINK: React.FC<SP> = ({t, g}) => {
  const n = clamp((g - wf(222)) / 30);
  return (
    <g>
      <Paper />
      <Spag x={960} y={880} s={1.05} t={t} face="think" ps={{ra: [40, 110], la: [14, 10]}} />
      <QMark x={960} y={360 + 10 * Math.sin(t * 0.08)} s={1.0} />
      {[0, 1, 2, 3].map((i) => {
        const o = clamp(n * 4 - i);
        const x = [380, 640, 1300, 1560][i];
        const y = [300, 180, 180, 300][i];
        return (
          <g key={i} opacity={o} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * o})`}>
            <ellipse rx={150} ry={95} fill={WHITE} stroke={INK} strokeWidth={7} />
            <Scribble x={-100} y={-30} w={200} lines={2} c={GRAY_OF(i)} sw={5} />
          </g>
        );
      })}
    </g>
  );
};
const GRAY_OF = (i: number) => ['#6B6E75', '#8A6440', '#4E5A63', '#9A9DA3'][i % 4];
// mira el banco y no ve una puerta: ve un problema
export const LOOKBANK: React.FC<SP> = ({t, g}) => {
  const x = clamp((g - wf(245)) / 10);
  const down = clamp((g - wf(259)) / 14);
  return (
    <g>
      <Paper />
      <rect x={-1200} y={880} width={4320} height={1200} fill={PAPER2} />
      <BankFront x={1280} y={880} s={0.9} />
      {x > 0 && <path d={`M1200,480 L${1200 + 160 * x},${480 + 220 * x} M${1360},480 L${1360 - 160 * x},${480 + 220 * x}`} stroke={RED} strokeWidth={22} strokeLinecap="round" />}
      {down > 0 && (
        <g transform={`translate(1280 ${820 + 60 * down})`} opacity={down}>
          <path d="M0,-80 L0,60 M-50,10 L0,60 L50,10" stroke={YEL} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      <Spag x={420} y={890} s={1.0} t={t} face="think" ps={{ra: [70, 30], la: [14, 10]}} />
    </g>
  );
};
// plano de las cloacas: una red marrón y la bóveda con su punto débil
export const SEWERMAP: React.FC<SP> = ({t, g}) => {
  const weak = clamp((g - wf(287)) / 16);
  const draw = clamp((g - wf(262)) / 60);
  const pipes = ['M100,300 L700,300 L700,700 L1800,700', 'M400,100 L400,900', 'M1000,120 L1000,700', 'M1400,300 L1400,950', 'M100,520 L1400,520', 'M700,700 L700,980', 'M1000,300 L1800,300'];
  return (
    <g>
      <Paper c="#EADFC4" />
      {pipes.map((d, i) => (
        <path key={i} d={d} stroke={MUD} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${clamp(draw * 1.6 - i * 0.1)} 2`} />
      ))}
      {pipes.map((d, i) => (
        <path key={`b${i}`} d={d} stroke={MUD2} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${clamp(draw * 1.6 - i * 0.1)} 2`} />
      ))}
      {/* la bóveda */}
      <rect x={1080} y={560} width={200} height={110} fill={STEEL2} stroke={INK} strokeWidth={8} />
      <Boxes x={1100} y={575} cols={4} rows={2} w={42} h={40} />
      {weak > 0 && <circle cx={1180} cy={690} r={70 + 10 * Math.sin(t * 0.3)} fill="none" stroke={YEL} strokeWidth={12} strokeDasharray="24 14" opacity={weak} />}
    </g>
  );
};
// nace la idea, pero cada caja tenía un dueño
export const IDEA: React.FC<SP> = ({t, g}) => {
  const own = clamp((g - wf(315)) / 30);
  return (
    <g>
      <Paper />
      <Spag x={420} y={880} s={1.0} t={t} face={own > 0.3 ? 'think' : 'smile'} ps={{ra: [150, -10], la: [14, 10]}} />
      <Bulb x={420} y={330} s={1.0} on={clamp((g - wf(300)) / 8)} />
      <Boxes x={860} y={300} cols={6} rows={4} w={120} h={90} />
      {Array.from({length: 6}).map((_, i) => (
        <g key={i} opacity={clamp(own * 6 - i)}>
          <path d={`M${920 + i * 120},${660} L${920 + i * 120},740`} stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
          <Guy x={920 + i * 120} y={900} s={0.42} j={[J_CLI, J_CLI2][i % 2]} t={t + i * 11} seed={i + 2} face="normal" />
        </g>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- 3. EL PLAN
// la puerta de acero: todos miran la puerta, nadie mira el piso
export const DOOR: React.FC<SP> = ({t, g}) => {
  const floor = clamp((g - wf(378)) / 12);
  return (
    <g>
      <Paper c="#E6DCC2" />
      <rect x={-1200} y={860} width={4320} height={1200} fill={PAPER2} />
      <VaultDoor x={960} y={500} r={300} t={t} />
      {g >= wf(374) &&
        [0, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx={300 + i * 440 + (i > 1 ? 200 : 0) - 200} cy={260} r={40} fill={WHITE} stroke={INK} strokeWidth={6} />
            <circle cx={300 + i * 440 + (i > 1 ? 200 : 0) - 200 + (i > 1 ? -12 : 12)} cy={266} r={14} fill={INK} />
          </g>
        ))}
      {floor > 0 && <rect x={-200} y={860} width={2320} height={60} fill={YEL} opacity={0.5 * floor} />}
      {floor > 0 && <QMark x={960} y={1040} s={0.6} />}
    </g>
  );
};
// el equipo: al menos 20 personas
export const TEAM: React.FC<SP> = ({t, g}) => {
  const n = clamp((g - wf(383)) / 60);
  const hush = g >= wf(430);
  return (
    <g>
      <Paper />
      {Array.from({length: 20}).map((_, i) => {
        const o = clamp(n * 20 - i);
        const x = 260 + (i % 10) * 155;
        const y = 560 + Math.floor(i / 10) * 300;
        return (
          <g key={i} opacity={o} transform={`translate(0 ${(1 - o) * 30})`}>
            <Guy x={x} y={y} s={0.6} j={CREW[i % 3]} t={t + i * 5} seed={i} face="normal" pose={hush ? pose({ra: [150, -150], la: [14, 10]}) : pose({})} />
          </g>
        );
      })}
    </g>
  );
};
// el mayor peligro: que alguien hable
export const TALK: React.FC<SP> = ({t, g}) => {
  const bubble = easeBack(clamp((g - wf(457)) / 10));
  return (
    <g>
      <Paper />
      {Array.from({length: 7}).map((_, i) => (
        <Guy key={i} x={260 + i * 230} y={860} s={0.8} j={CREW[i % 3]} t={t + i * 7} seed={i} face={i === 3 ? 'wow' : 'normal'} />
      ))}
      <g transform={`translate(1060 360) scale(${bubble})`}>
        <path d="M-180,-110 L180,-110 L180,90 L0,90 L-60,170 L-50,90 L-180,90 Z" fill={WHITE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <Scribble x={-130} y={-40} w={260} lines={2} sw={7} />
      </g>
    </g>
  );
};
// pantalla dividida: arriba el banco, abajo el túnel
export const SPLIT: React.FC<SP> = ({t, g}) => (
  <g>
    <defs>
      <clipPath id="spT">
        <rect x={-1200} y={-800} width={4320} height={1338} />
      </clipPath>
      <clipPath id="spB">
        <rect x={-1200} y={542} width={4320} height={1400} />
      </clipPath>
    </defs>
    <g clipPath="url(#spT)">
      <Paper c="#F3EBD8" />
      <rect x={-1200} y={470} width={4320} height={80} fill="#D8CDB3" />
      <rect x={300} y={300} width={500} height={60} fill="#6A4E36" stroke={INK} strokeWidth={6} />
      <Guy x={550} y={300} s={0.55} j={J_SUIT} t={t} seed={3} face="smile" />
      {Array.from({length: 5}).map((_, i) => (
        <Guy key={i} x={1000 + i * 150} y={500} s={0.6} j={[J_CLI, J_CLI2][i % 2]} t={t + i * 9} seed={i + 4} />
      ))}
      <Clock x={160} y={140} r={60} t={t} />
    </g>
    <g clipPath="url(#spB)">
      <rect x={-1200} y={540} width={4320} height={1400} fill={MUD2} />
      {Array.from({length: 40}).map((_, i) => (
        <circle key={i} cx={rand(i, 1) * 2200 - 100} cy={560 + rand(i, 2) * 500} r={5 + rand(i, 3) * 8} fill={MUD} />
      ))}
      <path d="M-200,820 L1500,820" stroke="#241A10" strokeWidth={130} />
      <path d="M1500,820 L1500,640" stroke="#241A10" strokeWidth={110} strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <Guy key={i} x={400 + i * 380 + ((t * 0.5) % 40)} y={870} s={0.42} j={CREW[i]} t={t + i * 7} seed={i} pose={pose({lean: 40, la: [120, -20], ra: [90, -20], ll: [30, 30], rl: [-10, 30]})} />
      ))}
    </g>
    <rect x={-1200} y={528} width={4320} height={24} fill={INK} />
    <rect x={-1200} y={536} width={4320} height={8} fill={YEL} />
  </g>
);
// el fin de semana largo: banco cerrado, nadie baja a mirar
export const CALJUL: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Calendar x={520} y={480} s={1.2} top="JUL" big="14" rot={-4} />
    <g transform="translate(1260 520) scale(0.7)">
      <BankFront x={0} y={420} closed />
    </g>
  </g>
);

// ---------------------------------------------------------------- 4. LA EXCAVACIÓN
export const RAFT: React.FC<SP> = ({t}) => (
  <g>
    <SewerArch t={t} dark={0.25} />
    <Raft x={300 + ((t * 2) % 1400)} y={790} s={1.0} t={t} />
  </g>
);
// el cable desde el farol del estacionamiento (corte)
export const CABLE: React.FC<SP> = ({t, g}) => <Section t={t} g={g} lamp cable={clamp((g - wf(597)) / 60)} />;
// el túnel de 8 metros hacia la bóveda (corte)
export const DIG: React.FC<SP> = ({t, g}) => <Section t={t} g={g} men tunnel={clamp((g - wf(633)) / 200)} />;
// llegan a la última pared: grieta de luz
export const ARRIVE: React.FC<SP> = ({t, g}) => {
  const crack = clamp((g - wf(737)) / 30);
  return (
    <g>
      <rect x={-1200} y={-800} width={4320} height={2680} fill="#2A1F14" />
      <rect x={1100} y={-800} width={2000} height={2680} fill="#7A7268" stroke={INK} strokeWidth={10} />
      {Array.from({length: 30}).map((_, i) => (
        <rect key={i} x={1120 + (i % 5) * 160 + (Math.floor(i / 5) % 2) * 80} y={-40 + Math.floor(i / 5) * 120} width={150} height={110} fill="#8A8278" stroke="#5E574F" strokeWidth={5} />
      ))}
      {crack > 0 && <path d="M1100,300 L1150,380 L1120,460 L1170,560 L1130,660" stroke={YEL} strokeWidth={10 * crack} fill="none" />}
      {crack > 0 && <Glow id="crk" x={1130} y={480} r={260} c={YEL} o={0.35 * crack} />}
      <Guy x={760} y={760} s={0.85} j={J_CREW} t={t} seed={2} face="wow" pose={pose({ra: [90, 0], la: [14, 10], lean: 10})} />
      <Guy x={480} y={770} s={0.8} j={J_CREW2} t={t + 6} seed={5} />
    </g>
  );
};

// ---------------------------------------------------------------- 5. EL FIN DE SEMANA EN LA BÓVEDA
export const WEEKEND: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper c="#E4D9BE" />
    <Calendar x={420} y={460} s={1.1} top="JUL" big="14" rot={-5} />
    <g transform="translate(1300 900) scale(0.65)">
      <BankFront x={0} y={0} closed />
    </g>
    {[0, 1].map((k) => {
      const u = ((t / 70 + k / 2) % 1 + 1) % 1;
      const x = 1100 + k * 400;
      return (
        <g key={k} opacity={1 - u}>
          {Array.from({length: 10}).map((_, i) => (
            <path key={i} d={`M${x},220 l${Math.cos((i * Math.PI) / 5) * 110 * u},${Math.sin((i * Math.PI) / 5) * 110 * u}`} stroke={[YEL, RED][k]} strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
      );
    })}
  </g>
);
// adentro de la bóveda: abren las cajas una por una
export const INSIDE: React.FC<SP> = ({t, g}) => {
  const open = clamp((g - wf(812)) / 220);
  return (
    <g>
      <Paper c="#DCD2B8" />
      <Boxes x={200} y={140} cols={22} rows={11} w={68} h={56} open={open} seed={3} />
      <rect x={-1200} y={780} width={4320} height={1200} fill="#9C9486" />
      <Spag x={640} y={890} s={0.95} t={t} face="normal" ps={{ra: [120, -20], la: [14, 10]}} />
      <Guy x={1000} y={890} s={0.9} j={J_CREW} t={t + 5} seed={2} pose={pose({ra: [130, -10], la: [100, -20]})} />
      <Guy x={1340} y={890} s={0.92} j={J_CREW2} t={t + 11} seed={7} pose={pose({la: [130, -10]})} />
    </g>
  );
};
// sentados en el piso: comen y toman vino, rodeados de cajas abiertas
export const FEAST: React.FC<SP> = ({t}) => (
  <g>
    <Paper c="#D6CCB2" />
    <Boxes x={200} y={120} cols={22} rows={9} w={68} h={56} open={1} seed={3} />
    <rect x={-1200} y={660} width={4320} height={1200} fill="#9C9486" />
    {/* mantel con pan y vino */}
    <ellipse cx={960} cy={800} rx={420} ry={70} fill="#E8DCC0" stroke={INK} strokeWidth={6} />
    <path d="M820,790 q40,-40 90,0 q-40,20 -90,0" fill="#C79A55" stroke={INK} strokeWidth={5} />
    <g transform="translate(1040 790)">
      <rect x={-16} y={-90} width={32} height={90} rx={8} fill="#5A1E2A" stroke={INK} strokeWidth={5} />
      <rect x={-7} y={-120} width={14} height={34} fill="#5A1E2A" stroke={INK} strokeWidth={4} />
    </g>
    {[0, 1, 2, 3].map((i) => {
      const x = [560, 760, 1180, 1380][i];
      const sit = pose({ll: [80, -90], rl: [80, -90], bob: 70, ra: [70 + 20 * Math.sin(t * 0.15 + i), -50], la: [20, 10]});
      return i === 1 ? <Spag key={i} x={x} y={800} s={0.75} t={t} face="smile" ps={sit} /> : <Guy key={i} x={x} y={800} s={0.75} j={CREW[i % 3]} t={t + i * 9} seed={i + 2} face="smile" pose={sit} flip={i > 1} />;
    })}
  </g>
);
// el botín: bolsas y billetes
export const LOOT: React.FC<SP> = ({t, g}) => {
  const k = clamp((g - wf(904)) / 40);
  return (
    <g>
      <Paper />
      <Bills x={960} y={760} n={Math.round(30 * k)} s={1.2} seed={4} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} opacity={clamp(k * 4 - i)}>
          <Bag x={420 + i * 360 + (i > 1 ? 400 : 0) - 200} y={860} s={1.1} />
        </g>
      ))}
    </g>
  );
};
// el monto real nunca se supo: cajas con signos de pregunta
export const UNKNOWN: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Boxes x={360} y={260} cols={8} rows={4} w={150} h={110} />
    {Array.from({length: 7}).map((_, i) => (
      <QMark key={i} x={430 + ((i * 3) % 8) * 150} y={350 + Math.floor((i * 5) % 4) * 110 + 4 * Math.sin(t * 0.1 + i)} s={0.42} />
    ))}
    <Pres x={1700} y={900} s={0.8} g={g} t={t} face="think" ps={{la: [120, -20]}} flip />
  </g>
);

// ---------------------------------------------------------------- 6. LA NOTA
export const WALL: React.FC<SP> = ({t, g}) => {
  const p = clamp((g - wf(1001)) / 50);
  return (
    <g>
      <rect x={-1200} y={-800} width={4320} height={2680} fill="#BDB4A4" />
      {Array.from({length: 40}).map((_, i) => (
        <rect key={i} x={-200 + (i % 8) * 300 + (Math.floor(i / 8) % 2) * 150} y={-60 + Math.floor(i / 8) * 220} width={290} height={210} fill="#C9C0B0" stroke="#9E9585" strokeWidth={5} />
      ))}
      <Glow id="wl" x={960} y={460} r={600} c={WHITE} o={0.3} />
      {p > 0 && <Scribble x={520} y={360} w={880} lines={3} p={p} sw={16} />}
    </g>
  );
};
// el lunes, cientos de clientes desesperados en el banco
export const CROWD: React.FC<SP> = ({t}) => (
  <g>
    <Paper c="#E6DCC4" />
    <rect x={-1200} y={880} width={4320} height={1200} fill={PAPER2} />
    <BankFront x={960} y={880} s={0.85} closed />
    {Array.from({length: 16}).map((_, i) => (
      <Guy key={i} x={80 + i * 118} y={900 + (i % 3) * 30} s={0.72 + (i % 3) * 0.06} j={[J_CLI, J_CLI2, J_SUIT][i % 3]} t={t + i * 5} seed={i + 1} face={i % 2 ? 'wow' : 'think'} pose={pose({ra: [130 + 25 * Math.sin(t * 0.3 + i), -30], la: [i % 3 === 0 ? 150 : 20, -20]})} />
    ))}
  </g>
);

// ---------------------------------------------------------------- 7. LA CAÍDA
// la red de veinte personas: el eslabón débil
export const CHAIN: React.FC<SP> = ({t, g}) => {
  const brk = clamp((g - wf(1119)) / 10);
  return (
    <g>
      <Paper />
      {Array.from({length: 9}).map((_, i) => {
        const x = 240 + i * 180;
        const weak = i === 4;
        return <ellipse key={i} cx={x + (weak ? 0 : 0)} cy={500 + (weak ? 40 * brk : 0)} rx={110} ry={56} fill="none" stroke={weak ? RED : INK} strokeWidth={22} transform={weak ? `rotate(${30 * brk} ${x} 500)` : ''} />;
      })}
    </g>
  );
};
// el dato: la ex novia de uno de los ladrones habla con la policía
export const TIP: React.FC<SP> = ({t, g}) => {
  const arrest = g >= wf(1145);
  return (
    <g>
      <Paper />
      <rect x={-1200} y={860} width={4320} height={1200} fill={PAPER2} />
      {!arrest ? (
        <g>
          <Guy x={600} y={880} s={0.95} j={{c1: '#9C4A5A', shorts: '#9C4A5A'}} t={t} seed={4} face="normal" pose={pose({ra: [100, -40]})} />
          {/* pelo largo para distinguirla */}
          <path d="M546,-260 Q520,-180 540,-120 M654,-260 Q680,-180 660,-120" transform="translate(0 880) scale(1 0.95)" stroke={INK} strokeWidth={12} fill="none" />
          <Guy x={1300} y={880} s={0.95} j={J_POL} t={t + 9} seed={6} face="think" flip pose={pose({la: [90, 30]})} />
          <g transform="translate(950 380)">
            <path d="M-140,-80 L140,-80 L140,60 L20,60 L-30,120 L-20,60 L-140,60 Z" fill={WHITE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <Scribble x={-100} y={-24} w={200} lines={2} sw={6} />
          </g>
        </g>
      ) : (
        <g>
          <Guy x={760} y={880} s={0.95} j={J_CREW} t={t} seed={3} face="think" pose={pose({la: [30, 40], ra: [30, 40]})} />
          <Guy x={1160} y={880} s={0.95} j={J_POL} t={t + 9} seed={6} flip pose={pose({la: [60, 60]})} />
          <g transform="translate(960 330)">
            <rect x={-180} y={-150} width={360} height={260} fill={WHITE} stroke={INK} strokeWidth={8} />
            <Scribble x={-140} y={-90} w={280} lines={4} p={clamp((g - wf(1158)) / 30)} sw={6} />
          </g>
        </g>
      )}
    </g>
  );
};
// Spaggiari detenido dice que él fue el cerebro
export const ARREST: React.FC<SP> = ({t, g}) => {
  const brain = clamp((g - wf(1199)) / 12);
  return (
    <g>
      <Paper c="#DCD3BE" />
      <rect x={-1200} y={860} width={4320} height={1200} fill="#B8AE98" />
      <rect x={760} y={640} width={420} height={40} fill="#6A4E36" stroke={INK} strokeWidth={8} />
      <path d="M800,680 L800,860 M1140,680 L1140,860" stroke={INK} strokeWidth={10} />
      <path d="M960,-800 L960,250" stroke={INK} strokeWidth={6} />
      <path d="M900,250 L1020,250 L1000,300 L920,300 Z" fill={STEEL} stroke={INK} strokeWidth={6} />
      <Glow id="arl" x={960} y={330} r={420} c={YEL} o={0.25} />
      <Spag x={600} y={880} s={1.0} t={t} face={brain > 0.5 ? 'smile' : 'normal'} ps={{ra: [brain > 0 ? 40 : 14, brain > 0 ? 120 : 10], la: [14, 10]}} />
      <Guy x={1360} y={880} s={1.0} j={J_POL} t={t + 8} seed={6} flip face="think" />
      {brain > 0 && <Bulb x={600} y={340} s={0.8 * easeBack(brain)} on={1} />}
    </g>
  );
};
// de al menos 20, solo 6 detenidos
export const SIX: React.FC<SP> = ({t, g}) => {
  const k = clamp((g - wf(1231)) / 20);
  const fade = clamp((g - wf(1235)) / 30);
  return (
    <g>
      <Paper />
      {Array.from({length: 20}).map((_, i) => {
        const caught = [1, 4, 8, 12, 15, 18].includes(i);
        const x = 260 + (i % 10) * 155;
        const y = 560 + Math.floor(i / 10) * 300;
        return (
          <g key={i} opacity={caught ? 1 : 1 - 0.75 * fade}>
            <Guy x={x} y={y} s={0.6} j={CREW[i % 3]} t={t + i * 5} seed={i} />
            {caught && k > 0 && <g opacity={k}><Bars x={x} y={y + 10} w={130} h={240} /></g>}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- 8. LA FUGA
// la audiencia: el papel con nombres y un supuesto mapa
export const COURT: React.FC<SP> = ({t, g}) => {
  const paper = clamp((g - wf(1280)) / 12);
  const close = clamp((g - wf(1302)) / 40);
  return (
    <g>
      <Paper c="#E4D8BC" />
      <rect x={-1200} y={860} width={4320} height={1200} fill="#B8A27E" />
      {/* ventana */}
      <rect x={1560} y={180} width={260} height={420} fill="#BFD4E0" stroke={INK} strokeWidth={10} />
      <path d="M1690,180 L1690,600 M1560,390 L1820,390" stroke={INK} strokeWidth={7} />
      {/* estrado */}
      <Guy x={610} y={640} s={0.8} j={J_JUDGE} t={t} seed={8} face={paper > 0.5 ? 'think' : 'normal'} pose={pose({ra: [80 * paper, 20], la: [14, 10]})} />
      <rect x={300} y={480} width={620} height={380} fill="#6A4E36" stroke={INK} strokeWidth={10} />
      {paper > 0 && (
        <g transform={`translate(${1100 - 300 * paper} ${560}) rotate(${-8})`}>
          <rect x={-90} y={-60} width={180} height={120} fill={WHITE} stroke={INK} strokeWidth={6} />
          <path d="M-60,30 L-20,-10 L20,20 L60,-30" stroke={MUD2} strokeWidth={6} fill="none" strokeDasharray="12 8" />
        </g>
      )}
      {g > wf(1294) && <QMark x={610} y={180 + 6 * Math.sin(t * 0.2)} s={0.55} />}
      <Spag x={1240 - 160 * close} y={880} s={1.0} t={t} face="normal" ps={{ra: [80, 10], la: [14, 10]}} />
      <Guy x={1580} y={880} s={0.95} j={J_POL} t={t + 8} seed={6} flip />
    </g>
  );
};
// salta por la ventana y escapa en una moto que lo esperaba
export const ESCAPE: React.FC<SP> = ({t, g}) => {
  const jump = clamp((g - wf(1316)) / 18);
  const ride = clamp((g - wf(1326)) / 50);
  return (
    <g>
      <Paper />
      <rect x={-1200} y={880} width={4320} height={1200} fill={PAPER2} />
      <path d="M-1200,880 L3120,880" stroke={INK} strokeWidth={8} />
      {/* edificio con la ventana */}
      <rect x={140} y={60} width={560} height={820} fill="#D8CCB0" stroke={INK} strokeWidth={10} />
      <rect x={420} y={200} width={200} height={300} fill="#3A3A40" stroke={INK} strokeWidth={8} />
      {jump < 1 && ride === 0 && <Spag x={520 + 420 * jump} y={500 + 380 * jump * jump - 120 * Math.sin(Math.PI * jump)} s={0.8} t={t} face="wow" ps={{la: [150, -20], ra: [150, -20], ll: [40, 40], rl: [-20, 40]}} />}
      <Moto x={1000 + 1400 * ride * ride} y={880} s={1.1} t={t} rider={jump >= 1} />
      {ride > 0 && Array.from({length: 6}).map((_, i) => <circle key={i} cx={860 + 1400 * ride * ride - i * 70} cy={850 - i * 8} r={20 + i * 8} fill={LINE} opacity={0.6 - i * 0.08} />)}
    </g>
  );
};
// prófugo: siempre mirando por encima del hombro
export const FUGITIVE: React.FC<SP> = ({t, g}) => {
  const look = Math.sin(t * 0.08) > 0.5;
  return (
    <g>
      <Paper c="#E2D7BE" />
      {/* plano de calles */}
      {Array.from({length: 8}).map((_, i) => (
        <path key={i} d={`M${-100 + i * 280},-100 L${-200 + i * 300},1200`} stroke={LINE} strokeWidth={30} opacity={0.5} />
      ))}
      <rect x={-1200} y={880} width={4320} height={1200} fill={PAPER2} />
      <rect x={-1200} y={-800} width={4320} height={2680} fill="#000" opacity={0.18} />
      <Spag x={960 + ((t * 1.5) % 300) - 150} y={890} s={1.0} t={t} face="think" flip={look} ps={{ll: [20 * Math.sin(t * 0.3), 10], rl: [-20 * Math.sin(t * 0.3), 10], ra: [30, 20]}} />
    </g>
  );
};

// ---------------------------------------------------------------- 9. EL FINAL Y EL MISTERIO
// murió en 1989: la boina y la cámara sobre una silla vacía
export const CHAIR: React.FC<SP> = ({t}) => (
  <g>
    <Paper c="#DCD3C0" />
    <rect x={-1200} y={860} width={4320} height={1200} fill="#BFB6A4" />
    <Calendar x={1460} y={420} s={0.9} top="JUN" big="8" rot={4} />
    <g transform="translate(700 860)">
      <rect x={-130} y={-260} width={30} height={260} fill="#6A4E36" stroke={INK} strokeWidth={7} />
      <rect x={-130} y={-30 - 200} width={260} height={30} fill="#6A4E36" stroke={INK} strokeWidth={7} transform="translate(0 70)" />
      <rect x={-130} y={-180} width={260} height={30} fill="#6A4E36" stroke={INK} strokeWidth={7} />
      <path d="M-120,-150 L-120,0 M120,-150 L120,0" stroke={INK} strokeWidth={10} />
      <ellipse cx={-20} cy={-196} rx={62} ry={20} fill="#1E1E22" stroke={INK} strokeWidth={7} />
      <rect x={40} y={-226} width={68} height={44} rx={8} fill="#2A2A2E" stroke={INK} strokeWidth={6} />
      <circle cx={74} cy={-204} r={14} fill="#6F7B86" stroke={INK} strokeWidth={5} />
    </g>
    <rect x={-1200} y={-800} width={4320} height={2680} fill="#000" opacity={0.1 + 0.03 * Math.sin(t * 0.05)} />
  </g>
);
// el botín nunca apareció: bolsa vacía sobre el plano de cloacas
export const LOOTGONE: React.FC<SP> = ({t}) => (
  <g>
    <Paper c="#EADFC4" />
    {['M100,300 L700,300 L700,700 L1800,700', 'M400,100 L400,900', 'M1400,300 L1400,950', 'M100,520 L1400,520'].map((d, i) => (
      <path key={i} d={d} stroke={MUD} strokeWidth={22} fill="none" opacity={0.5} strokeLinecap="round" />
    ))}
    <Bag x={960} y={760} s={1.6} empty />
    <QMark x={960} y={460 + 8 * Math.sin(t * 0.1)} s={1.0} />
  </g>
);
// 2010: otro hombre publica un libro y dice que el cerebro fue él
export const BOOK: React.FC<SP> = ({t, g}) => {
  const claim = clamp((g - wf(1463)) / 12);
  return (
    <g>
      <Paper />
      <g transform="translate(560 500) rotate(-6)">
        <rect x={-200} y={-270} width={400} height={540} rx={12} fill="#7A2F2A" stroke={INK} strokeWidth={10} />
        <rect x={-200} y={-270} width={40} height={540} fill="#5A2220" stroke={INK} strokeWidth={6} />
        <circle cx={20} cy={-40} r={80} fill="none" stroke={YEL} strokeWidth={10} />
        <path d="M-60,120 L100,120" stroke={YEL} strokeWidth={10} />
      </g>
      <Guy x={1260} y={880} s={1.0} j={{c1: '#5E4B3B', shorts: '#3A2E24'}} t={t} seed={11} face="smile" pose={pose({ra: claim > 0 ? [40, 120] : [14, 10], la: [14, 10]})} />
      <g transform="translate(1260 880)">
        <path d="M-70,-338 L70,-338 L58,-372 Q0,-392 -58,-372 Z" fill="#2E2A26" stroke={INK} strokeWidth={6} />
      </g>
      <Spag x={1650} y={880} s={0.9} t={t} face="wow" dim={0.55} />
      {claim > 0 && <Bulb x={1260} y={320} s={0.7 * easeBack(claim)} on={1} />}
    </g>
  );
};
// ¿quién fue? las dos figuras con un signo de pregunta
export const WHO: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Spag x={600} y={880} s={1.0} t={t} face="think" />
    <Guy x={1320} y={880} s={1.0} j={{c1: '#5E4B3B', shorts: '#3A2E24'}} t={t + 9} seed={11} face="think" flip />
    <g transform="translate(1320 880)">
      <path d="M-70,-338 L70,-338 L58,-372 Q0,-392 -58,-372 Z" fill="#2E2A26" stroke={INK} strokeWidth={6} />
    </g>
    <QMark x={960} y={460 + 10 * Math.sin(t * 0.1)} s={1.3} />
  </g>
);
// lo único seguro: banco vacío, gente que perdió todo, la cloaca
export const SURE: React.FC<SP> = ({t, g}) => {
  const a = clamp((g - wf(1497)) / 10);
  const b = clamp((g - wf(1501)) / 10);
  const c = clamp((g - wf(1508)) / 10);
  return (
    <g>
      <Paper />
      <g transform={`translate(380 640) scale(${0.6 * easeBack(a)})`}>
        <Boxes x={-260} y={-260} cols={6} rows={5} w={86} h={86} open={1} empty />
      </g>
      <g transform={`translate(960 640) scale(${easeBack(b)})`}>
        {[-110, 0, 110].map((x, i) => (
          <Guy key={i} x={x} y={220} s={0.6} j={[J_CLI, J_CLI2, J_SUIT][i]} t={t + i * 7} seed={i + 3} face="think" />
        ))}
      </g>
      <g transform={`translate(1540 760) scale(${easeBack(c)})`}>
        <Manhole x={0} y={0} s={0.9} open={0.9} />
      </g>
    </g>
  );
};
// el presentador hace la pregunta final
export const ASK: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Pres x={960} y={890} s={1.05} g={g} t={t} face="think" ps={{ra: [130, -20], la: [14, 10]}} />
    <g transform="translate(560 420)">
      <Spag x={0} y={200} s={0.5} t={t} face="normal" />
    </g>
    <QMark x={1400} y={460 + 8 * Math.sin(t * 0.1)} s={1.1} />
  </g>
);

export const SC: Record<string, React.FC<SP>> = {
  MANHOLE, MAPNICE, FIESTA, BANK, VAULT, MONDAY, INTACT, DESCENT, INTRO, STUDIO, PARA, PATIENCE, THINK, LOOKBANK, SEWERMAP, IDEA, DOOR, TEAM, TALK, SPLIT, CALJUL,
  RAFT, CABLE, DIG, ARRIVE, WEEKEND, INSIDE, FEAST, LOOT, UNKNOWN, WALL, CROWD, CHAIN, TIP, ARREST, SIX, COURT, ESCAPE, FUGITIVE, CHAIR, LOOTGONE, BOOK, WHO, SURE, ASK,
};
