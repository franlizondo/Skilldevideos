// Piezas comunes del video de Malvinas: mapas, banderas, barcos, presentador y personajes. Tono sobrio (azul grisáceo).
import React from 'react';
import {rand} from './cam';
import {blinkAt, talkAt} from './common';
import {INK, Jersey, Pose, Stick, WHITE, YEL} from './draw';
import {Glow} from './kit';
import {AFRICA, EURASIA, NAM, SAM, UK, polyD} from './art';

export const SEA = '#4E6378';
export const SEA2 = '#3A4D61';
export const LANDC = '#D5DCE2';
export const LAND2 = '#B9C3CC';
export const SKY1 = '#8FA3B5';
export const SKY2 = '#C9D3DC';
export const STEEL = '#6F7B86';
export const RUST = '#8A5A44';
export const CEL = '#75AADB';
export const UKB = '#1F3A73';
export const UKR = '#C8102E';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (u: number) => {
  const x = clamp(u);
  return x * x * (3 - 2 * x);
};
export const easeBack = (u: number, k = 2.2) => {
  const x = clamp(u) - 1;
  return 1 + (k + 1) * x * x * x + k * x * x;
};
export const pose = (p: Partial<Pose>): Pose => ({la: [12, 8], ra: [12, 8], ll: [6, 0], rl: [6, 0], ...p});

// ---------------------------------------------------------------- personajes
// presentador: científico con guardapolvo y anteojos, serio y sereno
export const Doc: React.FC<{x: number; y: number; s: number; g: number; t: number; face?: 'normal' | 'think' | 'smile'; pose?: Pose; flip?: boolean; talk?: boolean}> = ({
  x,
  y,
  s,
  g,
  t,
  face = 'normal',
  pose: ps,
  flip,
  talk = true,
}) => <Stick x={x} y={y} s={s} coat glasses face={face} pose={ps} flip={flip} blink={blinkAt(t, 5)} talk={talk ? talkAt(g) * 0.5 : 0} />;

export const J_MIL: Jersey = {c1: '#5C6B4A', shorts: '#4B5A3C'};
export const J_WORK: Jersey = {c1: '#7D8C99', shorts: '#4A5560'};
export const J_GRAY: Jersey = {c1: '#9AA6B1', shorts: '#55606B'};
export const J_SUIT: Jersey = {c1: '#3A4552', shorts: '#2A323C'};
export const J_SAIL: Jersey = {c1: '#2F4B6E', shorts: '#26364A'};

export const Guy: React.FC<{x: number; y: number; s?: number; j?: Jersey; pose?: Pose; face?: 'normal' | 'think' | 'smile' | 'wow'; t?: number; hat?: 'mil' | 'hard' | 'pirate' | 'bandana'; flip?: boolean; seed?: number}> = ({
  x,
  y,
  s = 1,
  j = J_GRAY,
  pose: ps,
  face = 'normal',
  t = 0,
  hat,
  flip,
  seed = 1,
}) => <Stick x={x} y={y} s={s} jersey={j} pose={ps} face={face} blink={blinkAt(t, seed * 7)} hat={hat} flip={flip} />;

