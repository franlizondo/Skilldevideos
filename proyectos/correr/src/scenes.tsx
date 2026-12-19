// Escenas del video «Qué le pasa a tu cuerpo cuando corres». Mundo de 1920x1080 sobre papel crema.
// Todo en caricatura: órganos dibujados simples, sin sangre ni imágenes médicas reales.
import React from 'react';
import {rand} from './cam';
import {INK, Jersey, Stick, WHITE, YEL} from './draw';
import {SP} from './kit';
import {Doc, clamp, easeBack, pose, smooth} from './world';
import {TOTAL, wf} from './story';
import {Pose} from './draw';

const PAPER = '#EFE6D0';
const PAPER2 = '#E2D6B8';
const LINE = '#CDBF9C';
const RED = '#D7352B';
const RED2 = '#A9271F';
const PINK = '#F2A7A0';
const PINK2 = '#E07F78';
const BRAIN = '#F4B9C4';
const BRAIN2 = '#D98A9A';
const MUSC = '#C9504A';
const MUSC2 = '#9E3530';
const BONE = '#F7F1E1';
const CART = '#8FD3E8';
const GREEN = '#3E9B52';
const BLUE = '#5B8FD8';
const GRAY = '#9AA0A6';
const SKIN = '#F6EBD8';
const J_RUN: Jersey = {c1: '#2C3A4F', shorts: '#1C2533'};
const J_A: Jersey = {c1: '#8E6E52', shorts: '#4A3D30'};
const J_B: Jersey = {c1: '#6E7F8E', shorts: '#3C4650'};
const J_C: Jersey = {c1: '#7A8F5A', shorts: '#46552F'};
const J_D: Jersey = {c1: '#A0606A', shorts: '#5A3238'};
const CROWDJ = [J_A, J_B, J_C, J_D];
const SHOES = '#D7352B';

// ---------------------------------------------------------------- piezas base
const Paper: React.FC<{c?: string}> = ({c = PAPER}) => (
  <g>
    <rect x={-1200} y={-800} width={4320} height={2680} fill={c} />
    {Array.from({length: 40}).map((_, i) => (
      <path key={i} d={`M${-1200 + i * 110},-800 L${-1200 + i * 110},1880`} stroke={LINE} strokeWidth={2} opacity={0.35} />
    ))}
    {Array.from({length: 26}).map((_, i) => (
      <path key={`h${i}`} d={`M-1200,${-800 + i * 110} L3120,${-800 + i * 110}`} stroke={LINE} strokeWidth={2} opacity={0.35} />
    ))}
  </g>
);
const Ground: React.FC<{y?: number}> = ({y = 860}) => (
  <g>
    <rect x={-1200} y={y} width={4320} height={1200} fill={PAPER2} />
    <path d={`M-1200,${y} L3120,${y}`} stroke={INK} strokeWidth={8} />
  </g>
);
// panel redondeado "por dentro" del cuerpo (fondo rosado suave)
const Inside: React.FC<{c?: string}> = ({c = '#F6DCD3'}) => (
  <g>
    <rect x={-1200} y={-800} width={4320} height={2680} fill={c} />
    {Array.from({length: 18}).map((_, i) => (
      <circle key={i} cx={rand(i, 3) * 2200 - 140} cy={rand(i, 4) * 1200 - 60} r={30 + rand(i, 5) * 60} fill="#EFC9BE" opacity={0.6} />
    ))}
  </g>
);

// ciclo de carrera: piernas y brazos alternados (amp 0 = parado)
const runPose = (t: number, sp = 1, amp = 1, lean = 8): Pose => {
  const ph = t * 0.36 * sp;
  const s = Math.sin(ph);
  const th = 38 * amp * s;
  const base = pose({});
  const mix = (a: number, b: number) => a * amp + b * (1 - amp);
  return {
    ll: [mix(th, base.ll[0]), mix(15 + 50 * Math.max(0, s), base.ll[1])],
    rl: [mix(th, base.rl[0]), mix(-(15 + 50 * Math.max(0, -s)), base.rl[1])],
    la: [mix(-30 * s, base.la[0]), mix(-80, base.la[1])],
    ra: [mix(-30 * s, base.ra[0]), mix(80, base.ra[1])],
    bob: -9 * amp * Math.abs(Math.cos(ph)),
    lean: lean * amp,
  };
};
// el corredor: zapatillas rojas y vincha amarilla
const Runner: React.FC<{x: number; y: number; s?: number; t: number; amp?: number; sp?: number; face?: 'normal' | 'smile' | 'wow' | 'think' | 'happy'; ps?: Partial<Pose>; flip?: boolean; sweat?: number; lean?: number}> = ({
  x,
  y,
  s = 1,
  t,
  amp = 1,
  sp = 1,
  face = 'normal',
  ps,
  flip,
  sweat = 0,
  lean,
}) => {
  const p = ps ? pose(ps) : runPose(t, sp, amp, lean);
  const blink = Math.floor(t / 7) % 23 === 0;
  return (
    <g>
      <Stick x={x} y={y} s={s} jersey={J_RUN} pose={p} face={face} blink={blink} hat="band" shoes={SHOES} flip={flip} />
      {sweat > 0 &&
        [0, 1, 2].map((i) => {
          const u = ((t * 0.04 + i / 3) % 1 + 1) % 1;
          return (
            <path
              key={i}
              d="M0,-16 Q10,0 0,8 Q-10,0 0,-16 Z"
              transform={`translate(${x + (flip ? -1 : 1) * s * (60 + i * 18 + u * 30)} ${y - s * (330 - u * 60 - i * 20)}) scale(${s * 1.2})`}
              fill="#7FC4E8"
              stroke={INK}
              strokeWidth={3}
              opacity={sweat * (1 - u)}
            />
          );
        })}
    </g>
  );
};
const Pres: React.FC<{x: number; y: number; s: number; g: number; t: number; ps?: Partial<Pose>; face?: 'normal' | 'think' | 'smile'; flip?: boolean}> = ({x, y, s, g, t, ps = {}, face = 'normal', flip}) => (
  <Doc x={x} y={y} s={s} g={g} t={t} face={face} pose={pose(ps)} flip={flip} talk={g > 3 && g < TOTAL - 20} />
);
const POINT: Partial<Pose> = {ra: [120, 10], la: [14, 10]};
const SHRUG: Partial<Pose> = {la: [110, -100], ra: [110, -100]};
const HANDUP: Partial<Pose> = {ra: [160, 10], la: [14, 10]};
const Person: React.FC<{x: number; y: number; s?: number; j: Jersey; t?: number; ps?: Partial<Pose>; face?: 'normal' | 'smile' | 'wow' | 'think' | 'happy'; flip?: boolean}> = ({x, y, s = 1, j, t = 0, ps = {}, face = 'normal', flip}) => (
  <Stick x={x} y={y} s={s} jersey={j} pose={pose(ps)} face={face} blink={Math.floor((t + x) / 7) % 29 === 0} flip={flip} />
);

