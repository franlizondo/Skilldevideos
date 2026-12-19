// Utilería del short «El Gritón»: monitores CRT, teclados, módems, mapas, edificios genéricos y símbolos.
// Nada de logos reales: edificios, emblemas y pantallas son genéricos. Las pantallas sólo muestran «letras» verdes genéricas.
import React from 'react';
import {rand} from './cam';
import {INK, WHITE, YEL, YEL2} from './draw';

export const GREEN = '#3DFF7A';
export const GREEN2 = '#1FB04F';
export const SCR = '#04200E';
export const NIGHT = '#101830';
export const NIGHT2 = '#1A2547';
export const RED = '#E8382E';
export const BEIGE = '#E6DDC4';
export const BEIGE2 = '#CFC4A6';
export const BRICK = '#B5452F';

const ol = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

// ---------------------------------------------------------------- «letras» verdes genéricas (bloques, sin texto real)
export const GreenText: React.FC<{x: number; y: number; w: number; h: number; f: number; seed?: number; lh?: number; speed?: number; color?: string; cursor?: boolean; o?: number}> = ({
  x,
  y,
  w,
  h,
  f,
  seed = 1,
  lh = 22,
  speed = 0.9,
  color = GREEN,
  cursor = true,
  o = 1,
}) => {
  const rows: React.ReactNode[] = [];
  const scroll = f * speed;
  const first = Math.floor(scroll / lh);
  const n = Math.ceil(h / lh) + 1;
  let lastY = y;
  let lastX = x;
  for (let k = 0; k < n; k++) {
    const r = first + k;
    const yy = y + k * lh - (scroll - first * lh);
    if (yy < y - 2 || yy > y + h - lh * 0.6) continue;
    let xx = x + (rand(r, seed + 7) < 0.3 ? lh * 1.2 : 0);
    const words = 1 + Math.floor(rand(r, seed) * 5);
    for (let j = 0; j < words; j++) {
      const ww = lh * (0.6 + rand(r * 7 + j, seed + 1) * 2.6);
      if (xx + ww > x + w) break;
      rows.push(<rect key={`${k}_${j}`} x={xx} y={yy} width={ww} height={lh * 0.5} rx={lh * 0.12} fill={color} opacity={0.65 + 0.35 * rand(r + j, seed + 3)} />);
      xx += ww + lh * 0.45;
    }
    lastY = yy;
    lastX = xx;
  }
  return (
    <g opacity={o}>
      {rows}
      {cursor && Math.floor(f / 8) % 2 === 0 && <rect x={Math.min(lastX, x + w - lh)} y={lastY} width={lh * 0.55} height={lh * 0.62} fill={color} />}
    </g>
  );
};

// ---------------------------------------------------------------- monitor CRT (de frente). Pantalla local: 260 x 200, centro (0, -20)
export const CRT_SCREEN = {x: -130, y: -120, w: 260, h: 200};
export const crtCenter = (x: number, y: number, s: number) => ({x, y: y - 20 * s});
export const CRT: React.FC<{x: number; y: number; s?: number; f: number; id: string; seed?: number; screen?: React.ReactNode; glow?: number; off?: boolean; color?: string}> = ({
  x,
  y,
  s = 1,
  f,
  id,
  seed = 3,
  screen,
  glow = 1,
  off,
  color = BEIGE,
}) => {
  const S = CRT_SCREEN;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 && !off && <ellipse cx={0} cy={-20} rx={360} ry={300} fill="url(#greenGlow)" opacity={0.55 * glow} />}
      <path d="M-70,130 L70,130 L100,170 L-100,170 Z" fill={BEIGE2} {...ol} strokeWidth={9} />
      <rect x={-175} y={-158} width={350} height={292} rx={26} fill={color} {...ol} strokeWidth={11} />
      <rect x={-150} y={-138} width={300} height={238} rx={18} fill={BEIGE2} {...ol} strokeWidth={6} />
      <clipPath id={id}>
        <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={22} />
      </clipPath>
      <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={22} fill={off ? '#1B1F1D' : SCR} />
      {!off && (
        <g clipPath={`url(#${id})`}>
          {screen ?? <GreenText x={S.x + 18} y={S.y + 16} w={S.w - 36} h={S.h - 26} f={f} seed={seed} lh={20} />}
          {Array.from({length: 26}).map((_, i) => (
            <rect key={i} x={S.x} y={S.y + i * 8} width={S.w} height={3} fill="#000" opacity={0.18} />
          ))}
          <ellipse cx={-40} cy={-80} rx={90} ry={40} fill={WHITE} opacity={0.06} />
        </g>
      )}
      <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={22} fill="none" stroke={INK} strokeWidth={7} />
      <rect x={96} y={108} width={40} height={12} rx={4} fill={BEIGE2} stroke={INK} strokeWidth={4} />
      <circle cx={-120} cy={114} r={7} fill={off ? '#555' : GREEN} stroke={INK} strokeWidth={3} />
    </g>
  );
};

// monitor CRT visto de atrás (gran caja)
export const CRTBack: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-175,-158 L175,-158 L130,120 L-130,120 Z" fill={BEIGE2} {...ol} strokeWidth={11} />
    <path d="M-120,-150 L120,-150 L100,100 L-100,100 Z" fill={BEIGE} {...ol} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={-60} y1={-100 + i * 26} x2={60} y2={-100 + i * 26} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    ))}
    <path d="M-70,120 L70,120 L100,170 L-100,170 Z" fill={BEIGE2} {...ol} strokeWidth={9} />
  </g>
);

// ---------------------------------------------------------------- teclado ruidoso
export const Keyboard: React.FC<{x: number; y: number; s?: number; f: number; typing?: number}> = ({x, y, s = 1, f, typing = 1}) => {
  const keys: React.ReactNode[] = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 12; c++) {
      const i = r * 12 + c;
      const hit = typing > 0 && rand(i, Math.floor(f / 3)) < 0.12 * typing;
      keys.push(
        <rect key={i} x={-172 + c * 29 + r * 5} y={-48 + r * 26 + (hit ? 5 : 0)} width={24} height={20} rx={4} fill={hit ? YEL2 : WHITE} stroke={INK} strokeWidth={4} />,
      );
    }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-200,-62 L200,-62 L214,58 L-214,58 Z" fill={BEIGE} {...ol} strokeWidth={10} />
      {keys}
    </g>
  );
};

// ---------------------------------------------------------------- módem con luces
export const Modem: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-110,-50 L110,-50 L124,10 L-124,10 Z" fill="#2A2D33" {...ol} strokeWidth={9} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={-80 + i * 32} cy={-18} r={8} fill={rand(i, Math.floor(f / 4)) < 0.55 ? (i === 5 ? RED : GREEN) : '#33463A'} stroke={INK} strokeWidth={3} />
    ))}
    <path d="M100,-50 L104,-110" stroke={INK} strokeWidth={8} strokeLinecap="round" />
  </g>
);

