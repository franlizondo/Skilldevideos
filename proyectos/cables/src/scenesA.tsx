// Gancho, dato clave y cómo funciona.
import React from 'react';
import {rand} from './cam';
import {Lab} from './common';
import {Earth, INK, Question, Satellite, Stars, Stick, WHITE, YEL, YEL2} from './draw';
import {Glow, SP, Sky} from './kit';
import {AFRICA, AUS, EURASIA, GRL, JAPAN, NAM, SAM, UK, polyD} from './art';
import {reach} from './rig';
import {BigPhone, CABLE, CYAN, Doc, LitCable, Msg, OC2, OC3, Ocean, Porthole, SAND, pose, seabedY} from './sea';
import {wf} from './story';

const CAM0 = {x: 540, y: 960, z: 1, r: 0};
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (u: number) => {
  const x = clamp(u);
  return x * x * (3 - 2 * x);
};

// ---------------------------------------------------------------- A1 presentador con el celular gigante (primer y último cuadro)
export const A1: React.FC<SP> = ({t, g}) => {
  const D = {x: 330, y: 1625, s: 2.1};
  const ph = {x: 790, y: 1170};
  const fly = clamp((g - 40) / 45);
  const m = {x: ph.x + 40 + fly * 500, y: ph.y - 180 - fly * 900 + 300 * fly * (1 - fly)};
  return (
    <Lab cam={CAM0} wall={<Porthole x={300} y={420} r={180} t={t} />}>
      <Doc x={D.x} y={D.y} s={D.s} g={g} t={t} face={g < 260 ? 'smile' : 'happy'} pose={pose({ra: reach(D.x, D.y, D.s, 1, ph.x - 170, ph.y + 60, 1), la: [20, 30]})} />
      <BigPhone x={ph.x} y={ph.y} s={1.05} rot={6} msgs={g > 60 && g < 300 ? 3 : 2} />
      {fly > 0 && fly < 1 && (
        <g>
          <path d={`M${ph.x + 40},${ph.y - 180} Q${ph.x + 200},${ph.y - 700} ${m.x},${m.y}`} stroke={YEL} strokeWidth={10} strokeDasharray="20 22" fill="none" opacity={0.8} />
          <Msg x={m.x} y={m.y} s={0.9 + 0.4 * fly} rot={-10 + 30 * fly} />
        </g>
      )}
    </Lab>
  );
};

// ---------------------------------------------------------------- A4 el mensaje vuela: ¿por dónde viaja?
export const A4: React.FC<SP> = ({t}) => {
  const u = clamp(t / 90);
  const x = -100 + u * 1300;
  const y = 700 - 260 * Math.sin(u * Math.PI);
  return (
    <g>
      <Sky id="a4" stops={['#3A7BD5', '#9FD8FF']} />
      <path d="M-400,1400 Q540,1150 1480,1400 L1480,2400 L-400,2400 Z" fill={OC2} stroke={INK} strokeWidth={10} />
      <path d="M-400,1400 Q540,1150 1480,1400" stroke={WHITE} strokeWidth={8} fill="none" opacity={0.5} />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={((i * 420 + t * 1.5) % 1500) - 200} cy={300 + i * 120} rx={150} ry={50} fill={WHITE} stroke={INK} strokeWidth={7} />
      ))}
      <path d={`M-100,700 Q540,180 1200,700`} stroke={WHITE} strokeWidth={8} strokeDasharray="18 22" fill="none" opacity={0.7} />
      <Msg x={x} y={y} s={1.5} rot={-12 + 24 * u} />
      <Question x={300} y={1000} s={1.3} rot={-12 + 6 * Math.sin(t * 0.2)} />
      <Question x={780} y={1050} s={1.6} rot={10 + 6 * Math.sin(t * 0.2 + 1)} />
    </g>
  );
};

