// Decorados stickman: intro (biblioteca) y dato 1 (la guillotina).
import React from 'react';
import {rand} from './cam';
import {blinkAt, talkAt} from './common';
import {Candle, Letter, Raven, pose} from './tudor';
import {reachP} from './rig';
import {warp} from './story';
import {Crowd, Fog, Glow, GOLD, GOLD2, Hand, INK, P, SP, Sky, Torch, WHITE, YEL, YEL2} from './kit';

const WOOD = '#4A2E1C';
const WOOD2 = '#2E1B10';
const BOOKC = ['#7A1F1F', '#1F3D6B', '#2D5A3A', '#6B4A1F', '#4A2A5A', '#8A6A2A', '#3A3A3A'];
const LOUIS = '#2B3F8C';

// ---------------------------------------------------------------- 01 pasillo de la biblioteca (estático: el primer y el último cuadro deben coincidir)
const VP = {x: 540, y: 860};
const depth = (k: number) => 1 - 1 / (1 + 2.6 * k); // 0..~0.72
const wallPt = (side: -1 | 1, k: number, h: number) => {
  const d = depth(k) / depth(1);
  const nx = 540 + side * 620;
  const fx = 540 + side * 170;
  const ny0 = 1980;
  const ny1 = -120;
  const fy0 = 1150;
  const fy1 = 560;
  const x = nx + (fx - nx) * d;
  const y0 = ny0 + (fy0 - ny0) * d;
  const y1 = ny1 + (fy1 - ny1) * d;
  return [x, y0 + (y1 - y0) * h] as const;
};
const quad = (side: -1 | 1, k0: number, k1: number, h0: number, h1: number) => {
  const a = wallPt(side, k0, h0);
  const b = wallPt(side, k1, h0);
  const c = wallPt(side, k1, h1);
  const d = wallPt(side, k0, h1);
  return `M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]} L${d[0]},${d[1]} Z`;
};
const SHELF_H = [0.04, 0.24, 0.44, 0.64, 0.84];
const Wall: React.FC<{side: -1 | 1}> = ({side}) => (
  <g>
    <path d={quad(side, 0, 1, 0, 1)} fill={WOOD} stroke={INK} strokeWidth={8} />
    {SHELF_H.map((h, r) => (
      <g key={r}>
        {Array.from({length: 22}).map((_, i) => {
          const k0 = i / 22;
          const k1 = k0 + (0.75 + 0.2 * rand(i, r + side * 7)) / 22;
          const bh = 0.13 + 0.05 * rand(i, r + 3 + side);
          return <path key={i} d={quad(side, k0, k1, h + 0.012, h + bh)} fill={BOOKC[Math.floor(rand(i, r * 3 + side * 11) * BOOKC.length)]} stroke={INK} strokeWidth={3} />;
        })}
        <path d={quad(side, 0, 1, h - 0.008, h + 0.012)} fill={WOOD2} stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </g>
);
export const S01: React.FC<SP> = () => (
  <g>
    <Sky id="s01" stops={['#120B07', '#2A180D', '#3B2412']} />
    {/* pared del fondo con ventana de luna */}
    <rect x={370} y={560} width={340} height={590} fill="#24160D" stroke={INK} strokeWidth={8} />
    <path d="M470,900 L470,700 Q540,620 610,700 L610,900 Z" fill="#7FA3C9" stroke={INK} strokeWidth={8} />
    <path d="M540,640 L540,900 M470,790 L610,790" stroke={INK} strokeWidth={6} />
    <Glow id="g01a" x={540} y={760} r={220} c="#BFD8FF" o={0.35} />
    {/* piso */}
    <path d={`M-80,1980 L370,1150 L710,1150 L1160,1980 Z`} fill="#5A3420" stroke={INK} strokeWidth={8} />
    {[0.15, 0.32, 0.5, 0.7].map((d) => (
      <line key={d} x1={540 - 620 * (1 - d) - 170 * d} y1={1980 - 830 * d} x2={540 + 620 * (1 - d) + 170 * d} y2={1980 - 830 * d} stroke="#3E2414" strokeWidth={5} />
    ))}
    <path d="M440,1980 L520,1150 L560,1150 L640,1980 Z" fill="#7A1F1F" opacity={0.85} />
    <Wall side={-1} />
    <Wall side={1} />
    {/* lámparas del techo */}
    {[0.15, 0.45].map((k) => (
      <g key={k}>
        <line x1={540} y1={-200} x2={540} y2={200 + 260 * k} stroke={INK} strokeWidth={6} />
        <Glow id={`g01l${k}`} x={540} y={240 + 260 * k} r={260 - 120 * k} c={YEL} o={0.35} />
        <path d={`M${500 + 20 * k},${200 + 260 * k} L${580 - 20 * k},${200 + 260 * k} L${600 - 30 * k},${250 + 260 * k} L${480 + 30 * k},${250 + 260 * k} Z`} fill={GOLD2} stroke={INK} strokeWidth={6} />
      </g>
    ))}
    {/* mesa de lectura con los tres libros que brillan */}
    <Glow id="g01b" x={540} y={1050} r={300} c={YEL} o={0.55} />
    <path d="M400,1110 L680,1110 L700,1135 L380,1135 Z" fill={WOOD} stroke={INK} strokeWidth={6} />
    <path d="M395,1135 L395,1200 M685,1135 L685,1200" stroke={INK} strokeWidth={10} />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${495 + i * 45} 1108)`}>
        <rect x={-17} y={-90 + i * 6} width={34} height={90 - i * 6} fill={YEL} stroke={INK} strokeWidth={5} />
        <line x1={-10} y1={-70 + i * 6} x2={10} y2={-70 + i * 6} stroke={GOLD2} strokeWidth={4} />
      </g>
    ))}
  </g>
);

// ---------------------------------------------------------------- 02 estante con tres libros brillando
export const Shelf: React.FC<{t: number; glow: number; pull?: number; close?: number}> = ({t, glow, pull = 1, close = 0}) => (
  <g>
    <Sky id="s02" stops={['#1E120A', '#2E1B10']} />
    {[220, 760, 1300, 1840].map((y, r) => (
      <g key={y}>
        <rect x={-100} y={y - 470} width={1280} height={470} fill="#24150C" />
        {Array.from({length: 13}).map((_, i) => {
          const x = -60 + i * 96 + rand(i, r) * 10;
          const h = 330 + rand(i, r + 9) * 110;
          const glowing = r === 1 && i >= 5 && i <= 7;
          if (glowing) return null;
          return (
            <g key={i}>
              <rect x={x} y={y - h} width={86} height={h} fill={BOOKC[Math.floor(rand(i, r + 2) * BOOKC.length)]} stroke={INK} strokeWidth={8} />
              <rect x={x + 10} y={y - h + 50} width={66} height={14} fill={GOLD2} opacity={0.7} />
              <rect x={x + 10} y={y - 80} width={66} height={14} fill={GOLD2} opacity={0.7} />
            </g>
          );
        })}
        <rect x={-100} y={y} width={1280} height={50} fill={WOOD} stroke={INK} strokeWidth={8} />
      </g>
    ))}
    {/* los tres libros */}
    <Glow id="g02" x={540} y={560} r={560} c={YEL} o={0.55 * glow + 0.08 * glow * Math.sin(t * 0.15)} />
    {[0, 1, 2].map((i) => {
      const x = 420 + i * 120;
      const lift = pull * (30 + 10 * Math.sin(t * 0.08 + i * 2));
      const k = Math.min(1, Math.max(0, close * 3 - i));
      return (
        <g key={i} transform={`translate(${x} ${760 - lift})`}>
          <rect x={-52} y={-440 + i * 20} width={104} height={440 - i * 20} rx={6} fill={k > 0 ? '#C99A12' : YEL} stroke={INK} strokeWidth={9} />
          <rect x={-40} y={-380 + i * 20} width={80} height={16} fill={GOLD2} />
          <rect x={-40} y={-80} width={80} height={16} fill={GOLD2} />
          <circle cx={0} cy={-230 + i * 10} r={22} fill={YEL2} stroke={GOLD2} strokeWidth={6} />
        </g>
      );
    })}
    {Array.from({length: 18}).map((_, i) => {
      const u = ((t * 0.006 + rand(i, 4)) % 1 + 1) % 1;
      return <circle key={i} cx={330 + rand(i, 5) * 420 + 20 * Math.sin(t * 0.05 + i)} cy={760 - u * 700} r={4 + 5 * rand(i, 6)} fill={YEL2} opacity={glow * Math.sin(u * Math.PI)} />;
    })}
  </g>
);
export const S02: React.FC<SP> = ({t}) => <Shelf t={t} glow={Math.min(1, t / 20)} />;

// ---------------------------------------------------------------- 03 París, 1789, atardecer
export const S03: React.FC<SP> = ({t}) => (
  <g>
    <Sky id="s03" stops={['#3B1E4A', '#B8452C', '#F2A541', '#F7D27A']} />
    <Glow id="g03" x={620} y={1000} r={520} c="#FFE2A0" o={0.6} />
    <circle cx={620} cy={1010 + t * 0.15} r={130} fill="#FFE9A8" />
    {/* Notre-Dame */}
    <g fill="#2A1A24" stroke={INK} strokeWidth={6}>
      <rect x={230} y={700} width={140} height={460} />
      <rect x={470} y={700} width={140} height={460} />
      <rect x={370} y={860} width={100} height={300} />
      <circle cx={420} cy={930} r={40} fill="#4A2A30" />
      <path d="M230,700 L370,700 L370,690 L230,690 Z M470,700 L610,700 L610,690 L470,690 Z" />
    </g>
    {/* techos */}
    {Array.from({length: 14}).map((_, i) => {
      const x = -60 + i * 90;
      const h = 120 + rand(i, 3) * 160;
      return (
        <g key={i}>
          <path d={`M${x},1220 L${x},${1220 - h} L${x + 45},${1180 - h} L${x + 90},${1220 - h} L${x + 90},1220 Z`} fill="#3A2230" stroke={INK} strokeWidth={5} />
          <rect x={x + 30} y={1200 - h * 0.6} width={20} height={26} fill={YEL} opacity={0.6 + 0.4 * rand(i, 4)} />
        </g>
      );
    })}
    {/* río */}
    <rect x={-100} y={1220} width={1280} height={900} fill="#5A3A5A" />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={420 + 40 * Math.sin(t * 0.05 + i)} y1={1260 + i * 70} x2={820 + 40 * Math.sin(t * 0.05 + i)} y2={1260 + i * 70} stroke="#F7C86A" strokeWidth={8} opacity={0.5} strokeLinecap="round" />
    ))}
    {/* bandera */}
    <g transform="translate(540 700)">
      <line x1={0} y1={0} x2={0} y2={-160} stroke={INK} strokeWidth={6} />
      <g transform={`skewY(${5 * Math.sin(t * 0.2)})`}>
        <rect x={0} y={-160} width={36} height={70} fill="#1F3C88" />
        <rect x={36} y={-160} width={36} height={70} fill={WHITE} />
        <rect x={72} y={-160} width={36} height={70} fill="#C8102E" />
      </g>
    </g>
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${150 + i * 300 + t * 1.2},${400 + i * 60} q20,-20 40,0 q20,-20 40,0`} stroke={INK} strokeWidth={6} fill="none" />
    ))}
  </g>
);

