// Decorados stickman: dato 2 (Pitágoras, la raíz de 2 e Hipaso).
import React from 'react';
import {rand} from './cam';
import {blinkAt, talkAt} from './common';
import {Bolt, pose} from './tudor';
import {reachP} from './rig';
import {Column, Glow, GOLD2, Hand, INK, P, SP, Sky, WHITE, YEL, YEL2} from './kit';

const SAND = '#E8CF97';
const SAND2 = '#C9AE73';

const Courtyard: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sky id="sCy" stops={['#7FB8E6', '#CFE6F5', '#F7E7C4']} />
    <circle cx={880} cy={260} r={90} fill="#FFF1B8" />
    <Glow id="gCy" x={880} y={260} r={300} c="#FFF1B8" o={0.6} />
    {/* templo al fondo */}
    <path d="M140,640 L540,440 L940,640 Z" fill="#F1ECE2" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={150} y={640} width={780} height={40} fill="#F1ECE2" stroke={INK} strokeWidth={8} />
    {[200, 320, 440, 640, 760, 880].map((x) => (
      <Column key={x} x={x} y={1100} h={420} w={60} />
    ))}
    <rect x={-100} y={1100} width={1280} height={900} fill={SAND} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${-50 + ((t * 0.3 + i * 400) % 1300)},${300 + i * 80} q30,-24 60,0 q30,-24 60,0`} fill="none" stroke={WHITE} strokeWidth={10} opacity={0.0} />
    ))}
  </g>
);
export const Pyth: React.FC<{x: number; y: number; s: number; g: number; face?: 'normal' | 'think' | 'frown' | 'smile' | 'wow'; pose?: ReturnType<typeof pose>; talk?: boolean; flip?: boolean}> = ({x, y, s, g, face = 'normal', pose: ps, talk, flip}) => (
  <P x={x} y={y} s={s} outfit="toga" hair="white" whitebeard face={face} pose={ps} talk={talk ? talkAt(g) : 0} blink={blinkAt(g, 40)} flip={flip} />
);
const Disciple: React.FC<{x: number; y: number; s: number; g: number; k: number; flip?: boolean; back?: boolean}> = ({x, y, s, g, k, flip, back}) => (
  <P x={x} y={y} s={s} outfit="toga" color={['#F4EFE4', '#E9E2D2', '#F7F2E6'][k % 3]} hair={(['young', 'slick', 'gray'] as const)[k % 3]} face="think" blink={blinkAt(g, 50 + k)} flip={flip} back={back} pose={pose({la: [20, 40], ra: [20, 40]})} />
);

// ---------------------------------------------------------------- 19 el círculo de discípulos
export const S19: React.FC<SP> = ({t, g}) => (
  <g>
    <Courtyard t={t} />
    <Disciple x={180} y={1240} s={1.0} g={g} k={0} />
    <Disciple x={900} y={1240} s={1.0} g={g} k={1} flip />
    <Pyth x={540} y={1300} s={1.3} g={g} talk pose={pose({ra: [150, -10], la: [30, 40]})} />
    <Disciple x={330} y={1520} s={1.3} g={g} k={2} back />
    <Disciple x={760} y={1520} s={1.3} g={g} k={3} back />
    <Disciple x={80} y={1640} s={1.45} g={g} k={4} back />
    <Disciple x={1000} y={1640} s={1.45} g={g} k={5} back />
  </g>
);

// ---------------------------------------------------------------- 20 Pitágoras de cerca, dedo en alto
export const S20: React.FC<SP> = ({t, g}) => (
  <g>
    <Courtyard t={t} />
    <Glow id="g20" x={540} y={800} r={460} c={YEL} o={0.18} />
    <Pyth x={540} y={1650} s={2.4} g={g} talk face={t % 120 < 60 ? 'think' : 'normal'} pose={pose({ra: [170, -20], la: [25, 40]})} />
  </g>
);

// ---------------------------------------------------------------- 21 el cuadrado y la diagonal en la arena
export const Sand: React.FC<{t: number; draw: number; glow?: number}> = ({t, draw, glow = 0}) => {
  const A = {x: 300, y: 1040};
  const C = {x: 780, y: 1520};
  const pen = {x: A.x + (C.x - A.x) * draw, y: A.y + (C.y - A.y) * draw};
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill={SAND} />
      {Array.from({length: 60}).map((_, i) => (
        <circle key={i} cx={rand(i, 1) * 1080} cy={rand(i, 2) * 1920} r={3 + rand(i, 3) * 4} fill={SAND2} opacity={0.7} />
      ))}
      {/* cuadrado trazado en la arena */}
      <rect x={A.x} y={A.y} width={480} height={480} fill="none" stroke="#9C7F45" strokeWidth={18} strokeLinejoin="round" />
      <rect x={A.x} y={A.y} width={480} height={480} fill="none" stroke="#6E5528" strokeWidth={6} strokeLinejoin="round" />
      {/* los lados valen 1: marquitas iguales */}
      <path d={`M${A.x + 240},${A.y - 24} l0,48 M${A.x - 24},${A.y + 240} l48,0`} stroke="#6E5528" strokeWidth={10} strokeLinecap="round" />
      {glow > 0 && <Glow id="g21" x={540} y={1280} r={460} c={YEL} o={0.6 * glow} />}
      <path d={`M${A.x},${A.y} L${pen.x},${pen.y}`} stroke={glow > 0 ? YEL : '#6E5528'} strokeWidth={glow > 0 ? 22 : 14} strokeLinecap="round" />
      {glow > 0 && <path d={`M${A.x},${A.y} L${pen.x},${pen.y}`} stroke={YEL2} strokeWidth={8} strokeLinecap="round" />}
      {/* palito que dibuja */}
      {draw < 1 && (
        <g transform={`translate(${pen.x} ${pen.y}) rotate(25)`}>
          <line x1={0} y1={0} x2={0} y2={-360} stroke="#7A4A2A" strokeWidth={18} strokeLinecap="round" />
        </g>
      )}
      {draw < 1 && <Hand x={pen.x + 75} y={pen.y - 330} s={1.1} rot={-150} sleeve="#F4EFE4" />}
      {Array.from({length: 6}).map((_, i) => {
        const u = ((t * 0.05 + i / 6) % 1 + 1) % 1;
        return draw < 1 ? <circle key={i} cx={pen.x + (rand(i, 7) - 0.5) * 60} cy={pen.y - u * 40} r={6} fill={SAND2} opacity={1 - u} /> : null;
      })}
    </g>
  );
};
export const S21: React.FC<SP> = ({t}) => <Sand t={t} draw={Math.min(1, Math.max(0, (t - 20) / 90))} />;

// ---------------------------------------------------------------- 22 la diagonal brilla y suben números (destellos)
export const S22: React.FC<SP> = ({t}) => (
  <g>
    <Sand t={t} draw={1} glow={Math.min(1, t / 20)} />
    <rect x={-200} y={-200} width={1480} height={2320} fill="#1A1030" opacity={0.45} />
    {Array.from({length: 46}).map((_, i) => {
      const k = rand(i, 11);
      const u = ((t * (0.004 + 0.004 * rand(i, 12)) + rand(i, 13)) % 1 + 1) % 1;
      const x0 = 300 + 480 * k;
      const y0 = 1040 + 480 * k;
      const x = x0 + 60 * Math.sin(t * 0.04 + i);
      const y = y0 - u * 1100;
      const sz = 8 + 16 * rand(i, 14);
      const o = Math.sin(u * Math.PI);
      // puntos y rayitas de luz (cifras infinitas sin escribir números)
      return i % 3 === 0 ? (
        <rect key={i} x={x - sz} y={y - 3} width={sz * 2} height={6} rx={3} fill={YEL2} opacity={o} transform={`rotate(${(i * 37) % 180} ${x} ${y})`} />
      ) : (
        <circle key={i} cx={x} cy={y} r={sz / 2} fill={i % 2 ? YEL : WHITE} opacity={o} />
      );
    })}
    <path d="M300,1040 L780,1520" stroke={YEL2} strokeWidth={10} opacity={0.6 + 0.4 * Math.sin(t * 0.2)} strokeLinecap="round" />
  </g>
);

// ---------------------------------------------------------------- 23 Hipaso susurra en el mercado
const Amphora: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#B5652F'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-20,-160 L20,-160 L24,-130 Q70,-110 60,-40 Q50,-6 0,0 Q-50,-6 -60,-40 Q-70,-110 -24,-130 Z" fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-24,-130 Q-50,-150 -40,-110 M24,-130 Q50,-150 40,-110" fill="none" stroke={INK} strokeWidth={8} />
    <path d="M-50,-70 L50,-70" stroke={INK} strokeWidth={6} />
  </g>
);
export const Hippasus: React.FC<{x: number; y: number; s: number; g: number; face?: 'normal' | 'grin' | 'scared' | 'wow'; pose?: ReturnType<typeof pose>; flip?: boolean; talk?: boolean}> = ({x, y, s, g, face = 'grin', pose: ps, flip, talk}) => (
  <P x={x} y={y} s={s} outfit="toga" color="#D8E6F0" hair="young" face={face} pose={ps} blink={blinkAt(g, 60)} flip={flip} talk={talk ? talkAt(g) : 0} />
);
export const S23: React.FC<SP> = ({t, g}) => {
  const H = {x: 380, y: 1560, s: 1.9};
  const C = {x: 720, y: 1560, s: 1.9};
  return (
    <g>
      <Sky id="s23" stops={['#E9A55C', '#F5D59A']} />
      {/* puestos del mercado */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={-40 + i * 400} y={560} width={360} height={400} fill="#8A5A34" stroke={INK} strokeWidth={8} />
          <path d={`M${-60 + i * 400},560 L${340 + i * 400},560 L${320 + i * 400},480 L${-40 + i * 400},480 Z`} fill={['#C8102E', '#2E7FB8', '#2E9E5B'][i]} stroke={INK} strokeWidth={8} />
          <Amphora x={40 + i * 400} y={950} s={0.8} />
          <Amphora x={160 + i * 400} y={950} s={0.6} c="#9C4A22" />
          <Amphora x={260 + i * 400} y={950} s={0.7} />
        </g>
      ))}
      <rect x={-100} y={960} width={1280} height={1000} fill={SAND} />
      <Hippasus x={H.x} y={H.y} s={H.s} g={g} talk pose={pose({ra: reachP(H.x, H.y, H.s, 1, H.x + 80, H.y - 560, 1), la: [20, 30], lean: 6})} />
      <P x={C.x} y={C.y} s={C.s} outfit="robe" color="#3A2E2A" cloak="#2A2220" face="wow" flip blink={blinkAt(g, 61)} pose={pose({la: [20, 30], ra: [20, 30]})} />
      {/* susurro */}
      {[0, 1, 2].map((k) => {
        const u = ((t * 0.03 + k / 3) % 1 + 1) % 1;
        return <path key={k} d={`M${490 + u * 120},${1010 - k * 4} q10,-12 0,-24 q-10,-12 0,-24`} stroke={WHITE} strokeWidth={6} fill="none" opacity={1 - u} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- 24 Pitágoras mira desde la columna
export const S24: React.FC<SP> = ({t, g}) => (
  <g>
    <Courtyard t={t} />
    <rect x={-200} y={-200} width={1480} height={2320} fill="#1A1030" opacity={0.35} />
    <Pyth x={420} y={1640} s={2.3} g={g} face="frown" pose={pose({la: [20, 30], ra: reachP(420, 1640, 2.3, 1, 720, 1050, 1)})} />
    <Column x={800} y={1980} h={1900} w={260} />
    <Glow id="g24" x={420} y={950} r={300} c={WHITE} o={0.12} />
  </g>
);

// ---------------------------------------------------------------- 25 el barco en la tormenta
const Ship: React.FC<{x: number; y: number; s?: number; t: number; roll?: number}> = ({x, y, s = 1, t, roll = 8}) => (
  <g transform={`translate(${x} ${y + 30 * Math.sin(t * 0.08)}) rotate(${roll * Math.sin(t * 0.07)}) scale(${s})`}>
    <path d="M-260,-40 L260,-40 Q240,60 160,80 L-160,80 Q-240,60 -260,-40 Z" fill="#6B4428" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-260,-40 Q-300,-90 -250,-120" fill="none" stroke={INK} strokeWidth={10} />
    {Array.from({length: 7}).map((_, i) => (
      <circle key={i} cx={-180 + i * 60} cy={10} r={14} fill="#3A2416" stroke={INK} strokeWidth={4} />
    ))}
    <line x1={0} y1={-40} x2={0} y2={-480} stroke={INK} strokeWidth={14} />
    <path d={`M0,-460 Q${170 + 30 * Math.sin(t * 0.3)},-320 0,-120 Z`} fill="#EDE3CC" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d={`M0,-460 L-120,-140 L0,-120 Z`} fill="#D9CDB0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  </g>
);
const Sea: React.FC<{t: number; y: number; amp: number; c: string; c2?: string; k?: number; speed?: number}> = ({t, y, amp, c, c2 = WHITE, k = 0, speed = 1}) => {
  const pts: string[] = [];
  for (let x = -200; x <= 1280; x += 40) pts.push(`${x},${y + amp * Math.sin(x * 0.008 + t * 0.05 * speed + k) + amp * 0.4 * Math.sin(x * 0.021 - t * 0.07 * speed + k)}`);
  return (
    <g>
      <path d={`M-200,2200 L${pts.join(' L')} L1280,2200 Z`} fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {amp > 40 && <path d={`M${pts.join(' L')}`} fill="none" stroke={c2} strokeWidth={10} opacity={0.6} strokeDasharray="60 90" />}
    </g>
  );
};
const Rain: React.FC<{t: number; o?: number}> = ({t, o = 0.5}) => (
  <g opacity={o}>
    {Array.from({length: 70}).map((_, i) => {
      const x = ((rand(i, 1) * 1400 + t * 6) % 1400) - 200;
      const y = ((rand(i, 2) * 2100 + t * 50) % 2100) - 100;
      return <line key={i} x1={x} y1={y} x2={x - 20} y2={y + 70} stroke="#BFD0E0" strokeWidth={4} />;
    })}
  </g>
);
const flashAt = (t: number, every = 47) => {
  const k = t % every;
  return k < 3 ? 1 : k < 6 ? 0.4 : 0;
};
export const S25: React.FC<SP> = ({t}) => {
  const fl = flashAt(t + 20);
  return (
    <g>
      <Sky id="s25" stops={['#0B0F1A', '#1E2838', '#2E3A4E']} />
      {fl > 0 && <rect x={-200} y={-200} width={1480} height={2320} fill="#DDE6FF" opacity={0.35 * fl} />}
      <Bolt x={760} y={-40} s={1.6} o={fl} rot={8} />
      <Sea t={t} y={1240} amp={70} c="#1E3A5A" k={2} speed={1.6} />
      <Ship x={520} y={1170} s={1.2} t={t} roll={14} />
      <Sea t={t} y={1420} amp={110} c="#16304C" k={0} speed={2} />
      <Rain t={t} />
    </g>
  );
};
// ---------------------------------------------------------------- 26 olas y relámpagos
export const S26: React.FC<SP> = ({t}) => {
  const fl = flashAt(t + 5, 35);
  return (
    <g>
      <Sky id="s26" stops={['#06080F', '#1A2232']} />
      {fl > 0 && <rect x={-200} y={-200} width={1480} height={2320} fill="#DDE6FF" opacity={0.4 * fl} />}
      <Bolt x={300} y={-60} s={1.9} o={fl} rot={-6} />
      <Bolt x={820} y={100} s={1.1} o={flashAt(t + 22, 35)} rot={10} />
      <Sea t={t} y={980} amp={140} c="#1E3A5A" k={1} speed={2.2} />
      <Sea t={t} y={1260} amp={170} c="#16304C" k={3} speed={2.6} />
      <Sea t={t} y={1560} amp={150} c="#10263E" k={5} speed={3} />
      <Rain t={t} o={0.6} />
    </g>
  );
};
// ---------------------------------------------------------------- 27 mar en calma al amanecer
export const S27: React.FC<SP> = ({t}) => (
  <g>
    <Sky id="s27" stops={['#3A4A7A', '#E89A8A', '#F7D2A0']} />
    <Glow id="g27" x={540} y={1060} r={600} c="#FFE2A0" o={0.6} />
    <circle cx={540} cy={1080 - t * 0.2} r={150} fill="#FFE9B0" />
    <rect x={-200} y={1080} width={1480} height={1000} fill="#5A6A9A" />
    {Array.from({length: 9}).map((_, i) => (
      <line key={i} x1={540 - 200 + i * 6 + 20 * Math.sin(t * 0.04 + i)} y1={1110 + i * 60} x2={540 + 200 - i * 6 + 20 * Math.sin(t * 0.04 + i)} y2={1110 + i * 60} stroke="#FFE2A0" strokeWidth={10} opacity={0.7 - i * 0.06} strokeLinecap="round" />
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${200 + i * 260 + t * 0.8},${560 + i * 50 + 10 * Math.sin(t * 0.1 + i)} q20,-${18 + 6 * Math.sin(t * 0.3 + i)} 40,0 q20,-${18 + 6 * Math.sin(t * 0.3 + i)} 40,0`} stroke={INK} strokeWidth={6} fill="none" />
    ))}
    {/* tabla que flota sola: el mar se llevó el secreto */}
    <rect x={720} y={1280 + 6 * Math.sin(t * 0.08)} width={150} height={26} rx={8} fill="#6B4428" stroke={INK} strokeWidth={6} transform={`rotate(${3 * Math.sin(t * 0.06)} 795 1293)`} />
  </g>
);

