// Piezas del video: estadio de noche, podio de tres escalones, trofeo dorado, jugadores stickman y el «puf» de humo.
import React from 'react';
import {rand} from './cam';
import {blinkAt} from './common';
import {INK, JL1, JL2, JSH, JSY, Jersey, Limb, Pose, Stick, WHITE, YEL, YEL2} from './draw';
import {GOLD, GOLD2, Glow} from './kit';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (u: number) => {
  const x = clamp(u);
  return x * x * (3 - 2 * x);
};
export const easeBack = (u: number, k = 2.2) => {
  const x = clamp(u) - 1;
  return 1 + (k + 1) * x * x * x + k * x * x;
};
// brazo de jugador con camiseta para que la mano llegue a (hx, hy) del mundo (cinemática inversa de dos tramos)
export const reach = (x: number, y: number, s: number, side: -1 | 1, hx: number, hy: number, bend = 1, flip = false): Limb => {
  const sd = side * (flip ? -1 : 1);
  const dx = ((hx - x) / s) * sd - JSH;
  const dy = (hy - y) / s - (-236 + JSY);
  const full = Math.hypot(dx, dy);
  const d = Math.min(Math.max(full, 8), JL1 + JL2 - 0.5);
  const phi = Math.atan2(dx, dy);
  const cb = (JL1 * JL1 + d * d - JL2 * JL2) / (2 * JL1 * d);
  const B = Math.acos(Math.max(-1, Math.min(1, cb)));
  const t1 = phi - B * bend;
  const ex = Math.sin(t1) * JL1;
  const ey = Math.cos(t1) * JL1;
  const k = Math.min(1, (JL1 + JL2 - 0.5) / full);
  const t2 = Math.atan2(dx * k - ex, dy * k - ey);
  return [(t1 * 180) / Math.PI, ((t2 - t1) * 180) / Math.PI];
};
// levantar el trofeo con las dos manos sobre la cabeza: devuelve la pose y dónde va la base del trofeo
export const hold = (x: number, y: number, s: number, lift: number, extra: Partial<Pose> = {}) => {
  const ty = y - (356 + 6 * lift) * s;
  const hy = ty - 10 * s;
  return {
    pose: pose({la: reach(x, y, s, -1, x - 40 * s, hy, -1), ra: reach(x, y, s, 1, x + 40 * s, hy, -1), ...extra}),
    ty,
  };
};
export const pose = (p: Partial<Pose>): Pose => ({la: [12, 8], ra: [12, 8], ll: [6, 0], rl: [6, 0], ...p});

// ---------------------------------------------------------------- jugadores
export type PlayerDef = {j: Jersey; name?: string};
const G = (c1: string, c2?: string, kind?: Jersey['kind'], shorts?: string): Jersey => ({c1, c2, kind, shorts});
export const PL: Record<string, PlayerDef> = {
  D: {j: {c1: '#7FCBEF', c2: WHITE, kind: 'stripes', num: '10', numC: INK, shorts: INK}},
  S: {j: {c1: '#C8102E', c2: '#1E8E3E', kind: 'half', num: '7', numC: YEL, shorts: '#1E8E3E'}},
  MODRIC: {j: G('#FF8A3D'), name: 'MODRIĆ'},
  BENZEMA: {j: G('#8E5BD6'), name: 'BENZEMA'},
  INIESTA: {j: G('#2FB8A6'), name: 'INIESTA'},
  XAVI: {j: G('#F26DA8'), name: 'XAVI'},
  NEYMAR: {j: G('#9BD33A', '#1E5FA8', 'half'), name: 'NEYMAR'},
  GRIEZMANN: {j: G('#3A5BD9', WHITE, 'stripes'), name: 'GRIEZMANN'},
  VANDIJK: {j: G('#FF8A3D', INK, 'half'), name: 'VAN DIJK'},
  LEWANDOWSKI: {j: G(WHITE, '#E8382E', 'half'), name: 'LEWANDOWSKI'},
  HAALAND: {j: G('#8FD3FF'), name: 'HAALAND'},
  RODRI: {j: G('#7A4ACF', YEL, 'stripes'), name: 'RODRI'},
  DEMBELE: {j: G('#1F3C88', '#E8382E', 'stripes'), name: 'DEMBÉLÉ'},
  KANE: {j: G('#F2F2F2', '#1F3C88', 'stripes'), name: 'HARRY KANE'},
  MBAPPE: {j: G('#2A3A8A'), name: 'MBAPPÉ'},
  YAMAL: {j: G('#E8382E', YEL, 'stripes'), name: 'LAMINE YAMAL'},
};
export const GENERIC: Jersey[] = [
  G('#FF8A3D'), G('#8E5BD6'), G('#2FB8A6'), G('#F26DA8'), G('#9BD33A'), G('#3A5BD9'), G('#E8382E'), G('#8FD3FF'), G('#F2F2F2', '#3A3A3A', 'stripes'),
  G('#6B4428'), G('#1F7A4A'), G('#C9A46A'),
];

