// Escenas del short «Secret Wars: la historieta que nació para vender juguetes». Mundo vertical de 1080x1920.
// Solo personajes originales: ningún personaje, logo ni escudo de ninguna marca. Los nombres reales aparecen solo como carteles de texto.
import React from 'react';
import {rand} from './cam';
import {blinkAt, talkAt} from './common';
import {INK, JL1, JL2, JSH, JSY, Jersey, Pose, Stick, WHITE, YEL, limb} from './draw';
import {clamp, easeBack, pose, smooth} from './world';
import {wf} from './story';

const WALL = '#FFF1CF';
const WALL2 = '#F6DFA4';
const FLOOR = '#3A3530';
const RED = '#D7322B';
const RED2 = '#9E1F1A';
const PURPLE = '#7A3FB0';
const GREEN = '#3E9E5A';
const BROWN = '#9A6A3A';
const BLUE = '#3C7DD9';
const GRAY = '#8C8F96';
const SKYN = '#1B2350';

type SP = {t: number; g: number};
const sin = Math.sin;
const cos = Math.cos;

// ---------------------------------------------------------------- fondo
const Room: React.FC<{floor?: number; c1?: string; c2?: string}> = ({floor = 1560, c1 = WALL, c2 = FLOOR}) => (
  <g>
    <rect x={-900} y={-900} width={2880} height={3720} fill={c1} />
    {Array.from({length: 16}).map((_, i) => (
      <rect key={i} x={-900 + i * 190} y={-900} width={95} height={floor + 900} fill={WALL2} opacity={c1 === WALL ? 0.35 : 0} />
    ))}
    <rect x={-900} y={floor} width={2880} height={1600} fill={c2} />
    <path d={`M-900,${floor} L1980,${floor}`} stroke={INK} strokeWidth={12} />
  </g>
);
const Space: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-900} y={-900} width={2880} height={3720} fill={SKYN} />
    {Array.from({length: 90}).map((_, i) => {
      const x = -300 + rand(i, 3) * 1700;
      const y = -200 + rand(i, 4) * 2300;
      const tw = 0.5 + 0.5 * sin(t * 0.15 + i);
      return <circle key={i} cx={x} cy={y} r={2 + rand(i, 5) * 4} fill={WHITE} opacity={0.4 + 0.6 * tw} />;
    })}
  </g>
);

// cartel rojo de la historia (texto blanco), colgado de dos hilos
const Sign: React.FC<{x: number; y: number; text: string; s?: number; r?: number; hang?: boolean; fs?: number}> = ({x, y, text, s = 1, r = 0, hang = true, fs = 84}) => {
  const w = Math.max(240, text.length * fs * 0.68 + 80);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {hang && <path d={`M${-w / 2 + 40},-60 L0,-170 L${w / 2 - 40},-60`} fill="none" stroke={INK} strokeWidth={6} />}
      <rect x={-w / 2 + 10} y={-50} width={w} height={120} rx={18} fill={INK} opacity={0.35} />
      <rect x={-w / 2} y={-60} width={w} height={120} rx={18} fill={RED} stroke={INK} strokeWidth={10} />
      <rect x={-w / 2 + 14} y={-46} width={w - 28} height={92} rx={10} fill="none" stroke={WHITE} strokeWidth={4} opacity={0.6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily="Club" fontSize={fs} fill={WHITE} stroke={INK} strokeWidth={6} paintOrder="stroke">
        {text}
      </text>
    </g>
  );
};
// cartel de mano con ✓ o ✗
const HandSign: React.FC<{x: number; y: number; ok: boolean; s?: number; r?: number}> = ({x, y, ok, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-8} y={0} width={16} height={190} fill={BROWN} stroke={INK} strokeWidth={6} />
    <rect x={-95} y={-170} width={190} height={170} rx={16} fill={WHITE} stroke={INK} strokeWidth={10} />
    {ok ? (
      <path d="M-50,-90 L-12,-48 L56,-130" fill="none" stroke={GREEN} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M-48,-132 L48,-38 M48,-132 L-48,-38" fill="none" stroke={RED} strokeWidth={26} strokeLinecap="round" />
    )}
  </g>
);

// ---------------------------------------------------------------- personajes
// arma un personaje: muñeco con camiseta + accesorios en el marco de la cabeza, del cuerpo y de las manos
type CharP = {x: number; y: number; s?: number; p?: Pose; flip?: boolean; t?: number; g?: number; face?: 'normal' | 'think' | 'smile' | 'wow' | 'happy'; talk?: boolean; seed?: number};
const Rig: React.FC<
  CharP & {
    j: Jersey;
    head?: React.ReactNode;
    body?: React.ReactNode;
    back?: React.ReactNode;
    handL?: React.ReactNode;
    handR?: React.ReactNode;
    sx?: number;
  }
> = ({x, y, s = 1, p = pose({}), flip, t = 0, g = 0, face = 'normal', talk, seed = 1, j, head, body, back, handL, handR, sx = 1}) => {
  const bob = p.bob ?? 0;
  const hipY = -128 + bob;
  const shY = -236 + bob;
  const headY = -296 + bob;
  const la = limb(-JSH, shY + JSY, -1, p.la, JL1, JL2).hand;
  const ra = limb(JSH, shY + JSY, 1, p.ra, JL1, JL2).hand;
  const frame = `translate(${x} ${y}) scale(${(flip ? -s : s) * sx} ${s}) rotate(${p.lean ?? 0} 0 ${hipY})`;
  return (
    <g>
      <g transform={frame}>{back}</g>
      <g transform={`translate(${x} ${y}) scale(${sx} 1) translate(${-x} ${-y})`}>
        <Stick x={x} y={y} s={s} jersey={j} pose={p} face={face as never} flip={flip} blink={blinkAt(t, seed * 7)} talk={talk ? talkAt(g) * 0.6 : 0} />
      </g>
      <g transform={frame}>
        {body}
        <g transform={`rotate(${p.tilt ?? 0} 0 ${headY + 40}) translate(0 ${headY})`}>{head}</g>
        {handL && <g transform={`translate(${la[0]} ${la[1]})`}>{handL}</g>}
        {handR && <g transform={`translate(${ra[0]} ${ra[1]})`}>{handR}</g>}
      </g>
    </g>
  );
};

// presentador: científico con guardapolvo blanco y anteojos redondos
const Pres: React.FC<CharP> = ({x, y, s = 1, p, flip, t = 0, g = 0, face = 'normal', talk = true}) => (
  <Stick x={x} y={y} s={s} coat glasses pose={p} flip={flip} face={face as never} blink={blinkAt(t, 5)} talk={talk ? talkAt(g) * 0.6 : 0} />
);

