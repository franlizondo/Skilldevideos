// ¿Y el satélite?, cómo los ponen, la historia, lo frágil y el cierre.
import React from 'react';
import {rand} from './cam';
import {Lab} from './common';
import {Clock, INK, Question, Satellite, Stars, Stick, WHITE, YEL, YEL2} from './draw';
import {Glow, P, SP, Sky} from './kit';
import {reach} from './rig';
import {AFRICA, EURASIA} from './art';
import {Route, WorldMap, routeD} from './scenesA';
import {CABLE, Doc, LitCable, OC2, OC3, Ocean, SAND, SAND2, pose, seabedY} from './sea';
import {wf} from './story';

const CAM0 = {x: 540, y: 960, z: 1, r: 0};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SEPIA = ['#E9D3A6', '#C9A46A'];

// ---------------------------------------------------------------- P1 / P2 presentador en el laboratorio
export const P1: React.FC<SP> = ({t, g}) => {
  const D = {x: 540, y: 1625, s: 2.2};
  return (
    <Lab cam={CAM0}>
      <Doc x={D.x} y={D.y} s={D.s} g={g} t={t} face="think" pose={pose({ra: reach(D.x, D.y, D.s, 1, D.x + 40, D.y - 300 * D.s, 1), la: [20, 30]})} />
      <Satellite x={800} y={560 + 20 * Math.sin(t * 0.08)} s={0.6} rot={10 * Math.sin(t * 0.05)} />
      <Question x={300} y={560} s={1.1} rot={-10 + 6 * Math.sin(t * 0.2)} />
    </Lab>
  );
};
export const P2: React.FC<SP> = ({t, g}) => {
  const D = {x: 540, y: 1625, s: 2.2};
  return (
    <Lab cam={CAM0}>
      <Doc x={D.x} y={D.y} s={D.s} g={g} t={t} face="wow" pose={pose({ra: [150, 10], la: [150, 10]})} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${330 + i * 30},${600 - i * 10} l-30,-60`} stroke={INK} strokeWidth={12} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 0.4 + i)} />
      ))}
      {[0, 1, 2].map((i) => (
        <path key={`r${i}`} d={`M${750 - i * 30},${600 - i * 10} l30,-60`} stroke={INK} strokeWidth={12} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 0.4 + i)} />
      ))}
    </Lab>
  );
};

// ---------------------------------------------------------------- D1 pantalla dividida: satélite en la tormenta vs cable en calma
const flashAt = (t: number, every = 41) => {
  const k = t % every;
  return k < 3 ? 1 : k < 6 ? 0.4 : 0;
};
export const D1: React.FC<SP> = ({t}) => {
  const fl = flashAt(t + 10);
  return (
    <g>
      <defs>
        <clipPath id="dL">
          <rect x={-400} y={-400} width={936} height={2720} />
        </clipPath>
        <clipPath id="dR">
          <rect x={544} y={-400} width={1000} height={2720} />
        </clipPath>
      </defs>
      {/* izquierda: tormenta */}
      <g clipPath="url(#dL)">
        <Sky id="d1l" stops={['#1A2232', '#3A4458']} />
        {fl > 0 && <rect x={-400} y={-400} width={940} height={2720} fill="#DDE6FF" opacity={0.35 * fl} />}
        <Satellite x={270} y={520 + 10 * Math.sin(t * 0.1)} s={0.75} rot={-6 + 3 * Math.sin(t * 0.3)} />
        {Array.from({length: 5}).map((_, i) => (
          <ellipse key={i} cx={((i * 200 + t * 2) % 900) - 150} cy={900 + (i % 2) * 120} rx={190} ry={80} fill="#5A6478" stroke={INK} strokeWidth={8} />
        ))}
        <path d="M300,980 L250,1120 L300,1110 L240,1300" stroke={YEL2} strokeWidth={18} fill="none" opacity={fl} strokeLinejoin="round" />
        {/* señal que se corta */}
        {[0, 1, 2].map((i) => (
          <line key={i} x1={270} y1={600 + i * 120} x2={270} y2={660 + i * 120} stroke={YEL} strokeWidth={10} strokeLinecap="round" opacity={0.5 * (Math.sin(t * 0.6 + i * 2) > 0 ? 1 : 0.1)} />
        ))}
        {Array.from({length: 40}).map((_, i) => {
          const x = ((rand(i, 1) * 940 + t * 5) % 940) - 400;
          const y = ((rand(i, 2) * 2100 + t * 45) % 2100) - 100;
          return <line key={`r${i}`} x1={x} y1={y} x2={x - 16} y2={y + 60} stroke="#BFD0E0" strokeWidth={4} opacity={0.6} />;
        })}
        <rect x={-400} y={1500} width={940} height={900} fill="#2A3A55" />
      </g>
      {/* derecha: el cable en calma, lleno de luz */}
      <g clipPath="url(#dR)">
        <Ocean t={t} top={-500} bot={1450} id="d1r" x0={540} w={940} />
        {[0, 1, 2].map((k) => (
          <LitCable key={k} id={`d1c${k}`} t={t + k * 13} d={`M540,${1340 + k * 60} C700,${1330 + k * 60} 900,${1360 + k * 60} 1480,${1340 + k * 60}`} w={26} speed={0.025} n={8} />
        ))}
        <Glow id="d1g" x={810} y={1400} r={420} c={YEL} o={0.25} />
      </g>
      <rect x={530} y={-400} width={20} height={2720} fill={INK} />
      <rect x={536} y={-400} width={8} height={2720} fill={YEL} />
    </g>
  );
};

// ---------------------------------------------------------------- E1 el barco con el carretel gigante (travelling)
const Ship: React.FC<{x: number; y: number; s?: number; t: number; reelRot: number}> = ({x, y, s = 1, t, reelRot}) => (
  <g transform={`translate(${x} ${y + 8 * Math.sin(t * 0.08)}) rotate(${1.5 * Math.sin(t * 0.06)}) scale(${s})`}>
    <path d="M-330,-60 L330,-60 L280,70 L-290,70 Z" fill="#C8382E" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <rect x={-330} y={-60} width={660} height={30} fill={WHITE} stroke={INK} strokeWidth={8} />
    <rect x={120} y={-230} width={170} height={170} fill={WHITE} stroke={INK} strokeWidth={10} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={140 + i * 50} y={-200} width={30} height={30} fill="#7FC8FF" stroke={INK} strokeWidth={5} />
    ))}
    <rect x={180} y={-300} width={40} height={70} fill={YEL} stroke={INK} strokeWidth={8} />
    {/* carretel */}
    <g transform="translate(-120 -170)">
      <circle r={130} fill="#5A6B7B" stroke={INK} strokeWidth={12} />
      <g transform={`rotate(${reelRot})`}>
        {Array.from({length: 6}).map((_, i) => (
          <circle key={i} r={110 - i * 15} fill="none" stroke={i % 2 ? CABLE : '#3A3F48'} strokeWidth={14} />
        ))}
        <line x1={-130} y1={0} x2={130} y2={0} stroke={INK} strokeWidth={10} />
        <line x1={0} y1={-130} x2={0} y2={130} stroke={INK} strokeWidth={10} />
      </g>
      <circle r={22} fill={YEL} stroke={INK} strokeWidth={8} />
      <path d="M-150,110 L-110,110 L-90,170 L-170,170 Z" fill="#3A3F48" stroke={INK} strokeWidth={8} />
    </g>
  </g>
);
export const E1: React.FC<SP> = ({t}) => {
  const scroll = t * 6;
  const top = 880;
  const bot = 1720;
  return (
    <g>
      <Ocean t={t} top={top} bot={bot} id="e1" scroll={scroll} />
      {/* el cable baja desde la popa y queda en el fondo, que se mueve hacia la izquierda */}
      <LitCable id="e1c" t={t} d={`M330,${top + 40} C200,${top + 300} 120,${bot - 120} -200,${seabedY(-200, bot, scroll) + 6} L-400,${seabedY(-400, bot, scroll) + 6}`} w={18} speed={0.01} n={3} />
      <Ship x={560} y={top - 20} s={1.0} t={t} reelRot={-t * 4} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${((i * 400 - scroll * 0.3) % 1400 + 1400) % 1400 - 200},${300 + i * 90} q30,-24 60,0 q30,-24 60,0`} stroke={INK} strokeWidth={6} fill="none" />
      ))}
    </g>
  );
};
// ---------------------------------------------------------------- E3 travelling lateral siguiendo el cable por el fondo
export const E3: React.FC<SP> = ({t}) => {
  const scroll = t * 10;
  const bot = 1400;
  const pts: string[] = [];
  for (let x = -400; x <= 1480; x += 40) pts.push(`${x},${seabedY(x, bot, scroll) + 4}`);
  return (
    <g>
      <Ocean t={t} top={-200} bot={bot} id="e3" scroll={scroll} />
      <LitCable id="e3c" t={t} d={`M${pts.join(' L')}`} w={26} speed={0.01} n={5} />
      {/* rocas que pasan */}
      {Array.from({length: 4}).map((_, i) => {
        const x = ((i * 500 - scroll * 1.0) % 2000 + 2000) % 2000 - 400;
        return <path key={i} d={`M${x},${seabedY(x, bot, scroll) + 10} q40,-110 120,-90 q60,20 70,90 Z`} fill="#8A8F96" stroke={INK} strokeWidth={8} />;
      })}
    </g>
  );
};
// ---------------------------------------------------------------- E2 cerca de la costa, enterrado
export const E2: React.FC<SP> = ({t}) => {
  const dig = clamp(t / 50);
  const coast = 'M-400,1420 L300,1440 Q560,1420 760,1180 Q880,1040 1500,960 L1500,2400 L-400,2400 Z';
  return (
    <g>
      <Sky id="e2" stops={['#9FD8FF', '#D8F0FF']} />
      <rect x={-400} y={900} width={1300} height={700} fill={OC2} stroke={INK} strokeWidth={8} />
      <path d="M-400,900 L900,900" stroke={WHITE} strokeWidth={8} opacity={0.6} />
      <path d={coast} fill={SAND} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {Array.from({length: 30}).map((_, i) => (
        <circle key={i} cx={rand(i, 1) * 1500 - 300} cy={1500 + rand(i, 2) * 600} r={5 + 5 * rand(i, 3)} fill={SAND2} />
      ))}
      {/* casita de llegada del cable */}
      <rect x={950} y={880} width={190} height={120} fill={WHITE} stroke={INK} strokeWidth={10} />
      <path d="M930,880 L1045,800 L1160,880 Z" fill="#C8382E" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {/* zanja: el cable sale del agua y se mete bajo la arena */}
      <path d="M-400,1430 L250,1445" stroke={INK} strokeWidth={34} fill="none" />
      <path d="M-400,1430 L250,1445" stroke={CABLE} strokeWidth={22} fill="none" />
      <path d={`M250,1445 Q520,${1445 + 160 * dig} 720,${1330 + 100 * dig} Q880,1160 1040,1000`} stroke={INK} strokeWidth={34} fill="none" strokeDasharray={dig < 1 ? '0' : '0'} />
      <path d={`M250,1445 Q520,${1445 + 160 * dig} 720,${1330 + 100 * dig} Q880,1160 1040,1000`} stroke={CABLE} strokeWidth={22} fill="none" />
      {/* marca de profundidad: flecha doble */}
      <g opacity={dig}>
        <path d="M560,1440 L560,1590" stroke={YEL} strokeWidth={14} strokeLinecap="round" />
        <path d="M530,1470 L560,1430 L590,1470 M530,1560 L560,1600 L590,1560" stroke={YEL} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Glow id="e2g" x={560} y={1520} r={200} c={YEL} o={0.25 * dig} />
    </g>
  );
};