// ---------------------------------------------------------------- disquete y revista (sin texto)
export const Floppy: React.FC<{x: number; y: number; s?: number; rot?: number; color?: string}> = ({x, y, s = 1, rot = 0, color = '#2B2F3A'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-50,-50 L40,-50 L50,-40 L50,50 L-50,50 Z" fill={color} {...ol} strokeWidth={7} />
    <rect x={-26} y={-50} width={52} height={32} fill="#C9CED6" stroke={INK} strokeWidth={5} />
    <rect x={6} y={-44} width={12} height={20} fill={color} />
    <rect x={-34} y={4} width={68} height={40} rx={3} fill={WHITE} stroke={INK} strokeWidth={4} />
    <line x1={-24} y1={18} x2={20} y2={18} stroke={INK} strokeWidth={3} opacity={0.5} />
  </g>
);
export const Magazine: React.FC<{x: number; y: number; s?: number; rot?: number; color?: string; seed?: number}> = ({x, y, s = 1, rot = 0, color = RED, seed = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-95} width={140} height={190} rx={4} fill={color} {...ol} strokeWidth={7} />
    <rect x={-56} y={-82} width={112} height={26} rx={3} fill={WHITE} opacity={0.9} />
    <circle cx={-10 + rand(seed, 1) * 20} cy={10} r={36} fill={YEL} stroke={INK} strokeWidth={5} />
    <rect x={-56} y={58} width={70} height={10} rx={3} fill={WHITE} opacity={0.8} />
    <rect x={-56} y={74} width={50} height={8} rx={3} fill={WHITE} opacity={0.6} />
  </g>
);

// ---------------------------------------------------------------- ventana de noche
export const NightWindow: React.FC<{x: number; y: number; w: number; h: number; f: number; id: string}> = ({x, y, w, h, f, id}) => (
  <g>
    <clipPath id={id}>
      <rect x={x} y={y} width={w} height={h} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      <rect x={x} y={y} width={w} height={h} fill="#0A1230" />
      {Array.from({length: 18}).map((_, i) => (
        <circle key={i} cx={x + rand(i, 31) * w} cy={y + rand(i, 32) * h * 0.6} r={2 + rand(i, 33) * 3} fill={WHITE} opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i))} />
      ))}
      <circle cx={x + w * 0.72} cy={y + h * 0.22} r={w * 0.1} fill="#FFF6C8" />
      <circle cx={x + w * 0.76} cy={y + h * 0.2} r={w * 0.085} fill="#0A1230" />
      {Array.from({length: 7}).map((_, i) => {
        const bw = w * (0.12 + rand(i, 34) * 0.12);
        const bh = h * (0.18 + rand(i, 35) * 0.35);
        const bx = x + (i / 7) * w * 1.05 - 10;
        return (
          <g key={i}>
            <rect x={bx} y={y + h - bh} width={bw} height={bh} fill="#060B1E" stroke={INK} strokeWidth={3} />
            {Array.from({length: 6}).map((_, j) =>
              rand(i * 9 + j, 36) < 0.45 ? <rect key={j} x={bx + 8 + (j % 2) * bw * 0.45} y={y + h - bh + 14 + Math.floor(j / 2) * 28} width={bw * 0.2} height={12} fill={YEL2} opacity={0.8} /> : null,
            )}
          </g>
        );
      })}
    </g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={16} />
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke={INK} strokeWidth={10} />
    <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke={INK} strokeWidth={10} />
    <rect x={x - 22} y={y + h} width={w + 44} height={22} rx={4} fill="#3A3226" stroke={INK} strokeWidth={6} />
  </g>
);

// ---------------------------------------------------------------- mapas (proyección simple, contornos aproximados y genéricos)
type LL = [number, number][];
export const NAM: LL = [
  [-165, 65], [-160, 70], [-140, 70], [-125, 70], [-110, 73], [-95, 72], [-85, 70], [-80, 73], [-75, 68], [-65, 60], [-60, 55], [-56, 52], [-60, 47], [-66, 45],
  [-70, 42], [-74, 40], [-76, 36], [-81, 32], [-80, 26], [-82, 26], [-83, 29], [-89, 30], [-94, 29], [-97, 26], [-97, 22], [-94, 18], [-90, 21], [-87, 21], [-88, 16],
  [-84, 15], [-83, 10], [-79, 9], [-77, 8], [-80, 8], [-84, 9], [-86, 12], [-92, 15], [-96, 16], [-105, 20], [-106, 23], [-110, 24], [-112, 29], [-114, 31],
  [-110, 23], [-112, 25], [-115, 29], [-117, 33], [-121, 35], [-124, 40], [-124, 46], [-125, 49], [-130, 54], [-135, 57], [-140, 60], [-150, 60], [-155, 58],
  [-165, 55], [-160, 60], [-165, 62],
];
export const GRL: LL = [[-55, 60], [-45, 60], [-20, 70], [-20, 80], [-40, 83], [-60, 80], [-70, 77], [-55, 70]];
export const SAM: LL = [
  [-77, 8], [-72, 12], [-63, 11], [-60, 8], [-52, 5], [-50, 0], [-44, -2], [-35, -5], [-35, -9], [-39, -14], [-40, -22], [-48, -26], [-53, -34], [-58, -35],
  [-57, -38], [-62, -39], [-65, -42], [-66, -47], [-69, -51], [-68, -55], [-72, -54], [-75, -50], [-74, -42], [-73, -37], [-71, -30], [-70, -18], [-76, -14],
  [-81, -6], [-80, -2], [-80, 1], [-77, 4],
];
export const EURASIA: LL = [
  [-10, 36], [-9, 43], [-2, 44], [-5, 48], [0, 50], [5, 53], [8, 57], [5, 62], [15, 69], [28, 71], [40, 67], [60, 70], [80, 73], [100, 77], [120, 73], [140, 72],
  [160, 70], [178, 66], [175, 62], [163, 58], [156, 51], [143, 59], [135, 55], [140, 48], [132, 43], [129, 37], [129, 35], [126, 34], [126, 38], [124, 40], [121, 40],
  [122, 37], [120, 32], [122, 30], [119, 25], [114, 22], [108, 21], [106, 17], [109, 12], [105, 9], [100, 13], [99, 8], [103, 1], [100, 4], [98, 10], [97, 16],
  [94, 17], [92, 22], [88, 22], [80, 15], [78, 8], [73, 18], [70, 22], [66, 25], [57, 25], [56, 27], [50, 30], [48, 29], [52, 24], [56, 24], [59, 22], [52, 16],
  [44, 12], [43, 15], [39, 21], [35, 28], [34, 31], [36, 36], [30, 36], [27, 37], [26, 40], [23, 40], [22, 37], [20, 40], [15, 40], [18, 45], [13, 45], [12, 44],
  [16, 40], [10, 44], [3, 43], [-1, 37], [-6, 36],
];
export const AFRICA: LL = [
  [-17, 21], [-13, 27], [-6, 35], [10, 37], [11, 33], [20, 31], [32, 31], [34, 28], [43, 12], [51, 11], [40, -3], [40, -15], [35, -25], [27, -34], [20, -35],
  [18, -29], [12, -17], [13, -6], [9, -1], [9, 4], [-5, 5], [-12, 8], [-17, 14],
];
export const AUS: LL = [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [145, -15], [153, -25], [150, -37], [140, -38], [131, -31], [115, -34], [114, -26]];
export const JAPAN: LL = [[130, 31], [135, 34], [140, 35], [141, 40], [142, 45], [139, 41], [136, 37], [131, 34]];
export const UK: LL = [[-5, 50], [1, 51], [0, 53], [-2, 56], [-5, 58], [-6, 55], [-3, 54]];

