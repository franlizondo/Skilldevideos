// Escenas del video «¿Y si Messi y Cristiano nunca hubieran jugado?». Mundo vertical de 1080x1920.
import React from 'react';
import {rand} from './cam';
import {INK, Question, WHITE, YEL, YEL2} from './draw';
import {Glow, SP} from './kit';
import {GENERIC, NameSign, hold, reach, PState, Player, Podium, PodiumPlayers, Puf, SLOT, Stadium, Trophy, clamp, easeBack, pose, smooth} from './futbol';
import {wf} from './story';

// ---------------------------------------------------------------- POD0 podio vacío con el trofeo (primer y último cuadro)
export const POD0: React.FC<SP> = ({t, g}) => {
  const a = wf(2);
  const b = wf(4);
  const gone = wf(9);
  const inD = clamp((g - a) / 10);
  const inS = clamp((g - b) / 10);
  const pu = clamp((g - gone) / 18);
  const show = g < gone + 4 && g < 400;
  return (
    <g>
      <Stadium t={t} id="p0" />
      <Podium glow={1} />
      <PodiumPlayers g={g} t={t} states={[{f: 0, occ: [null, null, null]}]} />
      {show && inD > 0 && (
        <g>
          <Player id="D" x={130} y={1640} s={1.15 * easeBack(inD)} g={t} pose={pose({ra: [150, 20], la: [20, 30]})} face="think" />
          <Question x={130} y={1040} s={0.8 * inD} rot={-10 + 6 * Math.sin(t * 0.2)} />
        </g>
      )}
      {show && inS > 0 && (
        <g>
          <Player id="S" x={950} y={1640} s={1.15 * easeBack(inS)} g={t} pose={pose({la: [150, 20], ra: [20, 30]})} face="think" flip />
          <Question x={950} y={1040} s={0.8 * inS} rot={10 + 6 * Math.sin(t * 0.2 + 1)} />
        </g>
      )}
      {g < 400 && <Puf x={130} y={1400} u={pu} s={1.2} />}
      {g < 400 && <Puf x={950} y={1400} u={pu} s={1.2} />}
    </g>
  );
};

// ---------------------------------------------------------------- WALL pared con 15 trofeos que se iluminan
export const TrophyWall: React.FC<{t: number; g: number; lit: number}> = ({t, lit}) => (
  <g>
    <Stadium t={t} id="wl" empty />
    <rect x={-400} y={-400} width={1880} height={2720} fill={INK} opacity={0.55} />
    <rect x={60} y={420} width={960} height={1040} rx={30} fill="#1A1A20" stroke={YEL} strokeWidth={10} />
    {Array.from({length: 15}).map((_, i) => {
      const c = i % 5;
      const r = Math.floor(i / 5);
      const x = 160 + c * 190;
      const y = 700 + r * 330;
      const on = lit > i;
      return (
        <g key={i}>
          <rect x={x - 80} y={y} width={160} height={16} fill="#3A3A44" />
          <g opacity={on ? 1 : 0.25}>
            <Trophy x={x} y={y} s={0.75} t={t + i * 5} glow={on ? 0.8 : 0} />
          </g>
        </g>
      );
    })}
  </g>
);
export const WALL: React.FC<SP> = ({t, g}) => <TrophyWall t={t} g={g} lit={15 * clamp((g - wf(31)) / (wf(35) - wf(31) + 10))} />;