// ---------------------------------------------------------------- 13 la guillotina desde abajo, cielo gris, cuervos
export const Guillotine: React.FC<{x: number; y: number; s?: number; blade?: number; shine?: number}> = ({x, y, s = 1, blade = 0, shine = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-20} width={600} height={70} fill="#5A3A22" stroke={INK} strokeWidth={10} />
    <rect x={-170} y={-1100} width={50} height={1080} fill="#6B4428" stroke={INK} strokeWidth={10} />
    <rect x={120} y={-1100} width={50} height={1080} fill="#6B4428" stroke={INK} strokeWidth={10} />
    <rect x={-210} y={-1150} width={420} height={60} fill="#5A3A22" stroke={INK} strokeWidth={10} />
    {/* hoja diagonal */}
    <g transform={`translate(0 ${blade})`}>
      <rect x={-120} y={-1090} width={240} height={90} fill="#3A2A1E" stroke={INK} strokeWidth={8} />
      <path d="M-120,-1000 L120,-1000 L120,-940 L-120,-860 Z" fill="#B8C2CC" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-110,-875 L110,-950" stroke={WHITE} strokeWidth={8} opacity={0.6 + 0.4 * shine} />
    </g>
    {/* cepo */}
    <rect x={-120} y={-330} width={240} height={110} fill="#6B4428" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-275} r={34} fill="#1A120C" stroke={INK} strokeWidth={6} />
    <rect x={-240} y={-220} width={480} height={60} fill="#5A3A22" stroke={INK} strokeWidth={8} />
    <path d="M-170,-160 L-170,-20 M170,-160 L170,-20" stroke={INK} strokeWidth={10} />
  </g>
);
export const S13: React.FC<SP> = ({t}) => (
  <g>
    <Sky id="s13" stops={['#3A3F48', '#6B7078', '#9A9EA4']} />
    {Array.from({length: 6}).map((_, i) => (
      <ellipse key={i} cx={((i * 260 + t * 0.8) % 1500) - 200} cy={200 + (i % 3) * 140} rx={260} ry={70} fill="#55595F" opacity={0.6} />
    ))}
    <Guillotine x={540} y={1560} s={1.12} shine={0.5 + 0.5 * Math.sin(t * 0.1)} />
    <Raven x={((180 + t * 3) % 1300) - 100} y={360 + 20 * Math.sin(t * 0.1)} s={0.9} f={t * 3} />
    <Raven x={((700 + t * 2.2) % 1300) - 100} y={480} s={0.7} f={t * 3 + 5} />
    <Raven x={((1000 + t * 2.6) % 1300) - 100} y={260} s={0.6} f={t * 3 + 9} />
    <Fog t={t} y={1460} o={0.5} />
  </g>
);

