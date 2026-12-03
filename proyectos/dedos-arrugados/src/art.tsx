// Dibujos propios de este short (todo caricatura de trazo grueso: blanco + contorno negro, amarillo de marca, celestes).
import React from 'react';
import {clamp, lerp, rand} from './cam';
import {INK, WHITE, YEL, YEL2, SKY, SW} from './draw';

export const WATER = '#7FD0FF';
export const WATER2 = '#3FA9F5';
export const RED = '#E63B2E';
export const VESSEL = '#E8505B';
export const TISSUE = '#FFD9D2';
export const PINK = '#FF9FB0';
export const SEPIA_BG = '#E9D8B4';

const d2r = (a: number) => (a * Math.PI) / 180;

// ---------------------------------------------------------------- arrugas de un dedo (líneas onduladas cerca de la punta)
const Wrinkles: React.FC<{w: number; len: number; amt: number; seed: number; sw?: number}> = ({w, len, amt, seed, sw = 5}) => {
  if (amt <= 0.01) return null;
  const n = 6;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const y = -len + w * 0.42 + i * (len * 0.5) / n + (rand(i, seed) - 0.5) * 6;
    const half = (w / 2 - 7) * (0.55 + 0.45 * Math.min(1, i / 2));
    const a = 5 + 4 * rand(i, seed + 1);
    out.push(
      <path
        key={i}
        d={`M${-half},${y} Q${-half / 2},${y - a} 0,${y} T${half},${y}`}
        fill="none"
        stroke={INK}
        strokeWidth={sw}
        strokeLinecap="round"
        opacity={clamp(amt * 1.6 - i * 0.12)}
      />,
    );
  }
  return <g>{out}</g>;
};