// ---------------------------------------------------------------- SPLIT pantalla dividida: 8 para el DIEZ, 5 para el SIETE
export const SPLIT: React.FC<SP> = ({t, g}) => {
  const n8 = Math.floor(8 * clamp((g - wf(42)) / 24)) + (g >= wf(36) ? 0 : 0);
  const n5 = Math.floor(5 * clamp((g - wf(44)) / 20));
  const pile = (x: number, n: number, k: number) =>
    Array.from({length: n}).map((_, i) => (
      <Trophy key={`${k}${i}`} x={x + ((i % 3) - 1) * 120} y={1560 - Math.floor(i / 3) * 170} s={0.55} t={t + i * 7} glow={i === n - 1 ? 0.8 : 0} />
    ));
  const bothIn = clamp((g - wf(36)) / 10);
  return (
    <g>
      <defs>
        <clipPath id="spL">
          <rect x={-400} y={-400} width={936} height={2720} />
        </clipPath>
        <clipPath id="spR">
          <rect x={544} y={-400} width={940} height={2720} />
        </clipPath>
      </defs>
      <g clipPath="url(#spL)">
        <Stadium t={t} id="sl" />
        <rect x={-400} y={-400} width={940} height={2720} fill="#7FCBEF" opacity={0.15} />
        <Player id="D" x={270} y={1180} s={1.25 * easeBack(bothIn)} g={t} pose={pose({ra: [150, 10], la: [150, 10]})} face="happy" />
        {pile(270, n8, 1)}
      </g>
      <g clipPath="url(#spR)">
        <Stadium t={t + 40} id="sr" />
        <rect x={540} y={-400} width={940} height={2720} fill="#C8102E" opacity={0.15} />
        <Player id="S" x={810} y={1180} s={1.25 * easeBack(bothIn)} g={t} pose={pose({ra: [150, 10], la: [150, 10]})} face="happy" flip />
        {pile(810, n5, 2)}
      </g>
      <rect x={530} y={-400} width={20} height={2720} fill={INK} />
      <rect x={536} y={-400} width={8} height={2720} fill={YEL} />
    </g>
  );
};

