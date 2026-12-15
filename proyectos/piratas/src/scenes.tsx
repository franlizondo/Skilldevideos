// Escenas del video «¿Qué pasaría si te hacés pirata?». Mundo vertical de 1080x1920.
import React from 'react';
import {rand} from './cam';
import {INK, Jersey, WHITE, YEL, YEL2} from './draw';
import {SP} from './kit';
import {Doc, Glow, Guy, Haze, SailShip, clamp, easeBack, pose, smooth} from './world';
import {TOTAL, wf} from './story';

const NIGHT = '#13203A';
const NIGHT2 = '#22355A';
const WOOD = '#7A4E2D';
const WOOD2 = '#5C3A21';
const RED = '#C0392B';
const J_PIR: Jersey = {c1: '#E9E4D8', c2: '#2E4A6E', kind: 'stripes', shorts: '#3B3026'};
const J_PIR2: Jersey = {c1: '#9C3D2E', shorts: '#3B3026'};
const J_PIR3: Jersey = {c1: '#5E6B4A', shorts: '#3B3026'};
const J_CAP: Jersey = {c1: '#7A1F1F', shorts: '#2A2018'};
const J_QM: Jersey = {c1: '#2E4A6E', shorts: '#2A2018'};
const CREW = [J_PIR, J_PIR2, J_PIR3];