// ---------------------------------------------------------------- mano abierta (palma de frente), dedos hacia arriba
// wr: arrugas 0..1 · smooth: índice del dedo sin arrugas (0 = índice ... 3 = meñique) · arm: largo del antebrazo
export type HandProps = {x: number; y: number; s?: number; rot?: number; wr?: number; smooth?: number; arm?: number; wiggle?: number; f?: number; mark?: number};
const FING = [
  {x: -78, len: 150, a: -9},
  {x: -26, len: 172, a: -3},
  {x: 26, len: 162, a: 3},
  {x: 78, len: 122, a: 10},
];
export const fingerTip = (i: number, h: HandProps) => {
  // punta del dedo i en coordenadas del mundo (sin wiggle)
  const s = h.s ?? 1;
  const F = FING[i];
  const t = d2r(F.a);
  const lx = F.x + Math.sin(t) * (F.len - 20);
  const ly = -88 - Math.cos(t) * (F.len - 20);
  const r = d2r(h.rot ?? 0);
  return {x: h.x + s * (lx * Math.cos(r) - ly * Math.sin(r)), y: h.y + s * (lx * Math.sin(r) + ly * Math.cos(r))};
};
export const Hand: React.FC<HandProps> = ({x, y, s = 1, rot = 0, wr = 0, smooth = -1, arm = 360, wiggle = 0, f = 0, mark = 0}) => {
  const fingers = FING.map((F, i) => ({...F, a: F.a + wiggle * Math.sin(f * 0.18 + i * 1.3) * 4}));
  const shapes = (fill: string, stroke?: number) => (
    <g fill={fill} stroke={stroke ? INK : 'none'} strokeWidth={stroke} strokeLinejoin="round">
      <rect x={-70} y={60} width={140} height={arm} rx={40} />
      <path d="M-118,-20 Q-150,-70 -120,-118 Q-96,-140 -78,-108 L-62,-20 Z" transform="rotate(-6 -100 -20)" />
      {fingers.map((F, i) => (
        <rect key={i} x={F.x - 25} y={-88 - F.len} width={50} height={F.len + 40} rx={25} transform={`rotate(${F.a} ${F.x} -88)`} />
      ))}
      <rect x={-110} y={-110} width={220} height={210} rx={70} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {shapes(INK, SW * 2)}
      {shapes(WHITE)}
      {/* separación de los dedos y línea del pulgar */}
      {fingers.slice(0, 3).map((F, i) => (
        <path key={i} d={`M${F.x + 26},-98 L${F.x + 26},-60`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      ))}
      <path d="M-70,-40 Q-60,20 -20,40" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {fingers.map((F, i) => (
        <g key={i} transform={`rotate(${F.a} ${F.x} -88) translate(${F.x} -88)`}>
          <Wrinkles w={50} len={F.len} amt={i === smooth ? 0 : wr} seed={i * 7 + 3} />
          {i === smooth && mark > 0 && (
            <ellipse cx={0} cy={-F.len / 2 + 10} rx={44 + 6 * Math.sin(f * 0.3)} ry={F.len / 2 + 34} fill="none" stroke={YEL} strokeWidth={12} opacity={mark} />
          )}
        </g>
      ))}
      {/* pulgar con arrugas también */}
      <g transform="rotate(-36 -100 -40) translate(-100 -40)">
        <Wrinkles w={46} len={110} amt={smooth === 4 ? 0 : wr * 0.9} seed={41} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- gotas
export const Drop: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0,-26 C10,-10 18,0 18,10 C18,22 9,30 0,30 C-9,30 -18,22 -18,10 C-18,0 -10,-10 0,-26 Z"
    fill={WATER}
    stroke={INK}
    strokeWidth={5}
    opacity={o}
  />
);

// ---------------------------------------------------------------- bañera (de costado, recortada) con agua y burbujas
export const Tub: React.FC<{f: number; y?: number}> = ({f, y = 1250}) => {
  const bub: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const bx = 60 + rand(i, 11) * 960;
    const by = y - 10 - rand(i, 12) * 60;
    const r = 18 + rand(i, 13) * 34;
    bub.push(<circle key={i} cx={bx + 6 * Math.sin(f * 0.05 + i)} cy={by} r={r} fill={WHITE} stroke={INK} strokeWidth={6} />);
  }
  const wave = (yy: number, amp: number, ph: number) => {
    let d = `M-300,${yy}`;
    for (let xx = -300; xx <= 1400; xx += 40) d += ` L${xx},${yy + amp * Math.sin(xx * 0.012 + f * 0.08 + ph)}`;
    return d + ` L1400,${yy + 900} L-300,${yy + 900} Z`;
  };
  return (
    <g>
      <path d={wave(y, 10, 0)} fill={WATER} stroke={INK} strokeWidth={10} />
      <path d={wave(y + 70, 6, 2)} fill={WATER2} opacity={0.35} />
      {bub}
      {/* borde de la bañera adelante */}
      <rect x={-300} y={y + 230} width={1700} height={700} fill={WHITE} stroke={INK} strokeWidth={12} />
      <rect x={-300} y={y + 230} width={1700} height={46} fill={WHITE} stroke={INK} strokeWidth={10} />
    </g>
  );
};

// azulejos del baño
export const Tiles: React.FC<{y0?: number; y1?: number}> = ({y0 = -600, y1 = 2600}) => {
  const l: React.ReactNode[] = [];
  for (let x = -600; x < 1700; x += 160) l.push(<line key={'x' + x} x1={x} y1={y0} x2={x} y2={y1} stroke={WHITE} strokeWidth={8} />);
  for (let y = y0; y < y1; y += 160) l.push(<line key={'y' + y} x1={-600} y1={y} x2={1700} y2={y} stroke={WHITE} strokeWidth={8} />);
  return (
    <g>
      <rect x={-600} y={y0} width={2300} height={y1 - y0} fill={SKY} />
      {l}
    </g>
  );
};

// ---------------------------------------------------------------- cerebro pícaro con control remoto
export const Brain: React.FC<{x: number; y: number; s?: number; f: number; press?: number; blink?: boolean}> = ({x, y, s = 1, f, press = 0, blink}) => {
  const lobes = 'M-200,40 Q-250,-40 -190,-110 Q-170,-200 -70,-200 Q-20,-250 50,-210 Q150,-230 190,-140 Q260,-80 220,10 Q240,90 160,120 Q100,170 0,140 Q-100,170 -160,120 Q-230,100 -200,40 Z';
  const folds = [
    'M-150,-90 Q-110,-130 -70,-100 Q-40,-70 -80,-40',
    'M-20,-170 Q10,-120 -20,-80',
    'M60,-160 Q110,-150 100,-100 Q90,-60 140,-50',
    'M150,40 Q110,20 120,-10',
    'M-170,30 Q-130,10 -120,60',
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${3 * Math.sin(f * 0.08)})`}>
      {/* bracito con control remoto */}
      <path d="M150,90 Q230,120 250,190" fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
      <g transform={`translate(262 220) rotate(${-18 + 6 * press})`}>
        <rect x={-42} y={-80} width={84} height={170} rx={18} fill={INK} />
        <circle cx={0} cy={-38} r={22 - 4 * press} fill={YEL} stroke={WHITE} strokeWidth={4} />
        <circle cx={-18} cy={14} r={9} fill={WHITE} />
        <circle cx={18} cy={14} r={9} fill={WHITE} />
        <circle cx={-18} cy={46} r={9} fill={WHITE} />
        <circle cx={18} cy={46} r={9} fill={WHITE} />
      </g>
      <path d="M-150,100 Q-220,150 -230,230" fill="none" stroke={INK} strokeWidth={SW} strokeLinecap="round" />
      <path d={lobes} fill={PINK} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {folds.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      ))}
      {/* cara pícara */}
      <g transform="translate(10 0)">
        {blink ? (
          <path d="M-62,-6 Q-44,4 -26,-6" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
        ) : (
          <circle cx={-44} cy={-6} r={13} fill={INK} />
        )}
        <path d="M26,-4 Q44,6 62,-4" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M-70,-40 L-22,-30" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M22,-34 L70,-48" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M-40,40 Q10,80 60,30" fill={INK} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- lupa
export const Loupe: React.FC<{x: number; y: number; s?: number; rot?: number; glint?: number; children?: React.ReactNode}> = ({x, y, s = 1, rot = 0, glint = 0, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-20} y={96} width={40} height={170} rx={16} fill={INK} />
    <rect x={-12} y={110} width={24} height={140} rx={10} fill={YEL} />
    <circle r={110} fill={SKY} stroke={INK} strokeWidth={22} />
    {children}
    <path d={`M-60,-50 Q-40,-80 -4,-86`} stroke={WHITE} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.6 + 0.4 * glint} />
  </g>
);

// ---------------------------------------------------------------- cruz roja de «falso»
export const Cross: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-6)`}>
    <path d="M-260,-260 L260,260 M260,-260 L-260,260" stroke={INK} strokeWidth={130} strokeLinecap="round" />
    <path d="M-260,-260 L260,260 M260,-260 L-260,260" stroke={RED} strokeWidth={90} strokeLinecap="round" />
  </g>
);