export type Proj = (lon: number, lat: number) => [number, number];
// mapa de América: x = 540 + (lon+85)*12, y = 1000 - lat*13
export const PA: Proj = (lon, lat) => [540 + (lon + 85) * 12, 1000 - lat * 13];
// mapa mundial centrado en el Pacífico (corte en el Atlántico, lon -30)
export const PW: Proj = (lon, lat) => {
  const L = lon < -30 ? lon + 360 : lon;
  return [(L - 200) * 9 + 540, 1000 - lat * 10];
};
export const polyD = (pts: LL, P: Proj) => pts.map(([lo, la], i) => `${i ? 'L' : 'M'}${P(lo, la)[0].toFixed(1)},${P(lo, la)[1].toFixed(1)}`).join(' ') + ' Z';

export const MapGrid: React.FC<{P: Proj; land: LL[]; ocean?: string; landFill?: string; edge?: string; grid?: boolean}> = ({
  P,
  land,
  ocean = '#08132E',
  landFill = '#123A2A',
  edge = GREEN,
  grid = true,
}) => {
  const lines: React.ReactNode[] = [];
  if (grid) {
    for (let lo = -180; lo <= 360; lo += 15) {
      const [x0, y0] = P(lo, 85);
      const [x1, y1] = P(lo, -70);
      lines.push(<line key={'lo' + lo} x1={x0} y1={y0} x2={x1} y2={y1} stroke={GREEN} strokeWidth={2} opacity={0.12} />);
    }
    for (let la = -60; la <= 80; la += 15) {
      const [x0, y0] = P(-179.9, la);
      const [x1, y1] = P(179.9, la);
      lines.push(<line key={'la' + la} x1={Math.min(x0, x1) - 2000} y1={y0} x2={Math.max(x0, x1) + 2000} y2={y1} stroke={GREEN} strokeWidth={2} opacity={0.12} />);
    }
  }
  return (
    <g>
      <rect x={-4000} y={-3000} width={9000} height={8000} fill={ocean} />
      {lines}
      {land.map((pts, i) => (
        <path key={i} d={polyD(pts, P)} fill={landFill} stroke={edge} strokeWidth={5} strokeLinejoin="round" />
      ))}
    </g>
  );
};