// ---------------------------------------------------------------- banderas
export const FlagCloth: React.FC<{kind: 'ar' | 'uk' | 'black'; w: number; h: number; t: number; wave?: number}> = ({kind, w, h, t, wave = 1}) => {
  const id = `fl${kind}${w}${h}`;
  const n = 8;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = (w * i) / n;
    const dy = wave * 8 * Math.sin(t * 0.18 - i * 0.9) * (i / n);
    top.push(`${x},${dy}`);
    bot.unshift(`${x},${h + dy}`);
  }
  const d = `M${top.join(' L')} L${bot.join(' L')} Z`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {kind === 'black' ? (
          <g>
            <rect x={-20} y={-30} width={w + 40} height={h + 60} fill="#111111" />
            <circle cx={w / 2} cy={h * 0.4} r={h * 0.2} fill={WHITE} />
            <rect x={w / 2 - h * 0.12} y={h * 0.5} width={h * 0.24} height={h * 0.12} fill={WHITE} />
            <circle cx={w / 2 - h * 0.08} cy={h * 0.38} r={h * 0.05} fill="#111111" />
            <circle cx={w / 2 + h * 0.08} cy={h * 0.38} r={h * 0.05} fill="#111111" />
            <path d={`M${w / 2 - h * 0.35},${h * 0.62} L${w / 2 + h * 0.35},${h * 0.9} M${w / 2 + h * 0.35},${h * 0.62} L${w / 2 - h * 0.35},${h * 0.9}`} stroke={WHITE} strokeWidth={h * 0.08} strokeLinecap="round" />
          </g>
        ) : kind === 'ar' ? (
          <g>
            <rect x={-20} y={-30} width={w + 40} height={h + 60} fill={WHITE} />
            <rect x={-20} y={-30} width={w + 40} height={h / 3 + 30} fill={CEL} />
            <rect x={-20} y={(2 * h) / 3} width={w + 40} height={h / 3 + 30} fill={CEL} />
            <circle cx={w / 2} cy={h / 2 + 4 * Math.sin(t * 0.18 - 4)} r={h * 0.09} fill="#F2B632" />
          </g>
        ) : (
          <g>
            <rect x={-20} y={-30} width={w + 40} height={h + 60} fill={UKB} />
            <path d={`M0,0 L${w},${h} M${w},0 L0,${h}`} stroke={WHITE} strokeWidth={h * 0.2} />
            <path d={`M0,0 L${w},${h} M${w},0 L0,${h}`} stroke={UKR} strokeWidth={h * 0.07} />
            <path d={`M${w / 2},-30 L${w / 2},${h + 30} M-20,${h / 2} L${w + 20},${h / 2}`} stroke={WHITE} strokeWidth={h * 0.32} />
            <path d={`M${w / 2},-30 L${w / 2},${h + 30} M-20,${h / 2} L${w + 20},${h / 2}`} stroke={UKR} strokeWidth={h * 0.18} />
          </g>
        )}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};