// ---------------------------------------------------------------- órganos en caricatura
// pulso de un latido (0..1) con frecuencia en latidos por segundo
const beat = (t: number, bps: number) => {
  const u = ((t / 30) * bps) % 1;
  return Math.exp(-u * 9) + 0.5 * Math.exp(-Math.max(0, u - 0.18) * 12) * (u > 0.18 ? 1 : 0);
};
export const HEART_BPS = 1.9;
const HeartShape: React.FC<{x: number; y: number; s?: number; t: number; bps?: number; face?: boolean; c?: string}> = ({x, y, s = 1, t, bps = HEART_BPS, face = true, c = RED}) => {
  const k = 1 + 0.09 * beat(t, bps);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      {/* vasos arriba */}
      <path d="M-40,-150 Q-46,-230 -10,-250 M30,-150 Q40,-220 90,-230" stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d="M-40,-150 Q-46,-230 -10,-250 M30,-150 Q40,-220 90,-230" stroke={RED2} strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M0,190 C-60,130 -230,40 -230,-60 C-230,-160 -110,-200 0,-110 C110,-200 230,-160 230,-60 C230,40 60,130 0,190 Z" fill={c} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
      <path d="M-150,-90 Q-140,-140 -90,-150" stroke="#F58A80" strokeWidth={18} fill="none" strokeLinecap="round" />
      {face && (
        <g>
          <circle cx={-60} cy={-20} r={13} fill={INK} />
          <circle cx={60} cy={-20} r={13} fill={INK} />
          <path d="M-34,30 Q0,58 34,30" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};
const LungsShape: React.FC<{x: number; y: number; s?: number; t: number; rate?: number; amp?: number}> = ({x, y, s = 1, t, rate = 0.5, amp = 1}) => {
  const k = 1 + 0.08 * amp * Math.sin((t / 30) * rate * 2 * Math.PI);
  const lobe = (side: number) => (
    <g transform={`translate(${side * 130} 40) scale(${side * k} ${k})`}>
      <path d="M-20,-200 Q-150,-190 -180,0 Q-190,170 -60,200 Q10,200 10,120 L10,-160 Q10,-200 -20,-200 Z" fill={PINK} stroke={INK} strokeWidth={13} strokeLinejoin="round" transform="scale(-1 1)" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M-30,${-80 + i * 70} Q-80,${-60 + i * 70} -110,${-20 + i * 70}`} stroke={PINK2} strokeWidth={9} fill="none" strokeLinecap="round" transform="scale(-1 1)" />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0,-260 L0,-120 M0,-120 Q-40,-100 -90,-60 M0,-120 Q40,-100 90,-60" stroke={INK} strokeWidth={36} fill="none" strokeLinecap="round" />
      <path d="M0,-260 L0,-120 M0,-120 Q-40,-100 -90,-60 M0,-120 Q40,-100 90,-60" stroke={BONE} strokeWidth={20} fill="none" strokeLinecap="round" />
      {lobe(-1)}
      {lobe(1)}
    </g>
  );
};
// músculo de la pierna: vientre muscular con fibras que se contraen
const MuscleShape: React.FC<{x: number; y: number; s?: number; t: number; c?: number; glow?: number}> = ({x, y, s = 1, t, c, glow = 0}) => {
  const con = c ?? 0.5 + 0.5 * Math.sin(t * 0.25);
  const sx = 1 - 0.12 * con;
  const sy = 1 + 0.1 * con;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0 && <ellipse rx={420} ry={240} fill={YEL} opacity={0.25 * glow} />}
      {/* tendones */}
      <path d="M-470,0 L-330,0 M330,0 L470,0" stroke={INK} strokeWidth={40} strokeLinecap="round" />
      <path d="M-470,0 L-330,0 M330,0 L470,0" stroke={BONE} strokeWidth={24} strokeLinecap="round" />
      <g transform={`scale(${sx} ${sy})`}>
        <path d="M-360,0 Q-250,-170 0,-170 Q250,-170 360,0 Q250,170 0,170 Q-250,170 -360,0 Z" fill={MUSC} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
        {[-110, -55, 0, 55, 110].map((yy) => (
          <path key={yy} d={`M-300,${yy * 0.5} Q0,${yy * 1.15} 300,${yy * 0.5}`} stroke={MUSC2} strokeWidth={9} fill="none" strokeLinecap="round" />
        ))}
        <path d="M-200,-120 Q-60,-150 80,-140" stroke="#E07A72" strokeWidth={16} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
// cerebro con luces que se prenden
const BrainShape: React.FC<{x: number; y: number; s?: number; t: number; lights?: number; face?: 'smile' | 'think' | 'normal'}> = ({x, y, s = 1, t, lights = 0, face = 'smile'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {lights > 0 && <ellipse rx={380} ry={300} fill={YEL} opacity={0.2 * lights} />}
    <path d="M-250,40 Q-300,-90 -200,-170 Q-150,-260 -40,-240 Q40,-290 130,-240 Q250,-240 270,-120 Q330,-20 260,80 Q240,170 120,170 Q40,210 -60,170 Q-200,190 -250,40 Z" fill={BRAIN} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
    {[
      'M-180,-120 Q-120,-80 -160,-20 Q-200,30 -140,80',
      'M-60,-200 Q-20,-140 -80,-90 Q-120,-40 -60,10',
      'M60,-210 Q20,-150 80,-100 Q140,-50 80,0',
      'M180,-150 Q140,-90 200,-40 Q250,10 190,70',
      'M-90,100 Q0,60 90,110',
    ].map((d, i) => (
      <path key={i} d={d} stroke={BRAIN2} strokeWidth={11} fill="none" strokeLinecap="round" />
    ))}
    {lights > 0 &&
      Array.from({length: 12}).map((_, i) => {
        const on = clamp(lights * 1.4 - rand(i, 7) * 0.4) * (0.6 + 0.4 * Math.sin(t * 0.3 + i * 1.7));
        return <circle key={i} cx={-200 + rand(i, 8) * 420} cy={-190 + rand(i, 9) * 320} r={16 + 10 * on} fill={YEL} stroke={INK} strokeWidth={4} opacity={on} />;
      })}
    {face !== 'normal' && (
      <g transform="translate(0 40)">
        <circle cx={-60} cy={0} r={12} fill={INK} />
        <circle cx={60} cy={0} r={12} fill={INK} />
        {face === 'smile' ? <path d="M-30,40 Q0,66 30,40" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" /> : <path d="M-26,48 L26,42" stroke={INK} strokeWidth={9} strokeLinecap="round" />}
      </g>
    )}
  </g>
);
// rodilla en corte: fémur, tibia, rótula y cartílago celeste (wear = desgaste 0..1)
const KneeShape: React.FC<{x: number; y: number; s?: number; t?: number; wear?: number; bend?: number; crack?: number; face?: 'smile' | 'sad' | 'none'}> = ({x, y, s = 1, wear = 0, bend = 0, crack = 0, face = 'none'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* fémur */}
    <g>
      <path d="M-70,-420 L-60,-90 Q-130,-60 -120,-10 Q-100,30 0,20 Q100,30 120,-10 Q130,-60 60,-90 L70,-420 Z" fill={BONE} stroke={INK} strokeWidth={13} strokeLinejoin="round" />
      <path d="M-118,-6 Q0,40 118,-6" stroke={CART} strokeWidth={26 * (1 - 0.8 * wear)} fill="none" strokeLinecap="round" />
    </g>
    {/* tibia, gira con la flexión */}
    <g transform={`rotate(${-bend * 25} 0 40)`}>
      <path d="M-110,70 Q-120,110 -70,140 L-60,460 L60,460 L70,140 Q120,110 110,70 Q0,50 -110,70 Z" fill={BONE} stroke={INK} strokeWidth={13} strokeLinejoin="round" />
      <path d="M-104,64 Q0,46 104,64" stroke={CART} strokeWidth={22 * (1 - 0.8 * wear)} fill="none" strokeLinecap="round" />
    </g>
    {/* rótula */}
    <ellipse cx={130} cy={0} rx={38} ry={58} fill={BONE} stroke={INK} strokeWidth={11} />
    {crack > 0 && <path d="M-40,-30 L-10,0 L-30,20 L10,50" stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crack} />}
    {face !== 'none' && (
      <g transform="translate(0 -230)">
        <circle cx={-22} cy={0} r={9} fill={INK} />
        <circle cx={22} cy={0} r={9} fill={INK} />
        {face === 'smile' ? <path d="M-18,24 Q0,40 18,24" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" /> : <path d="M-18,34 Q0,20 18,34" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />}
      </g>
    )}
  </g>
);
const StomachShape: React.FC<{x: number; y: number; s?: number; t: number; sleep?: number}> = ({x, y, s = 1, t, sleep = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* intestinos */}
    <path d="M-160,140 Q-200,240 -100,260 Q0,280 40,220 Q80,160 160,200 Q240,240 200,320 Q160,400 40,380 Q-80,360 -140,400" stroke={INK} strokeWidth={60} fill="none" strokeLinecap="round" />
    <path d="M-160,140 Q-200,240 -100,260 Q0,280 40,220 Q80,160 160,200 Q240,240 200,320 Q160,400 40,380 Q-80,360 -140,400" stroke="#E9B28C" strokeWidth={40} fill="none" strokeLinecap="round" />
    <path d="M-60,-220 Q-40,-120 -140,-60 Q-240,20 -160,130 Q-60,220 80,140 Q200,60 160,-60 Q120,-150 40,-150 Q0,-160 0,-220 Z" fill="#E7A98A" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
    <g transform="translate(-20 0)">
      <path d="M-70,-20 Q-50,-6 -30,-20" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M30,-20 Q50,-6 70,-20" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={40} rx={14} ry={10} fill={INK} />
    </g>
    {sleep > 0 &&
      [0, 1, 2].map((i) => {
        const u = ((t * 0.02 + i / 3) % 1 + 1) % 1;
        return (
          <text key={i} x={180 + u * 120} y={-180 - u * 180} fontFamily="Club" fontSize={60 + i * 16} fill={WHITE} stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={sleep * (1 - u)}>
            z
          </text>
        );
      })}
  </g>
);
// moneda de energía (ATP): moneda amarilla con un rayo
const Coin: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <circle r={60} fill={YEL} stroke={INK} strokeWidth={9} />
    <circle r={44} fill="none" stroke="#E0A800" strokeWidth={6} />
    <path d="M8,-36 L-20,6 L2,6 L-8,38 L22,-6 L0,-6 Z" fill={INK} />
  </g>
);
const Hexa: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; c?: string}> = ({x, y, s = 1, rot = 0, o = 1, c = '#F3E3A6'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M-40,0 L-20,-35 L20,-35 L40,0 L20,35 L-20,35 Z" fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);
// célula con cara
const Cell: React.FC<{x: number; y: number; s?: number; t: number; c?: string; face?: 'smile' | 'wow'}> = ({x, y, s = 1, t, c = '#F3B7A8', face = 'smile'}) => {
  const w = 1 + 0.04 * Math.sin(t * 0.2 + x);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * w} ${s / w})`}>
      <path d="M-80,0 Q-90,-70 -10,-80 Q70,-90 85,-10 Q95,70 10,80 Q-75,85 -80,0 Z" fill={c} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={30} cy={-30} r={18} fill="#E58F7F" stroke={INK} strokeWidth={5} />
      <circle cx={-26} cy={6} r={7} fill={INK} />
      <circle cx={8} cy={10} r={7} fill={INK} />
      {face === 'smile' ? <path d="M-22,30 Q-6,42 10,30" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /> : <ellipse cx={-6} cy={36} rx={8} ry={10} fill={INK} />}
    </g>
  );
};
const Stopwatch: React.FC<{x: number; y: number; r: number; a: number; mark?: [number, number]}> = ({x, y, r, a, mark}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-26} y={-r - 60} width={52} height={40} rx={8} fill={GRAY} stroke={INK} strokeWidth={8} />
    <path d={`M${r * 0.7},${-r * 0.7} l30,-30`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <circle r={r} fill={WHITE} stroke={INK} strokeWidth={14} />
    {mark && (
      <path
        d={`M0,0 L${r * 0.86 * Math.sin((mark[0] * Math.PI) / 30)},${-r * 0.86 * Math.cos((mark[0] * Math.PI) / 30)} A${r * 0.86},${r * 0.86} 0 0 1 ${r * 0.86 * Math.sin((mark[1] * Math.PI) / 30)},${-r * 0.86 * Math.cos((mark[1] * Math.PI) / 30)} Z`}
        fill={YEL}
        opacity={0.8}
      />
    )}
    {Array.from({length: 12}).map((_, i) => (
      <path key={i} d={`M0,${-r + 14} L0,${-r + 36}`} transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
    ))}
    <path d={`M0,0 L0,${-r * 0.8}`} transform={`rotate(${a})`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
    <circle r={12} fill={INK} />
  </g>
);
const Speedo: React.FC<{x: number; y: number; r: number; v: number}> = ({x, y, r, v}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-r},0 A${r},${r} 0 0 1 ${r},0 Z`} fill={WHITE} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
    <path d={`M${-r * 0.82},0 A${r * 0.82},${r * 0.82} 0 0 1 0,${-r * 0.82}`} stroke={GREEN} strokeWidth={30} fill="none" />
    <path d={`M0,${-r * 0.82} A${r * 0.82},${r * 0.82} 0 0 1 ${r * 0.58},${-r * 0.58}`} stroke={YEL} strokeWidth={30} fill="none" />
    <path d={`M${r * 0.58},${-r * 0.58} A${r * 0.82},${r * 0.82} 0 0 1 ${r * 0.82},0`} stroke={RED} strokeWidth={30} fill="none" />
    <path d={`M0,0 L${-r * 0.75},0`} transform={`rotate(${v * 180})`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <circle r={22} fill={INK} />
  </g>
);
const QMark: React.FC<{x: number; y: number; s?: number; c?: string; rot?: number}> = ({x, y, s = 1, c = YEL, rot = 0}) => (
  <text x={0} y={0} transform={`translate(${x} ${y}) rotate(${rot})`} textAnchor="middle" fontFamily="Club" fontSize={180 * s} fill={c} stroke={INK} strokeWidth={14 * s} paintOrder="stroke">
    ?
  </text>
);
const Check: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={70} fill={GREEN} stroke={INK} strokeWidth={9} />
    <path d="M-32,2 L-8,28 L36,-26" stroke={WHITE} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Cross: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={70} fill={RED} stroke={INK} strokeWidth={9} />
    <path d="M-28,-28 L28,28 M28,-28 L-28,28" stroke={WHITE} strokeWidth={16} strokeLinecap="round" />
  </g>
);
const Warn: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,-110 L110,80 L-110,80 Z" fill={YEL} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <rect x={-10} y={-50} width={20} height={80} rx={8} fill={INK} />
    <circle cx={0} cy={56} r={12} fill={INK} />
  </g>
);
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; p?: number; c?: string; w?: number}> = ({x1, y1, x2, y2, p = 1, c = YEL, w = 24}) => {
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  if (p <= 0.02) return null;
  const hx = (d: number, da: number) => `${ex - d * Math.cos(a + da)},${ey - d * Math.sin(a + da)}`;
  return (
    <g>
      <path d={`M${x1},${y1} L${ex},${ey}`} stroke={INK} strokeWidth={w + 14} strokeLinecap="round" />
      <path d={`M${x1},${y1} L${ex},${ey}`} stroke={c} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${ex},${ey} L${hx(w * 2.6, 0.5)} L${hx(w * 2.6, -0.5)} Z`} fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    </g>
  );
};
// globo de diálogo con un ícono adentro (sin texto)
const Bubble: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode; o?: number; tail?: number}> = ({x, y, s = 1, children, o = 1, tail = -1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d={`M${tail * 40},90 L${tail * 90},170 L${tail * -10},96 Z`} fill={WHITE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <ellipse rx={170} ry={110} fill={WHITE} stroke={INK} strokeWidth={9} />
    {children}
  </g>
);
// stickman mini (para multitudes)
const Mini: React.FC<{x: number; y: number; s?: number; c?: string; run?: number; t?: number; hl?: boolean}> = ({x, y, s = 1, c = INK, run = 0, t = 0, hl}) => {
  const ph = Math.sin(t * 0.4 + x * 0.1) * run;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {hl && <circle cx={0} cy={-60} r={62} fill={YEL} opacity={0.45} />}
      <path d={`M0,-40 L0,-80 M0,-40 L${-14 - 12 * ph},0 M0,-40 L${14 + 12 * ph},0 M0,-72 L${-20 + 14 * ph},-50 M0,-72 L${20 - 14 * ph},-50`} stroke={c} strokeWidth={9} strokeLinecap="round" fill="none" />
      <circle cx={0} cy={-100} r={20} fill={WHITE} stroke={c} strokeWidth={8} />
      {run > 0 && <path d={`M${-14 - 12 * ph - 6},2 l16,0 M${14 + 12 * ph - 6},2 l16,0`} stroke={RED} strokeWidth={8} strokeLinecap="round" />}
    </g>
  );
};
// silueta del cuerpo "transparente" para ver por dentro
const Silhouette: React.FC<{x: number; y: number; s?: number; t: number; show?: ('heart' | 'lungs' | 'legs' | 'brain' | 'stomach')[]; dim?: string[]; arrows?: number}> = ({x, y, s = 1, t, show = [], dim = [], arrows = 0}) => {
  const has = (k: string) => show.includes(k as never);
  const o = (k: string) => (dim.includes(k) ? 0.35 : 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M0,-640 C70,-640 95,-590 95,-540 C95,-480 60,-450 40,-440 L40,-420 C140,-410 190,-380 200,-300 L220,-40 L170,-40 L150,-260 L140,-40 L120,60 L110,420 L30,420 L10,80 L-10,80 L-30,420 L-110,420 L-120,60 L-140,-40 L-150,-260 L-170,-40 L-220,-40 L-200,-300 C-190,-380 -140,-410 -40,-420 L-40,-440 C-60,-450 -95,-480 -95,-540 C-95,-590 -70,-640 0,-640 Z"
        fill="#FBF3E6"
        stroke={INK}
        strokeWidth={10}
        strokeLinejoin="round"
        opacity={0.95}
      />
      {has('brain') && <BrainShape x={0} y={-545} s={0.2} t={t} lights={1} face="normal" />}
      {has('lungs') && <g opacity={o('lungs')}><LungsShape x={0} y={-270} s={0.42} t={t} rate={0.8} /></g>}
      {has('heart') && <g opacity={o('heart')}><HeartShape x={20} y={-250} s={0.22} t={t} face={false} /></g>}
      {has('stomach') && <g opacity={o('stomach')}><StomachShape x={-10} y={-90} s={0.28} t={t} sleep={0} /></g>}
      {has('legs') && (
        <g opacity={o('legs')}>
          <path d="M-70,130 Q-95,230 -75,330 M70,130 Q95,230 75,330" stroke={MUSC} strokeWidth={56} strokeLinecap="round" fill="none" />
          <path d="M-70,130 Q-95,230 -75,330 M70,130 Q95,230 75,330" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.4} />
        </g>
      )}
      {arrows > 0 && (
        <g>
          <Arrow x1={30} y1={-200} x2={-60} y2={300} p={arrows} c={RED} w={20} />
          <Arrow x1={40} y1={-200} x2={90} y2={300} p={arrows} c={RED} w={20} />
          <Arrow x1={20} y1={-200} x2={-10} y2={-120} p={arrows * 0.6} c={GRAY} w={12} />
        </g>
      )}
    </g>
  );
};
// pantalla dividida: afuera el corredor (izquierda), adentro el órgano (derecha)
const Split: React.FC<{t: number; children: React.ReactNode; bg?: string; sp?: number; sweat?: number; face?: 'normal' | 'smile' | 'wow' | 'happy'}> = ({t, children, bg = '#F6DCD3', sp = 1, sweat = 0, face = 'normal'}) => (
  <g>
    <Paper />
    {Array.from({length: 8}).map((_, i) => {
      const xx = ((i * 260 - t * 9) % 2080 + 2080) % 2080 - 300;
      return <rect key={i} x={xx} y={560 + (i % 3) * 30} width={110} height={300 - (i % 3) * 30} fill={PAPER2} stroke={LINE} strokeWidth={6} />;
    })}
    <Ground />
    {Array.from({length: 10}).map((_, i) => {
      const xx = ((i * 190 - t * 18) % 1900 + 1900) % 1900 - 200;
      return <path key={`l${i}`} d={`M${xx},900 l90,0`} stroke={LINE} strokeWidth={8} strokeLinecap="round" />;
    })}
    <Runner x={480} y={860} s={1.6} t={t} sp={sp} sweat={sweat} face={face} />
    <g>
      <rect x={960} y={-400} width={1500} height={2000} fill={bg} />
      {children}
    </g>
    <rect x={948} y={-400} width={24} height={2000} fill={YEL} stroke={INK} strokeWidth={6} />
  </g>
);
const Street: React.FC<{t: number; speed?: number}> = ({t, speed = 1}) => (
  <g>
    <Paper />
    {/* edificios que pasan */}
    {Array.from({length: 9}).map((_, i) => {
      const w = 180 + (i % 3) * 50;
      const h = 300 + ((i * 7) % 4) * 80;
      const xx = ((i * 300 - t * 8 * speed) % 2700 + 2700) % 2700 - 400;
      return (
        <g key={i}>
          <rect x={xx} y={860 - h} width={w} height={h} fill={i % 2 ? PAPER2 : '#E8DCC0'} stroke={INK} strokeWidth={7} />
          {Array.from({length: Math.floor(h / 110)}).map((_, k) => (
            <rect key={k} x={xx + 30} y={860 - h + 40 + k * 100} width={w - 60} height={50} fill={WHITE} stroke={INK} strokeWidth={5} />
          ))}
        </g>
      );
    })}
    {/* árboles cercanos */}
    {Array.from({length: 4}).map((_, i) => {
      const xx = ((i * 640 - t * 16 * speed) % 2560 + 2560) % 2560 - 300;
      return (
        <g key={`t${i}`}>
          <rect x={xx - 14} y={700} width={28} height={160} fill="#8A6440" stroke={INK} strokeWidth={6} />
          <circle cx={xx} cy={640} r={90} fill="#8DBF6A" stroke={INK} strokeWidth={8} />
        </g>
      );
    })}
    <Ground />
    {Array.from({length: 10}).map((_, i) => {
      const xx = ((i * 190 - t * 22 * speed) % 1900 + 1900) % 1900 - 200;
      return <path key={`l${i}`} d={`M${xx},920 l100,0`} stroke={LINE} strokeWidth={10} strokeLinecap="round" />;
    })}
  </g>
);
const Couch: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-260} width={600} height={180} rx={40} fill="#7A5C8E" stroke={INK} strokeWidth={10} />
    <rect x={-330} y={-120} width={660} height={120} rx={30} fill="#8E6FA2" stroke={INK} strokeWidth={10} />
    <rect x={-360} y={-200} width={80} height={200} rx={30} fill="#6B4F7E" stroke={INK} strokeWidth={10} />
    <rect x={280} y={-200} width={80} height={200} rx={30} fill="#6B4F7E" stroke={INK} strokeWidth={10} />
  </g>
);
const Gear: React.FC<{x: number; y: number; r: number; rot: number; c?: string; children?: React.ReactNode}> = ({x, y, r, rot, c = WHITE, children}) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${rot})`}>
      {Array.from({length: 10}).map((_, i) => (
        <rect key={i} x={-r * 0.16} y={-r - r * 0.2} width={r * 0.32} height={r * 0.4} rx={6} fill={c} stroke={INK} strokeWidth={8} transform={`rotate(${i * 36})`} />
      ))}
      <circle r={r} fill={c} stroke={INK} strokeWidth={10} />
    </g>
    <circle r={r * 0.72} fill={PAPER} stroke={INK} strokeWidth={7} />
    {children}
  </g>
);
const Sun: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`rotate(${t * 0.6})`}>
      {Array.from({length: 12}).map((_, i) => (
        <path key={i} d={`M0,${-r - 20} L0,${-r - 60}`} transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      ))}
    </g>
    <circle r={r} fill={YEL} stroke={INK} strokeWidth={10} />
  </g>
);
const Calendar: React.FC<{x: number; y: number; s?: number; flip?: number}> = ({x, y, s = 1, flip = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-130} y={-150} width={260} height={300} rx={16} fill={WHITE} stroke={INK} strokeWidth={9} />
    <rect x={-130} y={-150} width={260} height={80} rx={16} fill={RED} stroke={INK} strokeWidth={9} />
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={-100 + (i % 4) * 52} y={-40 + Math.floor(i / 4) * 56} width={36} height={36} rx={6} fill={i === Math.floor(flip) % 12 ? YEL : PAPER2} stroke={INK} strokeWidth={4} />
    ))}
  </g>
);
const Road: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60,140 L-20,-140 L20,-140 L60,140 Z" fill="#6B6F75" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M0,${100 - i * 90} L0,${60 - i * 90}`} stroke={YEL} strokeWidth={10 - i * 2} strokeLinecap="round" />
    ))}
  </g>
);
const Scale: React.FC<{x: number; y: number; s?: number; tilt: number; left?: React.ReactNode; right?: React.ReactNode}> = ({x, y, s = 1, tilt, left, right}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,0 L0,360 M-120,360 L120,360" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <g transform={`rotate(${tilt})`}>
      <path d="M-320,0 L320,0" stroke={INK} strokeWidth={16} strokeLinecap="round" />
      <g transform={`rotate(${-tilt} -320 0)`}>
        <path d="M-320,0 L-400,160 M-320,0 L-240,160" stroke={INK} strokeWidth={6} />
        <path d="M-420,160 Q-320,220 -220,160 Z" fill={GRAY} stroke={INK} strokeWidth={8} />
        <g transform="translate(-320 120)">{left}</g>
      </g>
      <g transform={`rotate(${-tilt} 320 0)`}>
        <path d="M320,0 L240,160 M320,0 L400,160" stroke={INK} strokeWidth={6} />
        <path d="M220,160 Q320,220 420,160 Z" fill={GRAY} stroke={INK} strokeWidth={8} />
        <g transform="translate(320 120)">{right}</g>
      </g>
    </g>
    <circle r={18} fill={YEL} stroke={INK} strokeWidth={7} />
  </g>
);
const Magnifier: React.FC<{x: number; y: number; s?: number; rot?: number; children?: React.ReactNode}> = ({x, y, s = 1, rot = -30, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${rot})`}>
      <rect x={-22} y={150} width={44} height={200} rx={16} fill="#5A4636" stroke={INK} strokeWidth={9} />
    </g>
    <circle r={150} fill="#DDEFF7" stroke={INK} strokeWidth={16} opacity={0.95} />
    {children}
  </g>
);
const Medal: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40,-140 L-10,-40 M40,-140 L10,-40" stroke={BLUE} strokeWidth={24} strokeLinecap="round" />
    <circle r={56} fill={YEL} stroke={INK} strokeWidth={9} />
    <path d="M0,-28 L9,-8 L30,-8 L13,6 L20,28 L0,15 L-20,28 L-13,6 L-30,-8 L-9,-8 Z" fill="#E0A800" stroke={INK} strokeWidth={4} />
  </g>
);
const Trophy: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120,-160 Q-200,-160 -190,-80 Q-180,-20 -90,-20 M120,-160 Q200,-160 190,-80 Q180,-20 90,-20" stroke={INK} strokeWidth={22} fill="none" />
    <path d="M-120,-180 L120,-180 Q120,20 0,40 Q-120,20 -120,-180 Z" fill={YEL} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <rect x={-24} y={40} width={48} height={70} fill={YEL} stroke={INK} strokeWidth={10} />
    <rect x={-90} y={110} width={180} height={50} rx={10} fill="#5A4636" stroke={INK} strokeWidth={10} />
  </g>
);
const Mouse: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const b = 6 * Math.abs(Math.sin(t * 0.5));
  return (
    <g transform={`translate(${x} ${y - b}) scale(${s})`}>
      <path d="M-120,-10 Q-200,-30 -240,30" stroke={PINK2} strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-50} rx={120} ry={70} fill="#C9CDD2" stroke={INK} strokeWidth={10} />
      <circle cx={100} cy={-120} r={42} fill="#C9CDD2" stroke={INK} strokeWidth={9} />
      <circle cx={100} cy={-120} r={22} fill={PINK} />
      <path d="M90,-60 Q160,-110 190,-50 Q170,-20 110,-20 Z" fill="#C9CDD2" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={150} cy={-62} r={8} fill={INK} />
      <circle cx={192} cy={-48} r={10} fill={PINK2} stroke={INK} strokeWidth={4} />
      {[-60, 60].map((xx, i) => (
        <path key={xx} d={`M${xx},10 l${12 * Math.sin(t * 0.8 + i * 3)},28`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      ))}
    </g>
  );
};
// receptor (cerradura) y llave
const Lock: React.FC<{x: number; y: number; s?: number; c?: string; open?: number}> = ({x, y, s = 1, c = BLUE, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120,-80 Q-120,100 0,110 Q120,100 120,-80 L60,-80 L60,0 L-60,0 L-60,-80 Z" fill={c} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {open > 0 && <circle cx={0} cy={50} r={90 * open} fill={YEL} opacity={0.4 * open} />}
  </g>
);
const KeyPiece: React.FC<{x: number; y: number; s?: number; c?: string; rot?: number}> = ({x, y, s = 1, c = YEL, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-56} y={-160} width={112} height={150} rx={20} fill={c} stroke={INK} strokeWidth={10} />
    <circle cx={0} cy={-200} r={50} fill={c} stroke={INK} strokeWidth={10} />
    <circle cx={0} cy={-200} r={18} fill={PAPER} stroke={INK} strokeWidth={6} />
  </g>
);
const Pill: React.FC<{x: number; y: number; s?: number; c1?: string; c2?: string; rot?: number}> = ({x, y, s = 1, c1 = WHITE, c2 = BLUE, rot = 30}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,-40 L-60,-40 A40,40 0 0 0 -60,40 L0,40 Z" fill={c1} stroke={INK} strokeWidth={8} />
    <path d="M0,-40 L60,-40 A40,40 0 0 1 60,40 L0,40 Z" fill={c2} stroke={INK} strokeWidth={8} />
  </g>
);
const Blindfold: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60,-16 Q0,-30 60,-16 L60,14 Q0,0 -60,14 Z" fill={INK} />
    <path d="M60,-6 L90,10 M60,0 L92,-12" stroke={INK} strokeWidth={8} strokeLinecap="round" />
  </g>
);
// tarjeta de cada mito: número grande en amarillo y el ícono del mito
const MythCard: React.FC<{n: string; t: number; children: React.ReactNode}> = ({n, t, children}) => {
  const k = easeBack(clamp(t / 12), 2.4);
  return (
    <g>
      <Paper />
      <g transform={`translate(960 470)`}>
        {Array.from({length: 16}).map((_, i) => (
          <path key={i} d="M0,-260 L0,-560" transform={`rotate(${i * 22.5 + t * 0.4})`} stroke={YEL} strokeWidth={50} opacity={0.35} />
        ))}
        <circle r={300 * k} fill={WHITE} stroke={INK} strokeWidth={14} />
        <g transform={`scale(${k})`}>{children}</g>
        <g transform={`translate(-330 -230) rotate(-10) scale(${easeBack(clamp((t - 4) / 10), 2.6)})`}>
          <circle r={110} fill={INK} />
          <text x={0} y={46} textAnchor="middle" fontFamily="Club" fontSize={130} fill={YEL}>
            {n}
          </text>
        </g>
      </g>
    </g>
  );
};
const BarChart: React.FC<{t: number; g: number; hi?: number}> = ({g, hi = -1}) => {
  const bars: [number, string, number, string, React.ReactNode][] = [
    [3.5, '3,5%', wf(620), GREEN, <Mini key="a" x={0} y={0} s={1.2} run={1} t={g} />],
    [10.2, '10,2%', wf(631), GRAY, <Mini key="b" x={0} y={0} s={1.2} />],
    [13.3, '13,3%', wf(645), RED, <g key="c"><Mini x={0} y={0} s={1.2} run={1} t={g} /><Medal x={0} y={-40} s={0.35} /></g>],
  ];
  return (
    <g>
      <Paper />
      <path d="M380,650 L1600,650" stroke={INK} strokeWidth={12} strokeLinecap="round" />
      {bars.map(([v, lab, f0, c, icon], i) => {
        const p = smooth(clamp((g - f0) / 18));
        const h = v * 34 * p;
        const x = 560 + i * 400;
        const dim = hi >= 0 && hi !== i ? 0.35 : 1;
        return (
          <g key={i} opacity={dim}>
            <rect x={x - 90} y={650 - h} width={180} height={h} fill={c} stroke={INK} strokeWidth={10} />
            {p > 0.3 && (
              <text x={x} y={630 - h} textAnchor="middle" fontFamily="Club" fontSize={76} fill={YEL} stroke={INK} strokeWidth={12} paintOrder="stroke" opacity={clamp((p - 0.3) * 3)}>
                {lab}
              </text>
            )}
            <g transform={`translate(${x} 810)`}>{icon}</g>
          </g>
        );
      })}
    </g>
  );
};
// sello de goma en la mano del presentador (sin texto)
const StampTool: React.FC<{x: number; y: number; s?: number; down: number}> = ({x, y, s = 1, down}) => (
  <g transform={`translate(${x} ${y + down * 120}) scale(${s})`}>
    <rect x={-26} y={-220} width={52} height={130} rx={18} fill="#5A4636" stroke={INK} strokeWidth={9} />
    <ellipse cx={0} cy={-230} rx={60} ry={34} fill="#6E5642" stroke={INK} strokeWidth={9} />
    <rect x={-110} y={-100} width={220} height={60} rx={10} fill={GRAY} stroke={INK} strokeWidth={9} />
    <rect x={-120} y={-40} width={240} height={40} rx={6} fill={RED} stroke={INK} strokeWidth={9} />
  </g>
);

// ---------------------------------------------------------------- escenas
// el corredor da el primer paso (primer y último plano: depende sólo de t, para el bucle)
export const START: React.FC<SP> = ({t}) => {
  const amp = smooth(clamp((t - 18) / 40));
  return (
    <g>
      <Paper />
      <Ground />
      <path d="M560,860 L560,940" stroke={WHITE} strokeWidth={14} />
      <rect x={1300} y={560} width={60} height={300} fill={PAPER2} stroke={INK} strokeWidth={7} />
      <circle cx={1330} cy={520} r={90} fill="#8DBF6A" stroke={INK} strokeWidth={8} />
      <Sun x={1600} y={200} r={70} t={t} />
      <Runner x={700 + Math.max(0, t - 30) * 4} y={860} s={1.55} t={t} amp={amp} face="smile" />
    </g>
  );
};
export const STREET: React.FC<SP> = ({t}) => (
  <g>
    <Street t={t} />
    <Runner x={900} y={860} s={1.5} t={t} face="smile" />
  </g>
);
export const XRAY: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Ground />
    <g opacity={0.9}>
      <Silhouette x={960} y={440} s={0.62} t={t} show={['brain', 'lungs', 'heart', 'legs']} />
    </g>
    {[0, 1, 2].map((i) => {
      const u = ((t * 0.02 + i / 3) % 1 + 1) % 1;
      return <circle key={i} cx={980} cy={290} r={60 + u * 300} fill="none" stroke={YEL} strokeWidth={10} opacity={1 - u} />;
    })}
  </g>
);
export const MUSCLE: React.FC<SP> = ({t}) => (
  <g>
    <Inside />
    <MuscleShape x={960} y={470} s={1.3} t={t} />
    {[0, 1, 2, 3].map((i) => {
      const u = ((t * 0.03 + i / 4) % 1 + 1) % 1;
      return <path key={i} d={`M${560 + i * 260},${180 - u * 60} l20,-40 l-16,0 l20,-40`} stroke={YEL} strokeWidth={10} fill="none" strokeLinecap="round" opacity={1 - u} />;
    })}
  </g>
);
export const HEART: React.FC<SP> = ({t}) => (
  <g>
    <Inside />
    {[0, 1].map((i) => {
      const u = ((t / 30) * HEART_BPS + i * 0.5) % 1;
      return <circle key={i} cx={960} cy={480} r={260 + u * 400} fill="none" stroke={RED} strokeWidth={14} opacity={0.5 * (1 - u)} />;
    })}
    <HeartShape x={960} y={500} s={1.25} t={t} />
  </g>
);
export const HEARTSLOW: React.FC<SP> = ({t}) => (
  <g>
    <Inside c="#F3E2DA" />
    <HeartShape x={960} y={500} s={1.15} t={t} bps={1.1} />
  </g>
);
export const LUNGS: React.FC<SP> = ({t}) => (
  <g>
    <Inside />
    <LungsShape x={960} y={520} s={1.25} t={t} rate={0.9} amp={1.4} />
    {[0, 1, 2, 3, 4].map((i) => {
      const u = ((t * 0.025 + i / 5) % 1 + 1) % 1;
      return <circle key={i} cx={960 + (i - 2) * 40} cy={60 + u * 260} r={18} fill={WHITE} stroke={INK} strokeWidth={5} opacity={1 - u} />;
    })}
  </g>
);
export const LUNGSCALM: React.FC<SP> = ({t}) => (
  <g>
    <Inside c="#F3E2DA" />
    <LungsShape x={960} y={520} s={1.2} t={t} rate={0.4} amp={0.8} />
  </g>
);
export const STOPWATCH: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Stopwatch x={960} y={480} r={300} a={t * 6} />
    <Runner x={1500} y={860} s={0.9} t={t} />
  </g>
);
export const CHATTER: React.FC<SP> = ({t, g}) => {
  const pop = (k: number) => easeBack(clamp((g - wf(41) - 8 - k * 10) / 10), 2.4);
  return (
    <g>
      <Paper />
      <Ground />
      {[0, 1, 2, 3].map((i) => (
        <Person key={i} x={420 + i * 360} y={860} s={1.05} j={CROWDJ[i]} t={t} face={i % 2 ? 'think' : 'normal'} ps={i === 1 ? HANDUP : {}} />
      ))}
      <Bubble x={420} y={260} s={0.75 * pop(0)} tail={1}>
        <KneeShape x={0} y={20} s={0.18} crack={1} />
      </Bubble>
      <Bubble x={900} y={200} s={0.75 * pop(1)}>
        <Stopwatch x={0} y={10} r={60} a={g * 20} />
      </Bubble>
      <Bubble x={1440} y={260} s={0.75 * pop(2)}>
        <BrainShape x={0} y={30} s={0.3} t={t} lights={1} face="normal" />
      </Bubble>
    </g>
  );
};
export const KNEEBAD: React.FC<SP> = ({t}) => (
  <g>
    <Inside c="#EDE3D2" />
    <KneeShape x={960} y={470} s={0.95} wear={0.6} crack={0.5 + 0.5 * Math.sin(t * 0.3)} face="sad" />
    <QMark x={1400} y={420} s={1.3} rot={10} />
  </g>
);
export const FAST: React.FC<SP> = ({t}) => (
  <g>
    <Street t={t} speed={2.4} />
    {Array.from({length: 7}).map((_, i) => (
      <path key={i} d={`M${200 + ((i * 97 + t * 30) % 400)},${420 + i * 50} l-260,0`} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={0.4} />
    ))}
    <Runner x={960} y={860} s={1.5} t={t} sp={2} sweat={1} face="wow" lean={16} />
  </g>
);
export const BRAINJOY: React.FC<SP> = ({t}) => (
  <g>
    <Inside c="#EFE0EE" />
    <BrainShape x={960} y={470} s={1.3} t={t} lights={1} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d="M0,-26 L7,-7 L26,-7 L11,5 L17,24 L0,12 L-17,24 L-11,5 L-26,-7 L-7,-7 Z" transform={`translate(${960 + Math.cos(i + t * 0.03) * 560} ${470 + Math.sin(i * 1.3 + t * 0.03) * 300}) scale(1.6) rotate(${t * 2})`} fill={YEL} stroke={INK} strokeWidth={4} />
    ))}
  </g>
);
export const PRESQ: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Ground />
    <Pres x={760} y={860} s={1.55} g={g} t={t} face="think" ps={SHRUG} />
    <QMark x={1180} y={420} s={1.4} rot={-8 + 6 * Math.sin(t * 0.1)} />
    <QMark x={1420} y={330} s={0.9} rot={12} />
    <QMark x={1360} y={600} s={0.7} rot={-14} />
  </g>
);
export const TWOWAYS: React.FC<SP> = ({t, g}) => {
  const a = smooth(clamp((g - wf(92)) / 20));
  const b = smooth(clamp((g - wf(98)) / 20));
  return (
    <g>
      <Paper />
      <Ground />
      <Pres x={420} y={860} s={1.4} g={g} t={t} ps={POINT} />
      <Arrow x1={720} y1={520} x2={1080} y2={330} p={a} />
      <Arrow x1={720} y1={560} x2={1080} y2={700} p={b} />
      <g opacity={a} transform={`translate(1300 300) scale(${0.4 + 0.6 * a})`}>
        <circle r={170} fill={WHITE} stroke={INK} strokeWidth={10} />
        <HeartShape x={0} y={10} s={0.42} t={t} face={false} />
      </g>
      <g opacity={b} transform={`translate(1300 700) scale(${0.4 + 0.6 * b})`}>
        <circle r={170} fill={WHITE} stroke={INK} strokeWidth={10} />
        <StampTool x={0} y={110} s={0.7} down={0} />
      </g>
    </g>
  );
};
export const STAMPTOOL: React.FC<SP> = ({t, g}) => {
  const ph = (t % 40) / 40;
  const down = ph < 0.15 ? ph / 0.15 : ph < 0.3 ? 1 : Math.max(0, 1 - (ph - 0.3) / 0.3);
  return (
    <g>
      <Paper />
      <rect x={900} y={560} width={560} height={300} fill={WHITE} stroke={INK} strokeWidth={9} transform="rotate(-3 1180 710)" />
      {t > 8 && <rect x={1050} y={630} width={260} height={150} rx={20} fill="none" stroke={RED} strokeWidth={16} opacity={0.75} transform="rotate(-8 1180 705)" />}
      <StampTool x={1180} y={420} s={1.2} down={down} />
      <Pres x={520} y={860} s={1.4} g={g} t={t} face="smile" ps={POINT} />
    </g>
  );
};
export const INTRO: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Ground />
    <Pres x={460} y={860} s={1.45} g={g} t={t} ps={POINT} face="smile" />
    <Runner x={1250} y={860} s={1.55} t={t} amp={0.35} sp={0.6} face="smile" />
  </g>
);
export const SPLITM: React.FC<SP> = ({t}) => (
  <Split t={t}>
    <MuscleShape x={1440} y={470} s={0.9} t={t} />
  </Split>
);
export const SPLITH: React.FC<SP> = ({t}) => (
  <Split t={t}>
    <HeartShape x={1440} y={470} s={0.95} t={t} />
  </Split>
);
export const SPLITL: React.FC<SP> = ({t}) => (
  <Split t={t} sweat={0.8} face="wow">
    <LungsShape x={1440} y={500} s={0.95} t={t} rate={1.1} amp={1.5} />
  </Split>
);
export const SPLITCALM: React.FC<SP> = ({t}) => (
  <Split t={t} bg="#F3E2DA" face="smile">
    <HeartShape x={1300} y={420} s={0.6} t={t} bps={1.4} />
    <LungsShape x={1620} y={500} s={0.55} t={t} rate={0.5} amp={0.8} />
  </Split>
);
export const ATP: React.FC<SP> = ({t}) => (
  <g>
    <Inside />
    <g transform={`translate(960 450) rotate(${8 * Math.sin(t * 0.08)})`}>
      <circle r={260} fill={YEL} opacity={0.25 + 0.1 * Math.sin(t * 0.2)} />
      <Coin x={0} y={0} s={3} />
    </g>
    {Array.from({length: 6}).map((_, i) => {
      const u = ((t * 0.02 + i / 6) % 1 + 1) % 1;
      return <Coin key={i} x={960 + Math.cos(i * 1.05) * (240 + u * 500)} y={450 + Math.sin(i * 1.05) * (180 + u * 320)} s={0.6} rot={t * 3 + i * 40} o={1 - u} />;
    })}
  </g>
);
export const CELLPAY: React.FC<SP> = ({t}) => (
  <g>
    <Inside />
    <MuscleShape x={1300} y={480} s={0.8} t={t} />
    {[0, 1, 2].map((i) => (
      <Cell key={i} x={360} y={260 + i * 230} s={1.1} t={t} />
    ))}
    {Array.from({length: 5}).map((_, i) => {
      const u = ((t * 0.025 + i / 5) % 1 + 1) % 1;
      const row = i % 3;
      return <Coin key={i} x={460 + u * 600} y={260 + row * 230 - Math.sin(u * Math.PI) * 120} s={0.6} rot={u * 360} o={u < 0.9 ? 1 : (1 - u) * 10} />;
    })}
  </g>
);
export const PIGGY: React.FC<SP> = ({t}) => (
  <g>
    <Inside />
    <g transform="translate(760 500)">
      <path d="M-200,-260 L200,-260 L180,240 Q180,280 140,280 L-140,280 Q-180,280 -180,240 Z" fill="#E8F4F8" stroke={INK} strokeWidth={12} opacity={0.95} />
      <Coin x={-40} y={220} s={0.8} />
      <Coin x={60} y={226} s={0.8} rot={30} />
    </g>
    <g transform="translate(1380 520)">
      <rect x={-60} y={-300} width={120} height={600} rx={30} fill={WHITE} stroke={INK} strokeWidth={12} />
      <rect x={-40} y={200 - 40 * Math.abs(Math.sin(t * 0.05))} width={80} height={80 + 40 * Math.abs(Math.sin(t * 0.05))} rx={16} fill={RED} />
    </g>
  </g>
);
export const GLYCO: React.FC<SP> = ({t}) => {
  const br = clamp((t - 14) / 40);
  return (
    <g>
      <Inside />
      {Array.from({length: 9}).map((_, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const bx = 760 + col * 70;
        const by = 380 + row * 70 + (col % 2) * 35;
        const dx = (rand(i, 2) - 0.5) * 900 * br;
        const dy = (rand(i, 3) - 0.5) * 500 * br;
        return (
          <g key={i}>
            <Hexa x={bx + dx} y={by + dy} s={1.3} rot={br * 120 * (rand(i, 4) - 0.5)} o={1 - br * 0.9} />
            {br > 0.3 && <Coin x={bx + dx * 1.1} y={by + dy * 1.1} s={0.5 * clamp((br - 0.3) * 2)} rot={t * 4} />}
          </g>
        );
      })}
      {br < 0.2 &&
        [0, 1, 2, 3].map((i) => <path key={i} d={`M${790 + i * 50},${360} l0,240`} stroke={INK} strokeWidth={6} opacity={0.4} />)}
    </g>
  );
};
export const STORE: React.FC<SP> = ({t}) => (
  <g>
    <Inside />
    <MuscleShape x={960} y={500} s={1.15} t={t} c={0.2} />
    {Array.from({length: 12}).map((_, i) => (
      <Hexa key={i} x={700 + (i % 6) * 100} y={460 + Math.floor(i / 6) * 86 + (i % 2) * 40} s={0.9} />
    ))}
  </g>
);
export const FLOWMAP: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Silhouette x={960} y={460} s={0.66} t={t} show={['heart', 'legs', 'stomach', 'lungs']} dim={['stomach']} arrows={clamp(t / 30)} />
  </g>
);
export const STOMACH: React.FC<SP> = ({t}) => (
  <g>
    <Inside c="#F1E3D3" />
    <StomachShape x={960} y={380} s={1.05} t={t} />
  </g>
);
export const VESSEL: React.FC<SP> = ({t}) => (
  <g>
    <Inside />
    <path d="M-200,520 Q400,380 960,520 Q1500,660 2200,500" stroke={INK} strokeWidth={200} fill="none" />
    <path d="M-200,520 Q400,380 960,520 Q1500,660 2200,500" stroke="#E57B72" strokeWidth={176} fill="none" />
    {Array.from({length: 10}).map((_, i) => {
      const u = ((t * 0.012 + i / 10) % 1 + 1) % 1;
      const x = -200 + u * 2400;
      const y = 520 + Math.sin(u * 6) * 60;
      return (
        <g key={i} transform={`translate(${x} ${y + (i % 3 - 1) * 40})`}>
          <ellipse rx={46} ry={30} fill={RED} stroke={INK} strokeWidth={6} />
          <circle cx={30} cy={-34} r={20} fill={WHITE} stroke={INK} strokeWidth={5} />
        </g>
      );
    })}
    <MuscleShape x={1700} y={170} s={0.4} t={t} glow={1} />
  </g>
);
export const TIRED: React.FC<SP> = ({t}) => (
  <g>
    <Street t={t} speed={0.5} />
    <Runner x={900} y={860} s={1.55} t={t} sp={0.55} amp={0.7} sweat={1} face="wow" lean={18} />
  </g>
);
export const SLOW: React.FC<SP> = ({t}) => (
  <g>
    <Street t={t} speed={0.25} />
    <Runner x={1000} y={860} s={1.5} t={t} sp={0.35} amp={0.5} sweat={0.7} face="wow" />
    <g transform={`translate(${520 + t * 0.6} 860)`}>
      <ellipse cx={0} cy={-10} rx={110} ry={20} fill="#B9C98A" stroke={INK} strokeWidth={6} />
      <circle cx={-10} cy={-80} r={70} fill="#D89B5A" stroke={INK} strokeWidth={8} />
      <path d="M-10,-80 m-40,0 a40,40 0 1 1 40,40" stroke={INK} strokeWidth={6} fill="none" />
      <path d="M90,-20 L110,-80 M110,-20 L130,-70" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
  </g>
);
export const GEARS: React.FC<SP> = ({t, g}) => {
  const sync = clamp((g - wf(394)) / 60);
  const jit = (1 - sync) * 10 * Math.sin(t * 1.3);
  return (
    <g>
      <Paper />
      <Gear x={600} y={470} r={170} rot={t * 2 + jit}>
        <HeartShape x={0} y={14} s={0.35} t={t} face={false} />
      </Gear>
      <Gear x={960} y={330} r={150} rot={-t * 2.2 - jit * 1.3}>
        <LungsShape x={0} y={20} s={0.3} t={t} rate={0.9} />
      </Gear>
      <Gear x={1320} y={500} r={170} rot={t * 2 + jit * 0.7}>
        <MuscleShape x={0} y={0} s={0.2} t={t} />
      </Gear>
    </g>
  );
};
export const ENGINE: React.FC<SP> = ({t}) => {
  const sh = 6 * Math.sin(t * 2.1);
  return (
    <g>
      <Paper c="#E3EAEE" />
      <Ground />
      {Array.from({length: 20}).map((_, i) => (
        <circle key={i} cx={rand(i, 2) * 1920} cy={((rand(i, 3) * 900 + t * 3) % 900)} r={6 + rand(i, 4) * 6} fill={WHITE} stroke="#B9C3CC" strokeWidth={2} />
      ))}
      <g transform={`translate(${960 + sh * 0.3} ${700 + Math.abs(sh) * 0.5})`}>
        <path d="M-420,60 L-420,-60 Q-400,-120 -300,-130 L-180,-240 L200,-240 L320,-130 L420,-110 Q460,-90 460,0 L460,60 Z" fill="#C96A4A" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <path d="M-150,-215 L180,-215 L270,-130 L-260,-130 Z" fill="#CFE6F2" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d="M-150,-215 L-80,-130 M40,-215 L100,-130" stroke={WHITE} strokeWidth={14} opacity={0.8} />
        {[-260, 280].map((xx) => (
          <g key={xx} transform={`translate(${xx} 60)`}>
            <circle r={84} fill={INK} />
            <circle r={36} fill={GRAY} stroke={INK} strokeWidth={6} />
          </g>
        ))}
        {[0, 1, 2].map((i) => {
          const u = ((t * 0.04 + i / 3) % 1 + 1) % 1;
          return <circle key={i} cx={-470 - u * 200} cy={20 - u * 80} r={30 + u * 50} fill="#CFD5DA" stroke={INK} strokeWidth={5} opacity={1 - u} />;
        })}
      </g>
    </g>
  );
};
export const ADAPT: React.FC<SP> = ({t}) => (
  <g>
    <Street t={t} speed={1} />
    <Runner x={900} y={860} s={1.5} t={t} face="smile" />
    <g transform="translate(1550 220)">
      <rect x={-200} y={-90} width={400} height={180} rx={20} fill={WHITE} stroke={INK} strokeWidth={9} />
      <path d={`M-180,0 ${Array.from({length: 18}).map((_, i) => `L${-180 + i * 21},${i % 6 === 3 ? -50 : i % 6 === 4 ? 30 : 0}`).join(' ')}`} transform={`translate(${-((t * 3) % 126)} 0)`} stroke={RED} strokeWidth={8} fill="none" clipPath="url(#ecg)" />
      <defs>
        <clipPath id="ecg">
          <rect x={-190} y={-80} width={380} height={160} />
        </clipPath>
      </defs>
    </g>
  </g>
);
export const FINISH: React.FC<SP> = ({t}) => {
  const stop = smooth(clamp(t / 40));
  return (
    <g>
      <Street t={t * (1 - stop)} />
      <g transform="translate(1250 860)">
        <rect x={-10} y={-420} width={20} height={420} fill={GRAY} stroke={INK} strokeWidth={6} />
        <rect x={0} y={-420} width={180} height={110} fill={WHITE} stroke={INK} strokeWidth={7} />
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={(i % 4) * 45} y={-420 + Math.floor(i / 4) * 55} width={45} height={55} fill={(i + Math.floor(i / 4)) % 2 ? INK : WHITE} />
        ))}
      </g>
      <Runner x={900} y={860} s={1.55} t={t} amp={1 - stop} ps={stop > 0.6 ? {la: [40, 60], ra: [40, 60], ll: [14, 0], rl: [14, 0], lean: 16} : undefined} sweat={1} face="happy" />
    </g>
  );
};
export const HAPPY: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Ground />
    <Sun x={1500} y={240} r={110} t={t} />
    <Runner x={900} y={860} s={1.6} t={t} ps={{la: [150, 20], ra: [150, 20], ll: [10, 0], rl: [10, 0]}} face="happy" />
    {Array.from({length: 8}).map((_, i) => (
      <path key={i} d="M0,-24 L6,-6 L24,0 L6,6 L0,24 L-6,6 L-24,0 L-6,-6 Z" transform={`translate(${900 + Math.cos(i * 0.8 + t * 0.05) * 330} ${430 + Math.sin(i * 0.8 + t * 0.05) * 200}) scale(${1.4 + 0.4 * Math.sin(t * 0.3 + i)})`} fill={YEL} stroke={INK} strokeWidth={4} />
    ))}
  </g>
);
export const BRAINCLEAR: React.FC<SP> = ({t}) => (
  <g>
    <rect x={-1200} y={-800} width={4320} height={2680} fill="#CDEBF7" />
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={((i * 700 + t * 4) % 2400) - 300} cy={180 + i * 90} rx={160} ry={60} fill={WHITE} stroke={INK} strokeWidth={6} />
    ))}
    <BrainShape x={960} y={520} s={1.2} t={t} lights={0.6} />
  </g>
);
export const BRAINQ: React.FC<SP> = ({t}) => (
  <g>
    <Inside c="#EFE0EE" />
    <BrainShape x={860} y={500} s={1.15} t={t} lights={0.3} face="think" />
    <QMark x={1440} y={430} s={1.5} rot={8 * Math.sin(t * 0.1)} />
  </g>
);
export const BOARD: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Ground />
    <rect x={820} y={140} width={960} height={560} rx={20} fill="#2F4A3A" stroke={INK} strokeWidth={14} />
    {[
      <KneeShape key="k" x={0} y={0} s={0.17} />,
      <BrainShape key="b" x={0} y={20} s={0.26} t={t} face="normal" />,
      <Stopwatch key="s" x={0} y={10} r={56} a={g * 6} />,
      <text key="p" x={0} y={40} textAnchor="middle" fontFamily="Club" fontSize={120} fill={YEL} stroke={INK} strokeWidth={8} paintOrder="stroke">+</text>,
      <Trophy key="t" x={0} y={10} s={0.36} />,
      <QMark key="q" x={0} y={60} s={0.75} />,
    ].map((icon, i) => {
      const k = easeBack(clamp((t - 6 - i * 6) / 10), 2.4);
      return (
        <g key={i} transform={`translate(${980 + (i % 3) * 320} ${290 + Math.floor(i / 3) * 270}) scale(${k})`}>
          <circle r={105} fill={PAPER} stroke={INK} strokeWidth={8} />
          {icon}
        </g>
      );
    })}
    <Pres x={430} y={860} s={1.4} g={g} t={t} ps={POINT} />
  </g>
);
export const PRES: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Ground />
    <rect x={1180} y={520} width={460} height={340} fill={PAPER2} stroke={INK} strokeWidth={9} />
    <g transform="translate(1300 520)">
      <rect x={-30} y={-180} width={60} height={180} rx={10} fill="#DDEFF7" stroke={INK} strokeWidth={7} />
      <rect x={-30} y={-80} width={60} height={80} fill={CART} opacity={0.8} />
    </g>
    <g transform="translate(1500 520)">
      <path d="M-50,0 L-20,-120 L-20,-180 L20,-180 L20,-120 L50,0 Z" fill="#DDEFF7" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-40,-30 L40,-30 L50,0 L-50,0 Z" fill={PINK} />
    </g>
    <Pres x={700} y={860} s={1.55} g={g} t={t} ps={Math.floor(g / 60) % 2 ? POINT : {la: [40, 70], ra: [30, 60]}} />
  </g>
);
export const CARD = (n: string, icon: (t: number) => React.ReactNode): React.FC<SP> => ({t}) => <MythCard n={n} t={t}>{icon(t)}</MythCard>;
export const CARD1 = CARD('1', () => <KneeShape x={0} y={0} s={0.5} crack={1} />);
export const CARD2 = CARD('2', (t) => <BrainShape x={0} y={30} s={0.75} t={t} lights={1} />);
export const CARD3 = CARD('3', (t) => <Stopwatch x={0} y={20} r={170} a={t * 24} />);
export const CARD4 = CARD('4', (t) => (
  <g>
    {[-1, 0, 1].map((i) => (
      <text key={i} x={i * 140} y={60 - Math.abs(i) * -20} textAnchor="middle" fontFamily="Club" fontSize={260 + 30 * Math.sin(t * 0.2 + i)} fill={YEL} stroke={INK} strokeWidth={16} paintOrder="stroke">
        +
      </text>
    ))}
  </g>
));
export const CARD5 = CARD('5', () => <Trophy x={0} y={10} s={1.1} />);
export const CARD6 = CARD('?', (t) => (
  <g>
    <Runner x={0} y={200} s={0.95} t={t} sp={0.5} amp={0.6} sweat={1} face="wow" lean={16} />
  </g>
));
export const KNEEHIT: React.FC<SP> = ({t}) => {
  const ph = (t % 22) / 22;
  const hit = Math.exp(-ph * 8);
  return (
    <g>
      <Inside c="#EDE3D2" />
      <KneeShape x={760} y={470 + hit * 14} s={0.95} bend={0.25 + 0.25 * Math.sin((t / 22) * 2 * Math.PI)} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${980 + i * 40},${470 - 40 + i * 40} l${80 + hit * 60},0`} stroke={YEL} strokeWidth={12} strokeLinecap="round" opacity={hit} />
      ))}
      <g transform="translate(1450 860)">
        <Runner x={0} y={0} s={1.05} t={t} sp={0.95} />
      </g>
    </g>
  );
};
export const KNEE: React.FC<SP> = ({t}) => (
  <g>
    <Inside c="#EDE3D2" />
    <KneeShape x={960} y={470} s={1.0} bend={0.3 + 0.3 * Math.sin(t * 0.08)} />
    <g opacity={0.5 + 0.5 * Math.sin(t * 0.15)}>
      <ellipse cx={960} cy={480} rx={180} ry={60} fill="none" stroke={YEL} strokeWidth={10} />
    </g>
  </g>
);
export const KNEEWORN: React.FC<SP> = ({t}) => (
  <g>
    <Inside c="#EDE3D2" />
    <KneeShape x={960} y={470} s={1.0} wear={clamp(t / 50)} bend={0.2} face="sad" />
    <QMark x={1360} y={360} s={1} rot={10} />
  </g>
);
export const KNEEOK: React.FC<SP> = ({t}) => (
  <g>
    <Inside c="#EDE3D2" />
    <KneeShape x={760} y={470} s={0.95} bend={0.3 + 0.3 * Math.sin(t * 0.12)} face="smile" />
    <g transform="translate(1400 860)">
      <Runner x={0} y={0} s={1.1} t={t} face="smile" />
    </g>
  </g>
);
export const COHORT: React.FC<SP> = ({t, g}) => {
  const hl = clamp((g - wf(593)) / 20);
  return (
    <g>
      <Paper />
      {Array.from({length: 30}).map((_, i) => {
        const run = i % 4 === 1 || i % 7 === 3;
        return <Mini key={i} x={300 + (i % 10) * 145} y={330 + Math.floor(i / 10) * 230} s={1.3} run={run ? 1 : 0} t={t} hl={run && hl > 0.5} />;
      })}
      {hl > 0 && <KneeShape x={1700} y={420} s={0.3 * hl} face="smile" />}
    </g>
  );
};
export const BARS: React.FC<SP> = ({t, g}) => {
  let hi = -1;
  if (g >= wf(654) && g < wf(677)) hi = Math.floor((g - wf(654)) / 40) % 2 === 0 ? 0 : 1;
  if (g >= wf(722) && g < wf(740)) hi = 2;
  return <BarChart t={t} g={g} hi={hi} />;
};
export const SURVEY: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    {Array.from({length: 60}).map((_, i) => (
      <Mini key={i} x={150 + (i % 15) * 115 + (Math.floor(i / 15) % 2) * 50} y={300 + Math.floor(i / 15) * 150} s={0.85} run={1} t={t + i * 3} />
    ))}
    <g transform="translate(1560 500) rotate(6)">
      <rect x={-150} y={-200} width={300} height={400} rx={16} fill={WHITE} stroke={INK} strokeWidth={10} />
      <rect x={-60} y={-224} width={120} height={50} rx={10} fill={GRAY} stroke={INK} strokeWidth={7} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={-110} y={-130 + i * 64} width={34} height={34} fill={WHITE} stroke={INK} strokeWidth={5} />
          {t > 10 + i * 8 && <path d={`M-104,${-112 + i * 64} l10,12 l18,-24`} stroke={GREEN} strokeWidth={7} fill="none" strokeLinecap="round" />}
          <path d={`M-56,${-112 + i * 64} L100,${-112 + i * 64}`} stroke={LINE} strokeWidth={10} strokeLinecap="round" />
        </g>
      ))}
    </g>
  </g>
);
export const NOREL: React.FC<SP> = ({t, g}) => {
  const icons = [<Calendar key="c" x={0} y={0} s={0.7} flip={t / 6} />, <Stopwatch key="s" x={0} y={10} r={100} a={t * 8} />, <Road key="r" x={0} y={0} s={1} />];
  const starts = [wf(698), wf(700), wf(703)];
  return (
    <g>
      <Paper />
      {icons.map((ic, i) => {
        const k = easeBack(clamp((g - starts[i]) / 10), 2.4);
        return (
          <g key={i} transform={`translate(${520 + i * 440} 330) scale(${k})`}>
            <circle r={170} fill={WHITE} stroke={INK} strokeWidth={10} />
            {ic}
            <g transform="translate(0 300)">
              <rect x={-150} y={-60} width={300} height={120} rx={14} fill={WHITE} stroke={INK} strokeWidth={8} />
              <path d={`M-120,${10 * Math.sin(t * 0.2 + i)} L120,${-10 * Math.sin(t * 0.2 + i)}`} stroke={GRAY} strokeWidth={10} strokeLinecap="round" />
            </g>
          </g>
        );
      })}
    </g>
  );
};
export const SCALE: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Scale x={1180} y={300} s={1.05} tilt={6 * Math.sin(t * 0.06)} left={<Check x={0} y={-40} s={0.8} />} right={<Warn x={0} y={-50} s={0.6} />} />
    <Pres x={380} y={860} s={1.35} g={g} t={t} face="think" ps={{la: [40, 70], ra: [30, 60]}} />
  </g>
);
export const MAGNIFY: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Ground />
    {Array.from({length: 7}).map((_, i) => (
      <Mini key={i} x={260 + i * 220} y={860} s={1.6} run={i % 2} t={t} />
    ))}
    <g transform={`translate(${760 + 300 * Math.sin(t * 0.03)} 520)`}>
      <Magnifier x={0} y={0} s={1.2} />
    </g>
  </g>
);
export const CLOUDS: React.FC<SP> = ({t}) => (
  <g>
    <rect x={-1200} y={-800} width={4320} height={2680} fill="#CDEBF7" />
    {Array.from({length: 7}).map((_, i) => (
      <g key={i} transform={`translate(${((i * 380 - t * 5) % 2600 + 2600) % 2600 - 300} ${200 + (i % 3) * 260})`}>
        <ellipse rx={200} ry={70} fill={WHITE} stroke={INK} strokeWidth={7} />
        <circle cx={-60} cy={-40} r={70} fill={WHITE} stroke={INK} strokeWidth={7} />
        <circle cx={50} cy={-50} r={80} fill={WHITE} stroke={INK} strokeWidth={7} />
        <ellipse rx={190} ry={60} fill={WHITE} />
      </g>
    ))}
    <g transform={`translate(0 ${-20 * Math.sin(t * 0.05)})`}>
      <ellipse cx={960} cy={800} rx={300} ry={70} fill={WHITE} stroke={INK} strokeWidth={8} />
      <Runner x={960} y={790} s={1.4} t={t} face="happy" />
    </g>
  </g>
);
export const MICE: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Ground />
    <g transform="translate(1200 520)">
      <circle r={300} fill="none" stroke={INK} strokeWidth={16} />
      <g transform={`rotate(${-t * 6})`}>
        {Array.from({length: 16}).map((_, i) => (
          <path key={i} d="M0,0 L0,-300" transform={`rotate(${i * 22.5})`} stroke={GRAY} strokeWidth={5} />
        ))}
      </g>
      <circle r={300} fill="none" stroke={GRAY} strokeWidth={8} />
      <path d="M0,0 L-80,340 M0,0 L80,340" stroke={INK} strokeWidth={16} />
      <Mouse x={0} y={290} s={0.9} t={t} />
    </g>
    <Pres x={430} y={860} s={1.35} g={g} t={t} ps={POINT} />
  </g>
);
export const RECEPT: React.FC<SP> = ({t, g}) => {
  const p = smooth(clamp((g - wf(809)) / 36));
  return (
    <g>
      <Inside c="#EFE0EE" />
      <path d="M-200,780 L2200,780" stroke={INK} strokeWidth={10} />
      {[0, 1, 2].map((i) => (
        <Lock key={i} x={520 + i * 440} y={700} s={1} c={GREEN} open={p} />
      ))}
      {[0, 1, 2].map((i) => (
        <KeyPiece key={i} x={520 + i * 440} y={260 + p * 440} s={0.9} c={YEL} rot={(1 - p) * (i - 1) * 20} />
      ))}
    </g>
  );
};
export const BODYNET: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Silhouette x={960} y={460} s={0.66} t={t} show={['brain']} />
    {Array.from({length: 14}).map((_, i) => {
      const a = rand(i, 3);
      const b = rand(i, 4);
      const x1 = 960 + (a - 0.5) * 180;
      const y1 = 80 + b * 620;
      const x2 = 960 + (rand(i, 5) - 0.5) * 200;
      const y2 = 80 + rand(i, 6) * 620;
      const on = 0.5 + 0.5 * Math.sin(t * 0.2 + i);
      return (
        <g key={i}>
          <path d={`M${x1},${y1} L${x2},${y2}`} stroke={YEL} strokeWidth={8} opacity={0.8} />
          <circle cx={x1} cy={y1} r={12 + 6 * on} fill={YEL} stroke={INK} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);
export const TRIAL: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Ground />
    <rect x={600} y={620} width={720} height={40} fill="#8A6440" stroke={INK} strokeWidth={8} />
    <Person x={400} y={860} s={1.3} j={J_B} t={t} ps={{ra: [80, 30]}} />
    <Blindfold x={400} y={860 - 1.3 * 302} s={1.3} />
    <Stick x={1520} y={860} s={1.3} coat face="normal" pose={pose({la: [80, 30]})} flip />
    <Blindfold x={1520} y={860 - 1.3 * 302} s={1.3} />
    <Pill x={800} y={600} s={0.8} />
    <Pill x={1120} y={600} s={0.8} c2={WHITE} rot={-20} />
    <text x={960} y={460} textAnchor="middle" fontFamily="Club" fontSize={160} fill={YEL} stroke={INK} strokeWidth={14} paintOrder="stroke">
      ?
    </text>
  </g>
);
export const BLOCK: React.FC<SP> = ({t, g}) => {
  const x = clamp((g - wf(852)) / 14);
  return (
    <g>
      <Inside c="#EFE0EE" />
      <Lock x={700} y={620} s={1.3} c={BLUE} />
      <KeyPiece x={700} y={340} s={1.1} c="#9BC7F2" rot={-10} />
      <g opacity={x} transform={`translate(700 450) scale(${0.5 + 0.5 * easeBack(x, 2.4)})`}>
        <Cross x={0} y={0} s={2} />
      </g>
      <BrainShape x={1420} y={470} s={0.7} t={t} lights={1} />
    </g>
  );
};
export const COUCH: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Ground />
    <Couch x={760} y={860} s={1} />
    <Stick x={760} y={720} s={1.25} jersey={J_B} pose={pose({la: [30, 40], ra: [30, 40], ll: [80, -80], rl: [80, -80]})} face="think" blink={false} />
    <g transform="translate(1420 380)">
      <Stopwatch x={0} y={0} r={200} a={t * 3} mark={[0, 60 * clamp((g - wf(924)) / 30) - 0.01]} />
    </g>
  </g>
);
export const STOPWATCH5: React.FC<SP> = ({t}) => {
  const a = clamp(t / 50);
  return (
    <g>
      <Paper />
      <Stopwatch x={760} y={480} r={320} a={a * 60} mark={[0, 10 * a]} />
      <Runner x={1450} y={860} s={1.2} t={t} sp={0.7} face="smile" />
    </g>
  );
};
export const SPEEDO: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Speedo x={960} y={640} r={420} v={0.32 + 0.03 * Math.sin(t * 0.2)} />
  </g>
);
export const JOG: React.FC<SP> = ({t}) => (
  <g>
    <Street t={t} speed={0.6} />
    <Runner x={900} y={860} s={1.5} t={t} sp={0.65} face="happy" />
    <Sun x={1600} y={200} r={80} t={t} />
  </g>
);
export const LEVELS: React.FC<SP> = ({t}) => {
  const icons = [
    <Stopwatch key="a" x={0} y={10} r={80} a={t * 6} />,
    <Road key="b" x={0} y={0} s={0.75} />,
    <Calendar key="c" x={0} y={0} s={0.55} flip={t / 6} />,
    <Speedo key="d" x={0} y={40} r={100} v={0.5 + 0.3 * Math.sin(t * 0.1)} />,
  ];
  return (
    <g>
      <Paper />
      {icons.map((ic, i) => {
        const k = easeBack(clamp((t - i * 6) / 10), 2.4);
        return (
          <g key={i} transform={`translate(${330 + i * 420} 330) scale(${k})`}>
            <circle r={140} fill={WHITE} stroke={INK} strokeWidth={9} />
            {ic}
            <g transform="translate(0 290)">
              <HeartShape x={0} y={0} s={0.32} t={t + i * 5} face={false} />
            </g>
          </g>
        );
      })}
    </g>
  );
};
export const SAMEFIN: React.FC<SP> = ({t}) => {
  const a = clamp(t / 80);
  return (
    <g>
      <Paper />
      <path d="M200,420 L1700,420 M200,800 L1700,800" stroke={LINE} strokeWidth={12} strokeDasharray="30 24" />
      <rect x={1640} y={250} width={24} height={600} fill={GRAY} stroke={INK} strokeWidth={6} />
      <Check x={1780} y={300} s={0.8} o={a > 0.9 ? 1 : 0} />
      <Mini x={300 + 1250 * smooth(a)} y={420} s={1.6} run={1} t={t} />
      <Mini x={300 + 1250 * smooth(a)} y={800} s={1.6} run={1} t={t * 2} />
      {Array.from({length: 6}).map((_, i) => (
        <path key={i} d={`M${200 + i * 60},${770 - i * 4} l-80,0`} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.3} />
      ))}
    </g>
  );
};
export const OVERUSE: React.FC<SP> = ({t}) => (
  <g>
    <Street t={t} speed={1.4} />
    <Runner x={860} y={860} s={1.5} t={t} sp={1.4} sweat={1} face="wow" />
    <Warn x={1450} y={330} s={1.3 + 0.08 * Math.sin(t * 0.4)} />
  </g>
);
export const MEDAL: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Ground />
    <rect x={760} y={620} width={400} height={240} fill={PAPER2} stroke={INK} strokeWidth={9} />
    <Runner x={960} y={620} s={1.3} t={t} ps={{la: [150, 20], ra: [150, 20], ll: [10, 0], rl: [10, 0]}} face="happy" />
    <Medal x={960} y={620 - 1.3 * 200} s={0.6} />
    {Array.from({length: 10}).map((_, i) => (
      <rect key={i} x={(i * 197 + t * (4 + (i % 3))) % 1920} y={((i * 113 + t * 6) % 900)} width={20} height={30} fill={[YEL, RED, BLUE][i % 3]} transform={`rotate(${t * 5 + i * 30} ${(i * 197 + t * 4) % 1920} ${(i * 113 + t * 6) % 900})`} />
    ))}
  </g>
);
export const SPORTS: React.FC<SP> = ({t, g}) => {
  const panels: [number, React.ReactNode][] = [
    [
      wf(1115),
      <g key="n">
        <rect x={-210} y={-20} width={420} height={200} fill="#7FC4E8" />
        <path d={`M-210,${-10 + 8 * Math.sin(t * 0.3)} Q-100,-30 0,-10 Q100,10 210,-10`} stroke={INK} strokeWidth={8} fill="none" />
        <Stick x={0} y={40} s={0.5} jersey={J_RUN} pose={pose({la: [170 * Math.sin(t * 0.2), 0], ra: [-170 * Math.sin(t * 0.2), 0], ll: [90, 0], rl: [90, 0], lean: -90})} face="smile" blink={false} />
      </g>,
    ],
    [
      wf(1117),
      <g key="c">
        {[-90, 90].map((xx) => (
          <g key={xx} transform={`translate(${xx} 120) rotate(${t * 8})`}>
            <circle r={70} fill="none" stroke={INK} strokeWidth={10} />
            <path d="M-70,0 L70,0 M0,-70 L0,70" stroke={GRAY} strokeWidth={4} />
          </g>
        ))}
        <path d="M-90,120 L-20,20 L60,20 L90,120 M-20,20 L0,120" stroke={RED} strokeWidth={12} fill="none" strokeLinejoin="round" />
        <Stick x={-10} y={70} s={0.5} jersey={J_RUN} pose={pose({la: [120, 20], ra: [120, 20], ll: [60 + 30 * Math.sin(t * 0.3), -60], rl: [60 - 30 * Math.sin(t * 0.3), -60], lean: 20})} face="smile" blink={false} />
      </g>,
    ],
    [
      wf(1119),
      <g key="t">
        <Stick x={-40} y={170} s={0.6} jersey={J_RUN} pose={pose({ra: [100 + 60 * Math.sin(t * 0.2), 20]})} face="smile" blink={false} />
        <circle cx={80 + 40 * Math.sin(t * 0.2)} cy={-40} r={22} fill="#D7E85A" stroke={INK} strokeWidth={5} />
      </g>,
    ],
    [
      wf(1122),
      <g key="a">
        <Stick x={0} y={170} s={0.6} jersey={J_D} pose={pose({la: [150 + 20 * Math.sin(t * 0.4), 0], ra: [150 - 20 * Math.sin(t * 0.4), 0], ll: [20 + 15 * Math.sin(t * 0.4), 0], rl: [20 - 15 * Math.sin(t * 0.4), 0]})} face="happy" blink={false} />
      </g>,
    ],
  ];
  return (
    <g>
      <Paper />
      {panels.map(([f0, el], i) => {
        const k = easeBack(clamp((g - Math.min(f0, wf(1108) + 10 + i * 14)) / 10), 2.2);
        return (
          <g key={i} transform={`translate(${300 + i * 440} 440) scale(${k})`}>
            <rect x={-210} y={-200} width={420} height={400} rx={24} fill={WHITE} stroke={INK} strokeWidth={10} />
            <g>{el}</g>
          </g>
        );
      })}
    </g>
  );
};
export const SWIM: React.FC<SP> = ({t}) => (
  <g>
    <rect x={-1200} y={-800} width={4320} height={2680} fill="#7FC4E8" />
    {Array.from({length: 6}).map((_, i) => (
      <path key={i} d={`M-200,${200 + i * 140} ${Array.from({length: 14}).map((_, k) => `Q${-130 + k * 180},${200 + i * 140 + (k % 2 ? 24 : -24) + 8 * Math.sin(t * 0.1 + i)} ${-40 + k * 180},${200 + i * 140}`).join(' ')}`} stroke="#5AA6D3" strokeWidth={8} fill="none" />
    ))}
    <Stick x={960} y={600} s={1.3} jersey={J_RUN} pose={pose({la: [170 * Math.sin(t * 0.2), 0], ra: [-170 * Math.sin(t * 0.2), 0], ll: [20 * Math.sin(t * 0.5), 0], rl: [-20 * Math.sin(t * 0.5), 0], lean: -90})} face="happy" blink={false} />
    {[0, 1, 2].map((i) => {
      const u = ((t * 0.03 + i / 3) % 1 + 1) % 1;
      return <circle key={i} cx={760 - u * 200} cy={560 - u * 140} r={16} fill={WHITE} stroke={INK} strokeWidth={4} opacity={1 - u} />;
    })}
  </g>
);
export const QUIT: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <Ground />
    <Stick x={900} y={860} s={1.5} jersey={J_RUN} pose={pose({la: [30, 40], ra: [30, 40], ll: [80, -80], rl: [80, -80], bob: 120})} face="normal" blink={false} hat="band" shoes={SHOES} />
    <path d="M1100,330 Q1200,250 1300,330" stroke={INK} strokeWidth={8} fill="none" opacity={0.5 + 0.5 * Math.sin(t * 0.2)} />
    <QMark x={1250} y={330} s={0.9} />
  </g>
);
export const YEARS: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <path d="M-100,760 Q600,640 1100,700 Q1600,760 2100,560" stroke="#6B6F75" strokeWidth={70} fill="none" />
    <path d="M-100,760 Q600,640 1100,700 Q1600,760 2100,560" stroke={YEL} strokeWidth={6} fill="none" strokeDasharray="40 30" />
    {[0, 1, 2, 3].map((i) => (
      <Calendar key={i} x={300 + i * 440} y={330 + (i % 2) * 40} s={0.6} flip={t / 5 + i * 3} />
    ))}
    <Runner x={300 + ((t * 6) % 1400)} y={720} s={0.8} t={t} />
  </g>
);
export const BIGCROWD: React.FC<SP> = ({t}) => {
  const k = clamp(t / 40);
  return (
    <g>
      <Paper />
      {Array.from({length: 150}).map((_, i) => {
        const show = rand(i, 1) < k * 1.1;
        return show ? <Mini key={i} x={90 + (i % 25) * 72} y={240 + Math.floor(i / 25) * 120} s={0.6} c={INK} /> : null;
      })}
    </g>
  );
};
export const COMPARE: React.FC<SP> = ({t}) => (
  <g>
    <Paper />
    <rect x={948} y={-400} width={24} height={2000} fill={YEL} stroke={INK} strokeWidth={6} />
    {Array.from({length: 12}).map((_, i) => (
      <Mini key={i} x={170 + (i % 4) * 200} y={420 + Math.floor(i / 4) * 200} s={1.1} run={1} t={t + i * 4} />
    ))}
    <Couch x={1440} y={760} s={0.9} />
    {Array.from({length: 6}).map((_, i) => (
      <Mini key={`b${i}`} x={1180 + (i % 3) * 260} y={i < 3 ? 380 : 560} s={1.1} />
    ))}
  </g>
);
const RiskMeter: React.FC<{t: number; pct: number; icon: React.ReactNode}> = ({t, pct, icon}) => {
  const p = smooth(clamp((t - 6) / 30));
  const h = 560 * (1 - (pct / 100) * p);
  return (
    <g>
      <Paper />
      <g transform="translate(700 820)">
        <rect x={-130} y={-580} width={260} height={580} rx={20} fill={WHITE} stroke={INK} strokeWidth={10} />
        <rect x={-110} y={-h - 10} width={220} height={h} rx={12} fill={GRAY} />
        <rect x={-130} y={-580} width={260} height={580} rx={20} fill="none" stroke={INK} strokeWidth={10} />
      </g>
      <Arrow x1={1000} y1={260} x2={1000} y2={260 + 420 * p} p={1} c={GREEN} w={40} />
      <g transform="translate(1400 470)">{icon}</g>
    </g>
  );
};
export const RISK30: React.FC<SP> = ({t}) => <RiskMeter t={t} pct={30} icon={<Runner x={0} y={300} s={1.1} t={t} face="smile" />} />;
export const RISK45: React.FC<SP> = ({t}) => <RiskMeter t={t} pct={45} icon={<HeartShape x={0} y={0} s={0.8} t={t} />} />;
export const PLUS3: React.FC<SP> = ({t}) => {
  const fl = clamp(t / 60);
  return (
    <g>
      <Paper />
      <g transform={`translate(960 470) rotate(${fl > 0.95 ? 0 : 0})`}>
        <path d="M-180,-300 L180,-300 L180,-260 Q180,-120 30,0 Q180,120 180,260 L180,300 L-180,300 L-180,260 Q-180,120 -30,0 Q-180,-120 -180,-260 Z" fill="#DDEFF7" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
        <path d={`M${-140 * (1 - fl)},${-250 + 200 * fl} L${140 * (1 - fl)},${-250 + 200 * fl} L0,-20 Z`} fill={YEL} stroke={INK} strokeWidth={6} />
        <path d={`M-150,280 Q0,${280 - 200 * fl} 150,280 Z`} fill={YEL} stroke={INK} strokeWidth={6} />
        <path d="M-220,-320 L220,-320 M-220,320 L220,320" stroke="#8A6440" strokeWidth={34} strokeLinecap="round" />
      </g>
      <Runner x={1500} y={860} s={1.1} t={t} face="happy" />
    </g>
  );
};
export const WARN: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Ground />
    <Warn x={1300} y={420} s={2 + 0.06 * Math.sin(t * 0.3)} />
    <Pres x={560} y={860} s={1.45} g={g} t={t} ps={HANDUP} />
  </g>
);
export const ASSOC: React.FC<SP> = ({t, g}) => {
  const hab = clamp((g - wf(1392)) / 20);
  return (
    <g>
      <Paper />
      <g transform="translate(560 420)">
        <circle r={220} fill={WHITE} stroke={INK} strokeWidth={10} />
        <Runner x={0} y={170} s={0.85} t={t} />
      </g>
      <g transform="translate(1360 420)">
        <circle r={220} fill={WHITE} stroke={INK} strokeWidth={10} />
        <Calendar x={0} y={0} s={0.9} flip={t / 6} />
      </g>
      <path d="M800,420 L1120,420" stroke={INK} strokeWidth={14} strokeDasharray="30 22" strokeLinecap="round" />
      <QMark x={960} y={380} s={0.8} />
      {hab > 0 && (
        <g opacity={hab}>
          <g transform="translate(760 760)">
            <circle r={70} fill={RED} stroke={INK} strokeWidth={8} />
            <path d="M0,-70 Q10,-100 40,-110" stroke="#5A4636" strokeWidth={10} fill="none" />
          </g>
          <g transform="translate(960 760)">
            <rect x={-90} y={-40} width={180} height={70} rx={14} fill={BLUE} stroke={INK} strokeWidth={8} />
            <rect x={-90} y={-70} width={60} height={40} rx={10} fill={WHITE} stroke={INK} strokeWidth={6} />
          </g>
          <g transform="translate(1160 760)">
            <path d="M-50,-60 L50,-60 L40,60 L-40,60 Z" fill="#CDEBF7" stroke={INK} strokeWidth={8} />
          </g>
        </g>
      )}
    </g>
  );
};
export const DOCTOR: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Ground />
    <rect x={1300} y={300} width={300} height={200} rx={16} fill={WHITE} stroke={INK} strokeWidth={9} />
    <path d="M1450,330 L1450,470 M1380,400 L1520,400" stroke={RED} strokeWidth={30} strokeLinecap="round" />
    <Runner x={640} y={860} s={1.45} t={t} ps={{}} face="normal" />
    <Stick x={1160} y={860} s={1.45} coat face="smile" pose={pose(POINT)} flip blink={Math.floor(g / 7) % 29 === 0} talk={0.3 * Math.abs(Math.sin(g * 0.4))} />
    <path d="M1135,430 Q1100,520 1160,540 Q1210,520 1185,430" stroke={INK} strokeWidth={8} fill="none" />
    <circle cx={1160} cy={548} r={14} fill={GRAY} stroke={INK} strokeWidth={5} />
  </g>
);
export const ASK: React.FC<SP> = ({t, g}) => (
  <g>
    <Paper />
    <Ground />
    <Pres x={560} y={860} s={1.5} g={g} t={t} ps={SHRUG} face="smile" />
    {[0, 1, 2].map((i) => {
      const k = easeBack(clamp((t - 8 - i * 8) / 10), 2.4);
      return (
        <g key={i} transform={`translate(${1150 + i * 220} ${260 + i * 170}) scale(${k * 0.8})`}>
          <rect x={-160} y={-80} width={320} height={160} rx={30} fill={WHITE} stroke={INK} strokeWidth={9} />
          <path d="M-100,80 L-120,130 L-60,80 Z" fill={WHITE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <path d="M-110,-30 L110,-30 M-110,20 L40,20" stroke={LINE} strokeWidth={16} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

export const SC: Record<string, React.FC<SP>> = {
  START, STREET, XRAY, MUSCLE, HEART, HEARTSLOW, LUNGS, LUNGSCALM, STOPWATCH, CHATTER, KNEEBAD, FAST, BRAINJOY, PRESQ, TWOWAYS, STAMPTOOL, INTRO,
  SPLITM, SPLITH, SPLITL, SPLITCALM, ATP, CELLPAY, PIGGY, GLYCO, STORE, FLOWMAP, STOMACH, VESSEL, TIRED, SLOW, GEARS, ENGINE, ADAPT, FINISH, HAPPY,
  BRAINCLEAR, BRAINQ, BOARD, PRES, CARD1, CARD2, CARD3, CARD4, CARD5, CARD6, KNEEHIT, KNEE, KNEEWORN, KNEEOK, COHORT, BARS, SURVEY, NOREL, SCALE,
  MAGNIFY, CLOUDS, MICE, RECEPT, BODYNET, TRIAL, BLOCK, COUCH, STOPWATCH5, SPEEDO, JOG, LEVELS, SAMEFIN, OVERUSE, MEDAL, SPORTS, SWIM, QUIT, YEARS,
  BIGCROWD, COMPARE, RISK30, RISK45, PLUS3, WARN, ASSOC, DOCTOR, ASK,
};