// punto que se enciende
export const Pin: React.FC<{x: number; y: number; on: number; f: number; color?: string; s?: number}> = ({x, y, on, f, color = YEL, s = 1}) => {
  if (on <= 0) return null;
  const u = (f % 24) / 24;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1.25, on)})`}>
      <circle r={20 + 50 * u} fill={color} opacity={0.4 * (1 - u)} />
      <circle r={30} fill={color} opacity={0.25} />
      <circle r={16} fill={color} stroke={INK} strokeWidth={5} />
    </g>
  );
};

// línea de luz que avanza (prog 0..1) con brillo en la punta
export const LightPath: React.FC<{d: string; prog: number; color?: string; w?: number; glow?: boolean; dash?: boolean}> = ({d, prog, color = YEL, w = 12, glow = true, dash}) => {
  if (prog <= 0) return null;
  const p = Math.min(1, prog);
  return (
    <g>
      {glow && <path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke={color} strokeWidth={w * 3} opacity={0.22} fill="none" strokeLinecap="round" />}
      <path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke={INK} strokeWidth={w + 8} fill="none" strokeLinecap="round" opacity={dash ? 0 : 0.8} />
      <path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
    </g>
  );
};
export const Orb: React.FC<{x: number; y: number; r?: number; color?: string; f?: number}> = ({x, y, r = 26, color = YEL, f = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * (2.6 + 0.3 * Math.sin(f * 0.5))} fill={color} opacity={0.22} />
    <circle r={r * 1.5} fill={color} opacity={0.4} />
    <circle r={r} fill={WHITE} stroke={color} strokeWidth={r * 0.35} />
  </g>
);

// ---------------------------------------------------------------- luz de alarma
export const Alarm: React.FC<{x: number; y: number; s?: number; f: number; ph?: number}> = ({x, y, s = 1, f, ph = 0}) => {
  const a = (f * 14 + ph) % 360;
  const on = Math.sin((f + ph) * 0.4) > -0.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`rotate(${a})`} opacity={0.45}>
        <path d="M0,0 L520,-90 L520,90 Z" fill={RED} />
        <path d="M0,0 L-520,-90 L-520,90 Z" fill={RED} />
      </g>
      <rect x={-34} y={-6} width={68} height={22} rx={4} fill="#444" stroke={INK} strokeWidth={6} />
      <path d="M-28,-6 Q-28,-58 0,-58 Q28,-58 28,-6 Z" fill={on ? RED : '#7A1E18'} stroke={INK} strokeWidth={7} />
      {on && <circle cx={-8} cy={-34} r={8} fill={WHITE} opacity={0.8} />}
    </g>
  );
};

// ---------------------------------------------------------------- edificio de gobierno genérico (columnas y cúpula, sin emblemas)
export const GovBuilding: React.FC<{x: number; y: number; s?: number; f: number; dome?: boolean; alarm?: boolean; color?: string}> = ({
  x,
  y,
  s = 1,
  f,
  dome = true,
  alarm = true,
  color = '#E9ECF2',
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {dome && (
      <g>
        <rect x={-110} y={-470} width={220} height={60} fill={color} {...ol} strokeWidth={9} />
        <path d="M-120,-470 Q-120,-620 0,-630 Q120,-620 120,-470 Z" fill={color} {...ol} strokeWidth={10} />
        <rect x={-14} y={-690} width={28} height={64} fill={color} {...ol} strokeWidth={7} />
        {[-80, -40, 0, 40, 80].map((cx) => (
          <rect key={cx} x={cx - 8} y={-462} width={16} height={46} fill="#C8CDD8" />
        ))}
      </g>
    )}
    <path d="M-330,-410 L330,-410 L0,-520 Z" fill={color} {...ol} strokeWidth={10} />
    <rect x={-330} y={-410} width={660} height={40} fill={color} {...ol} strokeWidth={9} />
    {Array.from({length: 8}).map((_, i) => (
      <g key={i}>
        <rect x={-300 + i * 80} y={-370} width={36} height={330} fill={WHITE} {...ol} strokeWidth={7} />
        <line x1={-282 + i * 80} y1={-360} x2={-282 + i * 80} y2={-50} stroke="#C8CDD8" strokeWidth={6} />
      </g>
    ))}
    <rect x={-350} y={-40} width={700} height={40} fill={color} {...ol} strokeWidth={9} />
    <rect x={-380} y={0} width={760} height={30} fill="#C8CDD8" {...ol} strokeWidth={9} />
    {alarm && (
      <g>
        <Alarm x={-250} y={-412} f={f} s={0.9} />
        <Alarm x={250} y={-412} f={f} ph={40} s={0.9} />
        {dome && <Alarm x={0} y={-690} f={f} ph={80} s={0.9} />}
      </g>
    )}
  </g>
);

// edificio de oficinas genérico (ventanas)
export const Block: React.FC<{x: number; y: number; w: number; h: number; color?: string; win?: string; f?: number; seed?: number; lit?: number}> = ({
  x,
  y,
  w,
  h,
  color = '#2A3352',
  win = YEL2,
  seed = 1,
  lit = 0.5,
}) => {
  const cols = Math.max(2, Math.floor(w / 60));
  const rows = Math.max(2, Math.floor(h / 70));
  const ws: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      ws.push(
        <rect
          key={`${r}_${c}`}
          x={x + 18 + c * ((w - 36) / cols)}
          y={y - h + 24 + r * ((h - 40) / rows)}
          width={((w - 36) / cols) * 0.6}
          height={((h - 40) / rows) * 0.55}
          fill={rand(r * 13 + c, seed) < lit ? win : '#0B1024'}
          opacity={0.9}
        />,
      );
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={color} {...ol} strokeWidth={8} />
      {ws}
    </g>
  );
};

// ---------------------------------------------------------------- cerros de colores (franjas) y escuela
export const Hills: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const cols = ['#C8553D', '#E9A23B', '#8C4A7D', '#5E9C5A', '#D9774B', '#B7465A'];
  const hill = (cx: number, w: number, h: number, k: number) => (
    <g key={k}>
      <clipPath id={`hill${k}`}>
        <path d={`M${cx - w},0 Q${cx - w * 0.4},${-h} ${cx},${-h} Q${cx + w * 0.5},${-h} ${cx + w},0 Z`} />
      </clipPath>
      <g clipPath={`url(#hill${k})`}>
        {cols.map((c, i) => i).reverse().map((i) => (
          <path
            key={i}
            d={`M${cx - w - 50},${-i * (h / 6) + 10} Q${cx},${-i * (h / 6) - 60 - k * 10} ${cx + w + 50},${-i * (h / 6) + 30} L${cx + w + 50},${40} L${cx - w - 50},${40} Z`}
            fill={cols[(i + k) % cols.length]}
          />
        ))}
      </g>
      <path d={`M${cx - w},0 Q${cx - w * 0.4},${-h} ${cx},${-h} Q${cx + w * 0.5},${-h} ${cx + w},0`} fill="none" stroke={INK} strokeWidth={10} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {hill(-700, 560, 520, 0)}
      {hill(100, 640, 640, 1)}
      {hill(900, 560, 480, 2)}
      {hill(1700, 620, 600, 3)}
      {hill(2500, 560, 500, 4)}
    </g>
  );
};
export const School: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-360} y={-260} width={720} height={260} fill="#F2E6C9" {...ol} strokeWidth={10} />
    <path d="M-390,-260 L390,-260 L340,-330 L-340,-330 Z" fill="#A8432C" {...ol} strokeWidth={10} />
    <rect x={-70} y={-420} width={140} height={160} fill="#F2E6C9" {...ol} strokeWidth={9} />
    <path d="M-90,-420 L90,-420 L0,-490 Z" fill="#A8432C" {...ol} strokeWidth={9} />
    <circle cx={0} cy={-350} r={36} fill={WHITE} stroke={INK} strokeWidth={7} />
    <path d="M0,-350 L0,-372 M0,-350 L16,-344" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    {[-290, -190, 120, 220].map((wx) => (
      <g key={wx}>
        <rect x={wx} y={-200} width={70} height={90} fill="#7EC8F0" stroke={INK} strokeWidth={7} />
        <line x1={wx + 35} y1={-200} x2={wx + 35} y2={-110} stroke={INK} strokeWidth={5} />
      </g>
    ))}
    <rect x={-50} y={-150} width={100} height={150} fill="#7A4A2A" {...ol} strokeWidth={8} />
    <line x1={420} y1={0} x2={420} y2={-420} stroke={INK} strokeWidth={10} />
    <rect x={420} y={-420} width={110} height={70} fill={WHITE} stroke={INK} strokeWidth={6} />
    <rect x={420} y={-397} width={110} height={24} fill="#7EC8F0" />
  </g>
);

// ---------------------------------------------------------------- calle de noche: casa, postes, central telefónica
export const House: React.FC<{x: number; y: number; s?: number; f: number; lit?: boolean}> = ({x, y, s = 1, f, lit = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-230} width={340} height={230} fill="#3D3A5A" {...ol} strokeWidth={10} />
    <path d="M-200,-230 L0,-380 L200,-230 Z" fill="#5A2E2E" {...ol} strokeWidth={10} />
    <rect x={-120} y={-180} width={110} height={90} fill={lit ? SCR : '#0B1024'} stroke={INK} strokeWidth={8} />
    {lit && <rect x={-120} y={-180} width={110} height={90} fill={GREEN} opacity={0.35 + 0.15 * Math.sin(f * 0.3)} />}
    <line x1={-65} y1={-180} x2={-65} y2={-90} stroke={INK} strokeWidth={6} />
    <rect x={40} y={-140} width={80} height={140} fill="#2A2238" {...ol} strokeWidth={8} />
    <circle cx={104} cy={-70} r={6} fill={YEL} />
  </g>
);
export const Pole: React.FC<{x: number; y: number; h?: number}> = ({x, y, h = 420}) => (
  <g>
    <rect x={x - 10} y={y - h} width={20} height={h} fill="#5B4632" stroke={INK} strokeWidth={6} />
    <rect x={x - 60} y={y - h + 30} width={120} height={14} fill="#5B4632" stroke={INK} strokeWidth={5} />
  </g>
);
export const PhoneCentral: React.FC<{x: number; y: number; s?: number; f: number; lit?: number}> = ({x, y, s = 1, f, lit = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40,-520 L40,-520 L90,-300 L-90,-300 Z" fill="none" stroke={INK} strokeWidth={10} />
    <path d="M-30,-480 L60,-420 M30,-480 L-60,-420 M-60,-420 L80,-350 M60,-420 L-80,-350" stroke={INK} strokeWidth={6} />
    <ellipse cx={-30} cy={-560} rx={50} ry={20} transform="rotate(-30 -30 -560)" fill={WHITE} stroke={INK} strokeWidth={7} />
    <Alarm x={20} y={-520} s={0.5} f={f} />
    <rect x={-260} y={-300} width={520} height={300} fill="#8E97AB" {...ol} strokeWidth={10} />
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={-230 + (i % 6) * 78} y={-270 + Math.floor(i / 6) * 90} width={50} height={56} fill={lit > rand(i, 9) ? GREEN : '#1A2238'} stroke={INK} strokeWidth={5} />
    ))}
    {/* tubo de teléfono (símbolo genérico) */}
    <g transform="translate(0 -70) scale(1.1)">
      <circle r={44} fill={YEL} stroke={INK} strokeWidth={7} />
      <path d="M-24,-10 Q-26,-26 -12,-26 L-6,-14 Q-10,-6 -2,4 Q6,12 14,8 L26,14 Q26,28 10,26 Q-20,20 -24,-10 Z" fill={INK} />
    </g>
  </g>
);