// ---------------------------------------------------------------- 28 ciudad de noche, celular con el mapa
export const S28: React.FC<SP> = ({t}) => {
  const prog = Math.min(1, t / 120);
  return (
    <g>
      <Sky id="s28" stops={['#0B1030', '#1A2547', '#2A3A6A']} />
      {Array.from({length: 9}).map((_, i) => {
        const h = 500 + rand(i, 4) * 700;
        const x = -80 + i * 140;
        return (
          <g key={i}>
            <rect x={x} y={1300 - h} width={130} height={h + 700} fill={['#1C2442', '#232C50', '#18203A'][i % 3]} stroke={INK} strokeWidth={6} />
            {Array.from({length: Math.floor(h / 70)}).map((__, r) =>
              [0, 1, 2].map((c) => (rand(i * 50 + r * 3 + c, 9) > 0.45 ? <rect key={`${r}-${c}`} x={x + 14 + c * 38} y={1300 - h + 30 + r * 70} width={24} height={34} fill={YEL2} opacity={0.7 + 0.3 * Math.sin(t * 0.05 + r + c)} /> : null)),
            )}
          </g>
        );
      })}
      {/* celular en la mano */}
      <g transform="translate(540 1020) rotate(-6)">
        <Glow id="g28" x={0} y={0} r={520} c="#7FC8FF" o={0.35} />
        <rect x={-230} y={-430} width={460} height={860} rx={60} fill="#111" stroke={INK} strokeWidth={10} />
        <rect x={-205} y={-390} width={410} height={780} rx={30} fill="#E8EEF2" />
        {/* mapa */}
        <g>
          {[-120, 0, 130].map((x) => (
            <line key={x} x1={x} y1={-390} x2={x + 30} y2={390} stroke={WHITE} strokeWidth={26} />
          ))}
          {[-250, -60, 160, 300].map((y) => (
            <line key={y} x1={-205} y1={y} x2={205} y2={y - 20} stroke={WHITE} strokeWidth={26} />
          ))}
          <rect x={60} y={-210} width={110} height={120} fill="#BFE3B0" />
          <rect x={-190} y={180} width={140} height={100} fill="#A9D3F5" />
          <path d="M-110,300 L-100,160 L20,148 L40,-70 L150,-80" fill="none" stroke="#2F7BFF" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - prog)} />
          {/* la diagonal: el atajo */}
          <path d="M-110,300 L150,-80" fill="none" stroke={YEL} strokeWidth={12} strokeDasharray="20 18" opacity={prog > 0.6 ? 1 : 0} strokeLinecap="round" />
          <circle cx={150} cy={-80} r={22} fill="#E8382E" stroke={INK} strokeWidth={6} />
          <circle cx={-110} cy={300} r={20 + 4 * Math.sin(t * 0.3)} fill="#2F7BFF" stroke={WHITE} strokeWidth={6} />
        </g>
        <Hand x={-40} y={480} s={1.3} rot={8} sleeve="#2F3644" />
      </g>
    </g>
  );
};
export const unused2 = {GOLD2};