// ---------------------------------------------------------------- un dedo solo, de cerca (para la esponja); puff 0..1
export const BigFinger: React.FC<{x: number; y: number; s?: number; puff: number; f: number}> = ({x, y, s = 1, puff, f}) => {
  const wob = puff * 0.05 * Math.sin(f * 0.5);
  const sx = 1 + puff * 0.85 + wob;
  const sy = 1 + puff * 0.12 - wob;
  const fill = puff < 0.02 ? WHITE : `rgb(${Math.round(lerp(255, 255, puff))},${Math.round(lerp(255, 226, puff))},${Math.round(lerp(255, 110, puff))})`;
  const pores: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const px = (rand(i, 21) - 0.5) * 200;
    const py = -60 - rand(i, 22) * 620;
    const r = 8 + rand(i, 23) * 16;
    pores.push(<ellipse key={i} cx={px} cy={py} rx={r} ry={r * 0.8} fill="#E2A83A" opacity={clamp(puff * 1.5 - 0.2)} />);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`scale(${sx} ${sy})`}>
        <rect x={-130} y={-760} width={260} height={1300} rx={130} fill={fill} stroke={INK} strokeWidth={SW * 1.6 / sx} />
        <path d="M-60,-560 Q0,-610 60,-560 L60,-470 Q0,-450 -60,-470 Z" fill={WHITE} stroke={INK} strokeWidth={8 / sx} opacity={1 - clamp(puff * 2)} />
        <path d="M-90,-90 Q0,-60 90,-90 M-80,-40 Q0,-10 80,-40" fill="none" stroke={INK} strokeWidth={7 / sx} strokeLinecap="round" />
        {pores}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- stickman con bigote y espejo de médico (años 30)