// bandera en un mástil; up 0..1 = cuánto subió
export const Flag: React.FC<{x: number; y: number; s?: number; kind: 'ar' | 'uk' | 'black'; t: number; up?: number; pole?: number}> = ({x, y, s = 1, kind, t, up = 1, pole = 260}) => {
  const w = 130;
  const h = 86;
  const fy = -pole + (pole - h - 10) * (1 - up);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M0,0 L0,${-pole}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d={`M0,0 L0,${-pole}`} stroke={STEEL} strokeWidth={6} strokeLinecap="round" />
      <circle cx={0} cy={-pole - 6} r={9} fill={YEL} stroke={INK} strokeWidth={4} />
      <g transform={`translate(4 ${fy})`}>
        <FlagCloth kind={kind} w={w} h={h} t={t} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- mapa del Atlántico Sur (proyección propia)
export const PS = (lon: number, lat: number): [number, number] => [(lon + 76) * 23.5, (-18 - lat) * 39];
type LL = [number, number][];
const CONE: LL = [
  [-40, -10], [-41, -22], [-48, -26], [-49, -29], [-51, -31], [-53, -33.7], [-55, -34.9], [-57, -34.4], [-58.4, -34.5], [-57.4, -35.8], [-56.7, -36.6],
  [-57.6, -38.2], [-62, -38.8], [-62.3, -40.5], [-65, -41], [-64.5, -42.4], [-63.6, -42.8], [-65, -43.6], [-65.5, -45], [-67.5, -46], [-66, -47.5],
  [-67.8, -49.5], [-69, -50.5], [-68.4, -52.3], [-71, -53.6], [-73.5, -52.6], [-75, -50], [-74.5, -47], [-74, -44], [-73.6, -41], [-73.5, -37],
  [-71.6, -33], [-71.4, -28], [-70.5, -23], [-72, -10], [-60, -5],
];
const FUEGO: LL = [[-68.6, -52.6], [-66.2, -54.6], [-68, -55.1], [-70.5, -55.2], [-72.5, -54.3], [-71, -53.9], [-69.5, -53.4]];
export const MALV_W: LL = [[-61.4, -51.3], [-60.2, -51.15], [-59.55, -51.6], [-59.9, -52.25], [-61.0, -52.05]];
export const MALV_E: LL = [[-59.35, -51.35], [-58.1, -51.25], [-57.7, -51.6], [-58.3, -52.15], [-59.25, -52.3], [-59.55, -51.85]];
export const GEORG: LL = [[-38.2, -53.95], [-36.4, -54.05], [-35.7, -54.75], [-36.6, -54.55], [-37.9, -54.3]];
export const ISL = PS(-59.1, -51.75);
export const SGE = PS(-36.8, -54.3);
export const BAI = PS(-58.4, -34.6);
export const SouthMap: React.FC<{t: number; id?: string}> = ({t}) => (
  <g>
    <rect x={-600} y={-600} width={2280} height={3120} fill={SEA} />
    {Array.from({length: 18}).map((_, i) => (
      <line key={`h${i}`} x1={-600} y1={-200 + i * 160} x2={1680} y2={-200 + i * 160} stroke={WHITE} strokeWidth={2} opacity={0.08} />
    ))}
    {Array.from({length: 14}).map((_, i) => (
      <line key={`v${i}`} x1={-200 + i * 160} y1={-600} x2={-200 + i * 160} y2={2520} stroke={WHITE} strokeWidth={2} opacity={0.08} />
    ))}
    {/* olas suaves */}
    {Array.from({length: 22}).map((_, i) => {
      const x = rand(i, 1) * 1200;
      const y = 200 + rand(i, 2) * 1700;
      return <path key={`w${i}`} d={`M${x},${y} q14,-10 28,0 q14,10 28,0`} stroke={WHITE} strokeWidth={4} fill="none" opacity={0.12 + 0.08 * Math.sin(t * 0.05 + i)} />;
    })}
    <path d={polyD(CONE, PS)} fill={LANDC} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={polyD(FUEGO, PS)} fill={LANDC} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d={polyD(MALV_W, PS)} fill={LANDC} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={polyD(MALV_E, PS)} fill={LANDC} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={polyD(GEORG, PS)} fill={LANDC} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
// punto que parpadea sobre un lugar
export const Blip: React.FC<{x: number; y: number; t: number; o?: number; s?: number}> = ({x, y, t, o = 1, s = 1}) => {
  const u = ((t * 0.03) % 1 + 1) % 1;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={20 + 60 * u} fill="none" stroke={YEL} strokeWidth={6} opacity={1 - u} />
      <circle r={16} fill={YEL} stroke={INK} strokeWidth={5} />
    </g>
  );
};

// ---------------------------------------------------------------- mapa del mundo (Atlántico) para la flota
export const PW = (lon: number, lat: number): [number, number] => [540 + (lon + 25) * 9.5, 880 - lat * 10.5];
export const AtlMap: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-600} y={-600} width={2280} height={3120} fill={SEA} />
    {Array.from({length: 18}).map((_, i) => (
      <line key={`h${i}`} x1={-600} y1={-200 + i * 160} x2={1680} y2={-200 + i * 160} stroke={WHITE} strokeWidth={2} opacity={0.08} />
    ))}
    {[NAM, SAM, EURASIA, AFRICA, UK].map((pts, i) => (
      <path key={i} d={polyD(pts, PW)} fill={LANDC} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ))}
    <path d={polyD(FUEGO, PW)} fill={LANDC} stroke={INK} strokeWidth={4} />
    <path d={polyD(MALV_E, PW)} fill={LANDC} stroke={INK} strokeWidth={4} />
    {Array.from({length: 16}).map((_, i) => {
      const x = rand(i, 1) * 1100;
      const y = rand(i, 2) * 1900;
      return <path key={`w${i}`} d={`M${x},${y} q14,-10 28,0 q14,10 28,0`} stroke={WHITE} strokeWidth={4} fill="none" opacity={0.1 + 0.06 * Math.sin(t * 0.05 + i)} />;
    })}
  </g>
);
export const LON = PW(-0.1, 51.5);
export const ISLW = PW(-59, -51.7);
export const BAW = PW(-58.4, -34.6);