// ---------------------------------------------------------------- F1 la reina Victoria escribe el telegrama
export const F1: React.FC<SP> = ({t, g}) => {
  const Q = {x: 380, y: 1600, s: 2.0};
  const pen = {x: 700 + 60 * Math.sin(t * 0.25), y: 1180};
  return (
    <g>
      <Sky id="f1" stops={SEPIA} />
      <rect x={-200} y={300} width={1480} height={40} fill="#8A5A34" opacity={0.6} />
      {/* cuadro de fondo */}
      <rect x={720} y={420} width={260} height={320} fill="#8A5A34" stroke={INK} strokeWidth={10} />
      <rect x={745} y={445} width={210} height={270} fill="#E9D3A6" />
      <path d="M770,690 Q850,520 930,690 Z" fill="#2E7FB8" stroke={INK} strokeWidth={5} />
      <P x={Q.x} y={Q.y} s={Q.s} outfit="gown" color="#2A2A3A" hair="gray" crown pearls face="normal" blink={false} pose={pose({ra: reach(Q.x + 30 * Q.s, Q.y, Q.s, 1, pen.x, pen.y, 1), la: [20, 30]})} />
      {/* escritorio y telegrama */}
      <rect x={480} y={1200} width={700} height={50} fill="#6B4428" stroke={INK} strokeWidth={10} />
      <path d="M520,1250 L520,1620 M1140,1250 L1140,1620" stroke={INK} strokeWidth={16} />
      <g transform="rotate(-4 760 1150)">
        <rect x={620} y={1100} width={300} height={100} fill="#F7EBD0" stroke={INK} strokeWidth={6} />
        {Array.from({length: 4}).map((_, i) => (
          <line key={i} x1={640} y1={1120 + i * 20} x2={640 + Math.min(260, Math.max(0, (t * 6 - i * 120)))} y2={1120 + i * 20} stroke="#5A3A22" strokeWidth={5} />
        ))}
      </g>
      <path d={`M${pen.x},${pen.y} l40,-140`} stroke={WHITE} strokeWidth={14} strokeLinecap="round" />
      <path d={`M${pen.x},${pen.y} l40,-140`} stroke={INK} strokeWidth={4} />
      {/* manipulador del telégrafo con chispitas */}
      <g transform="translate(1050 1180)">
        <rect x={-60} y={-20} width={120} height={20} fill="#5A3A22" stroke={INK} strokeWidth={6} />
        <path d={`M-50,-30 L50,${-44 + 10 * (Math.sin(t * 0.8) > 0 ? 1 : 0)}`} stroke="#B8860B" strokeWidth={10} />
        {Math.sin(t * 0.8) > 0.6 && <path d="M60,-50 l18,-10 M60,-40 l22,0 M60,-30 l18,10" stroke={YEL} strokeWidth={6} />}
      </g>
      <Glow id="f1g" x={700} y={1000} r={500} c={YEL2} o={0.15} />
      <g opacity={0}>{g}</g>
    </g>
  );
};
// ---------------------------------------------------------------- F5 un cable cruza el Atlántico (1858)
export const F5: React.FC<SP> = ({t}) => {
  const p = clamp(t / 70);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#C9A46A" />
      <rect x={-200} y={-200} width={1480} height={2320} fill="#8A6A3E" opacity={0.25} />
      {/* costas viejas: América a la izquierda, Europa a la derecha */}
      <path d="M-200,300 Q120,500 60,800 Q0,1100 180,1300 Q100,1600 -200,1800 Z" fill="#E9D3A6" stroke={INK} strokeWidth={10} />
      <path d="M1280,250 Q960,420 1010,700 Q1060,1000 900,1200 Q1000,1500 1280,1700 Z" fill="#E9D3A6" stroke={INK} strokeWidth={10} />
      <path d="M960,560 Q900,620 940,700 Q1000,660 960,560 Z" fill="#E9D3A6" stroke={INK} strokeWidth={8} />
      {/* rosa de los vientos */}
      <g transform={`translate(540 1450) rotate(${t * 0.5})`} opacity={0.5}>
        <path d="M0,-140 L24,0 L0,140 L-24,0 Z M-140,0 L0,24 L140,0 L0,-24 Z" fill="#8A6A3E" stroke={INK} strokeWidth={6} />
      </g>
      <path d="M940,640 Q540,520 160,820" stroke={INK} strokeWidth={14} fill="none" strokeDasharray="1 0" pathLength={1} strokeDashoffset={0} opacity={0.25} />
      <path d="M940,640 Q540,520 160,820" pathLength={1} strokeDasharray={`${p} 2`} stroke="#5A3A22" strokeWidth={12} fill="none" strokeLinecap="round" />
      {/* la señal va lentísima */}
      <circle cx={940 - 780 * clamp(t / 400)} cy={640 - 140 * Math.sin(clamp(t / 400) * Math.PI) + 180 * clamp(t / 400)} r={18 + 6 * Math.sin(t * 0.3)} fill={YEL} stroke={INK} strokeWidth={5} />
    </g>
  );
};
// ---------------------------------------------------------------- F2 el reloj: 17 horas
export const F2: React.FC<SP> = ({t}) => {
  const a = t * 40;
  return (
    <g>
      <Sky id="f2" stops={SEPIA} />
      <Glow id="f2g" x={540} y={860} r={560} c={YEL2} o={0.3} />
      <g transform="translate(540 860)">
        <rect x={-30} y={-480} width={60} height={60} fill="#B8860B" stroke={INK} strokeWidth={8} />
        <circle cy={-480} r={40} fill="none" stroke={INK} strokeWidth={10} />
      </g>
      <Clock x={540} y={860} r={400} a={a} b={a / 12} face="#F7EBD0" sw={22} />
      {/* marcas de horas que pasan */}
      {Array.from({length: 17}).map((_, i) => {
        const on = a / 360 > i * 0.7;
        return on ? <circle key={i} cx={140 + (i % 9) * 100} cy={1380 + Math.floor(i / 9) * 100} r={30} fill={YEL} stroke={INK} strokeWidth={6} /> : null;
      })}
    </g>
  );
};
// ---------------------------------------------------------------- F3 el cable se apaga
export const F3: React.FC<SP> = ({t, g}) => {
  const die = wf(216);
  const off = clamp((g - die) / 10);
  const spark = g >= die && g < die + 16;
  return (
    <g>
      <Ocean t={t} top={-300} bot={1350} id="f3" sky={['#5A6478', '#8A94A8']} />
      <rect x={-400} y={-400} width={1880} height={2720} fill="#3A2A10" opacity={0.25} />
      <LitCable id="f3c" t={t} d={`M-400,${seabedY(-400, 1350) + 6} C200,1340 700,1370 1480,${seabedY(1480, 1350) + 6}`} w={30} on={1 - off} speed={0.006} n={4} />
      {spark &&
        Array.from({length: 12}).map((_, i) => {
          const a = rand(i, 3) * Math.PI;
          const r = (g - die) * 14 * (0.5 + rand(i, 4));
          return <line key={i} x1={540} y1={1350} x2={540 + Math.cos(a) * r} y2={1350 - Math.sin(a) * r} stroke={YEL} strokeWidth={10} strokeLinecap="round" />;
        })}
      {off > 0 &&
        [0, 1, 2].map((i) => (
          <path key={i} d={`M${520 + i * 20},${1300 - ((t * 2 + i * 30) % 200)} q14,-20 0,-40 q-14,-20 0,-40`} stroke="#9AA3AD" strokeWidth={8} fill="none" opacity={off * 0.7} />
        ))}
    </g>
  );
};
// ---------------------------------------------------------------- F4 el Great Eastern cruza el Atlántico
export const F4: React.FC<SP> = ({t}) => {
  const x = 520 + t * 1.2;
  return (
    <g>
      <Sky id="f4" stops={['#F2B56A', '#F7DDA0']} />
      <circle cx={260} cy={620} r={120} fill="#FFE9B0" />
      <rect x={-400} y={1100} width={1880} height={1300} fill={OC2} stroke={INK} strokeWidth={8} />
      {Array.from({length: 7}).map((_, i) => (
        <path key={i} d={`M${((i * 260 - t * 3) % 1800 + 1800) % 1800 - 400},${1180 + (i % 3) * 120} q30,-18 60,0 q30,-18 60,0`} stroke={WHITE} strokeWidth={8} fill="none" opacity={0.6} />
      ))}
      <g transform={`translate(${x} ${1100 + 6 * Math.sin(t * 0.07)}) rotate(${1 * Math.sin(t * 0.05)})`}>
        <path d="M-500,-60 L480,-60 L420,60 L-460,60 Z" fill="#1A1A1A" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <rect x={-500} y={-60} width={980} height={22} fill="#C8382E" />
        {/* ruedas de paleta */}
        <circle cx={-80} cy={-40} r={90} fill="#3A3A3A" stroke={INK} strokeWidth={10} />
        {/* 5 chimeneas y 6 mástiles */}
        {[-300, -180, 40, 160, 280].map((cx) => (
          <rect key={cx} x={cx - 22} y={-260} width={44} height={200} fill="#3A3A3A" stroke={INK} strokeWidth={8} />
        ))}
        {[-430, -240, -110, 100, 220, 380].map((mx, i) => (
          <g key={mx}>
            <line x1={mx} y1={-60} x2={mx} y2={-460} stroke={INK} strokeWidth={9} />
            <path d={`M${mx - 60},-420 L${mx + 60},-420 L${mx + 50},-300 L${mx - 50},-300 Z`} fill="#F3EBD3" stroke={INK} strokeWidth={6} opacity={i % 2 ? 1 : 0.85} />
          </g>
        ))}
        {[-300, -180, 40, 160, 280].map((cx, i) => (
          <circle key={`h${cx}`} cx={cx - 20 - ((t * 2 + i * 20) % 90)} cy={-290 - ((t * 2 + i * 20) % 90) * 0.6} r={26 + ((t * 2 + i * 20) % 90) * 0.3} fill="#8A8F96" opacity={0.6 - ((t * 2 + i * 20) % 90) / 160} />
        ))}
      </g>
      {/* el cable que sale por la popa */}
      <path d={`M${x - 480},1150 Q${x - 700},1500 ${x - 1500},1900`} stroke={INK} strokeWidth={22} fill="none" />
      <path d={`M${x - 480},1150 Q${x - 700},1500 ${x - 1500},1900`} stroke={YEL} strokeWidth={10} fill="none" strokeDasharray="30 30" strokeDashoffset={-t * 4} />
    </g>
  );
};