// ejecutivo: alto, traje, corbata roja, maletín y anteojos de sol
const J_SUIT: Jersey = {c1: '#2E3440', shorts: '#22262E'};
const Briefcase: React.FC<{open?: number}> = ({open = 0}) => (
  <g transform="translate(0 6)">
    <path d="M-18,-4 L-18,-16 Q0,-26 18,-16 L18,-4" fill="none" stroke={INK} strokeWidth={7} />
    <rect x={-46} y={-4} width={92} height={66} rx={8} fill="#6B4423" stroke={INK} strokeWidth={7} />
    <rect x={-8} y={10} width={16} height={12} fill={YEL} stroke={INK} strokeWidth={3} />
    {open > 0 && <rect x={-40} y={-4 - 40 * open} width={80} height={40 * open} fill={WHITE} stroke={INK} strokeWidth={4} />}
  </g>
);
const Shades = () => (
  <g>
    <path d="M-40,-14 L-4,-14 L-8,6 Q-22,12 -36,6 Z" fill={INK} />
    <path d="M4,-14 L40,-14 L36,6 Q22,12 8,6 Z" fill={INK} />
    <path d="M-50,-16 L50,-16" stroke={INK} strokeWidth={6} />
    <path d="M-30,-8 L-20,-8" stroke={WHITE} strokeWidth={3} opacity={0.6} />
  </g>
);
const Exec: React.FC<CharP & {walk?: number; open?: number; noCase?: boolean}> = ({walk, open = 0, noCase, ...c}) => {
  // caminata rígida: piernas y brazos derechos, sin doblar las rodillas
  const w = walk ?? 0;
  const ps = walk !== undefined ? pose({ll: [18 * sin(w), 0], rl: [-18 * sin(w), 0], la: [6 - 8 * sin(w), 0], ra: [4, 4], bob: -3 * Math.abs(cos(w))}) : c.p;
  return (
    <Rig
      {...c}
      s={(c.s ?? 1) * 1.15}
      p={ps}
      j={J_SUIT}
      seed={3}
      head={<Shades />}
      body={
        <g>
          <path d="M-14,-232 L0,-214 L14,-232" fill={WHITE} stroke={INK} strokeWidth={4} />
          <path d="M0,-216 L-10,-200 L0,-150 L10,-200 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      }
      handR={noCase ? undefined : <Briefcase open={open} />}
    />
  );
};

// editor: visera verde de oficina, mangas arremangadas, lápiz detrás de la oreja
const J_EDIT: Jersey = {c1: '#DCE9F5', shorts: '#4B5563'};
const Visor = () => (
  <g>
    <path d="M-54,-26 Q0,-44 54,-26" fill="none" stroke={INK} strokeWidth={10} />
    <path d="M-52,-28 Q0,-46 52,-28 L66,-4 Q0,-22 -66,-4 Z" fill="#3FAF6A" fillOpacity={0.85} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <g transform="translate(50 -30) rotate(-60)">
      <rect x={-6} y={-40} width={12} height={70} fill={YEL} stroke={INK} strokeWidth={4} />
      <path d="M-6,30 L0,44 L6,30 Z" fill="#F2C9A0" stroke={INK} strokeWidth={3} />
      <rect x={-6} y={-48} width={12} height={10} fill="#F28B8B" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);
const Pencil: React.FC<{r?: number}> = ({r = 0}) => (
  <g transform={`rotate(${r})`}>
    <rect x={-7} y={-70} width={14} height={80} fill={YEL} stroke={INK} strokeWidth={5} />
    <path d="M-7,10 L0,28 L7,10 Z" fill="#F2C9A0" stroke={INK} strokeWidth={4} />
  </g>
);
const Editor: React.FC<CharP & {pencil?: boolean}> = ({pencil = true, ...c}) => (
  <Rig
    {...c}
    j={J_EDIT}
    seed={4}
    head={<Visor />}
    body={
      <g>
        {/* mangas arremangadas: dos bandas a la altura del codo */}
        <path d="M-62,-206 L-44,-196 M62,-206 L44,-196" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      </g>
    }
    handR={pencil ? <Pencil r={20} /> : undefined}
  />
);

// niño de 1984: bajito, remera a rayas, gorra al revés
const J_KID: Jersey = {c1: '#E2463C', c2: WHITE, kind: 'stripes', shorts: '#2F5DA8'};
const Cap = () => (
  <g>
    <path d="M-50,-18 Q-48,-62 0,-62 Q48,-62 50,-18 Z" fill={BLUE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-48,-22 L-92,-10 L-86,2 L-46,-8 Z" fill={BLUE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={0} cy={-60} r={7} fill={YEL} stroke={INK} strokeWidth={3} />
  </g>
);
const Kid: React.FC<CharP & {toy?: boolean; jump?: number}> = ({toy, jump = 0, ...c}) => (
  <Rig {...c} y={c.y - jump} s={(c.s ?? 1) * 0.72} j={J_KID} seed={6} head={<Cap />} handR={toy ? <MiniToy s={0.9} /> : undefined} />
);

// crítico: flaco, ceño fruncido, lupa gigante y libreta
const J_CRIT: Jersey = {c1: '#5E6470', shorts: '#383C44'};
const Magnifier: React.FC<{s?: number; r?: number; lens?: string}> = ({s = 1, r = 0, lens = '#CFEAFF'}) => (
  <g transform={`rotate(${r}) scale(${s})`}>
    <rect x={-9} y={-10} width={18} height={70} rx={6} fill={BROWN} stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-62} r={54} fill={lens} fillOpacity={0.7} stroke={INK} strokeWidth={12} />
    <path d="M-26,-84 Q-12,-98 6,-96" stroke={WHITE} strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);
const Brow = () => <path d="M-34,-28 L-8,-18 M34,-28 L8,-18" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
const Critic: React.FC<CharP & {sign?: boolean; lift?: number}> = ({sign, lift = 0, ...c}) => (
  <Rig
    {...c}
    sx={0.82}
    s={(c.s ?? 1) * 1.08}
    face="think"
    j={J_CRIT}
    seed={8}
    head={<Brow />}
    handL={
      <g transform="translate(-6 -10)">
        <rect x={-30} y={-40} width={60} height={78} rx={4} fill={WHITE} stroke={INK} strokeWidth={6} />
        {[-22, -8, 6, 20].map((yy) => (
          <path key={yy} d={`M-18,${yy} L18,${yy}`} stroke={GRAY} strokeWidth={4} />
        ))}
      </g>
    }
    handR={sign ? <g transform={`translate(0 ${-lift})`}><HandSign x={0} y={0} ok={false} s={0.8} /></g> : <Magnifier s={1.1} r={-20} />}
  />
);

// Capitán Dato: traje a rayas amarillas y negras, «?» en el pecho, antiparras, lupa como escudo
const J_DATO: Jersey = {c1: YEL, c2: INK, kind: 'stripes', shorts: INK};
const Goggles = () => (
  <g>
    <path d="M-54,-10 L54,-10" stroke={INK} strokeWidth={10} />
    <rect x={-42} y={-24} width={36} height={30} rx={12} fill="#9FE3FF" stroke={INK} strokeWidth={6} />
    <rect x={6} y={-24} width={36} height={30} rx={12} fill="#9FE3FF" stroke={INK} strokeWidth={6} />
  </g>
);
const Dato: React.FC<CharP> = (c) => (
  <Rig
    {...c}
    j={J_DATO}
    seed={9}
    head={<Goggles />}
    body={
      <g>
        <circle cx={0} cy={-186} r={36} fill={WHITE} stroke={INK} strokeWidth={6} />
        <text x={0} y={-166} textAnchor="middle" fontFamily="Club" fontSize={58} fill={INK}>
          ?
        </text>
      </g>
    }
    handL={<Magnifier s={1.15} r={10} lens={YEL} />}
  />
);

// Mateo Veloz: casco con forma de mate, termo gigante como mochila cohete, bufanda larga
const J_MATE: Jersey = {c1: GREEN, shorts: '#2C6E40'};
const Mateo: React.FC<CharP & {fly?: number}> = ({fly = 0, ...c}) => {
  const t = c.t ?? 0;
  return (
    <Rig
      {...c}
      j={J_MATE}
      seed={10}
      back={
        <g>
          {/* termo cohete */}
          <rect x={-30} y={-250} width={50} height={130} rx={20} fill="#C9CED6" stroke={INK} strokeWidth={7} />
          <rect x={-24} y={-268} width={38} height={22} rx={6} fill={INK} />
          {fly > 0 && (
            <path d={`M-22,-118 Q-5,${-118 + 70 + 20 * sin(t * 1.3)} 12,-118 Z`} fill="#FF8A1F" stroke={INK} strokeWidth={5} />
          )}
          {/* bufanda al viento */}
          <path
            d={`M10,-232 Q-60,${-240 + 10 * sin(t * 0.5)} -120,${-226 + 16 * sin(t * 0.5 + 1)} Q-170,${-214 + 18 * sin(t * 0.5 + 2)} -220,${-230 + 14 * sin(t * 0.5 + 3)}`}
            fill="none"
            stroke={RED}
            strokeWidth={22}
            strokeLinecap="round"
          />
        </g>
      }
      head={
        <g>
          {/* mate */}
          <path d="M-56,-6 Q-62,-70 -30,-86 L30,-86 Q62,-70 56,-6 Q0,6 -56,-6 Z" fill={BROWN} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-34,-86 Q0,-100 34,-86" fill={GREEN} stroke={INK} strokeWidth={6} />
          <path d="M-44,-40 Q0,-30 44,-40" stroke={YEL} strokeWidth={8} fill="none" />
          <path d="M14,-90 L40,-148" stroke="#C9CED6" strokeWidth={10} strokeLinecap="round" />
          <path d="M14,-90 L40,-148" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
        </g>
      }
    />
  );
};

// Míster Spoiler: gabardina violeta, boca enorme, cartel «FINAL» tapado con cinta
const J_SPOIL: Jersey = {c1: PURPLE, shorts: '#4A2470'};
const Spoiler: React.FC<CharP & {cover?: number}> = ({cover = 0, ...c}) => (
  <Rig
    {...c}
    j={J_SPOIL}
    seed={11}
    body={<path d="M-42,-130 L-58,-40 L58,-40 L42,-130 Z" fill={PURPLE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
    head={
      <g>
        <path d="M-44,-34 Q0,-70 44,-34" fill="none" stroke={INK} strokeWidth={0} />
        <path d="M-56,-30 L56,-30 L46,-60 Q0,-80 -46,-60 Z" fill="#4A2470" stroke={INK} strokeWidth={6} />
        <ellipse cx={0} cy={22} rx={34} ry={22 + 6 * Math.abs(sin((c.t ?? 0) * 0.4))} fill={INK} />
        <path d="M-26,10 L26,10" stroke={WHITE} strokeWidth={6} />
        {/* se tapa la boca con la mano */}
        {cover > 0 && <circle cx={0} cy={22} r={38 * cover} fill={WHITE} stroke={INK} strokeWidth={6} />}
      </g>
    }
    handR={
      <g transform="translate(10 -40) rotate(-6)">
        <rect x={-6} y={0} width={12} height={100} fill={BROWN} stroke={INK} strokeWidth={5} />
        <rect x={-80} y={-70} width={160} height={74} rx={10} fill={WHITE} stroke={INK} strokeWidth={7} />
        <text x={0} y={-18} textAnchor="middle" fontFamily="Club" fontSize={46} fill={INK}>
          FINAL
        </text>
        <path d="M-84,-60 L84,0 M-84,0 L84,-60" stroke="#C8B48A" strokeWidth={26} opacity={0.92} />
      </g>
    }
  />
);

// ---------------------------------------------------------------- utilería
// muñequito palito sin marca
const MiniToy: React.FC<{s?: number; c?: string; r?: number}> = ({s = 1, c = YEL, r = 0}) => (
  <g transform={`rotate(${r}) scale(${s})`}>
    <circle cx={0} cy={-62} r={14} fill={WHITE} stroke={INK} strokeWidth={5} />
    <rect x={-13} y={-48} width={26} height={34} rx={6} fill={c} stroke={INK} strokeWidth={5} />
    <path d="M-13,-42 L-26,-22 M13,-42 L26,-22 M-7,-14 L-10,6 M7,-14 L10,6" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);
// muñeco en su blíster
const ToyBox: React.FC<{x: number; y: number; s?: number; c?: string; dust?: number; seed?: number}> = ({x, y, s = 1, c = YEL, dust = 0, seed = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-50} y={-150} width={100} height={150} rx={10} fill={c === YEL ? RED : YEL} stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={-138} r={8} fill={WALL} stroke={INK} strokeWidth={4} />
    <rect x={-34} y={-118} width={68} height={104} rx={24} fill="#E8F6FF" fillOpacity={0.7} stroke={INK} strokeWidth={5} />
    <g transform="translate(0 -20)">
      <MiniToy s={1.05} c={c} />
    </g>
    {dust > 0 &&
      Array.from({length: 7}).map((_, i) => <circle key={i} cx={-40 + rand(i, seed) * 80} cy={-150 + rand(i, seed + 3) * 150} r={4} fill={GRAY} opacity={0.6 * dust} />)}
    {dust > 0 && <path d="M-50,-150 Q-10,-130 50,-150" fill="none" stroke="#D6D6D6" strokeWidth={3} opacity={dust} />}
  </g>
);
const TOYC = [YEL, BLUE, GREEN, PURPLE, '#F08A24', RED];
// estante con juguetes
const Shelf: React.FC<{x: number; y: number; w?: number; rows?: number; dust?: number; full?: number}> = ({x, y, w = 700, rows = 3, dust = 0, full = 1}) => {
  const n = Math.floor(w / 120);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2 - 20} y={-rows * 230 - 30} width={w + 40} height={rows * 230 + 30} fill="#B98A55" stroke={INK} strokeWidth={10} />
      {Array.from({length: rows}).map((_, r) => (
        <g key={r}>
          <rect x={-w / 2} y={-r * 230 - 220} width={w} height={210} fill="#8A6038" />
          {Array.from({length: n}).map((_, i) => {
            const k = r * n + i;
            if (rand(k, 9) > full) return null;
            return <ToyBox key={i} x={-w / 2 + 60 + i * (w - 120) / Math.max(1, n - 1)} y={-r * 230 - 14} s={0.95} c={TOYC[k % TOYC.length]} dust={dust} seed={k} />;
          })}
          <rect x={-w / 2 - 20} y={-r * 230 - 14} width={w + 40} height={20} fill="#D9A866" stroke={INK} strokeWidth={6} />
        </g>
      ))}
    </g>
  );
};
// historieta con tapa en blanco (sin dibujos de ninguna marca)
const Comic: React.FC<{x: number; y: number; s?: number; r?: number; c?: string}> = ({x, y, s = 1, r = 0, c = YEL}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-70} y={-100} width={140} height={200} rx={6} fill={WHITE} stroke={INK} strokeWidth={8} />
    <rect x={-58} y={-88} width={116} height={34} fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-58} y={-44} width={116} height={128} fill="#F3F0E8" stroke={INK} strokeWidth={4} />
    <path d="M-40,60 L-10,20 L14,44 L40,0" fill="none" stroke={GRAY} strokeWidth={5} opacity={0.5} />
  </g>
);
// pila de historietas vista de costado
const Stack: React.FC<{x: number; y: number; n: number; w?: number}> = ({x, y, n, w = 200}) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({length: Math.floor(n)}).map((_, i) => (
      <rect key={i} x={-w / 2 + (rand(i, 2) - 0.5) * 16} y={-(i + 1) * 16} width={w} height={16} rx={3} fill={TOYC[i % TOYC.length]} stroke={INK} strokeWidth={4} />
    ))}
  </g>
);
const Table: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 520}) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={30} rx={6} fill="#C08A50" stroke={INK} strokeWidth={8} />
    <rect x={x - w / 2 + 30} y={y + 30} width={22} height={1560 - y - 30} fill="#9A6A3A" stroke={INK} strokeWidth={6} />
    <rect x={x + w / 2 - 52} y={y + 30} width={22} height={1560 - y - 30} fill="#9A6A3A" stroke={INK} strokeWidth={6} />
  </g>
);
const Smile: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 46, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={r} fill={YEL} stroke={INK} strokeWidth={7} />
    <circle cx={-r * 0.34} cy={-r * 0.2} r={r * 0.11} fill={INK} />
    <circle cx={r * 0.34} cy={-r * 0.2} r={r * 0.11} fill={INK} />
    <path d={`M${-r * 0.5},${r * 0.18} Q0,${r * 0.75} ${r * 0.5},${r * 0.18}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const Bubble: React.FC<{x: number; y: number; w: number; h: number; tx: number; ty: number; children?: React.ReactNode; o?: number}> = ({x, y, w, h, tx, ty, children, o = 1}) => (
  <g opacity={o}>
    <circle cx={tx} cy={ty} r={12} fill={WHITE} stroke={INK} strokeWidth={6} />
    <circle cx={(tx + x) / 2} cy={(ty + y + h / 2) / 2} r={20} fill={WHITE} stroke={INK} strokeWidth={6} />
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2.4} fill={WHITE} stroke={INK} strokeWidth={8} />
    <g transform={`translate(${x} ${y})`}>{children}</g>
  </g>
);
const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; c?: string; w?: number}> = ({x1, y1, x2, y2, c = YEL, w = 22}) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - cos(a) * 40;
  const hy = y2 - sin(a) * 40;
  return (
    <g>
      <path d={`M${x1},${y1} L${hx},${hy}`} stroke={INK} strokeWidth={w + 12} strokeLinecap="round" />
      <path d={`M${x1},${y1} L${hx},${hy}`} stroke={c} strokeWidth={w} strokeLinecap="round" />
      <path
        d={`M${x2},${y2} L${hx - sin(a) * 34},${hy + cos(a) * 34} L${hx + sin(a) * 34},${hy - cos(a) * 34} Z`}
        fill={c}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
    </g>
  );
};
const pop = (t: number, a: number, d = 8) => easeBack(clamp((t - a) / d), 2.4);
const walkP = (t: number, sp = 0.32) => pose({ll: [22 * sin(t * sp), 10], rl: [-22 * sin(t * sp), 10], la: [-20 * sin(t * sp), 10], ra: [20 * sin(t * sp), 10], bob: -4 * Math.abs(cos(t * sp))});
const clap = (t: number) => pose({la: [70 + 18 * sin(t * 0.9), 60], ra: [70 + 18 * sin(t * 0.9), 60]});
const point = (up = 100) => pose({ra: [up, 10], la: [14, 8]});

// ---------------------------------------------------------------- escenas
// apertura y cierre: el presentador al lado del estante de juguetes, cartel «1984», Mateo Veloz pasa volando al fondo
const START: React.FC<SP> = ({t, g}) => {
  const fx = -300 + ((t * 9) % 1800);
  return (
    <g>
      <Room />
      {/* ventana al fondo por donde cruza Mateo Veloz */}
      <rect x={90} y={160} width={420} height={300} rx={14} fill="#9FD6FF" stroke={INK} strokeWidth={10} />
      <g>
        <clipPath id="win">
          <rect x={95} y={165} width={410} height={290} />
        </clipPath>
        <g clipPath="url(#win)">
          <circle cx={160} cy={400} r={60} fill={WHITE} opacity={0.8} />
          <circle cx={420} cy={220} r={40} fill={WHITE} opacity={0.8} />
          <g transform={`translate(${fx} ${360 + 20 * sin(t * 0.2)}) rotate(70)`}>
            <Mateo x={0} y={0} s={0.42} t={t} fly={1} p={pose({la: [150, 0], ra: [150, 0], ll: [10, 20], rl: [-6, 20]})} />
          </g>
        </g>
      </g>
      <path d="M300,160 L300,460 M90,310 L510,310" stroke={INK} strokeWidth={8} />
      <Sign x={300} y={680} text="1984" fs={96} r={-4 + 2 * sin(t * 0.05)} />
      <Shelf x={720} y={1560} w={480} rows={4} />
      <Pres x={300} y={1560} s={1.89} t={t} g={g} p={pose({ra: [70 + 6 * sin(t * 0.1), 30]})} />
    </g>
  );
};

// una saga enorme... por culpa de un muñeco
const TOWER: React.FC<SP> = ({t, g}) => {
  const grow = smooth(clamp(t / 40));
  return (
    <g>
      <Room />
      <Stack x={680} y={1560} n={20 + 50 * grow} w={300} />
      <g transform={`translate(680 ${1560 - (20 + 50 * grow) * 16 - 4})`}>
        <MiniToy s={2.2 + 0.1 * sin(t * 0.3)} c={YEL} />
      </g>
      <Pres x={300} y={1560} s={1.76} t={t} g={g} face="wow" p={pose({ra: [130, 20], tilt: -12})} />
    </g>
  );
};

// 1984: otra juguetera ya tenía su línea... y Mattel no quería quedarse afuera
const RIVAL: React.FC<SP> = ({t, g}) => (
  <g>
    <Room />
    {/* estante lleno de la competencia, con brillos */}
    <Shelf x={300} y={1560} w={480} rows={3} />
    {Array.from({length: 6}).map((_, i) => {
      const k = (t * 0.2 + i * 1.3) % 6;
      return <path key={i} d="M0,-20 L5,-5 L20,0 L5,5 L0,20 L-5,5 L-20,0 L-5,-5 Z" transform={`translate(${120 + rand(i, 1) * 360} ${900 + rand(i, 2) * 560}) scale(${clamp(1 - Math.abs(k - 1))})`} fill={YEL} stroke={INK} strokeWidth={3} />;
    })}
    {/* estante vacío */}
    <Shelf x={820} y={1560} w={360} rows={3} full={0} />
    <Sign x={820} y={480} text="MATTEL" fs={70} />
    <Exec x={640} y={1560} s={1.43} t={t} g={g} face="wow" flip p={pose({la: [30, 60], ra: [12, 6], tilt: 8 * sin(t * 0.15)})} />
  </g>
);

// el ejecutivo camina rígido con el maletín: «queremos una historieta»
const DEAL: React.FC<SP> = ({t, g}) => {
  const u = smooth(clamp(t / 60));
  const x = -80 + 440 * u;
  const open = clamp((t - 66) / 10);
  return (
    <g>
      <Room />
      <Sign x={760} y={520} text="MARVEL" fs={70} r={3} />
      <Table x={760} y={1260} w={420} />
      <Editor x={860} y={1560} s={1.49} t={t} g={g} flip pencil={false} face={open > 0.5 ? 'wow' : 'normal'} p={pose({la: [20, 30]})} />
      <Exec x={x} y={1560} s={1.43} t={t} g={g} walk={u < 1 ? t * 0.3 : undefined} p={pose({ra: [50, 40], la: [6, 4]})} open={open} />
      {open > 0 && (
        <g transform={`translate(${x + 70 + 90 * open} ${1140 - 150 * smooth(open)}) scale(${0.5 + 0.5 * smooth(open)})`}>
          <Comic x={0} y={0} s={0.9} r={-8} />
          <g transform="translate(110 70)">
            <MiniToy s={1.6} />
          </g>
        </g>
      )}
    </g>
  );
};

// la idea: si los chicos leían la historia, iban a querer los muñecos
const IDEA: React.FC<SP> = ({t, g}) => (
  <g>
    <Room />
    <Comic x={220} y={820} s={1.1 * pop(t, 0)} r={-6} />
    <g opacity={clamp((t - 14) / 6)}>
      <Arrow x1={350} y1={820} x2={560} y2={820} />
    </g>
    <g transform={`translate(780 ${1000})`}>
      <Kid x={0} y={560} s={1.5} t={t} g={g} face="happy" jump={Math.abs(sin(t * 0.25)) * 40} p={pose({ra: [150, 10], la: [150, 10]})} />
    </g>
    <Bubble x={780} y={560} w={300} h={200} tx={760} ty={760} o={clamp((t - 22) / 6)}>
      <MiniToy s={2 * pop(t, 22)} c={BLUE} />
      <g transform="translate(80 0)">
        <MiniToy s={1.6 * pop(t, 28)} c={RED} />
      </g>
      <g transform="translate(-80 0)">
        <MiniToy s={1.6 * pop(t, 32)} c={GREEN} />
      </g>
    </Bubble>
  </g>
);

// la juguetera pide trajes y vehículos nuevos: plano azul de un muñeco con traje y auto
const BLUEPRINT: React.FC<SP> = ({t, g}) => {
  const suit = clamp((t - 30) / 12);
  const car = clamp((t - 60) / 12);
  return (
    <g>
      <Room />
      <rect x={110} y={330} width={860} height={760} rx={16} fill="#2457A6" stroke={INK} strokeWidth={12} />
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M${110 + i * 107},330 L${110 + i * 107},1090 M110,${330 + i * 95} L970,${330 + i * 95}`} stroke="#6E9BE0" strokeWidth={2} opacity={0.6} />
      ))}
      {/* muñeco en el plano */}
      <g transform="translate(380 900) scale(3.4)">
        <MiniToy c={suit > 0 ? YEL : '#2457A6'} />
        {suit > 0 && <path d={`M-28,-56 Q-50,-30 -40,${-30 + 40 * suit} L-14,-20 Z`} fill={RED} stroke={INK} strokeWidth={2.5} opacity={suit} />}
      </g>
      {/* vehículo nuevo */}
      <g transform={`translate(${720} ${930}) scale(${pop(t, 60)})`} opacity={car}>
        <path d="M-150,0 L-130,-70 L-40,-90 L60,-90 L140,-50 L150,0 Z" fill={RED} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <rect x={-40} y={-80} width={80} height={40} rx={8} fill="#9FD6FF" stroke={INK} strokeWidth={6} />
        <circle cx={-90} cy={6} r={34} fill={INK} />
        <circle cx={90} cy={6} r={34} fill={INK} />
        <circle cx={-90} cy={6} r={12} fill={GRAY} />
        <circle cx={90} cy={6} r={12} fill={GRAY} />
      </g>
      <Exec x={860} y={1560} s={1.37} t={t} g={g} flip noCase p={point(120 + 8 * sin(t * 0.2))} />
    </g>
  );
};