// flecha que se dibuja sobre un camino
export const Arrow: React.FC<{d: string; p: number; c?: string; w?: number; head?: [number, number, number]}> = ({d, p, c = YEL, w = 14, head}) =>
  p > 0 ? (
    <g>
      <path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke={INK} strokeWidth={w + 10} fill="none" strokeLinecap="round" />
      <path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" />
      {head && p >= 0.98 && (
        <g transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]})`}>
          <path d="M0,0 L-44,-26 L-44,26 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      )}
    </g>
  ) : null;

// ---------------------------------------------------------------- barcos
export const SailShip: React.FC<{x: number; y: number; s?: number; t: number; flag?: 'ar' | 'uk' | 'black'; flip?: boolean; hull?: string; sail?: string}> = ({x, y, s = 1, t, flag, flip, hull = '#5A4636', sail = '#EDE6D6'}) => (
  <g transform={`translate(${x} ${y + 6 * Math.sin(t * 0.1)}) scale(${flip ? -s : s} ${s}) rotate(${2 * Math.sin(t * 0.08)})`}>
    <path d="M-220,-40 L220,-40 L180,40 L-170,40 Z" fill={hull} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-200,-14 L200,-14" stroke="#3C2E24" strokeWidth={8} />
    {[-90, 30, 130].map((mx, i) => (
      <g key={i}>
        <path d={`M${mx},-40 L${mx},${-330 + i * 30}`} stroke={INK} strokeWidth={10} />
        <path d={`M${mx - 70},${-300 + i * 30} Q${mx + 10},${-250 + i * 30} ${mx + 70},${-300 + i * 30} L${mx + 60},${-170 + i * 30} Q${mx},${-140 + i * 30} ${mx - 60},${-170 + i * 30} Z`} fill={sail} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M${mx - 60},${-150 + i * 30} Q${mx + 4},${-110 + i * 30} ${mx + 60},${-150 + i * 30} L${mx + 54},${-70 + i * 30} L${mx - 54},${-70 + i * 30} Z`} fill={sail} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </g>
    ))}
    <path d="M220,-40 L320,-90" stroke={INK} strokeWidth={8} />
    {flag && (
      <g transform="translate(-200 -40)">
        <path d="M0,0 L0,-150" stroke={INK} strokeWidth={8} />
        <g transform={`translate(-104 -150) scale(${flip ? -0.8 : 0.8} 0.8) translate(${flip ? -130 : 0} 0)`}>
          <FlagCloth kind={flag} w={130} h={86} t={t} />
        </g>
      </g>
    )}
  </g>
);
export const GreyShip: React.FC<{x: number; y: number; s?: number; t: number; flag?: 'ar' | 'uk'; flip?: boolean; c?: string}> = ({x, y, s = 1, t, flag, flip, c = '#7C8893'}) => (
  <g transform={`translate(${x} ${y + 5 * Math.sin(t * 0.1)}) scale(${flip ? -s : s} ${s}) rotate(${1.5 * Math.sin(t * 0.08)})`}>
    <path d="M-280,-50 L270,-50 L230,40 L-250,40 Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M-280,-50 L270,-50" stroke={INK} strokeWidth={6} />
    <rect x={-120} y={-150} width={190} height={100} fill={c} stroke={INK} strokeWidth={8} />
    <rect x={-60} y={-215} width={100} height={65} fill={c} stroke={INK} strokeWidth={8} />
    {[-100, -60, -20, 20].map((wx) => (
      <rect key={wx} x={wx} y={-130} width={24} height={20} fill="#C9D3DC" stroke={INK} strokeWidth={4} />
    ))}
    <path d="M-10,-215 L-10,-300" stroke={INK} strokeWidth={9} />
    <path d="M-40,-270 L20,-270" stroke={INK} strokeWidth={7} />
    <rect x={90} y={-110} width={50} height={60} fill="#5F6B75" stroke={INK} strokeWidth={7} />
    <path d={`M115,-110 q-10,-30 10,-50 q-${10 + 4 * Math.sin(t * 0.1)},-20 0,-40`} stroke="#B9C3CC" strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.6} />
    {flag && (
      <g transform="translate(-250 -50)">
        <path d="M0,0 L0,-140" stroke={INK} strokeWidth={8} />
        <g transform={`translate(${flip ? -104 : 0} -140) scale(0.8)`}>
          <FlagCloth kind={flag} w={130} h={86} t={t} />
        </g>
      </g>
    )}
  </g>
);
export const ShipIcon: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-30,0 L30,0 L22,12 L-24,12 Z M-12,0 L-12,-12 L10,-12 L10,0 M-2,-12 L-2,-22" fill="#2E3A46" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