// ---------------------------------------------------------------- universidad antigua de ladrillo (genérica)
export const BrickUni: React.FC<{x: number; y: number; s?: number; f: number; lit?: number}> = ({x, y, s = 1, f, lit = 0}) => {
  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 14; c++)
      bricks.push(<rect key={`${r}_${c}`} x={-340 + c * 50 + (r % 2) * 25} y={-300 + r * 32} width={44} height={8} fill="#8C3322" opacity={0.6} />);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-70} y={-560} width={140} height={270} fill={BRICK} {...ol} strokeWidth={9} />
      <path d="M-90,-560 L0,-680 L90,-560 Z" fill="#E9ECF2" {...ol} strokeWidth={9} />
      <circle cx={0} cy={-470} r={42} fill={WHITE} stroke={INK} strokeWidth={7} />
      <path d={`M0,-470 L${22 * Math.sin(f * 0.05)},${-470 - 22 * Math.cos(f * 0.05)} M0,-470 L0,-500`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <rect x={-360} y={-310} width={720} height={310} fill={BRICK} {...ol} strokeWidth={10} />
      {bricks}
      <path d="M-380,-310 L380,-310 L360,-340 L-360,-340 Z" fill="#E9ECF2" {...ol} strokeWidth={8} />
      {Array.from({length: 10}).map((_, i) => {
        const wx = -320 + (i % 5) * 140;
        const wy = -270 + Math.floor(i / 5) * 130;
        return (
          <g key={i}>
            <path d={`M${wx},${wy + 90} L${wx},${wy + 20} Q${wx + 30},${wy - 10} ${wx + 60},${wy + 20} L${wx + 60},${wy + 90} Z`} fill={lit > rand(i, 4) ? GREEN : '#F6E7B8'} stroke={INK} strokeWidth={6} />
            <rect x={wx - 6} y={wy + 90} width={72} height={10} fill="#E9ECF2" stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <rect x={-380} y={0} width={760} height={24} fill="#C8CDD8" {...ol} strokeWidth={8} />
    </g>
  );
};

export const Trampoline: React.FC<{x: number; y: number; s?: number; press?: number}> = ({x, y, s = 1, press = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150,0 L-170,70 M150,0 L170,70 M-60,10 L-70,70 M60,10 L70,70" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d={`M-160,0 Q0,${60 * press} 160,0`} fill="none" stroke={INK} strokeWidth={14} />
    <path d={`M-160,0 Q0,${60 * press} 160,0`} fill="none" stroke={YEL} strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={170} ry={26} fill="none" stroke={INK} strokeWidth={12} />
    <ellipse cx={0} cy={0} rx={170} ry={26} fill="none" stroke={RED} strokeWidth={5} />
  </g>
);

// ---------------------------------------------------------------- bases: barco, cohete, átomo (genéricas)
export const NavalBase: React.FC<{x: number; y: number; s?: number; f: number; lit?: number}> = ({x, y, s = 1, f, lit = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-4} width={700} height={140} fill="#1E5FA8" stroke={INK} strokeWidth={8} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${-300 + i * 230},${30 + 8 * Math.sin(f * 0.1 + i)} q40,-20 80,0 t80,0`} fill="none" stroke={WHITE} strokeWidth={6} opacity={0.6} />
    ))}
    <g transform={`translate(160 ${-6 + 5 * Math.sin(f * 0.08)})`}>
      <path d="M-200,0 L200,0 L160,70 L-170,70 Z" fill="#7C8798" {...ol} strokeWidth={9} />
      <rect x={-80} y={-70} width={140} height={70} fill="#9AA4B5" {...ol} strokeWidth={8} />
      <rect x={-40} y={-130} width={70} height={60} fill="#9AA4B5" {...ol} strokeWidth={8} />
      <line x1={-5} y1={-130} x2={-5} y2={-200} stroke={INK} strokeWidth={8} />
      <path d="M60,-40 L170,-60" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    </g>
    <rect x={-330} y={-260} width={250} height={256} fill="#D8DDE6" {...ol} strokeWidth={9} />
    {Array.from({length: 6}).map((_, i) => (
      <rect key={i} x={-310 + (i % 3) * 78} y={-230 + Math.floor(i / 3) * 110} width={52} height={70} fill={lit > rand(i, 11) ? GREEN : '#2A3352'} stroke={INK} strokeWidth={5} />
    ))}
    {/* ancla genérica */}
    <g transform="translate(-205 -300) scale(0.9)" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round">
      <circle cx={0} cy={-46} r={12} />
      <line x1={0} y1={-34} x2={0} y2={30} />
      <line x1={-22} y1={-18} x2={22} y2={-18} />
      <path d="M-34,6 Q-30,36 0,36 Q30,36 34,6" />
    </g>
  </g>
);
export const RocketBase: React.FC<{x: number; y: number; s?: number; f: number; lit?: number}> = ({x, y, s = 1, lit = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M140,-40 L140,-560 M140,-480 L230,-480 M140,-360 L230,-360 M140,-240 L230,-240" stroke={INK} strokeWidth={10} />
    <g transform="translate(260 -40)">
      <path d="M-50,0 L-50,-380 Q0,-520 50,-380 L50,0 Z" fill={WHITE} {...ol} strokeWidth={10} />
      <path d="M-50,-60 L-100,10 L-50,0 Z M50,-60 L100,10 L50,0 Z" fill={RED} {...ol} strokeWidth={8} />
      <circle cx={0} cy={-300} r={24} fill="#7EC8F0" stroke={INK} strokeWidth={7} />
      <rect x={-50} y={-180} width={100} height={22} fill={RED} stroke={INK} strokeWidth={5} />
    </g>
    <rect x={-330} y={-220} width={360} height={220} fill="#D8DDE6" {...ol} strokeWidth={9} />
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-310 + (i % 4) * 84} y={-196 + Math.floor(i / 4) * 96} width={56} height={60} fill={lit > rand(i, 12) ? GREEN : '#2A3352'} stroke={INK} strokeWidth={5} />
    ))}
    <path d="M-330,-220 Q-150,-300 30,-220" fill="#B9C1CF" {...ol} strokeWidth={8} />
    <rect x={-360} y={0} width={680} height={22} fill="#8E97AB" {...ol} strokeWidth={7} />
  </g>
);
export const Atom: React.FC<{x: number; y: number; s?: number; f: number; color?: string}> = ({x, y, s = 1, f, color = YEL}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a + f * 0.6})`}>
        <ellipse rx={120} ry={42} fill="none" stroke={INK} strokeWidth={16} />
        <ellipse rx={120} ry={42} fill="none" stroke={color} strokeWidth={7} />
        <circle cx={120 * Math.cos(f * 0.15 + a)} cy={42 * Math.sin(f * 0.15 + a)} r={12} fill={WHITE} stroke={INK} strokeWidth={5} />
      </g>
    ))}
    <circle r={26} fill={RED} stroke={INK} strokeWidth={7} />
  </g>
);
export const AtomLab: React.FC<{x: number; y: number; s?: number; f: number; lit?: number}> = ({x, y, s = 1, f, lit = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-160,-200 Q-160,-420 0,-420 Q160,-420 160,-200 Z" fill="#D8DDE6" {...ol} strokeWidth={10} />
    <rect x={-340} y={-200} width={680} height={200} fill="#C3CAD6" {...ol} strokeWidth={10} />
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-310 + i * 80} y={-160} width={50} height={70} fill={lit > rand(i, 13) ? GREEN : '#2A3352'} stroke={INK} strokeWidth={5} />
    ))}
    <rect x={-50} y={-80} width={100} height={80} fill="#4A5266" {...ol} strokeWidth={7} />
    <Atom x={0} y={-560} s={0.9} f={f} />
  </g>
);