// el pizarrón: SECRETO + GUERRA y caras de chicos sonriendo; el niño aplaude. Después: el nombre
const BOARD: React.FC<SP> = ({t, g}) => {
  const a1 = wf(125) - wf(105);
  const a2 = wf(127) - wf(105);
  const a3 = wf(132) - wf(105);
  const name = clamp((t - a3) / 8);
  return (
    <g>
      <Room />
      <rect x={90} y={160} width={900} height={640} rx={16} fill={WHITE} stroke={INK} strokeWidth={12} />
      <rect x={90} y={800} width={900} height={24} fill={GRAY} stroke={INK} strokeWidth={6} />
      <g opacity={1 - name}>
        <g transform={`translate(300 340) scale(${0.85 * pop(t, a1)}) rotate(-4)`}>
          <text textAnchor="middle" fontFamily="Club" fontSize={96} fill={RED}>
            SECRETO
          </text>
        </g>
        <g transform={`translate(790 340) scale(${0.85 * pop(t, a2)}) rotate(3)`}>
          <text textAnchor="middle" fontFamily="Club" fontSize={96} fill={RED}>
            GUERRA
          </text>
        </g>
        <text x={545} y={350} textAnchor="middle" fontFamily="Club" fontSize={90} fill={INK} opacity={clamp((t - a2) / 6)}>
          +
        </text>
        {[220, 400, 580, 760, 860].map((x, i) => (
          <Smile key={i} x={x} y={620 + (i % 2) * 40} r={48} s={pop(t, 8 + i * 6)} />
        ))}
      </g>
      <g transform={`translate(540 520) scale(${pop(t, a3, 10)}) rotate(-3)`} opacity={name}>
        <text x={6} y={8} textAnchor="middle" fontFamily="Club" fontSize={118} fill={INK} opacity={0.3}>
          SECRET WARS
        </text>
        <text textAnchor="middle" fontFamily="Club" fontSize={118} fill={RED} stroke={INK} strokeWidth={8} paintOrder="stroke">
          SECRET WARS
        </text>
      </g>
      <Exec x={220} y={1560} s={1.37} t={t} g={g} noCase p={point(110)} />
      <Kid x={800} y={1560} s={1.76} t={t} g={g} face="happy" flip p={clap(t)} jump={Math.abs(sin(t * 0.45)) * 24} />
    </g>
  );
};