// ---------------------------------------------------------------- piezas
// mar de noche con luna y olas
const NightSea: React.FC<{t: number; id: string; hor?: number; storm?: boolean}> = ({t, id, hor = 1180, storm}) => (
  <g>
    <defs>
      <linearGradient id={`${id}sk`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={storm ? '#1A2233' : '#0B1428'} />
        <stop offset="1" stopColor={storm ? '#46546A' : NIGHT2} />
      </linearGradient>
    </defs>
    <rect x={-800} y={-800} width={2680} height={hor + 800} fill={`url(#${id}sk)`} />
    {!storm &&
      Array.from({length: 40}).map((_, i) => (
        <circle key={i} cx={rand(i, 1) * 1400 - 160} cy={rand(i, 2) * (hor - 200)} r={2 + 3 * rand(i, 3)} fill={WHITE} opacity={0.4 + 0.4 * Math.sin(t * 0.1 + i)} />
      ))}
    {!storm && (
      <g>
        <circle cx={850} cy={330} r={110} fill="#F4EBC8" opacity={0.25} />
        <circle cx={850} cy={330} r={80} fill="#F4EBC8" stroke={INK} strokeWidth={6} />
        <circle cx={825} cy={310} r={14} fill="#DCD2AE" />
        <circle cx={870} cy={350} r={10} fill="#DCD2AE" />
      </g>
    )}
    {storm &&
      [0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} cx={((i * 380 + t * 1.5) % 1800) - 300} cy={180 + (i % 3) * 120} rx={300} ry={90} fill="#2B3446" stroke={INK} strokeWidth={6} opacity={0.9} />
      ))}
    {storm && Math.floor(t / 40) % 3 === 0 && t % 40 < 4 && <path d="M620,120 L560,380 L620,370 L540,640" stroke={YEL2} strokeWidth={14} fill="none" strokeLinejoin="round" />}
    <rect x={-800} y={hor} width={2680} height={2400} fill="#0E1A30" />
    {Array.from({length: 30}).map((_, i) => {
      const x = ((((rand(i, 4) * 2400 - t * (storm ? 4 : 1.6)) % 2400) + 2400) % 2400) - 700;
      const y = hor + 30 + rand(i, 5) * 900;
      return <path key={`w${i}`} d={`M${x},${y} q24,-14 48,0 q24,14 48,0`} stroke="#5E7BA6" strokeWidth={5} fill="none" opacity={0.5} />;
    })}
  </g>
);
// muelle de madera
const Dock: React.FC<{y: number}> = ({y}) => (
  <g>
    <rect x={-800} y={y} width={2680} height={60} fill={WOOD} stroke={INK} strokeWidth={8} />
    {Array.from({length: 22}).map((_, i) => (
      <path key={i} d={`M${-800 + i * 130},${y} L${-800 + i * 130},${y + 60}`} stroke={INK} strokeWidth={4} opacity={0.5} />
    ))}
    {Array.from({length: 8}).map((_, i) => (
      <rect key={`p${i}`} x={-560 + i * 330} y={y + 60} width={40} height={700} fill={WOOD2} stroke={INK} strokeWidth={7} />
    ))}
  </g>
);
// cubierta del barco
const Deck: React.FC<{y: number}> = ({y}) => (
  <g>
    <rect x={-800} y={y} width={2680} height={1400} fill={WOOD} />
    {Array.from({length: 14}).map((_, i) => (
      <path key={i} d={`M-800,${y + i * 70} L1880,${y + i * 70}`} stroke={WOOD2} strokeWidth={5} />
    ))}
    <rect x={-800} y={y - 80} width={2680} height={80} fill={WOOD2} stroke={INK} strokeWidth={8} />
    {Array.from({length: 20}).map((_, i) => (
      <rect key={`b${i}`} x={-760 + i * 140} y={y - 150} width={22} height={74} fill={WOOD2} stroke={INK} strokeWidth={5} />
    ))}
    <rect x={-800} y={y - 170} width={2680} height={26} fill={WOOD} stroke={INK} strokeWidth={6} />
  </g>
);
const Coin: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 22}) => (
  <g>
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.45} fill="#D9A520" stroke={INK} strokeWidth={4} />
    <ellipse cx={x} cy={y - 3} rx={r * 0.6} ry={r * 0.22} fill="none" stroke="#F5D46B" strokeWidth={3} />
  </g>
);
const Pile: React.FC<{x: number; y: number; n: number; r?: number}> = ({x, y, n, r = 26}) => (
  <g>
    {Array.from({length: n}).map((_, i) => (
      <Coin key={i} x={x + (i % 2 ? 3 : -3)} y={y - i * r * 0.32} r={r} />
    ))}
  </g>
);
const Bag: React.FC<{x: number; y: number; s?: number; label?: string}> = ({x, y, s = 1, label}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-70,0 Q-90,-90 -30,-120 L-40,-150 L40,-150 L30,-120 Q90,-90 70,0 Z" fill="#B08A57" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-36,-124 L36,-124" stroke={INK} strokeWidth={8} />
    <circle cx={0} cy={-60} r={22} fill="#D9A520" stroke={INK} strokeWidth={5} />
    {label && (
      <g transform="translate(0 -230)">
        <rect x={-90} y={-46} width={180} height={84} rx={14} fill={YEL} stroke={INK} strokeWidth={7} />
        <text x={0} y={18} textAnchor="middle" fontFamily="Club" fontSize={58} fill={INK}>
          {label}
        </text>
      </g>
    )}
  </g>
);
const Ballot: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-110} width={140} height={110} rx={8} fill={WOOD} stroke={INK} strokeWidth={8} />
    <rect x={-40} y={-118} width={80} height={14} fill={INK} />
    <rect x={-24} y={-170} width={48} height={60} fill={WHITE} stroke={INK} strokeWidth={5} transform="rotate(-6 0 -140)" />
    <path d="M-12,-148 L-2,-136 L14,-158" stroke={INK} strokeWidth={5} fill="none" />
  </g>
);
// cartel con texto (película / realidad / fechas)
const Plank: React.FC<{x: number; y: number; text: string; s?: number; rot?: number; cross?: number; c?: string}> = ({x, y, text, s = 1, rot = 0, cross = 0, c = '#E8D8B0'}) => {
  const w = Math.max(220, text.length * 36 + 60);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
      <rect x={-w / 2} y={-46} width={w} height={92} rx={10} fill={c} stroke={INK} strokeWidth={8} />
      <text x={0} y={18} textAnchor="middle" fontFamily="Club" fontSize={52} fill={INK}>
        {text}
      </text>
      {cross > 0 && <path d={`M${-w / 2 - 10},-40 L${-w / 2 - 10 + (w + 20) * cross},40`} stroke={RED} strokeWidth={16} strokeLinecap="round" />}
    </g>
  );
};
// presentador pirata: el sombrero baja a la cabeza al principio
const Pres: React.FC<{x: number; y: number; s: number; g: number; t: number; put?: number; ps?: Partial<Parameters<typeof pose>[0]>}> = ({x, y, s, g, t, put = 1, ps = {}}) => {
  const hy = -190 * (1 - smooth(put)); // el sombrero arriba de la cabeza
  const arms = put < 1 ? pose({la: [165, -10 + 30 * put], ra: [165, -10 + 30 * put]}) : pose(ps);
  return (
    <g>
      <Doc x={x} y={y} s={s} g={g} t={t} pose={arms} talk={g > 3 && g < TOTAL - 20} />
      <g transform={`translate(${x} ${y + (hy - 296) * s}) scale(${s})`}>
        <path d="M-96,-30 Q-60,-52 0,-50 Q60,-52 96,-30 Q70,-120 0,-118 Q-70,-120 -96,-30 Z" fill="#141414" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-96,-30 Q0,-70 96,-30" fill="none" stroke={YEL} strokeWidth={7} />
        <circle cx={0} cy={-84} r={13} fill={WHITE} stroke={INK} strokeWidth={3} />
        <path d="M-14,-66 L14,-58 M14,-66 L-14,-58" stroke={WHITE} strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- HOOK el presentador en el puerto de noche, el barco pirata detrás (primer y último plano)
export const HOOK: React.FC<SP> = ({t, g}) => {
  // el sombrero se pone en los primeros cuadros (y en el último plano, que va al revés, se lo saca: el video hace bucle)
  const put = Math.min(clamp((g - 6) / 22), clamp((TOTAL - 7 - g) / 22));
  const film = g < wf(26) ? clamp((g - wf(7)) / 8) * clamp((wf(26) - g) / 8) : 0;
  const real = g < wf(26) ? clamp((g - wf(11)) / 8) * clamp((wf(26) - g) / 8) : 0;
  return (
    <g>
      <NightSea t={t} id="hk" hor={1200} />
      <SailShip x={640} y={1230} s={1.15} t={t} flag="black" hull="#2B211A" sail="#3A3A3A" />
      <Dock y={1450} />
      {/* farol del puerto */}
      <g>
        <path d="M120,1450 L120,980" stroke={INK} strokeWidth={14} />
        <rect x={92} y={930} width={56} height={70} rx={8} fill={YEL2} stroke={INK} strokeWidth={6} />
        <Glow id="hkl" x={120} y={965} r={170} c={YEL} o={0.35 + 0.05 * Math.sin(t * 0.3)} />
      </g>
      {film > 0 && <Plank x={250} y={300} text="PELÍCULA" s={0.9 * easeBack(film)} rot={-6} cross={clamp((g - wf(10)) / 8)} />}
      {real > 0 && <Plank x={820} y={520} text="REALIDAD" s={0.9 * easeBack(real)} rot={4} c={YEL} />}
      <Pres x={420} y={1880} s={1.5} g={g} t={t} put={put} ps={{ra: [60, 50], la: [16, 14]}} />
    </g>
  );
};

// ---------------------------------------------------------------- SIGN la mesa con el pergamino: el presentador firma
export const SIGN: React.FC<SP> = ({t, g}) => {
  const icons = clamp((g - wf(56)) / 12);
  const vote = clamp((g - wf(60)) / 10);
  const coin = clamp((g - wf(68)) / 10);
  const wr = Math.sin(t * 0.6);
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill="#2A2018" />
      <Glow id="sgl" x={540} y={900} r={700} c={YEL} o={0.18} />
      {/* mesa */}
      <rect x={-200} y={1150} width={1480} height={900} fill={WOOD} stroke={INK} strokeWidth={10} />
      {/* pergamino */}
      <g transform="translate(540 1180) rotate(-4)">
        <path d="M-300,-560 L300,-560 L300,60 L-300,60 Z" fill="#EAD9AE" stroke={INK} strokeWidth={9} />
        <rect x={-330} y={-590} width={660} height={44} rx={22} fill="#D8C08A" stroke={INK} strokeWidth={8} />
        <rect x={-330} y={40} width={660} height={44} rx={22} fill="#D8C08A" stroke={INK} strokeWidth={8} />
        {Array.from({length: 9}).map((_, i) => (
          <path key={i} d={`M-240,${-490 + i * 50} L${200 - (i % 3) * 50},${-490 + i * 50}`} stroke="#8C7550" strokeWidth={8} strokeLinecap="round" />
        ))}
        {/* firma que se escribe */}
        <path d="M-200,-20 q30,-50 60,0 q30,50 60,-10 q30,-40 60,10 q20,30 60,-20" stroke={INK} strokeWidth={7} fill="none" pathLength={1} strokeDasharray={`${clamp((g - wf(29)) / 40)} 2`} strokeLinecap="round" />
      </g>
      {/* pluma */}
      <g transform={`translate(${380 + 120 * clamp((g - wf(29)) / 40) + 10 * wr} ${1150 + 8 * wr}) rotate(-35)`}>
        <path d="M0,0 L-14,-40 Q-10,-190 60,-260 Q30,-150 14,-40 Z" fill={WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
      {icons > 0 && (
        <g>
          <g opacity={vote}>
            <Ballot x={300} y={560 - 60 * easeBack(vote)} s={1.4 * easeBack(vote)} />
          </g>
          <g opacity={coin}>
            <Bag x={790} y={560 - 60 * easeBack(coin)} s={1.2 * easeBack(coin)} />
          </g>
        </g>
      )}
    </g>
  );
};
// la fila de la tripulación que va a firmar
export const QUEUE: React.FC<SP> = ({t}) => (
  <g>
    <NightSea t={t} id="qu" hor={900} />
    <Deck y={1150} />
    <rect x={720} y={1240} width={300} height={40} fill={WOOD2} stroke={INK} strokeWidth={7} />
    <rect x={760} y={1190} width={200} height={50} fill="#EAD9AE" stroke={INK} strokeWidth={6} />
    {Array.from({length: 5}).map((_, i) => {
      const x = 640 - i * 150 + Math.min(40, t * 0.6);
      return <Guy key={i} x={x} y={1500 + (i % 2) * 20} s={0.95} j={CREW[i % 3]} hat={i % 2 ? 'bandana' : undefined} t={t + i * 7} seed={i + 1} face={i === 0 ? 'smile' : 'normal'} pose={pose({ll: [6 + 8 * Math.sin(t * 0.2 + i), 0], rl: [6 - 8 * Math.sin(t * 0.2 + i), 0]})} />;
    })}
  </g>
);

// ---------------------------------------------------------------- VOTE la tripulación vota
export const VOTE: React.FC<SP> = ({t, g}) => {
  const no = g >= wf(74) && g < wf(81);
  return (
    <g>
      <NightSea t={t} id="vt" hor={800} />
      <Deck y={1100} />
      {no && (
        <g>
          {/* corona y sombrero de la Marina, tachados */}
          <g transform="translate(300 560)">
            <path d="M-90,40 L-100,-50 L-50,-10 L0,-70 L50,-10 L100,-50 L90,40 Z" fill="#D9A520" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <path d="M-120,-80 L120,70" stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={clamp((g - wf(76)) / 6)} />
          </g>
          <g transform="translate(780 560)">
            <path d="M-130,30 Q0,-120 130,30 Q0,0 -130,30 Z" fill="#1F2B44" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <circle cx={0} cy={-10} r={14} fill={YEL} stroke={INK} strokeWidth={4} />
            <path d="M-140,-80 L140,70" stroke={RED} strokeWidth={16} strokeLinecap="round" opacity={clamp((g - wf(79)) / 6)} />
          </g>
        </g>
      )}
      {Array.from({length: 14}).map((_, i) => {
        const row = Math.floor(i / 7);
        const x = 40 + (i % 7) * 165 + (row ? 80 : 0);
        const up = clamp((g - wf(81) - i * 2) / 6);
        return (
          <Guy
            key={i}
            x={x}
            y={1450 + row * 260}
            s={0.85 + row * 0.15}
            j={CREW[(i + row) % 3]}
            hat={i % 3 === 0 ? 'bandana' : undefined}
            t={t + i * 6}
            seed={i}
            face={up > 0 ? 'smile' : 'normal'}
            pose={pose({ra: [20 + 145 * up, -10 * up], la: [14, 10]})}
          />
        );
      })}
    </g>
  );
};
// el capitán, chiquito frente a la multitud; los artículos limitan su poder
export const CAPT: React.FC<SP> = ({t, g}) => {
  const tied = clamp((g - wf(95)) / 16);
  return (
    <g>
      <NightSea t={t} id="cp" hor={800} />
      <Deck y={1000} />
      <Guy x={540} y={1220} s={0.75} j={J_CAP} hat="pirate" t={t} seed={3} face={tied > 0.5 ? 'think' : 'smile'} pose={pose({ra: [120 - 90 * tied, -20], la: [16, 10]})} />
      {/* pergamino que lo rodea */}
      {tied > 0 && (
        <path d={`M${540 - 140},${1050} Q540,${980} ${540 + 140},${1050} Q540,${1130} ${540 - 140},${1050}`} stroke="#EAD9AE" strokeWidth={30} fill="none" pathLength={1} strokeDasharray={`${tied} 2`} />
      )}
      {/* la multitud, grande, en primer plano (de espaldas: solo cabezas) */}
      {Array.from({length: 9}).map((_, i) => (
        <g key={i}>
          <circle cx={-40 + i * 145} cy={1720 + (i % 2) * 40} r={95} fill={WHITE} stroke={INK} strokeWidth={12} />
          {i % 3 === 0 && <path d={`M${-40 + i * 145 - 92},${1700 + (i % 2) * 40} Q${-40 + i * 145},${1590 + (i % 2) * 40} ${-40 + i * 145 + 92},${1700 + (i % 2) * 40} Z`} fill="#B23A2E" stroke={INK} strokeWidth={8} />}
        </g>
      ))}
    </g>
  );
};
// el intendente con la balanza
export const QM: React.FC<SP> = ({t, g}) => {
  const tilt = 10 * Math.sin(t * 0.08);
  const battle = g >= wf(118) && g < wf(124);
  return (
    <g>
      <NightSea t={t} id="qm" hor={850} storm={battle} />
      <Deck y={1150} />
      <Guy x={330} y={1600} s={1.25} j={J_QM} hat="bandana" t={t} seed={5} face="normal" pose={pose({ra: [95, -5], la: [20, 20]})} />
      {/* balanza */}
      <g transform="translate(640 1060)">
        <path d="M0,0 L0,260" stroke={INK} strokeWidth={12} />
        <path d="M-60,260 L60,260" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <g transform={`rotate(${tilt})`}>
          <path d="M-200,0 L200,0" stroke={INK} strokeWidth={12} strokeLinecap="round" />
          {[-200, 200].map((x) => (
            <g key={x} transform={`translate(${x} 0) rotate(${-tilt})`}>
              <path d="M0,0 L-60,110 M0,0 L60,110" stroke={INK} strokeWidth={5} />
              <path d="M-80,110 Q0,160 80,110 Z" fill="#D9A520" stroke={INK} strokeWidth={6} />
              <Coin x={0} y={104} r={20} />
            </g>
          ))}
        </g>
      </g>
      <Bag x={880} y={1560} s={1.0} />
      {battle && <Guy x={850} y={1300} s={0.7} j={J_CAP} hat="pirate" t={t} seed={3} pose={pose({ra: [150, -10]})} />}
    </g>
  );
};

// ---------------------------------------------------------------- COINS el reparto del botín
export const COINS: React.FC<SP> = ({t, g}) => {
  const a = clamp((g - wf(144)) / 10);
  const b = clamp((g - wf(154)) / 10);
  const c = clamp((g - wf(161)) / 10);
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill="#2A2018" />
      <Glow id="cgl" x={540} y={1100} r={700} c={YEL} o={0.2} />
      <rect x={-200} y={1300} width={1480} height={900} fill={WOOD} stroke={INK} strokeWidth={10} />
      {/* el botín entero, antes del reparto */}
      {a < 1 && (
        <g opacity={1 - a} transform={`translate(540 1300) scale(${1 + 0.02 * Math.sin(t * 0.1)})`}>
          <path d="M-380,0 Q-300,-260 0,-300 Q300,-260 380,0 Z" fill="#D9A520" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          {Array.from({length: 26}).map((_, i) => (
            <Coin key={i} x={-280 + rand(i, 7) * 560} y={-30 - rand(i, 8) * (220 - Math.abs(-280 + rand(i, 7) * 560) * 0.5)} r={26} />
          ))}
          <Glow id="cpl" x={0} y={-160} r={420} c={YEL2} o={0.25 + 0.1 * Math.sin(t * 0.2)} />
        </g>
      )}
      {/* capitán e intendente: 2 partes */}
      <g opacity={a}>
        <Guy x={250} y={1300} s={0.6} j={J_CAP} hat="pirate" t={t} seed={3} face="smile" />
        <Pile x={180} y={1330} n={16} r={34} />
        <Pile x={330} y={1330} n={16} r={34} />
      </g>
      {/* oficiales: un poco más que una */}
      <g opacity={b}>
        <Guy x={560} y={1300} s={0.55} j={J_QM} t={t} seed={4} />
        <Pile x={560} y={1330} n={11} r={34} />
      </g>
      {/* el resto: una parte cada uno */}
      <g opacity={c}>
        {[760, 880, 1000].map((x, i) => (
          <g key={x}>
            <Guy x={x} y={1300} s={0.45} j={CREW[i]} hat={i === 1 ? 'bandana' : undefined} t={t + i * 9} seed={i + 6} />
            <Pile x={x} y={1330} n={8} r={30} />
          </g>
        ))}
      </g>
    </g>
  );
};
// el pirata con el brazo vendado recibe 800
export const ARM: React.FC<SP> = ({t, g}) => {
  const bag = easeBack(clamp((g - wf(180)) / 12));
  return (
    <g>
      <NightSea t={t} id="ar" hor={850} />
      <Deck y={1150} />
      <Guy x={330} y={1640} s={1.3} j={J_PIR2} hat="bandana" t={t} seed={2} face={bag > 0.5 ? 'smile' : 'think'} pose={pose({la: [60, -110], ra: [70, 40]})} />
      {/* venda */}
      <g transform="translate(330 1640) scale(1.3)">
        <path d="M-46,-224 Q-120,-180 -60,-120 L-30,-150 Q-80,-185 -34,-205 Z" fill={WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
      <Guy x={800} y={1640} s={1.2} j={J_QM} hat="bandana" t={t + 20} seed={5} flip pose={pose({ra: [75, 20]})} />
      {bag > 0 && <Bag x={560} y={1420} s={1.2 * bag} label="800" />}
    </g>
  );
};

// ---------------------------------------------------------------- MYTH pantalla dividida: película contra realidad
export const MYTH: React.FC<SP> = ({t, g}) => {
  const map = g >= wf(216);
  const crossPlank = clamp((g - wf(208)) / 8);
  const crossMap = clamp((g - wf(223)) / 8);
  const kidd = g >= wf(228) && g < wf(241);
  const R = g >= wf(241);
  return (
    <g>
      <defs>
        <clipPath id="myl">
          <rect x={-800} y={-800} width={1336} height={3520} />
        </clipPath>
        <clipPath id="myr">
          <rect x={544} y={-800} width={1340} height={3520} />
        </clipPath>
      </defs>
      <g clipPath="url(#myl)">
        <NightSea t={t} id="ml" hor={1150} />
        {!map ? (
          <g>
            {/* la tabla */}
            <rect x={-200} y={1080} width={520} height={60} fill={WOOD2} stroke={INK} strokeWidth={8} />
            <rect x={240} y={1095} width={260} height={30} fill={WOOD} stroke={INK} strokeWidth={6} />
            <Guy x={380} y={1095} s={0.6} j={J_PIR} t={t} seed={2} face="wow" />
            {crossPlank > 0 && <path d={`M40,880 L${40 + 460 * crossPlank},${880 + 400 * crossPlank}`} stroke={RED} strokeWidth={24} strokeLinecap="round" />}
          </g>
        ) : (
          <g>
            {/* mapa del tesoro */}
            <g transform="translate(270 1040) rotate(-5)">
              <rect x={-220} y={-180} width={440} height={340} fill="#E2CC97" stroke={INK} strokeWidth={8} />
              <path d="M-150,80 Q-60,-120 40,-20 Q100,40 150,-60" stroke="#8C7550" strokeWidth={8} strokeDasharray="20 16" fill="none" />
              <path d="M130,-90 L170,-30 M170,-90 L130,-30" stroke={RED} strokeWidth={12} strokeLinecap="round" />
            </g>
            {kidd && (
              <g transform="translate(270 1350)">
                <rect x={-90} y={-60} width={180} height={110} rx={14} fill={WOOD} stroke={INK} strokeWidth={8} />
                <path d="M-90,-30 L90,-30" stroke={INK} strokeWidth={6} />
                <rect x={-14} y={-40} width={28} height={30} fill="#D9A520" stroke={INK} strokeWidth={4} />
              </g>
            )}
            {crossMap > 0 && <path d={`M40,860 L${40 + 460 * crossMap},${860 + 400 * crossMap}`} stroke={RED} strokeWidth={24} strokeLinecap="round" />}
          </g>
        )}
        <Plank x={270} y={760} text="PELÍCULA" s={1.0} c={!R ? YEL : '#E8D8B0'} />
      </g>
      <g clipPath="url(#myr)">
        {/* la taberna: gastan el botín en puerto */}
        <rect x={540} y={-800} width={1340} height={3520} fill="#3A2A1C" />
        <Glow id="tav" x={810} y={1000} r={500} c={YEL} o={0.25} />
        <rect x={560} y={1250} width={600} height={50} fill={WOOD} stroke={INK} strokeWidth={8} />
        {[0, 1].map((i) => (
          <Guy key={i} x={700 + i * 200} y={1500} s={0.8} j={CREW[i]} hat={i ? 'bandana' : 'pirate'} t={t + i * 13} seed={i + 3} face="smile" pose={pose({ra: [110 + 20 * Math.sin(t * 0.2 + i), -30], la: [20, 20]})} />
        ))}
        {Array.from({length: 6}).map((_, i) => {
          const u = ((t * 0.02 + i / 6) % 1 + 1) % 1;
          return <Coin key={i} x={700 + i * 60} y={1100 + 150 * u} r={16} />;
        })}
        {[650, 980].map((x) => (
          <g key={x}>
            <rect x={x - 22} y={1190} width={44} height={60} rx={6} fill="#C9A46A" stroke={INK} strokeWidth={5} />
            <rect x={x - 22} y={1190} width={44} height={14} fill={WHITE} />
          </g>
        ))}
        <Plank x={810} y={760} text="REALIDAD" s={1.0} c={R ? YEL : '#E8D8B0'} />
      </g>
      <rect x={530} y={-800} width={20} height={3520} fill={INK} />
      <rect x={536} y={-800} width={8} height={3520} fill={YEL} />
    </g>
  );
};

// ---------------------------------------------------------------- CHASE la Marina inglesa persigue al barco pirata
export const CHASE: React.FC<SP> = ({t}) => (
  <g>
    <NightSea t={t} id="ch" hor={1100} storm />
    <SailShip x={300 + t * 1.2} y={1150} s={0.7} t={t} flag="black" hull="#2B211A" sail="#3A3A3A" />
    <SailShip x={-200 + t * 1.8} y={1250} s={0.9} t={t + 10} flag="uk" hull="#1F2B44" sail="#F0EAD8" />
  </g>
);
// la soga vacía en el muelle y la marea que sube tres veces
export const ROPE: React.FC<SP> = ({t, g}) => {
  const k = clamp((g - wf(269)) / 60);
  const tide = 120 * Math.abs(Math.sin(k * Math.PI * 3));
  return (
    <g>
      <NightSea t={t} id="rp" hor={1200} storm />
      <rect x={-800} y={1500 - tide} width={2680} height={1600} fill="#0E1A30" opacity={0.9} />
      {Array.from({length: 10}).map((_, i) => (
        <path key={i} d={`M${-100 + i * 140},${1500 - tide} q30,-16 60,0 q30,16 60,0`} stroke="#5E7BA6" strokeWidth={6} fill="none" />
      ))}
      {/* poste y travesaño del muelle */}
      <rect x={300} y={700} width={40} height={1000} fill={WOOD2} stroke={INK} strokeWidth={8} />
      <rect x={300} y={700} width={420} height={40} fill={WOOD2} stroke={INK} strokeWidth={8} />
      {/* soga vacía */}
      <g transform={`rotate(${3 * Math.sin(t * 0.05)} 640 740)`}>
        <path d="M640,740 L640,960" stroke="#B9955C" strokeWidth={12} />
        <ellipse cx={640} cy={1010} rx={34} ry={50} fill="none" stroke="#B9955C" strokeWidth={12} />
      </g>
      <Haze o={0.15} />
    </g>
  );
};
// dos sombreros caídos con las fechas
export const HATS: React.FC<SP> = ({t, g}) => {
  const b = g >= wf(280);
  const hat = (x: number) => (
    <g transform={`translate(${x} 1500) rotate(-12)`}>
      <path d="M-120,0 Q-70,-30 0,-28 Q70,-30 120,0 Q90,-130 0,-128 Q-90,-130 -120,0 Z" fill="#141414" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-120,0 Q0,-50 120,0" fill="none" stroke={YEL} strokeWidth={8} />
    </g>
  );
  return (
    <g>
      <NightSea t={t} id="ht" hor={1150} />
      <Dock y={1520} />
      {hat(300)}
      <Plank x={300} y={860} text="1718" s={1.2} />
      {b && hat(790)}
      {b && <Plank x={790} y={860} text="1722" s={1.2 * easeBack(clamp((g - wf(289)) / 10))} />}
      {b && g < wf(289) && (
        <g>
          {Array.from({length: 18}).map((_, i) => (
            <path key={i} transform={`translate(${620 + (i % 6) * 60} ${700 + Math.floor(i / 6) * 60}) scale(0.6)`} d="M-30,0 L30,0 L22,12 L-24,12 Z M-6,0 L-6,-24 L6,-24" fill="#2E3A46" stroke={INK} strokeWidth={4} opacity={clamp((g - wf(282) - i) / 4)} />
          ))}
        </g>
      )}
    </g>
  );
};
// la edad de oro: el barco se aleja en el horizonte de tormenta
export const AGE: React.FC<SP> = ({t}) => (
  <g>
    <NightSea t={t} id="ag" hor={1150} storm />
    <SailShip x={540 + t * 1.2} y={1180} s={Math.max(0.5, 0.95 - t * 0.003)} t={t} flag="black" hull="#2B211A" sail="#3A3A3A" />
  </g>
);

export const SC: Record<string, React.FC<SP>> = {HOOK, SIGN, QUEUE, VOTE, CAPT, QM, COINS, ARM, MYTH, CHASE, ROPE, HATS, AGE};