// ---------------------------------------------------------------- huella digital hecha de «líneas de código»
export const Fingerprint: React.FC<{x: number; y: number; s?: number; f: number; build?: number; color?: string; flow?: number}> = ({
  x,
  y,
  s = 1,
  f,
  build = 1,
  color = GREEN,
  flow = 1,
}) => {
  const arcs: React.ReactNode[] = [];
  const N = 13;
  for (let i = 0; i < N; i++) {
    const vis = Math.max(0, Math.min(1, build * (N + 3) - i));
    if (vis <= 0) continue;
    const rx = 30 + i * 22;
    const ry = 44 + i * 30;
    const gap = 0.35 + rand(i, 2) * 0.5;
    const a0 = -Math.PI / 2 + gap + (i % 3) * 0.1;
    const a1 = (3 * Math.PI) / 2 - gap * 0.4;
    const pts: string[] = [];
    for (let k = 0; k <= 40; k++) {
      const a = a0 + ((a1 - a0) * k) / 40;
      const wob = 1 + 0.05 * Math.sin(a * 3 + i);
      pts.push(`${k ? 'L' : 'M'}${(Math.cos(a) * rx * wob).toFixed(1)},${(Math.sin(a) * ry * wob + i * 4).toFixed(1)}`);
    }
    const dashA = 10 + rand(i, 5) * 26;
    const dashB = 6 + rand(i, 6) * 10;
    arcs.push(
      <path
        key={i}
        d={pts.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={11}
        strokeLinecap="round"
        strokeDasharray={`${dashA} ${dashB} ${dashA * 0.4} ${dashB}`}
        strokeDashoffset={-f * flow * (i % 2 ? 2.2 : -1.6)}
        opacity={vis}
      />,
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={20} rx={330} ry={440} fill={color} opacity={0.08 * build} />
      {arcs}
    </g>
  );
};

// ---------------------------------------------------------------- tribunal
export const Gavel: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-8} y={-10} width={16} height={150} rx={6} fill="#8A5A2B" stroke={INK} strokeWidth={6} />
    <rect x={-60} y={-46} width={120} height={56} rx={10} fill="#A8703A" stroke={INK} strokeWidth={8} />
    <rect x={-66} y={-50} width={14} height={64} rx={5} fill={YEL} stroke={INK} strokeWidth={5} />
    <rect x={52} y={-50} width={14} height={64} rx={5} fill={YEL} stroke={INK} strokeWidth={5} />
  </g>
);
export const Bench: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 760}) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={340} fill="#7A4A26" {...ol} strokeWidth={11} />
    <rect x={x - w / 2 - 20} y={y - 24} width={w + 40} height={30} fill="#9B6234" {...ol} strokeWidth={9} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={x - w / 2 + 40 + (i * (w - 80)) / 3} y={y + 50} width={(w - 80) / 3 - 30} height={230} rx={8} fill="none" stroke="#5B3519" strokeWidth={8} />
    ))}
  </g>
);
export const CourtWall: React.FC<{f: number}> = () => (
  <g>
    <rect x={-1500} y={-1500} width={4200} height={5000} fill="#5A3A22" />
    {Array.from({length: 14}).map((_, i) => (
      <rect key={i} x={-1400 + i * 300} y={-1500} width={30} height={5000} fill="#4A2E19" />
    ))}
    <path d="M300,250 L540,170 L780,250 Z" fill="#B98A4A" {...ol} strokeWidth={9} />
    {[340, 440, 540, 640, 740].map((cx) => (
      <rect key={cx} x={cx - 18} y={250} width={36} height={340} fill="#C9A061" {...ol} strokeWidth={6} />
    ))}
    {/* balanza genérica */}
    <g transform="translate(540 390)" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round">
      <circle cx={0} cy={0} r={95} fill="#7A4A26" />
      <line x1={0} y1={-60} x2={0} y2={50} stroke={YEL} />
      <line x1={-60} y1={-36} x2={60} y2={-36} stroke={YEL} />
      <path d="M-60,-36 L-76,10 L-44,10 Z M60,-36 L44,10 L76,10 Z" stroke={YEL} />
    </g>
  </g>
);