// cartelito con el nombre (amarillo y negro)
export const NameSign: React.FC<{x: number; y: number; name: string; s?: number}> = ({x, y, name, s = 1}) => {
  const w = Math.max(150, name.length * 30 + 40);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-34} width={w} height={64} rx={12} fill={YEL} stroke={INK} strokeWidth={7} />
      <text x={0} y={14} textAnchor="middle" fontFamily="Club" fontSize={38} fill={INK}>
        {name}
      </text>
    </g>
  );
};

export const Player: React.FC<{
  id: string;
  x: number;
  y: number;
  s?: number;
  pose?: Pose;
  face?: 'normal' | 'wow' | 'smile' | 'think' | 'happy' | 'wink';
  g?: number;
  sign?: boolean;
  flip?: boolean;
  jersey?: Jersey;
  o?: number;
}> = ({id, x, y, s = 1, pose: ps, face = 'normal', g = 0, sign = true, flip, jersey, o = 1}) => {
  const d = PL[id];
  const j = jersey ?? d?.j ?? GENERIC[Math.abs(id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % GENERIC.length];
  return (
    <g opacity={o}>
      <Stick x={x} y={y} s={s} jersey={j} face={face} pose={ps} flip={flip} blink={blinkAt(g, id.length * 7)} />
      {sign && d?.name && <NameSign x={x} y={y - 410 * s} name={d.name} s={s * 0.8} />}
    </g>
  );
};

// ---------------------------------------------------------------- trofeo dorado (balón sobre una base)
export const Trophy: React.FC<{x: number; y: number; s?: number; t?: number; glow?: number}> = ({x, y, s = 1, t = 0, glow = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && (
      <g opacity={glow}>
        <circle cx={0} cy={-150} r={150 + 10 * Math.sin(t * 0.15)} fill={YEL} opacity={0.18} />
        {Array.from({length: 10}).map((_, i) => (
          <rect key={i} x={-6} y={-330} width={12} height={90} rx={6} fill={YEL2} opacity={0.5} transform={`rotate(${i * 36 + t * 0.8} 0 -150)`} />
        ))}
      </g>
    )}
    <path d="M-70,0 L70,0 L56,-40 L-56,-40 Z" fill={INK} />
    <path d="M-50,-40 L50,-40 L30,-90 L-30,-90 Z" fill={GOLD2} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-18,-90 L18,-90 L10,-110 L-10,-110 Z" fill={GOLD} stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-170} r={66} fill={GOLD} stroke={INK} strokeWidth={9} />
    <path d="M-66,-170 Q0,-140 66,-170 M-40,-222 Q-10,-170 -40,-118 M40,-222 Q10,-170 40,-118" fill="none" stroke={GOLD2} strokeWidth={6} />
    <ellipse cx={-22} cy={-196} rx={16} ry={10} fill={WHITE} opacity={0.7} transform="rotate(-30 -22 -196)" />
  </g>
);

// ---------------------------------------------------------------- humo «puf»
export const Puf: React.FC<{x: number; y: number; u: number; s?: number}> = ({x, y, u, s = 1}) => {
  if (u <= 0 || u >= 1) return null;
  const k = Math.sin(u * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - u * u}>
      {Array.from({length: 9}).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const r = 40 + 120 * u;
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.8 - 60 * u} r={(50 + 20 * rand(i, 3)) * (0.5 + k)} fill="#E6E6E6" stroke={INK} strokeWidth={7} />;
      })}
      <circle cx={0} cy={-40 * u} r={90 * (0.4 + k)} fill={WHITE} stroke={INK} strokeWidth={7} />
      {Array.from({length: 6}).map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return <path key={`s${i}`} d={`M${Math.cos(a) * (150 + 90 * u)},${Math.sin(a) * (150 + 90 * u)} l${Math.cos(a) * 40},${Math.sin(a) * 40}`} stroke={YEL} strokeWidth={10} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- estadio de noche
export const Stadium: React.FC<{t: number; id: string; pitch?: number; empty?: boolean}> = ({t, id, pitch = 1560, empty}) => (
  <g>
    <defs>
      <linearGradient id={`${id}sk`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#050812" />
        <stop offset="1" stopColor="#141C3A" />
      </linearGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#${id}sk)`} />
    {Array.from({length: 30}).map((_, i) => (
      <circle key={i} cx={rand(i, 1) * 1880 - 400} cy={rand(i, 2) * 300 - 200} r={2 + 2 * rand(i, 3)} fill={WHITE} opacity={0.5} />
    ))}
    {/* torres de luz */}
    {[-60, 1140].map((x, k) => (
      <g key={x}>
        <line x1={x} y1={200} x2={x + (k ? -40 : 40)} y2={900} stroke={INK} strokeWidth={22} />
        <rect x={x - 110} y={120} width={220} height={110} rx={10} fill="#2A2F3A" stroke={INK} strokeWidth={8} />
        {Array.from({length: 6}).map((_, i) => (
          <circle key={i} cx={x - 75 + (i % 3) * 75} cy={150 + Math.floor(i / 3) * 50} r={18} fill={YEL2} />
        ))}
        <path d={`M${x},175 L${k ? x - 900 : x + 900},${pitch} L${k ? x - 500 : x + 500},${pitch} Z`} fill={YEL2} opacity={0.07} />
        <circle cx={x} cy={175} r={230} fill={YEL2} opacity={0.12 + 0.02 * Math.sin(t * 0.1 + k)} />
      </g>
    ))}
    {/* tribunas */}
    <path d={`M-400,${pitch - 640} Q540,${pitch - 760} 1480,${pitch - 640} L1480,${pitch} L-400,${pitch} Z`} fill="#1B2238" stroke={INK} strokeWidth={8} />
    {Array.from({length: 6}).map((_, r) => (
      <path key={r} d={`M-400,${pitch - 560 + r * 90} Q540,${pitch - 670 + r * 90} 1480,${pitch - 560 + r * 90}`} stroke="#11172A" strokeWidth={8} fill="none" />
    ))}
    {!empty &&
      Array.from({length: 160}).map((_, i) => {
        const r = Math.floor(rand(i, 4) * 6);
        const x = rand(i, 5) * 1880 - 400;
        const yb = pitch - 600 + r * 90 - 110 * Math.cos(((x - 540) / 940) * 1.2) * 0.9 + 70;
        const flash = (t + i * 13) % 97 < 3;
        return <circle key={i} cx={x} cy={yb + 4 * Math.sin(t * 0.2 + i)} r={11} fill={flash ? WHITE : ['#F2D27A', '#8FD3FF', '#F26DA8', '#9BD33A', '#E6E6E6'][i % 5]} opacity={flash ? 1 : 0.55} />;
      })}
    <rect x={-400} y={pitch - 30} width={1880} height={40} fill={INK} />
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={-400 + i * 160} y={pitch - 26} width={150} height={30} fill={i % 2 ? YEL : INK} opacity={0.9} />
    ))}
    {/* césped */}
    <rect x={-400} y={pitch} width={1880} height={1200} fill="#2E8B3E" />
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={-400} y={pitch + i * 90} width={1880} height={45} fill="#28803A" />
    ))}
    <path d={`M-400,${pitch + 260} L1480,${pitch + 260}`} stroke={WHITE} strokeWidth={8} opacity={0.6} />
    <ellipse cx={540} cy={pitch + 260} rx={300} ry={90} fill="none" stroke={WHITE} strokeWidth={8} opacity={0.6} />
  </g>
);