// ---------------------------------------------------------------- mar y costa fría
export const ColdSea: React.FC<{t: number; id: string; hor?: number; scroll?: number; snow?: boolean}> = ({t, id, hor = 1150, scroll = 0, snow = true}) => (
  <g>
    <defs>
      <linearGradient id={`${id}sk`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6E8194" />
        <stop offset="1" stopColor={SKY2} />
      </linearGradient>
    </defs>
    <rect x={-800} y={-600} width={2680} height={hor + 600} fill={`url(#${id}sk)`} />
    {/* nubes bajas */}
    {[0, 1, 2, 3].map((i) => {
      const x = ((((i * 520 + t * 0.6 - scroll * 0.2) % 1800) + 1800) % 1800) - 400;
      return <ellipse key={i} cx={x} cy={220 + i * 90} rx={240} ry={50} fill={WHITE} opacity={0.35} />;
    })}
    <rect x={-800} y={hor} width={2680} height={2400} fill={SEA2} />
    {Array.from({length: 26}).map((_, i) => {
      const x = ((((rand(i, 3) * 2400 - scroll - t * 1.5) % 2400) + 2400) % 2400) - 700;
      const y = hor + 30 + rand(i, 4) * 900;
      return <path key={i} d={`M${x},${y} q20,-12 40,0 q20,12 40,0`} stroke={WHITE} strokeWidth={5} fill="none" opacity={0.25} />;
    })}
    {snow &&
      Array.from({length: 40}).map((_, i) => {
        const u = ((t * 0.004 + rand(i, 5)) % 1 + 1) % 1;
        const x = rand(i, 6) * 1400 - 160 + 40 * Math.sin(t * 0.03 + i) - t * 1.2 * rand(i, 7);
        return <circle key={`s${i}`} cx={((x % 1500) + 1500) % 1500 - 200} cy={-100 + u * 2100} r={3 + 4 * rand(i, 8)} fill={WHITE} opacity={0.7} />;
      })}
  </g>
);
// montañas nevadas en el fondo de la isla
export const Mountains: React.FC<{y: number; x0?: number; scroll?: number}> = ({y, x0 = -600, scroll = 0}) => (
  <g transform={`translate(${-scroll * 0.3} 0)`}>
    {Array.from({length: 9}).map((_, i) => {
      const x = x0 + i * 330;
      const h = 380 + 200 * rand(i, 2);
      return (
        <g key={i}>
          <path d={`M${x - 260},${y} L${x},${y - h} L${x + 260},${y} Z`} fill="#8796A3" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M${x - 90},${y - h + 130} L${x},${y - h} L${x + 90},${y - h + 130} L${x + 40},${y - h + 110} L${x},${y - h + 150} L${x - 40},${y - h + 110} Z`} fill={WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      );
    })}
  </g>
);
// factoría ballenera abandonada (galpones oxidados, chimenea, tanques)
export const Factory: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-360} y={-200} width={300} height={200} fill={RUST} stroke={INK} strokeWidth={8} />
    <path d="M-375,-200 L-210,-290 L-45,-200 Z" fill="#6E4636" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-300,-200 L-280,-120 M-200,-150 L-170,-60" stroke={INK} strokeWidth={5} opacity={0.6} />
    <rect x={-300} y={-110} width={70} height={110} fill="#3B2C25" stroke={INK} strokeWidth={6} />
    <rect x={-20} y={-430} width={60} height={430} fill="#7A5848" stroke={INK} strokeWidth={8} />
    <path d="M-20,-350 L40,-350 M-20,-260 L40,-260" stroke={INK} strokeWidth={5} />
    {[110, 250].map((cx, i) => (
      <g key={i}>
        <rect x={cx - 60} y={-180 + i * 20} width={120} height={180 - i * 20} rx={10} fill="#93806F" stroke={INK} strokeWidth={8} />
        <path d={`M${cx - 60},${-120 + i * 20} L${cx + 60},${-120 + i * 20}`} stroke={INK} strokeWidth={4} opacity={0.5} />
      </g>
    ))}
    <path d="M-420,0 L420,0" stroke={INK} strokeWidth={10} />
  </g>
);

// ---------------------------------------------------------------- cartel con texto (solo lugares)
export const Sign: React.FC<{x: number; y: number; text: string; s?: number; c?: string; rot?: number}> = ({x, y, text, s = 1, c = WHITE, rot = 0}) => {
  const w = Math.max(200, text.length * 34 + 50);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      <rect x={-w / 2} y={-42} width={w} height={84} rx={14} fill={c} stroke={INK} strokeWidth={8} />
      <text x={0} y={16} textAnchor="middle" fontFamily="Club" fontSize={46} fill={INK}>
        {text}
      </text>
    </g>
  );
};
export const Haze: React.FC<{c?: string; o?: number}> = ({c = '#000', o = 0.2}) => <rect x={-800} y={-800} width={2680} height={3520} fill={c} opacity={o} />;
export {Glow};