export const DoctorExtras: React.FC<{x: number; y: number; s: number; tilt?: number}> = ({x, y, s, tilt = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt} 0 -256) translate(0 -296)`}>
    <path d="M-34,18 Q-22,4 -6,12 Q0,6 6,12 Q22,4 34,18 Q24,30 8,24 Q0,32 -8,24 Q-24,30 -34,18 Z" fill={INK} />
    <path d="M-52,-24 Q0,-44 52,-24" fill="none" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-36} r={20} fill={WHITE} stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-36} r={7} fill={INK} />
  </g>
);

// ---------------------------------------------------------------- cablecito (nervio) desenchufado
export const Plug: React.FC<{x: number; y: number; s?: number; gap: number; f: number; rot?: number}> = ({x, y, s = 1, gap, f, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {/* enchufe macho (del lado del brazo) */}
    <g transform={`translate(${-gap / 2} 0)`}>
      <rect x={-70} y={-30} width={70} height={60} rx={12} fill={YEL} stroke={INK} strokeWidth={8} />
      <path d="M0,-14 L34,-14 M0,14 L34,14" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    </g>
    {/* toma (del lado del dedo) */}
    <g transform={`translate(${gap / 2} 0)`}>
      <rect x={0} y={-34} width={64} height={68} rx={12} fill={WHITE} stroke={INK} strokeWidth={8} />
      <circle cx={22} cy={-14} r={6} fill={INK} />
      <circle cx={22} cy={14} r={6} fill={INK} />
    </g>
    {gap > 20 &&
      [0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${-8 + i * 8},${-50 - i * 6} l${8 - i * 3},-26`}
          stroke={INK}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.5 + 0.5 * Math.sin(f * 0.6 + i)}
        />
      ))}
  </g>
);

// ---------------------------------------------------------------- corazón y pulmones (íconos de caricatura)
export const Heart: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => {
  const beat = 1 + 0.08 * Math.pow(Math.max(0, Math.sin(f * 0.35)), 8);
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s * beat})`}
      d="M0,40 C-60,0 -80,-30 -60,-60 C-40,-85 -10,-75 0,-50 C10,-75 40,-85 60,-60 C80,-30 60,0 0,40 Z"
      fill={RED}
      stroke={INK}
      strokeWidth={9}
      strokeLinejoin="round"
    />
  );
};
export const Lungs: React.FC<{x: number; y: number; s: number; f: number}> = ({x, y, s, f}) => {
  const br = 1 + 0.06 * Math.sin(f * 0.12);
  const lobe = 'M-12,-50 Q-60,-60 -78,0 Q-86,60 -40,70 Q-12,70 -12,30 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s * br} ${s})`}>
      <path d="M0,-90 L0,-40 M0,-40 L-20,-20 M0,-40 L20,-20" stroke={INK} strokeWidth={10} strokeLinecap="round" fill="none" />
      <path d={lobe} fill={PINK} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d={lobe} transform="scale(-1 1)" fill={PINK} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    </g>
  );
};