// ---------------------------------------------------------------- 04 Guillotin en el atril
const Hall: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sky id="sHall" stops={['#3A2218', '#5A3422', '#3A2218']} />
    {[100, 380, 700, 980].map((x) => (
      <g key={x}>
        <rect x={x - 80} y={200} width={160} height={900} fill="#2E1A12" />
        <path d={`M${x - 110},140 Q${x},${300 + 10 * Math.sin(t * 0.05 + x)} ${x + 110},140 L${x + 110},1100 L${x + 70},1100 Q${x},500 ${x - 70},1100 L${x - 110},1100 Z`} fill="#8C1B1B" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <rect x={-100} y={100} width={1280} height={60} fill={GOLD2} stroke={INK} strokeWidth={6} />
    <rect x={-100} y={1100} width={1280} height={900} fill="#3A2416" />
  </g>
);
const Lectern: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-110,0 L-80,-300 L80,-300 L110,0 Z" fill="#6B4428" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-140,-300 L140,-300 L120,-350 L-120,-350 Z" fill="#5A3A22" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-60,-360 L60,-372 L60,-352 L-60,-342 Z" fill={WHITE} stroke={INK} strokeWidth={5} />
  </g>
);
export const Doc: React.FC<{x: number; y: number; s: number; g: number; face?: 'normal' | 'think' | 'wow' | 'smile' | 'happy'; pose?: ReturnType<typeof pose>; talk?: boolean; flip?: boolean}> = ({x, y, s, g, face = 'normal', pose: ps, talk, flip}) => (
  <P x={x} y={y} s={s} outfit="frock" hair="wig" cravat face={face} pose={ps} talk={talk ? talkAt(g) : 0} blink={blinkAt(g, 3)} flip={flip} />
);
export const S04: React.FC<SP> = ({t, g}) => {
  const D = {x: 540, y: 1540, s: 2.1};
  const up = t > 40;
  return (
    <g>
      <Hall t={t} />
      <Glow id="g04" x={540} y={760} r={500} c={YEL} o={0.25} />
      <Doc x={D.x} y={D.y} s={D.s} g={g} face={up ? 'think' : 'normal'} talk pose={pose({ra: up ? [165, -15] : [40, 60], la: [30, 50]})} />
      <Lectern x={540} y={1600} s={1.15} />
    </g>
  );
};
// ---------------------------------------------------------------- 05 la Asamblea
export const S05: React.FC<SP> = ({t, g}) => (
  <g>
    <Hall t={t} />
    <Doc x={540} y={1060} s={1.1} g={g} face="smile" talk pose={pose({ra: [150, 0], la: [30, 40]})} />
    <Lectern x={540} y={1075} s={0.6} />
    <Crowd y0={1180} rows={4} t={t} s0={0.55} color="#2A2E3A" hats seed={4} dy={110} />
    {/* papeles de aprobación al aire */}
    {Array.from({length: 8}).map((_, i) => {
      const u = ((t * 0.012 + rand(i, 8)) % 1 + 1) % 1;
      return <rect key={i} x={100 + rand(i, 9) * 880} y={1300 - u * 700} width={36} height={46} fill={WHITE} stroke={INK} strokeWidth={4} transform={`rotate(${t * 3 + i * 40} ${118 + rand(i, 9) * 880} ${1323 - u * 700})`} opacity={Math.sin(u * Math.PI)} />;
    })}
  </g>
);

// ---------------------------------------------------------------- 06 Luis XVI en su taller de cerrajería
const Padlock: React.FC<{x: number; y: number; s?: number; open?: number; rot?: number}> = ({x, y, s = 1, open = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M-40,${-60 - 40 * open} L-40,${-110 - 40 * open} Q-40,${-160 - 40 * open} 0,${-160 - 40 * open} Q40,${-160 - 40 * open} 40,${-110 - 40 * open} L40,-60`} fill="none" stroke="#8A8F96" strokeWidth={22} />
    <path d={`M-40,${-60 - 40 * open} L-40,${-110 - 40 * open} Q-40,${-160 - 40 * open} 0,${-160 - 40 * open} Q40,${-160 - 40 * open} 40,${-110 - 40 * open} L40,-60`} fill="none" stroke={INK} strokeWidth={6} opacity={0.4} />
    <rect x={-70} y={-70} width={140} height={120} rx={16} fill={GOLD} stroke={INK} strokeWidth={9} />
    <circle cx={0} cy={-20} r={14} fill={INK} />
    <path d="M-6,-20 L-10,20 L10,20 L6,-20 Z" fill={INK} />
  </g>
);
const Bench: React.FC<{y: number}> = ({y}) => (
  <g>
    <rect x={-100} y={y} width={1280} height={60} fill="#6B4428" stroke={INK} strokeWidth={10} />
    <rect x={-100} y={y + 60} width={1280} height={900} fill="#3A2416" />
  </g>
);
const Workshop: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sky id="s06" stops={['#2A1A10', '#4A2E1C']} />
    <Glow id="g06w" x={860} y={520} r={420} c="#FFD9A0" o={0.35} />
    <rect x={740} y={320} width={240} height={330} fill="#F7D9A0" stroke={INK} strokeWidth={10} />
    <path d="M860,320 L860,650 M740,485 L980,485" stroke={INK} strokeWidth={8} />
    {/* herramientas y llaves colgadas */}
    {Array.from({length: 7}).map((_, i) => (
      <g key={i} transform={`translate(${90 + i * 80} ${330 + 8 * Math.sin(t * 0.04 + i)}) rotate(${4 * Math.sin(t * 0.05 + i)})`}>
        <line x1={0} y1={-40} x2={0} y2={0} stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={14} r={16} fill="none" stroke={GOLD2} strokeWidth={8} />
        <path d="M0,30 L0,110 M0,90 L18,90 M0,104 L14,104" stroke={GOLD2} strokeWidth={8} />
      </g>
    ))}
  </g>
);
export const Louis: React.FC<{x: number; y: number; s: number; g: number; face?: 'normal' | 'happy' | 'smile' | 'sad' | 'wow' | 'think' | 'scared' | 'frown'; pose?: ReturnType<typeof pose>; wig?: boolean; talk?: boolean; flip?: boolean; back?: boolean; plain?: boolean}> = ({
  x,
  y,
  s,
  g,
  face = 'normal',
  pose: ps,
  wig = true,
  talk,
  flip,
  back,
  plain,
}) => (
  <P x={x} y={y} s={s} outfit={plain ? 'shirt' : 'frock'} color={plain ? '#F2EEE4' : LOUIS} hair={wig ? 'wig' : 'gray'} cravat={!plain} fat={0.5} face={face} pose={ps} talk={talk ? talkAt(g) : 0} blink={blinkAt(g, 7)} flip={flip} back={back} />
);
export const S06: React.FC<SP> = ({t, g}) => {
  const L = {x: 430, y: 1560, s: 2.0};
  const lk = {x: 720, y: 1190};
  return (
    <g>
      <Workshop t={t} />
      <Louis x={L.x} y={L.y} s={L.s} g={g} face="happy" pose={pose({ra: reachP(L.x, L.y, L.s, 1, lk.x - 60, lk.y - 20, 1), la: reachP(L.x, L.y, L.s, -1, 300, 1220, 1)})} />
      <Bench y={1230} />
      <Padlock x={lk.x} y={lk.y + 30} s={1.1} open={0.5 + 0.5 * Math.sin(t * 0.08)} />
      <Padlock x={900} y={1225} s={0.6} rot={10} />
      <Glow id="g06" x={lk.x} y={lk.y} r={200} c={YEL} o={0.3} />
    </g>
  );
};
// ---------------------------------------------------------------- 07 manos y cerradura (primer plano)
export const S07: React.FC<SP> = ({t}) => {
  const turn = Math.min(1, t / 50);
  return (
    <g>
      <Sky id="s07" stops={['#2A1A10', '#3E2616']} />
      <Glow id="g07" x={540} y={820} r={520} c="#FFD9A0" o={0.45} />
      <Padlock x={540} y={980} s={3.2} open={turn > 0.95 ? Math.min(1, (t - 48) / 10) : 0} />
      {/* llave */}
      <g transform={`translate(540 920) rotate(${-90 * turn})`}>
        <rect x={-10} y={-10} width={20} height={20} fill={INK} />
        <path d="M0,0 L0,-240" stroke={GOLD2} strokeWidth={26} strokeLinecap="round" />
        <circle cx={0} cy={-300} r={60} fill="none" stroke={GOLD2} strokeWidth={26} />
      </g>
      <Hand x={380} y={760} s={1.4} rot={60} sleeve={LOUIS} />
      <Hand x={760} y={1240} s={1.4} rot={-30} sleeve={LOUIS} />
      {turn > 0.95 && <circle cx={540} cy={700} r={30 + (t - 48) * 6} fill="none" stroke={YEL} strokeWidth={10} opacity={Math.max(0, 1 - (t - 48) / 20)} />}
    </g>
  );
};

// ---------------------------------------------------------------- 40 Luis señala el plano y dibuja la diagonal
export const S40: React.FC<SP> = ({t, g}) => {
  const L = {x: 300, y: 1440, s: 1.75};
  const D = {x: 850, y: 1440, s: 1.6};
  const draw = Math.min(1, Math.max(0, (g - warp(1112)) / 26)); // la diagonal se traza en «diagonal»
  const a = {x: 470, y: 760};
  const b = {x: 770, y: 640};
  const pen = {x: a.x + (b.x - a.x) * draw, y: a.y + (b.y - a.y) * draw};
  return (
    <g>
      <Workshop t={t} />
      {/* plano en la pared */}
      <g>
        <rect x={400} y={380} width={440} height={520} fill="#F1E2BC" stroke={INK} strokeWidth={10} transform="rotate(-2 620 640)" />
        <path d="M480,880 L480,450 M760,880 L760,450 M460,450 L780,450" stroke="#2B3F8C" strokeWidth={8} fill="none" />
        {/* hoja curva vieja, tachada */}
        <path d="M480,520 Q620,640 760,520 L760,560 Q620,690 480,560 Z" fill="none" stroke="#2B3F8C" strokeWidth={6} opacity={1 - draw * 0.3} />
        {g > warp(1075) && <path d="M470,500 L780,600 M780,500 L470,600" stroke="#C8102E" strokeWidth={10} opacity={Math.min(1, (g - warp(1075)) / 8)} strokeLinecap="round" />}
        {/* la diagonal nueva */}
        <path d={`M${a.x},${a.y} L${pen.x},${pen.y}`} stroke="#C8102E" strokeWidth={14} strokeLinecap="round" />
        {draw > 0 && draw < 1 && <circle cx={pen.x} cy={pen.y} r={18} fill={YEL} opacity={0.8} />}
        {draw >= 1 && <Glow id="g40" x={620} y={700} r={240} c={YEL} o={0.35 + 0.15 * Math.sin(t * 0.3)} />}
      </g>
      <Louis x={L.x} y={L.y} s={L.s} g={g} face={draw > 0 ? 'happy' : 'think'} pose={pose({ra: reachP(L.x, L.y, L.s, 1, draw > 0 ? pen.x : 470, draw > 0 ? pen.y : 700, 1), la: [20, 30]})} />
      <Doc x={D.x} y={D.y} s={D.s} g={g} flip face={draw >= 1 ? 'wow' : 'normal'} pose={pose({ra: [30, 40], la: [30, 40]})} />
      <Bench y={1440} />
    </g>
  );
};

// ---------------------------------------------------------------- 10 la multitud con antorchas frente al palacio
export const S10: React.FC<SP> = ({t}) => (
  <g>
    <Sky id="s10" stops={['#0E0E22', '#2A1A3A', '#5A2A2A']} />
    {/* palacio */}
    <g>
      <rect x={-60} y={560} width={1200} height={520} fill="#3A3448" stroke={INK} strokeWidth={10} />
      <path d="M380,560 L540,420 L700,560 Z" fill="#2E2A3A" stroke={INK} strokeWidth={10} />
      {Array.from({length: 11}).map((_, i) => (
        <g key={i}>
          <rect x={-30 + i * 105} y={640} width={56} height={150} fill={rand(i, 2) > 0.5 ? '#F7C86A' : '#1A1828'} stroke={INK} strokeWidth={6} />
          <rect x={-30 + i * 105} y={860} width={56} height={150} fill={rand(i, 3) > 0.6 ? '#F7C86A' : '#1A1828'} stroke={INK} strokeWidth={6} />
        </g>
      ))}
    </g>
    <Glow id="g10" x={540} y={1300} r={800} c="#FF7A1A" o={0.4} />
    <Crowd y0={1040} rows={4} t={t * 3} s0={0.6} color="#3A2A2A" hats={false} seed={9} dy={120} />
    {Array.from({length: 9}).map((_, i) => (
      <Torch key={i} x={60 + i * 120 + 20 * rand(i, 5)} y={980 + 80 * rand(i, 6) + 10 * Math.sin(t * 0.2 + i)} s={0.9} t={t} seed={i} />
    ))}
    {/* gorros rojos y picas */}
    {Array.from({length: 6}).map((_, i) => (
      <line key={i} x1={130 + i * 170} y1={1130} x2={150 + i * 170 + 10 * Math.sin(t * 0.1 + i)} y2={850} stroke={INK} strokeWidth={8} />
    ))}
  </g>
);

// ---------------------------------------------------------------- 11 el tribunal
export const S11: React.FC<SP> = ({t, g}) => (
  <g>
    <Sky id="s11" stops={['#20160F', '#3A2618']} />
    <rect x={-100} y={300} width={1280} height={700} fill="#2E1E14" />
    <path d="M440,320 L640,320 L640,520 L440,520 Z" fill="#1F3C88" stroke={INK} strokeWidth={6} />
    <rect x={506} y={320} width={68} height={200} fill={WHITE} />
    <rect x={574} y={320} width={66} height={200} fill="#C8102E" />
    {/* jueces */}
    {[220, 540, 860].map((x, i) => (
      <P key={x} x={x} y={1060} s={1.2} outfit="robe" color="#1A1A1A" hair="wig" face="frown" blink={blinkAt(g, 30 + i)} pose={pose({la: [30, 40], ra: [30, 40]})} />
    ))}
    <rect x={-100} y={880} width={1280} height={220} fill="#5A3A22" stroke={INK} strokeWidth={10} />
    <rect x={-100} y={1100} width={1280} height={900} fill="#2A1A10" />
    <Louis x={540} y={1740} s={1.7} g={g} face="sad" back pose={pose({la: [10, 0], ra: [10, 0]})} />
    <Glow id="g11" x={540} y={1300} r={420} c="#FFD9A0" o={0.18 + 0.04 * Math.sin(t * 0.1)} />
  </g>
);

// ---------------------------------------------------------------- 12 Luis triste, sin peluca, en la celda
export const S12: React.FC<SP> = ({t, g}) => (
  <g>
    <Sky id="s12" stops={['#2A2C33', '#3E4048']} />
    {Array.from({length: 10}).map((_, r) =>
      Array.from({length: 6}).map((__, c) => <rect key={`${r}-${c}`} x={-60 + c * 210 + (r % 2) * 105} y={r * 120} width={200} height={110} fill="#4A4C54" stroke="#2A2C33" strokeWidth={8} />),
    )}
    <rect x={640} y={300} width={260} height={300} fill="#A9C4E0" stroke={INK} strokeWidth={10} />
    {[690, 760, 830].map((x) => (
      <rect key={x} x={x} y={300} width={20} height={300} fill="#3A3A3A" stroke={INK} strokeWidth={4} />
    ))}
    <path d={`M650,600 L320,1500 L860,1500 L900,600 Z`} fill="#CFE2F5" opacity={0.18} />
    <Louis x={500} y={1640} s={2.3} g={g} face="sad" wig={false} plain pose={pose({la: [20, 30], ra: [20, 30], tilt: -6 + Math.sin(t * 0.03)})} />
  </g>
);

// ---------------------------------------------------------------- 14 la plaza con niebla, 21 de enero de 1793
export const S14: React.FC<SP> = ({t}) => (
  <g>
    <Sky id="s14" stops={['#5A5F68', '#8A8F98', '#AEB2B8']} />
    {/* edificios lejanos */}
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-60 + i * 160} y={760 - rand(i, 2) * 120} width={150} height={500} fill="#6E727A" stroke="#55595F" strokeWidth={6} />
    ))}
    <Guillotine x={540} y={1080} s={0.5} />
    <rect x={-100} y={1080} width={1280} height={900} fill="#6A6560" />
    <Fog t={t} y={900} o={0.45} />
    <Crowd y0={1150} rows={4} t={t} s0={0.45} color="#3A3A44" hats seed={14} dy={110} />
    {/* soldados con bayonetas en fila */}
    {Array.from({length: 9}).map((_, i) => (
      <line key={i} x1={40 + i * 125} y1={1150} x2={40 + i * 125} y2={1000} stroke="#2A2A2A" strokeWidth={6} />
    ))}
    <Fog t={t * 1.4} y={1500} o={0.35} c="#C9CDD2" />
  </g>
);

// ---------------------------------------------------------------- 15 sube las escaleras con el sacerdote (de espaldas)
export const S15: React.FC<SP> = ({t, g}) => {
  const up = Math.min(1, t / 100);
  return (
    <g>
      <Sky id="s15" stops={['#5A5F68', '#8A8F98']} />
      <Guillotine x={720} y={980} s={0.75} />
      <Fog t={t} y={700} o={0.3} />
      {/* escalera */}
      {Array.from({length: 8}).map((_, i) => (
        <rect key={i} x={260 - i * 10} y={1000 + i * 120} width={560 + i * 20} height={120} fill="#5A3A22" stroke={INK} strokeWidth={8} />
      ))}
      <Louis x={520} y={1480 - 240 * up} s={1.6} g={g} back plain wig={false} pose={pose({la: [10, 0], ra: [10, 0], bob: Math.abs(Math.sin(t * 0.15)) * 6})} />
      <P x={300} y={1720 - 240 * up} s={1.6} outfit="robe" color="#151515" hair="gray" back pose={pose({la: [40, 60], ra: [30, 40]})} />
      <Fog t={t * 1.3} y={1650} o={0.3} c="#C9CDD2" />
    </g>
  );
};

// ---------------------------------------------------------------- 16 los tambores
const Drummer: React.FC<{x: number; y: number; s: number; t: number; k: number}> = ({x, y, s, t, k}) => {
  const hit = Math.sin(t * 0.9 + k * 1.3);
  const dr = {x: x, y: y - 140 * s};
  return (
    <g>
      <P x={x} y={y} s={s} outfit="police" color="#1F3C88" bicorne face="frown" pose={pose({la: reachP(x, y, s, -1, dr.x - 40 * s, dr.y - 40 * s - 30 * s * Math.max(0, hit), 1), ra: reachP(x, y, s, 1, dr.x + 40 * s, dr.y - 40 * s - 30 * s * Math.max(0, -hit), 1)})} />
      <g transform={`translate(${dr.x} ${dr.y}) scale(${s})`}>
        <rect x={-70} y={-30} width={140} height={90} fill="#C8102E" stroke={INK} strokeWidth={8} />
        <path d="M-70,-30 L-20,60 L20,-30 L70,60" stroke={GOLD} strokeWidth={6} fill="none" />
        <ellipse cx={0} cy={-30} rx={70} ry={18} fill="#F2EEE4" stroke={INK} strokeWidth={8} />
      </g>
    </g>
  );
};
export const S16: React.FC<SP> = ({t}) => (
  <g>
    <Sky id="s16" stops={['#5A5F68', '#8A8F98']} />
    <Fog t={t} y={600} o={0.35} />
    <rect x={-100} y={1300} width={1280} height={700} fill="#6A6560" />
    <Drummer x={200} y={1300} s={1.3} t={t} k={0} />
    <Drummer x={880} y={1300} s={1.3} t={t} k={2} />
    <Drummer x={540} y={1560} s={1.75} t={t} k={1} />
  </g>
);

// ---------------------------------------------------------------- 17 la hoja arriba, empieza a caer (corte a negro antes)
export const S17: React.FC<SP> = ({t}) => (
  <g>
    <Sky id="s17" stops={['#2A2C33', '#5A5F68']} />
    <Guillotine x={540} y={2500} s={1.9} blade={t > 30 ? Math.pow((t - 30) / 40, 2) * 60 : 0} shine={1} />
    <Raven x={200 + t * 2} y={300} s={1} f={t * 3} />
  </g>
);

// ---------------------------------------------------------------- 18 la carta a la luz de la vela
export const S18: React.FC<SP> = ({t}) => {
  const w = Math.min(1, t / 100);
  return (
    <g>
      <Sky id="s18" stops={['#120A06', '#2A180D']} />
      <rect x={-100} y={1100} width={1280} height={900} fill="#4A2E1C" />
      <Glow id="g18" x={300} y={780} r={700} c="#FFB84A" o={0.45 + 0.05 * Math.sin(t * 0.4)} />
      <Candle x={240} y={1180} s={1.6} f={t} />
      <Letter x={600} y={1000} s={1.2} rot={-6} seal={false} />
      {/* renglones que se van escribiendo */}
      {Array.from({length: 7}).map((_, i) => {
        const k = Math.min(1, Math.max(0, w * 7 - i));
        return <path key={i} d={`M${470 - i * 3},${820 + i * 50} l${260 * k},${-28 * k}`} stroke="#3A2A1E" strokeWidth={6} strokeLinecap="round" opacity={0.85} />;
      })}
      {/* pluma */}
      <g transform={`translate(${470 + 260 * ((w * 7) % 1)} ${800 + Math.floor(Math.min(6.99, w * 7)) * 50 - 28 * ((w * 7) % 1)}) rotate(-35)`}>
        <path d="M0,0 L-14,-40 Q-40,-220 20,-330 Q30,-200 14,-40 Z" fill={WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M0,0 L-6,-120" stroke={INK} strokeWidth={4} />
      </g>
      <rect x={800} y={1080} width={90} height={110} rx={10} fill="#1A1A1A" stroke={INK} strokeWidth={6} />
    </g>
  );
};