// ---------------------------------------------------------------- A2 el satélite... ¡y no!
export const A2: React.FC<SP> = ({t, g}) => {
  const x0 = wf(26);
  const k = clamp((g - x0) / 6);
  return (
    <g>
      <Sky id="a2" stops={['#050B24', '#0B1A45']} />
      <Stars n={70} x0={-100} y0={-100} w={1280} h={1500} seed={3} />
      <Earth x={540} y={2350} r={1100} spin={t * 0.002} />
      {/* señales que "suben" */}
      {[0, 1, 2].map((i) => {
        const u = ((t * 0.02 + i / 3) % 1 + 1) % 1;
        return <circle key={i} cx={540} cy={1250 - u * 330} r={20 + u * 120} fill="none" stroke={CYAN} strokeWidth={8} opacity={(1 - u) * (1 - k)} />;
      })}
      <Satellite x={540 + 20 * Math.sin(t * 0.05)} y={820 + 14 * Math.sin(t * 0.08)} s={1.5} rot={-8 + 4 * Math.sin(t * 0.04)} />
      {k > 0 && (
        <g transform={`translate(540 820) scale(${0.4 + 0.6 * (1 - Math.pow(1 - k, 3)) + 0.08 * Math.sin(Math.min(1, (g - x0) / 12) * Math.PI)})`}>
          <path d="M-300,-300 L300,300 M300,-300 L-300,300" stroke={INK} strokeWidth={110} strokeLinecap="round" />
          <path d="M-300,-300 L300,300 M300,-300 L-300,300" stroke="#E8382E" strokeWidth={80} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- A3 bajamos al fondo del mar
export const A3: React.FC<SP> = ({t}) => {
  const dive = smooth(t / 110);
  return (
    <g transform={`translate(0 ${-dive * 900})`}>
      <Ocean t={t} top={500} bot={2300} id="a3" />
      <LitCable id="a3c" t={t} d={`M-400,${seabedY(-400, 2300) + 10} C200,${2310} 700,${2330} 1480,${seabedY(1480, 2300) + 10}`} w={26} />
      <Glow id="a3g" x={540} y={2290} r={300} c={YEL} o={0.25 * dive} />
    </g>
  );
};

// ---------------------------------------------------------------- A5 ¡del grosor de una manguera de jardín!
export const A5: React.FC<SP> = ({t}) => {
  const y = seabedY(540, 1350);
  return (
    <g>
      <Ocean t={t} top={-400} bot={1350} id="a5" />
      {/* manguera verde enroscada en el fondo */}
      <path d={`M-200,${y + 20} C200,${y + 40} 300,${y - 120} 520,${y - 100} C720,${y - 80} 640,${y + 40} 820,${y + 20} L1300,${y + 30}`} stroke={INK} strokeWidth={70} fill="none" strokeLinecap="round" />
      <path d={`M-200,${y + 20} C200,${y + 40} 300,${y - 120} 520,${y - 100} C720,${y - 80} 640,${y + 40} 820,${y + 20} L1300,${y + 30}`} stroke="#3DBA4E" strokeWidth={50} fill="none" strokeLinecap="round" />
      <path d={`M-200,${y + 14} C200,${y + 34} 300,${y - 126} 520,${y - 106} C720,${y - 86} 640,${y + 34} 820,${y + 14} L1300,${y + 24}`} stroke="#8EF09A" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray="40 50" />
      {/* pulso de luz que corre adentro */}
      {[0, 1].map((i) => {
        const u = ((t * 0.012 + i / 2) % 1 + 1) % 1;
        return (
          <path
            key={i}
            d={`M-200,${y + 20} C200,${y + 40} 300,${y - 120} 520,${y - 100} C720,${y - 80} 640,${y + 40} 820,${y + 20} L1300,${y + 30}`}
            pathLength={1}
            strokeDasharray="0.04 2"
            strokeDashoffset={-u}
            stroke={YEL}
            strokeWidth={26}
            fill="none"
            strokeLinecap="round"
            opacity={0.9}
          />
        );
      })}
      {/* un pez curioso la mira */}
      <g transform={`translate(${380 + 10 * Math.sin(t * 0.1)} ${y - 380}) scale(2)`}>
        <path d="M-40,0 Q0,-26 34,0 Q0,26 -40,0 Z M-40,0 L-62,-18 L-62,18 Z" fill="#FF9F43" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={16} cy={-4} r={7} fill={WHITE} stroke={INK} strokeWidth={3} />
        <circle cx={18} cy={-3} r={3} fill={INK} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- B1 mapa del mundo con los cables que aparecen
const PE = (lon: number, lat: number): [number, number] => [540 + (lon - 5) * 4.4, 860 - lat * 5.2];
const LAND = [NAM, GRL, SAM, EURASIA, AFRICA, AUS, JAPAN, UK];
// rutas (lon, lat): costa a costa
export const ROUTES: [number, number][][] = [
  [[-74, 40], [-40, 48], [-6, 52]],
  [[-74, 39], [-35, 42], [-9, 43]],
  [[-80, 26], [-50, 20], [-17, 15]],
  [[-35, -6], [-15, 0], [9, 4]],
  [[-48, -26], [-10, -20], [18, -33]],
  [[-58, -35], [-30, -15], [-17, 14]],
  [[0, 50], [5, 40], [12, 38]],
  [[12, 37], [25, 34], [32, 31]],
  [[32, 30], [38, 20], [43, 12]],
  [[43, 12], [60, 14], [73, 18]],
  [[73, 18], [80, 7], [100, 3]],
  [[100, 3], [110, 10], [120, 25]],
  [[120, 25], [130, 30], [140, 35]],
  [[103, 1], [112, -8], [115, -32]],
  [[43, 12], [48, -5], [40, -20]],
  [[40, -20], [30, -34], [18, -34]],
  [[-80, 9], [-82, -5], [-77, -12]],
  [[-74, 40], [-79, 30], [-80, 26]],
  [[-17, 15], [-6, 33], [-9, 40]],
  [[73, 18], [55, 24], [56, 26]],
];
export const routeD = (r: [number, number][]) => {
  const p = r.map(([lo, la]) => PE(lo, la));
  return `M${p[0][0]},${p[0][1]} Q${p[1][0]},${p[1][1]} ${p[2][0]},${p[2][1]}`;
};
export const WorldMap: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill={OC3} />
    {Array.from({length: 12}).map((_, i) => (
      <line key={i} x1={-400} y1={200 + i * 120} x2={1480} y2={200 + i * 120} stroke={CYAN} strokeWidth={2} opacity={0.08} />
    ))}
    {LAND.map((pts, i) => (
      <path key={i} d={polyD(pts, PE)} fill="#2D6FD6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ))}
    {children}
  </g>
);
export const Route: React.FC<{d: string; p: number; t: number; c?: string; o?: number}> = ({d, p, t, c = CYAN, o = 1}) =>
  p > 0 ? (
    <g opacity={o}>
      <path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke={c} strokeWidth={26} opacity={0.25} fill="none" strokeLinecap="round" />
      <path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke={c} strokeWidth={9} fill="none" strokeLinecap="round" />
      {p >= 1 && <path d={d} pathLength={1} strokeDasharray="0.06 2" strokeDashoffset={-(((t * 0.02) % 1) + 0)} stroke={WHITE} strokeWidth={9} fill="none" strokeLinecap="round" />}
    </g>
  ) : null;
export const B1: React.FC<SP> = ({t, g}) => {
  const a0 = wf(43);
  const a1 = wf(62);
  const n = (ROUTES.length * (g - a0)) / (a1 - a0);
  return (
    <WorldMap>
      {ROUTES.map((r, i) => (
        <Route key={i} d={routeD(r)} p={clamp((n - i) * 1.4)} t={t + i * 7} />
      ))}
      {/* puntitos de llegada */}
      {ROUTES.map((r, i) => {
        const [x, y] = PE(r[2][0], r[2][1]);
        return clamp((n - i) * 1.4) >= 1 ? <circle key={i} cx={x} cy={y} r={12} fill={YEL} stroke={INK} strokeWidth={4} /> : null;
      })}
      <Glow id="b1g" x={540} y={880} r={700} c={CYAN} o={0.08} />
    </WorldMap>
  );
};

// ---------------------------------------------------------------- B2 la Tierra envuelta en cables
export const B2: React.FC<SP> = ({t}) => (
  <g>
    <Sky id="b2" stops={['#050B24', '#0B1A45']} />
    <Stars n={80} x0={-200} y0={-200} w={1480} h={2320} seed={8} />
    <Earth x={540} y={900} r={300} spin={t * 0.004} />
    {Array.from({length: 7}).map((_, i) => {
      const p = clamp((t - i * 10) / 30);
      const rot = -50 + i * 18;
      const ry = 70 + i * 20;
      const d = `M${540 - 330},900 A330,${ry} 0 1 0 ${540 + 330},900 A330,${ry} 0 1 0 ${540 - 330},900`;
      return (
        <g key={i} transform={`rotate(${rot} 540 900)`}>
          <path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke={CYAN} strokeWidth={26} opacity={0.22} fill="none" strokeLinecap="round" />
          <path d={d} pathLength={1} strokeDasharray={`${p} 2`} stroke={i % 3 === 0 ? YEL : CYAN} strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

// ---------------------------------------------------------------- C1 zoom hacia adentro del cable hasta la fibra
const CrossSection: React.FC<{t: number}> = ({t}) => (
  <g>
    <circle r={430} fill={INK} />
    <circle r={400} fill={CABLE} />
    <circle r={300} fill="#3A4A5A" stroke={INK} strokeWidth={8} />
    {Array.from({length: 26}).map((_, i) => {
      const a = (i / 26) * Math.PI * 2;
      return <circle key={i} cx={Math.cos(a) * 250} cy={Math.sin(a) * 250} r={34} fill="#B9C3CC" stroke={INK} strokeWidth={6} />;
    })}
    <circle r={200} fill="#C77D3A" stroke={INK} strokeWidth={8} />
    <circle r={160} fill="#F2E9C9" stroke={INK} strokeWidth={8} />
    {/* fibras */}
    {Array.from({length: 8}).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const r = i === 0 ? 0 : 92;
      return (
        <g key={i} transform={`translate(${i === 0 ? 0 : Math.cos(a) * r} ${i === 0 ? 0 : Math.sin(a) * r})`}>
          <circle r={26} fill="#DFF4FF" stroke={INK} strokeWidth={4} />
          <circle r={7} fill={YEL} opacity={0.6 + 0.4 * Math.sin(t * 0.3 + i)} />
        </g>
      );
    })}
  </g>
);
export const C1: React.FC<SP> = ({t}) => {
  const z = 0.75 * Math.exp(t * 0.034);
  const near = clamp((z - 10) / 8);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill={OC3} />
      <g transform={`translate(540 900) scale(${z}) rotate(${t * 0.15})`}>
        <CrossSection t={t} />
      </g>
      {/* al llegar, el núcleo de la fibra con luz */}
      <g opacity={near}>
        <Glow id="c1g" x={540} y={900} r={480} c={YEL} o={0.7} />
        <circle cx={540} cy={900} r={140 + 10 * Math.sin(t * 0.4)} fill={YEL2} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- C2 el mensaje se convierte en pulsos de luz
export const Fiber: React.FC<{y: number; x0?: number; x1?: number; h?: number}> = ({y, x0 = -300, x1 = 1400, h = 90}) => (
  <g>
    <rect x={x0} y={y - h / 2} width={x1 - x0} height={h} fill="#DFF4FF" stroke={INK} strokeWidth={8} />
    <rect x={x0} y={y - h / 2 + 10} width={x1 - x0} height={12} fill={WHITE} opacity={0.8} />
    <rect x={x0} y={y - 14} width={x1 - x0} height={28} fill="#BFE6F5" />
  </g>
);
const Pulse: React.FC<{x: number; y: number; o?: number; s?: number}> = ({x, y, o = 1, s = 1}) => (
  <g opacity={o}>
    <ellipse cx={x} cy={y} rx={70 * s} ry={36 * s} fill={YEL} opacity={0.3} />
    <rect x={x - 34 * s} y={y - 12} width={68 * s} height={24} rx={12} fill={YEL} stroke={INK} strokeWidth={3} />
  </g>
);
export const C2: React.FC<SP> = ({t}) => {
  const conv = clamp((t - 20) / 30);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill={OC3} />
      <Glow id="c2g" x={540} y={950} r={700} c={CYAN} o={0.12} />
      <g transform="translate(540 820) scale(1.5) translate(-540 -1000)">
      <Fiber y={1000} x0={280} />
      <BigPhone x={140} y={1000} s={0.7} rot={0} />
      {/* el sobre entra y se hace luz */}
      {conv < 1 && <Msg x={160 + conv * 180} y={720 + conv * 280} s={1 - 0.7 * conv} o={1 - conv} />}
      {Array.from({length: 9}).map((_, i) => {
        const x = 330 + ((t - 30) * 11 - i * 150);
        return x > 320 && x < 1300 ? <Pulse key={i} x={x} y={1000} /> : null;
      })}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- C3 los amplificadores (travelling por la fibra)
const AMP = 820;
const Amp: React.FC<{x: number; y: number; hit: number}> = ({x, y, hit}) => (
  <g transform={`translate(${x} ${y}) scale(${1 + 0.12 * hit})`}>
    <rect x={-130} y={-120} width={260} height={240} rx={26} fill="#5B6B7B" stroke={INK} strokeWidth={10} />
    <rect x={-100} y={-90} width={200} height={180} rx={16} fill="#3A4A5A" stroke={INK} strokeWidth={6} />
    <path d="M10,-70 L-40,10 L0,10 L-16,70 L44,-14 L4,-14 Z" fill={YEL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {hit > 0 && <circle r={180 + 80 * hit} fill="none" stroke={YEL} strokeWidth={14 * hit} opacity={hit} />}
  </g>
);
export const C3: React.FC<SP> = ({t}) => {
  const cam = t * 9; // travelling lateral
  const firstAmp = 900;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill={OC3} />
      <g transform={`translate(540 820) scale(1.9) translate(-540 -1000) translate(${-cam} 0)`}>
        <Fiber y={1000} x0={-400 + cam} x1={1600 + cam} />
        {Array.from({length: 5}).map((_, k) => {
          const ax = firstAmp + k * AMP;
          // pulsos que pasan por el amplificador
          let hit = 0;
          for (let i = 0; i < 14; i++) hit = Math.max(hit, 1 - Math.abs(t * 20 + 600 - i * 160 - ax) / 70);
          return <Amp key={k} x={ax} y={1000} hit={hit} />;
        })}
        {Array.from({length: 14}).map((_, i) => {
          const x = t * 20 + 600 - i * 160;
          if (x < cam - 300 || x > cam + 1400) return null;
          // se va apagando y el amplificador le da fuerza de nuevo
          const since = ((x - firstAmp) % AMP + AMP) % AMP;
          const fresh = x < firstAmp ? (x + 400) / (firstAmp + 400) : since / AMP;
          const o = 1 - 0.75 * fresh;
          return <Pulse key={i} x={x} y={1000} o={Math.max(0.2, o)} s={0.7 + 0.5 * (1 - fresh)} />;
        })}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- C4 llega al otro lado y vuelve a ser mensaje
export const C4: React.FC<SP> = ({t, g}) => {
  const pop = clamp((t - 35) / 10);
  const F = {x: 560, y: 1625, s: 2.0};
  const ph = {x: 800, y: 1080};
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#FFE7A0" />
      <rect x={-200} y={1625} width={1480} height={600} fill="#F2B800" />
      <line x1={-200} y1={1625} x2={1280} y2={1625} stroke={INK} strokeWidth={10} />
      {/* la fibra entra desde el piso */}
      <path d={`M-200,1500 L400,1500 Q560,1500 640,1300 L700,1200`} stroke={INK} strokeWidth={36} fill="none" />
      <path d={`M-200,1500 L400,1500 Q560,1500 640,1300 L700,1200`} stroke="#DFF4FF" strokeWidth={22} fill="none" />
      {[0, 1, 2].map((i) => {
        const u = clamp((t - i * 8) / 34);
        return u > 0 && u < 1 ? (
          <path key={i} d={`M-200,1500 L400,1500 Q560,1500 640,1300 L700,1200`} pathLength={1} strokeDasharray="0.06 2" strokeDashoffset={-u} stroke={YEL} strokeWidth={22} fill="none" strokeLinecap="round" />
        ) : null;
      })}
      <Stick x={F.x - 300} y={F.y} s={F.s} face={pop > 0 ? 'wow' : 'normal'} pose={pose({ra: reach(F.x - 300, F.y, F.s, 1, ph.x - 150, ph.y + 40, 1), la: [20, 30]})} blink={false} />
      <BigPhone x={ph.x} y={ph.y} s={0.95} rot={-4} msgs={pop > 0 ? 3 : 2} />
      {pop > 0 && <Msg x={ph.x + 20} y={ph.y - 420} s={0.6 + 0.6 * pop} rot={8} />}
      {pop > 0 && <circle cx={ph.x} cy={ph.y} r={200 + 300 * pop} fill="none" stroke={YEL} strokeWidth={16 * (1 - pop)} />}
    </g>
  );
};

// ---------------------------------------------------------------- C5 más de 200 terabits por segundo
export const C5: React.FC<SP> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill="#04122E" />
    <Glow id="c5g" x={540} y={950} r={800} c={YEL} o={0.18 + 0.05 * Math.sin(t * 0.3)} />
    {Array.from({length: 8}).map((_, k) => {
      const y = 600 + k * 95;
      return (
        <g key={k}>
          <rect x={-300} y={y - 30} width={1700} height={60} fill="#1A2E55" stroke={INK} strokeWidth={6} />
          {Array.from({length: 16}).map((_, i) => {
            const sp = 30 + 6 * (k % 3);
            const x = ((t * sp + i * 110 + k * 37) % 1760) - 300;
            return <rect key={i} x={x} y={y - 9} width={70} height={18} rx={9} fill={i % 5 === 0 ? WHITE : YEL} />;
          })}
        </g>
      );
    })}
    {/* líneas de velocidad */}
    {Array.from({length: 18}).map((_, i) => {
      const x = ((t * 60 + rand(i, 1) * 1800) % 1800) - 300;
      const y = 300 + rand(i, 2) * 1300;
      return <line key={i} x1={x} y1={y} x2={x + 260} y2={y} stroke={WHITE} strokeWidth={6} opacity={0.3} strokeLinecap="round" />;
    })}
  </g>
);
export const unusedA = {SAND};