// ---------------------------------------------------------------- lluvia
export const Rain: React.FC<{f: number; x0: number; y0: number; w: number; h: number; n?: number; seed?: number; sw?: number; len?: number}> = ({
  f,
  x0,
  y0,
  w,
  h,
  n = 60,
  seed = 1,
  sw = 6,
  len = 60,
}) => {
  const l: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const sp = 38 + rand(i, seed) * 20;
    const yy = y0 + ((rand(i, seed + 1) * h + f * sp) % h);
    const xx = x0 + rand(i, seed + 2) * w - (yy - y0) * 0.25;
    l.push(<line key={i} x1={xx} y1={yy} x2={xx + len * 0.25} y2={yy - len} stroke={WATER2} strokeWidth={sw} strokeLinecap="round" opacity={0.8} />);
  }
  return <g>{l}</g>;
};

// ---------------------------------------------------------------- cubierta de costado con dibujo y rocío de agua
export const Tire: React.FC<{x: number; y: number; r: number; spin: number; f: number; spray?: number}> = ({x, y, r, spin, f, spray = 1}) => {
  const tread: React.ReactNode[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * 360 + spin;
    tread.push(<rect key={i} x={-r * 0.05} y={-r - 2} width={r * 0.1} height={r * 0.14} fill="#3a3a3a" transform={`rotate(${a})`} />);
  }
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const u = ((f * 0.07 + rand(i, 31)) % 1 + 1) % 1;
    const ang = d2r(200 + rand(i, 32) * 50);
    const dist = r * (0.15 + 1.1 * u);
    const dx = -Math.abs(Math.cos(ang)) * dist - r * 0.2;
    const dy = r - Math.sin(Math.PI * u) * r * 0.55 * (0.6 + rand(i, 33));
    drops.push(<Drop key={i} x={dx} y={dy} s={(r / 400) * (0.6 + 0.6 * rand(i, 34)) * (1 - u * 0.5)} o={spray * (1 - u)} />);
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      {drops}
      <circle r={r} fill={INK} />
      {tread}
      <circle r={r * 0.6} fill="#2a2a2a" stroke="#555" strokeWidth={r * 0.02} />
      <circle r={r * 0.42} fill={WHITE} stroke={INK} strokeWidth={r * 0.05} />
      <g transform={`rotate(${spin})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <rect key={a} x={-r * 0.05} y={-r * 0.4} width={r * 0.1} height={r * 0.3} rx={r * 0.04} fill={INK} transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r={r * 0.1} fill={YEL} stroke={INK} strokeWidth={r * 0.03} />
    </g>
  );
};

// ---------------------------------------------------------------- yema del dedo vista de abajo, con surcos por donde sale el agua
export const FingerPad: React.FC<{x: number; y: number; s?: number; f: number; flow?: number}> = ({x, y, s = 1, f, flow = 1}) => {
  const grooves: string[] = [];
  for (let i = 0; i < 7; i++) {
    const yy = -230 + i * 70;
    grooves.push(`M-190,${yy + 20} Q-95,${yy - 14} 0,${yy} T190,${yy + 20}`);
  }
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const g = i % 7;
    const yy = -230 + g * 70;
    const u = ((f * 0.05 + rand(i, 41)) % 1 + 1) % 1;
    const side = i < 7 ? -1 : 1;
    const xx = side * (20 + u * 300);
    drops.push(<Drop key={i} x={xx} y={yy + 6 * Math.sin(xx * 0.03)} s={0.55 + 0.3 * rand(i, 42)} o={flow * clamp((1 - u) * 2)} />);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx={230} ry={300} fill={WHITE} stroke={INK} strokeWidth={SW * 1.4} />
      <g fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round">
        {grooves.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <clipPath id="padclip">
        <ellipse rx={300} ry={310} />
      </clipPath>
      {drops}
    </g>
  );
};

// ---------------------------------------------------------------- recipiente con agua y bolitas
export const Bowl: React.FC<{x: number; y: number; n: number; s?: number; seed?: number}> = ({x, y, n, s = 1, seed = 0}) => {
  const cols = [YEL, '#FF6B6B', '#3FA9F5', '#8EDB6A', '#B57BFF'];
  const balls: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const bx = ((i % 5) - 2) * 34 + (rand(i, seed) - 0.5) * 8;
    const by = 40 - Math.floor(i / 5) * 30;
    balls.push(<circle key={i} cx={bx} cy={by} r={17} fill={cols[i % 5]} stroke={INK} strokeWidth={5} />);
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-120,0 L120,0 Q110,90 0,90 Q-110,90 -120,0 Z" fill={WATER} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {balls}
      <path d="M-130,0 L130,0" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};
export const Ball: React.FC<{x: number; y: number; c?: number}> = ({x, y, c = 0}) => (
  <circle cx={x} cy={y} r={17} fill={[YEL, '#FF6B6B', '#3FA9F5', '#8EDB6A', '#B57BFF'][c % 5]} stroke={INK} strokeWidth={5} />
);

// ---------------------------------------------------------------- cronómetro
export const Stopwatch: React.FC<{x: number; y: number; r: number; a: number}> = ({x, y, r, a}) => {
  const ticks: React.ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * Math.PI * 2;
    ticks.push(
      <line key={i} x1={Math.sin(t) * r * 0.74} y1={-Math.cos(t) * r * 0.74} x2={Math.sin(t) * r * 0.88} y2={-Math.cos(t) * r * 0.88} stroke={INK} strokeWidth={i % 3 ? 7 : 12} strokeLinecap="round" />,
    );
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-r * 0.16} y={-r * 1.32} width={r * 0.32} height={r * 0.24} rx={8} fill={YEL} stroke={INK} strokeWidth={10} />
      <rect x={-r * 0.08} y={-r * 1.12} width={r * 0.16} height={r * 0.16} fill={INK} />
      <path d={`M${r * 0.6},${-r * 0.92} l${r * 0.16},${-r * 0.16}`} stroke={INK} strokeWidth={r * 0.14} strokeLinecap="round" />
      <circle r={r} fill={YEL} stroke={INK} strokeWidth={14} />
      <circle r={r * 0.86} fill={WHITE} stroke={INK} strokeWidth={8} />
      {ticks}
      <path d={`M0,0 L0,${-r * 0.7}`} stroke={RED} strokeWidth={10} strokeLinecap="round" transform={`rotate(${a})`} />
      <circle r={14} fill={INK} />
    </g>
  );
};

// ---------------------------------------------------------------- papel con un gráfico (sin texto)
export const Paper: React.FC<{x: number; y: number; rot?: number; s?: number; up?: boolean}> = ({x, y, rot = 0, s = 1, up = true}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-80} y={-105} width={160} height={210} fill={WHITE} stroke={INK} strokeWidth={8} />
    <path d="M-55,60 L-55,-70 M-55,60 L60,60" stroke={INK} strokeWidth={6} fill="none" />
    <path d={up ? 'M-50,40 L-15,10 L15,20 L55,-55' : 'M-50,10 L-15,14 L15,8 L55,12'} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// brazo simple de dos tramos (hombro -> mano) con el codo hacia un costado
export const Arm: React.FC<{sx: number; sy: number; hx: number; hy: number; bend?: number; sw?: number}> = ({sx, sy, hx, hy, bend = 1, sw = SW}) => {
  const mx = (sx + hx) / 2;
  const my = (sy + hy) / 2;
  const dx = hx - sx;
  const dy = hy - sy;
  const L = Math.hypot(dx, dy) || 1;
  const k = Math.max(0, 120 - L / 2) * 0.9 * bend;
  const ex = mx + (-dy / L) * k;
  const ey = my + (dx / L) * k;
  return <polyline points={`${sx},${sy} ${ex},${ey} ${hx},${hy}`} fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />;
};

export {YEL2};