// ---------------------------------------------------------------- G1 más de 100 fallas: barcos de pesca arriba, cable abajo
export const G1: React.FC<SP> = ({t}) => {
  const bot = 1500;
  return (
    <g>
      <Ocean t={t} top={620} bot={bot} id="g1" />
      <LitCable id="g1c" t={t} d={`M-400,${seabedY(-400, bot) + 6} C200,${bot - 10} 700,${bot + 20} 1480,${seabedY(1480, bot) + 6}`} w={24} />
      {/* pesquero arrastrando la red */}
      <g transform={`translate(${380 + t * 1.5} 620)`}>
        <path d="M-200,-40 L200,-40 L160,50 L-170,50 Z" fill="#2E7FB8" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <rect x={40} y={-150} width={110} height={110} fill={WHITE} stroke={INK} strokeWidth={8} />
        <path d="M-160,-40 L-200,-200 L-60,-40" stroke={INK} strokeWidth={8} fill="none" />
        <path d={`M-190,0 L-420,${bot - 700} M-150,0 L-180,${bot - 680}`} stroke={INK} strokeWidth={6} />
        <path d={`M-420,${bot - 700} Q-300,${bot - 560} -180,${bot - 680}`} fill="#8A6A3E" fillOpacity={0.4} stroke={INK} strokeWidth={6} />
      </g>
      {/* chispazos de fallas a lo largo del cable */}
      {Array.from({length: 6}).map((_, i) => {
        const k = (t + i * 13) % 50;
        const x = 80 + i * 180;
        return k < 10 ? (
          <g key={i} transform={`translate(${x} ${seabedY(x, bot)}) scale(${0.6 + k / 12})`} opacity={1 - k / 10}>
            <path d="M0,-50 L12,-12 L50,0 L12,12 L0,50 L-12,12 L-50,0 L-12,-12 Z" fill="#E8382E" stroke={INK} strokeWidth={5} />
          </g>
        ) : null;
      })}
    </g>
  );
};
// ---------------------------------------------------------------- G2 el ancla arrastra y corta el cable
export const G2: React.FC<SP> = ({t, g}) => {
  const bot = 1450;
  const cut = wf(256) + 6;
  const ax = 1100 - clamp((g - (cut - 60)) / 60) * 560; // llega a x=540 justo en el corte
  const broken = g >= cut;
  const k = clamp((g - cut) / 14);
  const sy = seabedY(540, bot);
  return (
    <g>
      <Ocean t={t} top={-200} bot={bot} id="g2" />
      {/* cadena del ancla */}
      <path d={`M${ax + 500},-300 Q${ax + 200},${bot - 600} ${ax + 30},${bot - 160}`} stroke={INK} strokeWidth={14} fill="none" strokeDasharray="26 10" />
      {broken ? (
        <g>
          <LitCable id="g2a" t={t} d={`M-400,${seabedY(-400, bot) + 6} C100,${bot - 10} 300,${bot + 10} ${520 - 60 * k},${sy + 4 - 40 * k}`} w={26} on={1 - k} />
          <LitCable id="g2b" t={t} d={`M${560 + 70 * k},${sy + 4 - 30 * k} C800,${bot + 10} 1100,${bot + 20} 1480,${seabedY(1480, bot) + 6}`} w={26} on={0} />
        </g>
      ) : (
        <LitCable id="g2c" t={t} d={`M-400,${seabedY(-400, bot) + 6} C200,${bot - 10} 700,${bot + 20} 1480,${seabedY(1480, bot) + 6}`} w={26} />
      )}
      {/* ancla */}
      <g transform={`translate(${ax} ${bot - 150}) rotate(${-20 + 4 * Math.sin(t * 0.3)}) scale(1.6)`}>
        <circle cx={0} cy={-150} r={30} fill="none" stroke={INK} strokeWidth={14} />
        <path d="M0,-120 L0,90 M-60,-70 L60,-70" stroke="#4A525C" strokeWidth={26} strokeLinecap="round" />
        <path d="M0,-120 L0,90 M-60,-70 L60,-70" stroke={INK} strokeWidth={6} />
        <path d="M-110,20 Q-100,110 0,100 Q100,110 110,20 L130,60 M-110,20 L-130,60" stroke="#4A525C" strokeWidth={26} fill="none" strokeLinecap="round" />
      </g>
      {broken &&
        k < 1 &&
        Array.from({length: 14}).map((_, i) => {
          const a = rand(i, 2) * Math.PI;
          const r = (g - cut) * 16 * (0.5 + rand(i, 3));
          return <line key={i} x1={540} y1={sy} x2={540 + Math.cos(a) * r} y2={sy - Math.sin(a) * r} stroke={YEL} strokeWidth={12} strokeLinecap="round" />;
        })}
      {/* arena levantada por el arrastre */}
      {Array.from({length: 8}).map((_, i) => (
        <circle key={i} cx={ax + 120 + i * 40} cy={bot - 30 - ((t * 3 + i * 17) % 120)} r={14 + 10 * rand(i, 4)} fill={SAND} opacity={0.6 - ((t * 3 + i * 17) % 120) / 240} />
      ))}
    </g>
  );
};
// ---------------------------------------------------------------- G3 el tiburón: «yo no fui»
export const G3: React.FC<SP> = ({t}) => {
  const bot = 1500;
  return (
    <g>
      <Ocean t={t} top={-300} bot={bot} id="g3" fish={false} />
      <LitCable id="g3c" t={t} d={`M-400,${seabedY(-400, bot) + 6} C200,${bot - 10} 700,${bot + 20} 1480,${seabedY(1480, bot) + 6}`} w={26} />
      <g transform={`translate(${540 + 14 * Math.sin(t * 0.06)} ${900 + 16 * Math.sin(t * 0.09)}) scale(1.6)`}>
        {/* tiburón de caricatura */}
        <path d="M-260,0 Q-120,-130 120,-70 Q230,-40 260,10 Q200,70 60,80 Q-120,90 -260,0 Z" fill="#7E8FA3" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d="M-200,30 Q0,110 220,30 Q120,80 -60,80 Z" fill={WHITE} stroke={INK} strokeWidth={6} />
        <path d="M-40,-90 L10,-190 L60,-80 Z" fill="#7E8FA3" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M-260,0 L-360,${-90 + 12 * Math.sin(t * 0.3)} L-330,0 L-360,${90 + 12 * Math.sin(t * 0.3)} Z`} fill="#7E8FA3" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <circle cx={150} cy={-30} r={22} fill={WHITE} stroke={INK} strokeWidth={6} />
        <circle cx={154} cy={-26} r={9} fill={INK} />
        <path d="M150,40 Q190,52 230,30" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${60 + i * 22},-20 l-8,30`} stroke={INK} strokeWidth={5} />
        ))}
        {/* aleta que sostiene el cartel */}
        <path d="M-30,-60 L0,-170" stroke={INK} strokeWidth={10} />
        <g transform={`translate(10 -260) rotate(${-6 + 3 * Math.sin(t * 0.2)})`}>
          <line x1={0} y1={-20} x2={0} y2={100} stroke="#6B4428" strokeWidth={14} />
          <rect x={-180} y={-120} width={360} height={110} rx={10} fill={WHITE} stroke={INK} strokeWidth={8} />
          <text x={0} y={-48} textAnchor="middle" fontFamily="Club" fontSize={54} fill={INK}>
            YO NO FUI
          </text>
        </g>
      </g>
    </g>
  );
};
// ---------------------------------------------------------------- G4 Mar Rojo: se apagan las líneas entre Europa y Asia
const RED_SEA: [number, number][][] = [
  [[12, 37], [30, 32], [33, 29]],
  [[33, 29], [38, 20], [43, 12]],
  [[43, 12], [55, 13], [72, 18]],
];
const RED_SEA2: [number, number][][] = [
  [[5, 43], [25, 34], [32, 30]],
  [[32, 30], [37, 22], [44, 11]],
  [[44, 11], [62, 8], [80, 7]],
];
export const G4: React.FC<SP> = ({t, g}) => {
  const c = wf(273);
  const off = clamp((g - c) / 12);
  const fl = g >= c && g < c + 6;
  return (
    <g>
      <WorldMap>
        {[AFRICA, EURASIA].length > 0 && null}
        {[...RED_SEA, ...RED_SEA2].map((r, i) => (
          <g key={i}>
            <Route d={routeD(r)} p={1} t={t + i * 9} o={i === 1 || i === 4 ? 1 - off : 1} />
            {(i === 1 || i === 4) && off > 0 && <path d={routeD(r)} stroke="#E8382E" strokeWidth={12} fill="none" opacity={off} strokeDasharray="20 16" />}
          </g>
        ))}
      </WorldMap>
      {fl && <rect x={-200} y={-200} width={1480} height={2320} fill="#E8382E" opacity={0.25} />}
      {off > 0 && (
        <g transform={`translate(${540 + (38 - 5) * 4.4} ${860 - 20 * 5.2}) scale(${0.6 + 0.4 * off})`}>
          <circle r={70} fill="#E8382E" opacity={0.25 + 0.15 * Math.sin(t * 0.5)} />
          <path d="M-36,-36 L36,36 M36,-36 L-36,36" stroke="#E8382E" strokeWidth={16} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- H1 cierre: el cable cruzando el mar (zoom out)
export const H1: React.FC<SP> = ({t}) => {
  const bot = 1300;
  return (
    <g>
      <Ocean t={t} top={420} bot={bot} id="h1" />
      <LitCable id="h1c" t={t} d={`M-400,${seabedY(-400, bot) + 6} C200,${bot - 10} 700,${bot + 20} 1480,${seabedY(1480, bot) + 6}`} w={26} speed={0.015} n={7} />
      <Glow id="h1g" x={540} y={bot} r={400} c={YEL} o={0.2} />
    </g>
  );
};
export const unusedB = {Stars, Stick, OC3, YEL};