// ---------------------------------------------------------------- podio
export const SLOT = [
  {x: 540, y: 1250},
  {x: 255, y: 1380},
  {x: 825, y: 1450},
];
export const PS = 1.05; // escala de los jugadores sobre el podio
export const Podium: React.FC<{glow?: number}> = ({glow = 0}) => (
  <g>
    {glow > 0 && <Glow id="podg" x={540} y={1300} r={520} c={YEL} o={0.25 * glow} />}
    {[1, 2, 0].map((i) => {
      const s = SLOT[i];
      const w = 270;
      return (
        <g key={i}>
          <rect x={s.x - w / 2} y={s.y} width={w} height={1700 - s.y} fill="#15151A" stroke={INK} strokeWidth={10} />
          <rect x={s.x - w / 2} y={s.y} width={w} height={26} fill={YEL} stroke={INK} strokeWidth={8} />
          <text x={s.x} y={s.y + 120} textAnchor="middle" fontFamily="Club" fontSize={110} fill={YEL} stroke={INK} strokeWidth={6} paintOrder="stroke">
            {i + 1}
          </text>
        </g>
      );
    })}
  </g>
);

// estados del podio: quién está en cada escalón desde el cuadro f; los que se van hacen «puf», los demás suben saltando
export type PState = {f: number; occ: (string | null)[]; hold?: boolean};
export const PodiumPlayers: React.FC<{g: number; t: number; states: PState[]; faces?: Record<string, 'normal' | 'wow' | 'smile' | 'think' | 'happy'>}> = ({g, t, states, faces = {}}) => {
  let k = 0;
  for (let i = 0; i < states.length; i++) if (g >= states[i].f) k = i;
  const cur = states[k];
  const prev = k > 0 ? states[k - 1] : null;
  const u = prev ? clamp((g - cur.f) / 14) : 1;
  const out: React.ReactNode[] = [];
  const holder = cur.occ[0];
  cur.occ.forEach((id, i) => {
    if (!id) return;
    const to = SLOT[i];
    const j = prev ? prev.occ.indexOf(id) : -1;
    let x = to.x;
    let y = to.y;
    let o = 1;
    let sc = PS;
    if (prev && j >= 0 && j !== i) {
      const fr = SLOT[j];
      const e = smooth(u);
      x = fr.x + (to.x - fr.x) * e;
      y = fr.y + (to.y - fr.y) * e - 220 * Math.sin(Math.PI * clamp(u));
    } else if (prev && j < 0) {
      // entra desde abajo (sube al escalón)
      const e = easeBack(u);
      y = to.y + 300 * (1 - e);
      o = clamp(u * 3);
      sc = PS * (0.8 + 0.2 * e);
    }
    const holds = cur.hold && i === 0 && id === holder && u >= 1;
    const lift = holds ? clamp((g - cur.f - 14) / 10) : 0;
    const H = hold(x, y, sc, lift);
    const ps = holds
      ? H.pose
      : pose({la: [14, 10], ra: [14, 10]});
    if (holds) out.push(<Trophy key={`tr${id}`} x={x} y={H.ty} s={0.75 * sc} t={t} glow={1} />);
    out.push(<Player key={id} id={id} x={x} y={y} s={sc} g={t} pose={ps} face={faces[id] ?? (holds ? 'happy' : i === 0 ? 'smile' : 'normal')} o={o} sign={!holds} />);
  });
  if (prev)
    prev.occ.forEach((id, j) => {
      if (id && !cur.occ.includes(id)) {
        const s = SLOT[j];
        const pu = clamp((g - cur.f) / 18);
        if (pu < 0.25) out.push(<Player key={`gone${id}`} id={id} x={s.x} y={s.y} s={PS * (1 - pu * 2)} g={t} pose={pose({la: [40, 40], ra: [40, 40]})} face="wow" o={1 - pu * 4} sign={false} />);
        out.push(<Puf key={`puf${id}`} x={s.x} y={s.y - 200} u={pu} s={1.1} />);
      }
    });
  // trofeo en el primer escalón si nadie lo levanta
  const trophyFree = !(cur.hold && holder && u >= 1);
  return (
    <g>
      {trophyFree && !holder && <Trophy x={SLOT[0].x} y={SLOT[0].y} s={1.1} t={t} />}
      {out}
    </g>
  );
};