// ---------------------------------------------------------------- LONE los dos que se colaron
export const LONE: React.FC<SP> = ({t, g}) => {
  const a = clamp((g - wf(51)) / 10);
  const b = clamp((g - wf(55)) / 10);
  const P1 = {x: 290, y: 1560, s: 1.3};
  const P2 = {x: 790, y: 1560, s: 1.3};
  return (
    <g>
      <Stadium t={t} id="ln" />
      <rect x={-400} y={-400} width={1880} height={2720} fill={INK} opacity={0.35} />
      <Glow id="ln1" x={P1.x} y={1200} r={300} c={YEL} o={0.3 * a} />
      <Glow id="ln2" x={P2.x} y={1200} r={300} c={YEL} o={0.3 * b} />
      {a > 0 && (
        <g opacity={a}>
          <Trophy x={P1.x} y={hold(P1.x, P1.y, P1.s * easeBack(a), 0).ty} s={0.75 * P1.s * easeBack(a)} t={t} />
          <Player id="MODRIC" x={P1.x} y={P1.y} s={P1.s * easeBack(a)} g={t} face="happy" pose={hold(P1.x, P1.y, P1.s * easeBack(a), 0).pose} sign={false} />
          <NameSign x={P1.x} y={P1.y - 860} name="MODRIĆ" s={1.1} />
        </g>
      )}
      {b > 0 && (
        <g opacity={b}>
          <Trophy x={P2.x} y={hold(P2.x, P2.y, P2.s * easeBack(b), 0).ty} s={0.75 * P2.s * easeBack(b)} t={t} />
          <Player id="BENZEMA" x={P2.x} y={P2.y} s={P2.s * easeBack(b)} g={t} face="happy" pose={hold(P2.x, P2.y, P2.s * easeBack(b), 0).pose} sign={false} />
          <NameSign x={P2.x} y={P2.y - 860} name="BENZEMA" s={1.1} />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- escenas de podio con estados
const podScene = (states: (g0: number) => PState[], faces?: Record<string, 'normal' | 'wow' | 'smile' | 'think' | 'happy'>, glow = 1): React.FC<SP> => {
  const C: React.FC<SP> = ({t, g}) => (
    <g>
      <Stadium t={t} id="pd" />
      <Podium glow={glow} />
      <PodiumPlayers g={g} t={t} states={states(g - t)} faces={faces} />
    </g>
  );
  return C;
};
// experimento: sacamos a los dos y suben los demás
export const EXP = podScene((a) => [
  {f: 0, occ: ['D', 'S', 'XAVI']},
  {f: Math.max(a + 20, wf(65)), occ: ['XAVI', 'INIESTA', 'NEYMAR']},
]);
// 2010: el DIEZ, Iniesta y Xavi -> sin el DIEZ gana Iniesta
export const Y2010 = podScene(() => [
  {f: 0, occ: ['D', 'INIESTA', 'XAVI']},
  {f: wf(82), occ: ['INIESTA', 'XAVI', null], hold: true},
]);
// 2015 y 2017: el DIEZ, el SIETE y Neymar -> Neymar primero
export const Y1517 = podScene(() => [
  {f: 0, occ: ['D', 'S', 'NEYMAR']},
  {f: wf(98), occ: ['NEYMAR', null, null], hold: true},
]);
// desfile: cada uno sube al primer escalón
const parade = (id: string) => podScene((a) => [{f: 0, occ: [null, null, null]}, {f: a + 2, occ: [id, null, null], hold: true}]);
export const PGR = parade('GRIEZMANN');
export const PVD = parade('VANDIJK');
export const PLE = parade('LEWANDOWSKI');
export const PHA = parade('HAALAND');
export const P24 = parade('RODRI');
export const P25 = parade('DEMBELE');
export const P26 = podScene((a) => [
  {f: 0, occ: [null, null, null]},
  {f: a + 2, occ: ['KANE', null, null], hold: true},
  {f: wf(148), occ: ['KANE', 'MBAPPE', null], hold: true},
  {f: wf(151), occ: ['KANE', 'MBAPPE', 'YAMAL'], hold: true},
]);

// ---------------------------------------------------------------- NEY2 dos trofeos que caen en las manos de Neymar
export const NEY2: React.FC<SP> = ({t, g}) => {
  const P = {x: 540, y: 1600, s: 1.6};
  const h1 = {x: P.x - 190, y: P.y - 470};
  const h2 = {x: P.x + 190, y: P.y - 470};
  const f1 = clamp((g - wf(100)) / 16);
  const f2 = clamp((g - wf(102)) / 16);
  return (
    <g>
      <Stadium t={t} id="n2" />
      <Glow id="n2g" x={540} y={1100} r={500} c={YEL} o={0.3} />
      <Trophy x={h1.x} y={h1.y + 45 - 1400 * (1 - easeBack(f1, 1.2))} s={0.7} t={t} />
      <Trophy x={h2.x} y={h2.y + 45 - 1400 * (1 - easeBack(f2, 1.2))} s={0.7} t={t + 9} />
      <Player
        id="NEYMAR"
        x={P.x}
        y={P.y}
        s={P.s}
        g={t}
        face="happy"
        pose={pose({la: f1 > 0.6 ? reach(P.x, P.y, P.s, -1, h1.x, h1.y, -1) : [150, -20], ra: f2 > 0.6 ? reach(P.x, P.y, P.s, 1, h2.x, h2.y, -1) : [150, -20]})}
      />
      {Array.from({length: 14}).map((_, i) => {
        const u = ((t * 0.012 + rand(i, 1)) % 1 + 1) % 1;
        return <rect key={i} x={rand(i, 2) * 1080} y={-100 + u * 1900} width={18} height={30} fill={[YEL, WHITE, '#8FD3FF'][i % 3]} transform={`rotate(${t * 4 + i * 30} ${rand(i, 2) * 1080} ${-100 + u * 1900})`} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- PASS el trofeo pasa de mano en mano (travelling lateral)
export const PASS: React.FC<SP> = ({t}) => {
  const step = 300;
  const tx = 200 + t * 7; // posición del trofeo
  const cam = tx - 540;
  const ph = (tx / step) % 1;
  const ty = 1330 - 120 * Math.sin(ph * Math.PI); // salta de mano en mano
  return (
    <g>
      <Stadium t={t} id="ps" />
      <g transform={`translate(${-cam} 0)`}>
        <Trophy x={tx} y={ty} s={0.6} t={t} />
        {Array.from({length: 16}).map((_, i) => {
          const x = i * step;
          const y = 1600;
          const s = 1.15;
          const d = tx - x;
          const near = Math.abs(d) < 170;
          const side: -1 | 1 = d < 0 ? -1 : 1;
          const arm = near ? reach(x, y, s, side, tx - side * 20, ty - 14, -1) : ([14, 10] as [number, number]);
          const other: [number, number] = near ? [40, 30] : [14, 10];
          return (
            <Player
              key={i}
              id={`gen${i}`}
              jersey={GENERIC[i % GENERIC.length]}
              x={x}
              y={y}
              s={s}
              g={t + i * 11}
              face={near ? 'happy' : 'normal'}
              sign={false}
              pose={pose(side < 0 ? {la: arm, ra: other} : {ra: arm, la: other})}
            />
          );
        })}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- THRONE el trono sin dueño: el podio vacío y un foco que busca
export const THRONE: React.FC<SP> = ({t}) => {
  const sx = 540 + 380 * Math.sin(t * 0.04);
  return (
    <g>
      <Stadium t={t} id="th" empty />
      <rect x={-400} y={-400} width={1880} height={2720} fill={INK} opacity={0.45} />
      <path d={`M540,-200 L${sx - 200},1700 L${sx + 200},1700 Z`} fill={YEL2} opacity={0.18} />
      <Podium glow={0.6} />
      <Trophy x={SLOT[0].x} y={SLOT[0].y} s={1.1} t={t} />
      <Question x={540} y={700} s={1.3} rot={8 * Math.sin(t * 0.1)} />
    </g>
  );
};

// ---------------------------------------------------------------- GOALS 73 goles: Kane dispara pelotas al arco
export const GOALS: React.FC<SP> = ({t}) => {
  const K = {x: 230, y: 1600, s: 1.3};
  const kick = (t % 10) / 10;
  return (
    <g>
      <Stadium t={t} id="gl" />
      {/* arco */}
      <g>
        <rect x={620} y={1060} width={420} height={540} fill="none" stroke={WHITE} strokeWidth={18} />
        {Array.from({length: 9}).map((_, i) => (
          <line key={i} x1={620 + i * 52} y1={1060} x2={620 + i * 52} y2={1600} stroke={WHITE} strokeWidth={3} opacity={0.5} />
        ))}
        {Array.from({length: 10}).map((_, i) => (
          <line key={`h${i}`} x1={620} y1={1060 + i * 54} x2={1040} y2={1060 + i * 54} stroke={WHITE} strokeWidth={3} opacity={0.5} />
        ))}
        {/* pelotas acumuladas en la red */}
        {Array.from({length: Math.min(60, Math.floor(t / 2))}).map((_, i) => (
          <circle key={`b${i}`} cx={650 + rand(i, 1) * 360} cy={1580 - rand(i, 2) * 180 * Math.min(1, i / 30)} r={18} fill={WHITE} stroke={INK} strokeWidth={4} />
        ))}
      </g>
      <Player id="KANE" x={K.x} y={K.y} s={K.s} g={t} face="happy" pose={pose({rl: [6 + 70 * Math.sin(kick * Math.PI), -20], la: [40, 20], ra: [40, 20]})} />
      {[0, 1, 2].map((k) => {
        const u = ((t / 10 + k / 3) % 1 + 1) % 1;
        return <circle key={k} cx={330 + u * 520} cy={1560 - 400 * Math.sin(u * Math.PI) * 0.6 - 80 * u} r={22} fill={WHITE} stroke={INK} strokeWidth={5} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- TRIB el DIEZ mira desde la tribuna, lejos del podio
export const TRIB: React.FC<SP> = ({t}) => {
  const D = {x: 820, y: 900, s: 0.7};
  return (
    <g>
      <Stadium t={t} id="tb" pitch={1700} empty />
      {/* asientos */}
      {Array.from({length: 5}).map((_, r) =>
        Array.from({length: 9}).map((__, c) => <rect key={`${r}-${c}`} x={-20 + c * 130} y={760 + r * 110} width={100} height={60} rx={10} fill={r === 1 && c === 6 ? YEL : '#2A3150'} stroke={INK} strokeWidth={5} />),
      )}
      <Player id="D" x={D.x + 10} y={D.y + 40} s={D.s} g={t} face="think" sign={false} pose={pose({ll: [62, -62], rl: [62, -62], la: [6, -34], ra: [6, -34], tilt: -6})} />
      {/* el podio, chiquito, a lo lejos */}
      <g transform="translate(220 1700) scale(0.35) translate(-540 -1700)">
        <Podium glow={1} />
        <Trophy x={SLOT[0].x} y={hold(SLOT[0].x, SLOT[0].y, 1.05, 0).ty} s={0.79} t={t} />
        <Player id="KANE" x={SLOT[0].x} y={SLOT[0].y} s={1.05} g={t} face="happy" sign={false} pose={hold(SLOT[0].x, SLOT[0].y, 1.05, 0).pose} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- GIANTS el DIEZ y el SIETE como dos gigantes (contrapicado)
export const GIANTS: React.FC<SP> = ({t, g}) => {
  const grow = smooth(clamp(t / 140));
  const s = 1.7 + 0.5 * grow;
  const shake = g >= wf(206);
  return (
    <g>
      <Stadium t={t} id="gi" pitch={1500} />
      <Glow id="gig" x={540} y={600} r={700} c={YEL} o={0.25 + 0.1 * Math.sin(t * 0.1)} />
      <Player id="D" x={330} y={1750} s={s} g={t} face={shake ? 'normal' : 'smile'} sign={false} pose={pose({la: [20, 30], ra: [20, 30]})} />
      <Player id="S" x={750} y={1750} s={s} g={t + 30} face={shake ? 'normal' : 'smile'} sign={false} flip pose={pose({la: [20, 30], ra: [20, 30]})} />
      {/* docenas de jugadores chiquitos que los miran desde abajo */}
      {Array.from({length: 26}).map((_, i) => {
        const row = Math.floor(i / 13);
        const x = -30 + (i % 13) * 95 + (row ? 47 : 0);
        return <Player key={i} id={`m${i}`} jersey={GENERIC[i % GENERIC.length]} x={x} y={1760 + row * 120} s={0.42 + row * 0.08} g={t + i * 9} face="wow" sign={false} pose={pose({la: [150, 10], ra: [30, 30], tilt: -10})} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- QPOD no hay una respuesta: todos se pelean el primer escalón
export const QPOD: React.FC<SP> = ({t}) => (
  <g>
    <Stadium t={t} id="qp" />
    <Podium glow={0.5} />
    <Trophy x={SLOT[0].x} y={SLOT[0].y} s={1.1} t={t} />
    {Array.from({length: 8}).map((_, i) => {
      const x = 120 + i * 120;
      const hop = Math.abs(Math.sin(t * 0.25 + i * 0.8)) * 60;
      return <Player key={i} id={`q${i}`} jersey={GENERIC[(i * 3) % GENERIC.length]} x={x} y={1720 - hop} s={0.75} g={t + i * 7} face="think" sign={false} pose={pose({la: [150, 0], ra: [30, 40]})} />;
    })}
    {[0, 1, 2].map((i) => (
      <Question key={i} x={260 + i * 280} y={760 + 30 * Math.sin(t * 0.15 + i)} s={0.9} rot={-10 + i * 10} />
    ))}
  </g>
);


export const SC: Record<string, React.FC<SP>> = {POD0, WALL, SPLIT, LONE, EXP, Y2010, Y1517, NEY2, PGR, PVD, PLE, PHA, PASS, THRONE, P24, P25, P26, GOALS, TRIB, QPOD, GIANTS};