// ---------------------------------------------------------------- lupa
export const Magnifier: React.FC<{x: number; y: number; s?: number; rot?: number; children?: React.ReactNode; id: string; glint?: number}> = ({
  x,
  y,
  s = 1,
  rot = -35,
  children,
  id,
  glint = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${rot})`}>
      <rect x={-26} y={200} width={52} height={230} rx={22} fill={INK} />
      <rect x={-16} y={160} width={32} height={60} fill="#555" stroke={INK} strokeWidth={6} />
    </g>
    <clipPath id={id}>
      <circle r={190} />
    </clipPath>
    <circle r={190} fill="#DFF6FF" opacity={0.25} />
    <g clipPath={`url(#${id})`}>{children}</g>
    <circle r={190} fill="none" stroke={INK} strokeWidth={34} />
    <circle r={190} fill="none" stroke={YEL} strokeWidth={14} />
    {glint > 0 && <path d="M-120,-80 Q-90,-130 -40,-150" stroke={WHITE} strokeWidth={14} fill="none" strokeLinecap="round" opacity={glint} />}
  </g>
);

// río de datos: bloques verdes que fluyen hacia la derecha
export const DataRiver: React.FC<{x: number; y: number; w: number; h: number; f: number; speed?: number; seed?: number; skip?: [number, number]}> = ({x, y, w, h, f, speed = 9, seed = 2}) => {
  const items: React.ReactNode[] = [];
  const lanes = Math.floor(h / 46);
  for (let l = 0; l < lanes; l++) {
    const sp = speed * (0.7 + rand(l, seed) * 0.6);
    for (let k = 0; k < 14; k++) {
      const len = 30 + rand(l * 31 + k, seed + 1) * 110;
      const base = rand(l * 17 + k, seed + 2) * (w + 400);
      const xx = x + ((((base + f * sp) % (w + 400)) + w + 400) % (w + 400)) - 200;
      items.push(<rect key={`${l}_${k}`} x={xx} y={y + l * 46 + 10} width={len} height={22} rx={6} fill={rand(l + k, seed + 4) < 0.15 ? YEL : GREEN} opacity={0.5 + 0.5 * rand(k, l)} />);
    }
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={SCR} />
      {items}
    </g>
  );
};

// ---------------------------------------------------------------- puerta, podio, cámara de prensa
export const Door: React.FC<{x: number; y: number; s?: number; open?: number; shake?: number}> = ({x, y, s = 1, open = 0, shake = 0}) => (
  <g transform={`translate(${x + shake} ${y}) scale(${s})`}>
    <rect x={-130} y={-480} width={260} height={480} fill="#0B0F1E" stroke={INK} strokeWidth={12} />
    {open > 0 && <rect x={-120} y={-470} width={240} height={470} fill="#F5F0D0" opacity={0.85} />}
    <g transform={`translate(-120 0) scale(${1 - 0.85 * open} 1)`}>
      <rect x={0} y={-470} width={240} height={470} fill="#7A4A2A" stroke={INK} strokeWidth={10} />
      <rect x={30} y={-430} width={180} height={170} rx={6} fill="none" stroke="#5B3519" strokeWidth={8} />
      <rect x={30} y={-230} width={180} height={190} rx={6} fill="none" stroke="#5B3519" strokeWidth={8} />
      <circle cx={210} cy={-240} r={14} fill={YEL} stroke={INK} strokeWidth={5} />
    </g>
    <rect x={-150} y={-500} width={300} height={30} fill="#3A3226" stroke={INK} strokeWidth={8} />
  </g>
);
export const Podium: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-90, -50, -10, 30, 70, 100].map((mx, i) => (
      <g key={i}>
        <line x1={mx * 0.6} y1={-300} x2={mx} y2={-380 - (i % 3) * 18} stroke={INK} strokeWidth={7} />
        <rect x={mx - 14} y={-410 - (i % 3) * 18} width={28} height={44} rx={12} fill={[RED, YEL, '#2F7BFF', WHITE, INK, GREEN][i]} stroke={INK} strokeWidth={5} />
      </g>
    ))}
    <path d="M-170,-300 L170,-300 L140,0 L-140,0 Z" fill="#3A2A1C" {...ol} strokeWidth={11} />
    <rect x={-190} y={-320} width={380} height={30} rx={6} fill="#5A3E28" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-170} r={56} fill="#5A3E28" stroke={YEL} strokeWidth={8} />
    <path d="M0,-200 L12,-176 L38,-172 L18,-154 L24,-128 L0,-142 L-24,-128 L-18,-154 L-38,-172 L-12,-176 Z" fill={YEL} />
  </g>
);
export const PressCam: React.FC<{x: number; y: number; s?: number; flash?: number}> = ({x, y, s = 1, flash = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {flash > 0 && (
      <g opacity={flash}>
        <circle cx={40} cy={-70} r={160} fill={WHITE} opacity={0.5} />
        {Array.from({length: 8}).map((_, i) => (
          <line key={i} x1={40} y1={-70} x2={40 + 150 * Math.cos(i * 0.785)} y2={-70 + 150 * Math.sin(i * 0.785)} stroke={WHITE} strokeWidth={10} strokeLinecap="round" />
        ))}
      </g>
    )}
    <rect x={-60} y={-50} width={120} height={80} rx={12} fill={INK} />
    <circle cx={0} cy={-10} r={26} fill="#3A4A6A" stroke={WHITE} strokeWidth={6} />
    <rect x={20} y={-86} width={44} height={32} rx={4} fill={flash > 0 ? WHITE : '#DDD'} stroke={INK} strokeWidth={5} />
  </g>
);

// ---------------------------------------------------------------- avión, sello NO, escudo, contrato
export const Plane: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-40,-20 L-120,-130 L-70,-130 L40,-20 Z" fill="#C8CDD8" {...ol} strokeWidth={8} />
    <path d="M-40,20 L-120,130 L-70,130 L40,20 Z" fill="#C8CDD8" {...ol} strokeWidth={8} />
    <path d="M-170,-22 L120,-22 Q180,-18 190,0 Q180,18 120,22 L-170,22 Q-190,0 -170,-22 Z" fill={WHITE} {...ol} strokeWidth={9} />
    <path d="M-170,-20 L-200,-70 L-160,-70 L-130,-20 Z M-170,20 L-200,70 L-160,70 L-130,20 Z" fill={YEL} {...ol} strokeWidth={7} />
    {[-80, -40, 0, 40, 80].map((wx) => (
      <circle key={wx} cx={wx} cy={-4} r={7} fill="#7EC8F0" stroke={INK} strokeWidth={3} />
    ))}
  </g>
);
export const StampNO: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = -12, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-230} y={-130} width={460} height={260} rx={30} fill="none" stroke={RED} strokeWidth={26} />
    <rect x={-200} y={-100} width={400} height={200} rx={18} fill="none" stroke={RED} strokeWidth={8} />
    <text x={0} y={70} textAnchor="middle" fontFamily="Club" fontSize={200} fill={RED}>
      NO
    </text>
  </g>
);
export const Shield: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <circle r={240} fill={YEL} opacity={0.25 * glow} />}
    <path d="M0,-170 L140,-120 Q150,60 0,170 Q-150,60 -140,-120 Z" fill={YEL} {...ol} strokeWidth={14} />
    <path d="M0,-130 L105,-92 Q112,44 0,128 Q-112,44 -105,-92 Z" fill="none" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-20} r={30} fill={INK} />
    <path d="M-16,0 L16,0 L24,70 L-24,70 Z" fill={INK} />
  </g>
);
export const Contract: React.FC<{x: number; y: number; s?: number; rot?: number; sign?: number; sign2?: number}> = ({x, y, s = 1, rot = 0, sign = 0, sign2 = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-190} y={-250} width={380} height={500} rx={8} fill={WHITE} {...ol} strokeWidth={10} />
    <rect x={-150} y={-210} width={300} height={34} rx={6} fill={YEL} stroke={INK} strokeWidth={5} />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={-150} y={-150 + i * 30} width={i % 3 === 2 ? 180 : 300} height={10} rx={4} fill="#B8BDC8" />
    ))}
    <line x1={-160} y1={190} x2={-20} y2={190} stroke={INK} strokeWidth={5} />
    <line x1={20} y1={190} x2={160} y2={190} stroke={INK} strokeWidth={5} />
    <path d="M-150,180 q15,-50 30,-10 t25,-15 t25,10 t30,-20 t20,15" pathLength={1} strokeDasharray={`${sign} 2`} fill="none" stroke="#1E40AF" strokeWidth={7} strokeLinecap="round" />
    <path d="M30,180 q10,-40 30,-5 t30,-20 t30,15 t30,-10" pathLength={1} strokeDasharray={`${sign2} 2`} fill="none" stroke="#1E40AF" strokeWidth={7} strokeLinecap="round" />
  </g>
);
export const Tower: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-260,0 L-260,-1500 L0,-1700 L260,-1500 L260,0 Z" fill="#2E3A5C" {...ol} strokeWidth={12} />
    <path d="M0,-1700 L0,0" stroke="#22304F" strokeWidth={10} />
    {Array.from({length: 40}).map((_, i) => (
      <g key={i}>
        <rect x={-230} y={-1460 + i * 36} width={210} height={20} fill={rand(i, 3) < 0.6 ? '#7EC8F0' : '#4A6A9A'} opacity={0.85} />
        <rect x={20} y={-1460 + i * 36} width={210} height={20} fill={rand(i, 4) < 0.6 ? '#7EC8F0' : '#4A6A9A'} opacity={0.75} />
      </g>
    ))}
    <rect x={-300} y={-20} width={600} height={40} fill="#C8CDD8" {...ol} strokeWidth={9} />
    <rect x={-60} y={-180} width={120} height={160} fill="#7EC8F0" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-1560} r={40} fill={YEL} stroke={INK} strokeWidth={8} />
  </g>
);
export const Calendar: React.FC<{x: number; y: number; s?: number; mark?: number; tint?: string}> = ({x, y, s = 1, mark = -1, tint = RED}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-170} width={340} height={340} rx={16} fill={WHITE} {...ol} strokeWidth={10} />
    <rect x={-170} y={-170} width={340} height={80} rx={16} fill={tint} {...ol} strokeWidth={10} />
    {[-110, 110].map((cx) => (
      <rect key={cx} x={cx - 10} y={-196} width={20} height={50} rx={8} fill={INK} />
    ))}
    {Array.from({length: 20}).map((_, i) => (
      <rect key={i} x={-140 + (i % 5) * 58} y={-70 + Math.floor(i / 5) * 56} width={40} height={36} rx={6} fill={i === mark ? YEL : '#E3E6EC'} stroke={i === mark ? INK : 'none'} strokeWidth={5} />
    ))}
  </g>
);
export const Bills: React.FC<{x: number; y: number; s?: number; n?: number}> = ({x, y, s = 1, n = 5}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${(rand(i, 3) - 0.5) * 20} ${-i * 22})`}>
        <rect x={-150} y={-40} width={300} height={80} rx={8} fill="#7BC47F" {...ol} strokeWidth={8} />
        <rect x={-130} y={-26} width={260} height={52} rx={6} fill="none" stroke="#3E7D44" strokeWidth={5} />
        <circle cx={0} cy={0} r={22} fill="#A6DCA8" stroke="#3E7D44" strokeWidth={5} />
      </g>
    ))}
    <rect x={-20} y={-n * 22 - 30} width={40} height={n * 22 + 70} fill={YEL} stroke={INK} strokeWidth={6} />
  </g>
);
export const Cuffs: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round">
    <circle cx={-70} cy={0} r={56} stroke={INK} strokeWidth={30} />
    <circle cx={-70} cy={0} r={56} stroke="#C8CDD8" strokeWidth={16} />
    <circle cx={70} cy={0} r={56} stroke={INK} strokeWidth={30} />
    <circle cx={70} cy={0} r={56} stroke="#C8CDD8" strokeWidth={16} />
    <path d="M-14,0 L14,0" stroke={INK} strokeWidth={14} />
  </g>
);
export const Bulb: React.FC<{x: number; y: number; s?: number; on?: number; f?: number}> = ({x, y, s = 1, on = 1, f = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 &&
      Array.from({length: 8}).map((_, i) => (
        <line
          key={i}
          x1={Math.cos(i * 0.785) * 110}
          y1={-30 + Math.sin(i * 0.785) * 110}
          x2={Math.cos(i * 0.785) * (140 + 10 * Math.sin(f * 0.3))}
          y2={-30 + Math.sin(i * 0.785) * (140 + 10 * Math.sin(f * 0.3))}
          stroke={YEL}
          strokeWidth={12}
          strokeLinecap="round"
          opacity={on}
        />
      ))}
    <path d="M-80,-40 Q-80,-120 0,-120 Q80,-120 80,-40 Q80,10 40,40 L40,70 L-40,70 L-40,40 Q-80,10 -80,-40 Z" fill={on > 0.5 ? YEL2 : WHITE} {...ol} strokeWidth={10} />
    <rect x={-40} y={70} width={80} height={40} rx={6} fill="#B8BDC8" stroke={INK} strokeWidth={8} />
    <path d="M-20,40 L-10,-20 L10,-20 L20,40" fill="none" stroke={INK} strokeWidth={5} />
  </g>
);
export const Bubble: React.FC<{x: number; y: number; s?: number; f: number}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150,-90 Q-150,-130 -110,-130 L110,-130 Q150,-130 150,-90 L150,40 Q150,80 110,80 L-30,80 L-90,140 L-80,80 L-110,80 Q-150,80 -150,40 Z" fill={WHITE} {...ol} strokeWidth={12} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-60 + i * 60} cy={-25 - 10 * Math.max(0, Math.sin(f * 0.3 - i * 0.9))} r={18} fill={INK} />
    ))}
  </g>
);
export const FollowBtn: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={70} fill={YEL2} stroke={INK} strokeWidth={12} />
    <path d="M0,-34 L0,34 M-34,0 L34,0" stroke={INK} strokeWidth={16} strokeLinecap="round" />
  </g>
);
export const Logo: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = -3}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <rect x={-450} y={-95} width={900} height={190} rx={34} fill={INK} />
    <rect x={-438} y={-83} width={876} height={166} rx={26} fill="none" stroke={YEL} strokeWidth={6} />
    <text x={0} y={32} textAnchor="middle" fontFamily="Club" fontSize={88} fill={YEL} textLength={800} lengthAdjust="spacingAndGlyphs">
      EL CLUB DEL DATO
    </text>
  </g>
);

// escritorio simple
export const Desk: React.FC<{x: number; y: number; w: number; color?: string}> = ({x, y, w, color = '#5B4030'}) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={34} rx={6} fill={color} {...ol} strokeWidth={10} />
    <rect x={x - w / 2 + 30} y={y + 34} width={26} height={400} fill={color} {...ol} strokeWidth={8} />
    <rect x={x + w / 2 - 56} y={y + 34} width={26} height={400} fill={color} {...ol} strokeWidth={8} />
  </g>
);

// silla de oficina vista de atrás
export const ChairBack: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-12} y={0} width={24} height={110} fill={INK} />
    <path d="M-110,110 L110,110 M0,110 L0,140" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <rect x={-120} y={-230} width={240} height={250} rx={40} fill="#3A3F4B" {...ol} strokeWidth={11} />
  </g>
);

export const Sparkle: React.FC<{x: number; y: number; s?: number; o?: number; color?: string}> = ({x, y, s = 1, o = 1, color = YEL}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,-40 Q6,-6 40,0 Q6,6 0,40 Q-6,6 -40,0 Q-6,-6 0,-40 Z" fill={color} stroke={INK} strokeWidth={5} opacity={o} />
);