// la encuesta: planilla con tildes
const SURVEY: React.FC<SP> = ({t, g}) => (
  <g>
    <Room />
    <g transform="translate(540 820) rotate(-4)">
      <rect x={-300} y={-420} width={600} height={800} rx={20} fill="#B98A55" stroke={INK} strokeWidth={10} />
      <rect x={-260} y={-370} width={520} height={720} fill={WHITE} stroke={INK} strokeWidth={6} />
      <rect x={-90} y={-450} width={180} height={70} rx={14} fill={GRAY} stroke={INK} strokeWidth={8} />
      {Array.from({length: 7}).map((_, i) => (
        <g key={i} transform={`translate(-200 ${-290 + i * 96})`}>
          <rect x={-26} y={-26} width={52} height={52} rx={6} fill={WHITE} stroke={INK} strokeWidth={6} />
          {t > 6 + i * 5 && <path d="M-18,0 L-4,16 L22,-20" fill="none" stroke={GREEN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
          <rect x={50} y={-10} width={300 - (i % 3) * 60} height={20} rx={10} fill="#D9D9D9" />
        </g>
      ))}
    </g>
    <g transform={`translate(${380 + 40 * sin(t * 0.6)} ${560 + Math.min(6, Math.floor(t / 5)) * 92})`}>
      <Pencil r={30} />
    </g>
  </g>
);

// el editor, su lápiz y la pila de historietas que crece
const EDITOR: React.FC<SP> = ({t, g}) => {
  const n = 4 + Math.min(60, t * 0.55);
  return (
    <g>
      <Room />
      <Sign x={300} y={430} text="JIM SHOOTER" fs={72} r={-3} />
      <Stack x={760} y={1560} n={n} w={260} />
      <Editor x={360} y={1560} s={1.82} t={t} g={g} face="smile" p={pose({ra: [90 + 20 * sin(t * 0.5), 40], la: [20, 20]})} />
    </g>
  );
};

// un evento: fila de fans y reflector sobre la pila
const EVENT: React.FC<SP> = ({t, g}) => (
  <g>
    <Room c1="#2A2622" />
    <path d="M540,-100 L260,1560 L820,1560 Z" fill={YEL} opacity={0.25} />
    <Stack x={540} y={1560} n={36} w={260} />
    {Array.from({length: 4}).map((_, i) => {
      const x = [110, 290, 790, 970][i % 4];
      return <Kid key={i} x={x} y={1560} s={1.7} t={t + i * 9} g={g} face="happy" flip={i >= 2} jump={Math.abs(sin(t * 0.3 + i)) * 24} p={pose({ra: [150, 10], la: [150, 10]})} />;
    })}
  </g>
);

// un ser todopoderoso se los lleva a un planeta lejano (rayo de luz, sin dibujar a ningún personaje real)
const PLANET: React.FC<SP> = ({t, g}) => {
  const u = smooth(clamp((t - 10) / 70));
  return (
    <g>
      <Space t={t} />
      <circle cx={760} cy={420} r={220} fill="#C0603A" stroke={INK} strokeWidth={12} />
      <path d="M560,380 Q760,440 960,380 M580,500 Q760,560 940,500" stroke="#8E3E22" strokeWidth={16} fill="none" />
      <circle cx={700} cy={330} r={30} fill="#8E3E22" />
      <path d={`M300,1700 L${640 - 140},560 L${640 + 140},560 L780,1700 Z`} fill={YEL} opacity={0.22 + 0.06 * sin(t * 0.4)} />
      {[
        (y: number) => <Dato x={0} y={y} s={0.9} t={t} g={g} face="wow" p={pose({la: [150, 0], ra: [40, 30]})} />,
        (y: number) => <Mateo x={0} y={y} s={0.9} t={t} g={g} face="wow" p={pose({la: [150, 0], ra: [150, 0]})} />,
        (y: number) => <Spoiler x={0} y={y} s={0.9} t={t} g={g} />,
      ].map((f, i) => {
        const y0 = 1700 - i * 60;
        const y = y0 - u * (1050 - i * 40);
        const x = 420 + i * 140;
        return (
          <g key={i} transform={`translate(${x} 0) rotate(${10 * sin(t * 0.2 + i)} 0 ${y - 150})`}>
            {f(y)}
          </g>
        );
      })}
      {/* el «ser todopoderoso» es solo una luz */}
      <circle cx={640} cy={520} r={70 + 8 * sin(t * 0.5)} fill={WHITE} opacity={0.9} />
      <circle cx={640} cy={520} r={120 + 10 * sin(t * 0.5)} fill={WHITE} opacity={0.25} />
    </g>
  );
};

// el traje negro: percha con un traje negro liso y carteles de texto
const SUIT: React.FC<SP> = ({t, g}) => {
  const v = clamp((t - (wf(218) - wf(203))) / 8);
  return (
    <g>
      <Room />
      <Sign x={540} y={330} text="SPIDER-MAN" fs={76} r={-3} />
      <g transform={`translate(540 ${560 + 8 * sin(t * 0.1)}) rotate(${3 * sin(t * 0.08)})`}>
        <path d="M0,0 L0,-40 Q0,-70 26,-62" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M-170,60 L0,0 L170,60" fill="none" stroke={INK} strokeWidth={10} />
        <path d="M-150,60 L150,60 L190,200 L130,230 L110,150 L110,520 L-110,520 L-110,150 L-130,230 L-190,200 Z" fill={INK} stroke="#3A3A3A" strokeWidth={6} strokeLinejoin="round" />
        <path d="M-110,520 L-110,800 L-30,800 L0,560 L30,800 L110,800 L110,520" fill={INK} stroke="#3A3A3A" strokeWidth={6} />
        <path d="M-60,140 Q0,170 60,140" stroke="#3A3A3A" strokeWidth={6} fill="none" />
      </g>
      <g opacity={v} transform={`translate(800 ${1180}) scale(${pop(t, wf(218) - wf(203))})`}>
        <Sign x={0} y={0} text="VENOM" fs={76} hang={false} r={4} />
      </g>
      <g opacity={v}>
        <Arrow x1={680} y1={1000} x2={770} y2={1090} />
      </g>
      <Pres x={200} y={1560} s={1.56} t={t} g={g} face="think" p={pose({ra: [100, 40]})} />
    </g>
  );
};

// a los guionistas no les interesaba: sala de guionistas aburridos
const WRITERS: React.FC<SP> = ({t, g}) => (
  <g>
    <Room />
    <Table x={540} y={1230} w={760} />
    <ToyBox x={540} y={1230} s={1.1} />
    {[200, 880].map((x, i) => (
      <g key={i}>
        <Editor x={x} y={1560} s={1.49} t={t + i * 20} g={g} flip={i === 1} pencil={false} face="think" p={pose({la: [60, 120], ra: [60, 120], tilt: (i ? -1 : 1) * (8 + 4 * sin(t * 0.08))})} />
        <text x={x + (i ? -80 : 80)} y={760 - ((t * 1.2 + i * 30) % 80)} fontFamily="Club" fontSize={50} fill={GRAY} opacity={0.8}>
          z
        </text>
      </g>
    ))}
  </g>
);

// el ranking: la más vendida en 25 años
const RANK: React.FC<SP> = ({t, g}) => {
  const hs = [260, 340, 300, 380, 900];
  return (
    <g>
      <Room />
      <path d="M120,1460 L980,1460" stroke={INK} strokeWidth={10} />
      {hs.map((h, i) => {
        const hh = h * smooth(clamp((t - i * 6) / 22));
        const win = i === 4;
        return (
          <g key={i}>
            <rect x={150 + i * 165} y={1460 - hh} width={120} height={hh} fill={win ? YEL : GRAY} stroke={INK} strokeWidth={8} />
            {win && (
              <g transform={`translate(${150 + i * 165 + 60} ${1460 - hh - 90}) scale(${pop(t, 40)})`}>
                <Comic x={0} y={0} s={0.5} r={6} />
              </g>
            )}
          </g>
        );
      })}
      <g transform={`translate(810 ${400}) scale(${pop(t, 44, 10)}) rotate(-6)`}>
        <circle r={130} fill={RED} stroke={INK} strokeWidth={12} />
        <text y={50} textAnchor="middle" fontFamily="Club" fontSize={140} fill={WHITE} stroke={INK} strokeWidth={8} paintOrder="stroke">
          #1
        </text>
      </g>
      <Editor x={240} y={1560} s={1.3} t={t} g={g} face="happy" p={pose({la: [150, 10], ra: [150, 10]})} />
    </g>
  );
};

// al año siguiente, segunda parte
const SEQUEL: React.FC<SP> = ({t}) => (
  <g>
    <Room />
    <g transform={`translate(330 900) scale(${1.5})`}>
      <Comic x={0} y={0} r={-6} />
      <text x={0} y={60} textAnchor="middle" fontFamily="Club" fontSize={90} fill={INK} opacity={0.7}>
        1
      </text>
    </g>
    <g transform={`translate(760 ${900}) scale(${1.5 * pop(t, 14)})`}>
      <Comic x={0} y={0} r={6} c={RED} />
      <text x={0} y={60} textAnchor="middle" fontFamily="Club" fontSize={90} fill={INK} opacity={0.7}>
        2
      </text>
    </g>
  </g>
);

// los críticos la odiaron: el crítico con lupa, después con el cartel ✗
const CRITIC: React.FC<SP> = ({t, g}) => {
  const sg = t < wf(264) - wf(260);
  return (
    <g>
      <Room />
      <g transform="translate(720 900) scale(1.4)">
        <Comic x={0} y={0} r={4} />
        {/* «catálogo de juguetes»: muñequitos con etiqueta de precio sobre la tapa */}
        {t > wf(264) - wf(260) &&
          [-30, 30].map((x, i) => (
            <g key={i} transform={`translate(${x} 40) scale(${0.8 * pop(t, wf(264) - wf(260) + i * 6)})`}>
              <MiniToy c={TOYC[i + 1]} />
              <rect x={14} y={-60} width={28} height={18} rx={3} fill={YEL} stroke={INK} strokeWidth={3} />
            </g>
          ))}
      </g>
      <Critic x={330} y={1560} s={1.69} t={t} g={g} sign={sg} p={sg ? pose({ra: [150, 0]}) : pose({ra: [110, 30]})} />
    </g>
  );
};

// los fans la devoraron: crítico ✗ contra niño ✓
const VERSUS: React.FC<SP> = ({t, g}) => (
  <g>
    <Room />
    <path d="M540,200 L540,1560" stroke={INK} strokeWidth={10} strokeDasharray="30 22" />
    <Critic x={260} y={1560} s={1.43} t={t} g={g} sign p={pose({ra: [150, 0]})} />
    <g transform={`translate(810 0)`}>
      <Kid x={0} y={1560} s={1.82} t={t} g={g} face="happy" toy jump={Math.abs(sin(t * 0.4)) * 40} p={pose({la: [160, 0], ra: [40, 60]})} />
      <HandSign x={-90} y={1560 - 380 - Math.abs(sin(t * 0.4)) * 40} ok s={1} r={-10} />
    </g>
  </g>
);

// el que fracasó fue el negocio: estante lleno de juguetes sin vender, Capitán Dato espía con duda
const FLOP: React.FC<SP> = ({t, g}) => {
  const peek = smooth(clamp((t - 14) / 16));
  return (
    <g>
      <Room />
      <Shelf x={460} y={1560} w={720} rows={4} dust={1} />
      <g transform={`translate(${1180 - 230 * peek} 0)`}>
        <Dato x={0} y={1560} s={1.56} t={t} g={g} face="think" flip p={pose({tilt: -14, la: [30, 40], ra: [60, 100]})} />
      </g>
      <g transform="translate(940 640)" opacity={peek}>
        <text fontFamily="Club" fontSize={120} fill={INK} transform={`rotate(${10 * sin(t * 0.3)})`}>
          ?
        </text>
      </g>
    </g>
  );
};

// 2015: el calendario vuela, el guionista reinventa la idea
const Y2015: React.FC<SP> = ({t, g}) => {
  const yr = Math.min(2015, 1984 + Math.floor(t * 0.8));
  return (
    <g>
      <Room />
      <g transform="translate(540 480) rotate(-3)">
        <rect x={-240} y={-200} width={480} height={400} rx={20} fill={WHITE} stroke={INK} strokeWidth={10} />
        <rect x={-240} y={-200} width={480} height={110} rx={20} fill={RED} stroke={INK} strokeWidth={10} />
        {[-140, 0, 140].map((x) => (
          <rect key={x} x={x - 10} y={-230} width={20} height={60} rx={8} fill={GRAY} stroke={INK} strokeWidth={5} />
        ))}
        <text y={110} textAnchor="middle" fontFamily="Club" fontSize={150} fill={yr === 2015 ? INK : GRAY}>
          {yr}
        </text>
      </g>
      <Sign x={650} y={1200} text="JONATHAN HICKMAN" fs={54} hang={false} r={2} />
      <Editor x={150} y={1560} s={1.3} t={t} g={g} face="smile" p={pose({ra: [120, 30]})} />
    </g>
  );
};

// el trono vacío con la corona gigante; cartel «DOCTOR DOOM» solo de texto; Míster Spoiler se tapa la boca
const THRONE: React.FC<SP> = ({t, g}) => {
  const sp = smooth(clamp((t - 18) / 14));
  return (
    <g>
      <Room c1="#2B2440" c2="#1A1626" />
      <Sign x={540} y={250} text="DOCTOR DOOM" fs={78} r={-3} />
      <path d="M380,1560 L380,800 Q540,720 700,800 L700,1560 Z" fill="#6B2D2D" stroke={INK} strokeWidth={12} />
      <rect x={340} y={1260} width={400} height={300} fill="#8E3B3B" stroke={INK} strokeWidth={12} />
      <rect x={320} y={1180} width={440} height={90} rx={14} fill="#A84A4A" stroke={INK} strokeWidth={10} />
      <g transform={`translate(540 ${640 + 14 * sin(t * 0.12)}) scale(${1.1 * pop(t, 4, 12)})`}>
        <path d="M-160,60 L-180,-80 L-90,-10 L0,-120 L90,-10 L180,-80 L160,60 Z" fill={YEL} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <rect x={-165} y={50} width={330} height={50} rx={8} fill={YEL} stroke={INK} strokeWidth={10} />
        {[-100, 0, 100].map((x) => (
          <circle key={x} cx={x} cy={75} r={14} fill={RED} stroke={INK} strokeWidth={5} />
        ))}
      </g>
      <g transform={`translate(${1220 - 330 * sp} 0)`}>
        <Spoiler x={0} y={1560} s={1.43} t={t} g={g} flip cover={clamp((t - 34) / 6)} p={pose({la: [40, 60]})} />
      </g>
    </g>
  );
};

// un mundo hecho con pedazos de universos: rompecabezas que se arma
const PIECE_C = ['#E2463C', '#3C7DD9', '#3E9E5A', '#F08A24', '#7A3FB0', '#FFD21F', '#2BB3B1', '#D9488F', '#8C8F96'];
const piece = (s: number) =>
  `M0,0 L${s * 0.38},0 C${s * 0.38},${-s * 0.18} ${s * 0.62},${-s * 0.18} ${s * 0.62},0 L${s},0 L${s},${s * 0.38} C${s * 1.18},${s * 0.38} ${s * 1.18},${s * 0.62} ${s},${s * 0.62} L${s},${s} L0,${s} Z`;
const PUZZLE: React.FC<SP> = ({t}) => {
  const S = 240;
  return (
    <g>
      <Space t={t} />
      {Array.from({length: 9}).map((_, i) => {
        const cx = 540 - 1.5 * S + (i % 3) * S;
        const cy = 900 - 1.5 * S + Math.floor(i / 3) * S;
        const u = smooth(clamp((t - i * 7) / 26));
        const fx = cx + (rand(i, 1) - 0.5) * 1400 * (1 - u);
        const fy = cy + (rand(i, 2) - 0.5) * 1600 * (1 - u);
        const r = (rand(i, 3) - 0.5) * 200 * (1 - u);
        return (
          <g key={i} transform={`translate(${fx} ${fy}) rotate(${r} ${S / 2} ${S / 2})`}>
            <path d={piece(S)} fill={PIECE_C[i]} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            {/* cada pieza es otro mundo: montañas, mar, ciudad... */}
            {i % 3 === 0 && <path d={`M20,${S - 20} L80,90 L130,160 L170,100 L${S - 20},${S - 20} Z`} fill={WHITE} opacity={0.5} />}
            {i % 3 === 1 && <path d={`M10,150 Q60,120 120,150 T${S - 10},150`} fill="none" stroke={WHITE} strokeWidth={10} opacity={0.6} />}
            {i % 3 === 2 && [40, 100, 160].map((x) => <rect key={x} x={x} y={110 - (x % 60)} width={40} height={S - 130 + (x % 60)} fill={WHITE} opacity={0.45} />)}
          </g>
        );
      })}
    </g>
  );
};

// cuando terminó, Marvel reorganizó todo: las historietas vuelven ordenadas al estante
const RESET: React.FC<SP> = ({t, g}) => (
  <g>
    <Room />
    <rect x={160} y={460} width={760} height={1100} fill="#B98A55" stroke={INK} strokeWidth={10} />
    {[0, 1, 2, 3].map((r) => (
      <g key={r}>
        <rect x={180} y={480 + r * 270} width={720} height={250} fill="#8A6038" />
        {Array.from({length: 6}).map((_, i) => {
          const k = r * 6 + i;
          const u = smooth(clamp((t - k * 2.2) / 14));
          const x = 250 + i * 116;
          const y = 720 + r * 270;
          return (
            <g key={i} transform={`translate(${x + (rand(k, 1) - 0.5) * 900 * (1 - u)} ${y - (1 - u) * 600}) rotate(${(1 - u) * 180 * (rand(k, 2) - 0.5)})`}>
              <rect x={-44} y={-200} width={88} height={200} rx={4} fill={TOYC[k % TOYC.length]} stroke={INK} strokeWidth={6} />
              <rect x={-30} y={-180} width={60} height={20} fill={WHITE} opacity={0.6} />
            </g>
          );
        })}
        <rect x={160} y={720 + r * 270} width={760} height={20} fill="#D9A866" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <Editor x={950} y={1560} s={1.23} t={t} g={g} flip face="smile" p={pose({ra: [150, 10]})} />
  </g>
);

// la película: un cine con la pantalla grande y el cartel de texto
const CINEMA: React.FC<SP> = ({t, g}) => {
  const on = clamp((t - 10) / 10);
  return (
    <g>
      <Room c1="#231E1C" c2="#3B1414" />
      {Array.from({length: 10}).map((_, i) => (
        <path key={i} d={`M${-80 + i * 130},120 Q${-40 + i * 130},400 ${-80 + i * 130},1000`} stroke="#7A1E1E" strokeWidth={40} fill="none" opacity={0.6} />
      ))}
      <path d="M540,1300 L120,700 L960,700 Z" fill={WHITE} opacity={0.08 * on} />
      <rect x={100} y={180} width={880} height={520} rx={10} fill={on > 0 ? '#F7F2E6' : '#555'} stroke={INK} strokeWidth={14} />
      <g opacity={on}>
        <Sign x={540} y={370} text="AVENGERS:" fs={84} hang={false} r={-2} />
        <Sign x={540} y={520} text="SECRET WARS" fs={84} hang={false} r={2} />
      </g>
      {/* público */}
      {Array.from({length: 7}).map((_, i) => (
        <g key={i}>
          <circle cx={90 + i * 150} cy={1340 + (i % 2) * 20} r={60} fill={WHITE} stroke={INK} strokeWidth={10} />
          <rect x={30 + i * 150} y={1390 + (i % 2) * 20} width={120} height={200} rx={40} fill={['#E2463C', '#3C7DD9', '#3E9E5A', '#F08A24', '#7A3FB0', '#2BB3B1', '#D9488F'][i]} stroke={INK} strokeWidth={10} />
        </g>
      ))}
      <rect x={-200} y={1480} width={1480} height={200} fill="#5A1A1A" stroke={INK} strokeWidth={10} />
      {Array.from({length: 8}).map((_, i) => {
        const k = (t * 1.4 + i * 17) % 120;
        return <circle key={i} cx={200 + rand(i, 4) * 680} cy={1300 - k * 4} r={12} fill="#FFF6D0" stroke={INK} strokeWidth={4} opacity={on * clamp(1 - k / 120)} />;
      })}
      <Kid x={890} y={1560} s={1.37} t={t} g={g} face="wow" flip p={pose({la: [150, 0], ra: [80, 40]})} />
    </g>
  );
};

// la fecha: calendario con el 17 de diciembre marcado
const CAL: React.FC<SP> = ({t, g}) => {
  const c = clamp((t - (wf(366) - wf(363))) / 12);
  return (
    <g>
      <Room />
      <g transform="translate(540 640) rotate(-2) scale(0.9)">
        <rect x={-380} y={-400} width={760} height={800} rx={24} fill={WHITE} stroke={INK} strokeWidth={12} />
        <rect x={-380} y={-400} width={760} height={150} rx={24} fill={RED} stroke={INK} strokeWidth={12} />
        <text y={-295} textAnchor="middle" fontFamily="Club" fontSize={84} fill={WHITE} stroke={INK} strokeWidth={6} paintOrder="stroke">
          DIC 2027
        </text>
        {Array.from({length: 31}).map((_, i) => {
          const col = (i + 3) % 7;
          const row = Math.floor((i + 3) / 7);
          const x = -320 + col * 106;
          const y = -170 + row * 110;
          const hit = i === 16;
          return (
            <g key={i}>
              <text x={x + 40} y={y + 60} textAnchor="middle" fontFamily="Club" fontSize={hit ? 62 : 48} fill={hit ? INK : GRAY}>
                {i + 1}
              </text>
              {hit && (
                <circle cx={x + 40} cy={y + 42} r={56} fill="none" stroke={RED} strokeWidth={12} strokeDasharray={`${352 * c} 400`} transform={`rotate(-90 ${x + 40} ${y + 42})`} />
              )}
            </g>
          );
        })}
      </g>
      <Pres x={180} y={1560} s={1.3} t={t} g={g} face="smile" p={point(120)} />
    </g>
  );
};

// de la historieta a la pantalla grande
const BIG: React.FC<SP> = ({t, g}) => {
  const u = smooth(clamp((t - 10) / 50));
  return (
    <g>
      <Room c1="#231E1C" c2="#3B1414" />
      <rect x={100} y={160} width={880} height={560} rx={10} fill="#F7F2E6" stroke={INK} strokeWidth={14} />
      <g transform={`translate(${260 + 280 * u} ${1300 - 860 * u}) scale(${0.9 + 2.0 * u}) rotate(${-14 * (1 - u)})`}>
        <Comic x={0} y={0} s={1} />
      </g>
      <Kid x={820} y={1560} s={1.69} t={t} g={g} face="happy" flip jump={Math.abs(sin(t * 0.3)) * 30} p={clap(t)} />
    </g>
  );
};

// un pilar: la historieta sostiene el techo como una columna
const PILLAR: React.FC<SP> = ({t, g}) => {
  const n = 10 + Math.min(70, t * 1.4);
  return (
    <g>
      <Room />
      <rect x={-200} y={340} width={1480} height={60} fill="#B98A55" stroke={INK} strokeWidth={10} />
      <Stack x={680} y={1560} n={n} w={240} />
      <Pres x={280} y={1560} s={1.69} t={t} g={g} face="smile" p={point(110)} />
    </g>
  );
};

// ¿qué otra historia nació por un motivo raro? personajes con signos de pregunta
const ASK: React.FC<SP> = ({t, g}) => (
  <g>
    <Room />
    <Bubble x={540} y={560} w={420} h={260} tx={420} ty={860} o={pop(t, 0)}>
      <text y={70} textAnchor="middle" fontFamily="Club" fontSize={210} fill={YEL} stroke={INK} strokeWidth={10} paintOrder="stroke" transform={`rotate(${6 * sin(t * 0.2)})`}>
        ?
      </text>
    </Bubble>
    <Pres x={330} y={1560} s={1.62} t={t} g={g} face="smile" p={pose({ra: [70, 50], la: [70, 50]})} />
    <Kid x={760} y={1560} s={1.56} t={t} g={g} face="happy" flip toy p={pose({la: [150, 10]})} />
  </g>
);

export const SC: Record<string, React.FC<SP>> = {
  START,
  TOWER,
  RIVAL,
  DEAL,
  IDEA,
  BLUEPRINT,
  BOARD,
  SURVEY,
  EDITOR,
  EVENT,
  PLANET,
  SUIT,
  WRITERS,
  RANK,
  SEQUEL,
  CRITIC,
  VERSUS,
  FLOP,
  Y2015,
  THRONE,
  PUZZLE,
  RESET,
  CINEMA,
  CAL,
  BIG,
  PILLAR,
  ASK,
};

