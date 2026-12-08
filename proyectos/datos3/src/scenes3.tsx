// Decorados stickman: dato 3 (los nombres secretos de Egipto) y cierre.
import React from 'react';
import {rand} from './cam';
import {blinkAt, talkAt} from './common';
import {Baby, pose} from './tudor';
import {reachP} from './rig';
import {EgyColumn, Glow, Glyph, GOLD, GOLD2, INK, P, SP, Sky, Torch, WHITE, YEL, YEL2} from './kit';
import {Shelf} from './scenes1';

const STONE = '#C9A46A';
const STONE2 = '#A8854E';
const CLAY = '#B5652F';

const Temple: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sky id="sTp" stops={['#0E1230', '#2A2050', '#5A3A5A']} />
    {Array.from({length: 40}).map((_, i) => (
      <circle key={i} cx={rand(i, 1) * 1080} cy={rand(i, 2) * 500} r={2 + 3 * rand(i, 3)} fill={WHITE} opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 0.05 + i))} />
    ))}
    {/* pilonos */}
    <path d="M-40,1200 L40,420 L420,420 L460,1200 Z" fill={STONE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M1120,1200 L1040,420 L660,420 L620,1200 Z" fill={STONE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <rect x={420} y={600} width={240} height={600} fill="#2A1A10" stroke={INK} strokeWidth={10} />
    <rect x={400} y={560} width={280} height={60} fill={STONE2} stroke={INK} strokeWidth={8} />
    <circle cx={540} cy={530} r={34} fill={GOLD} stroke={INK} strokeWidth={6} />
    <path d="M480,530 Q440,500 400,530 Q440,560 480,530 M600,530 Q640,500 680,530 Q640,560 600,530" fill={GOLD} stroke={INK} strokeWidth={5} />
    {[0, 1].map((side) =>
      [0, 1, 2].map((r) => (
        <g key={`${side}-${r}`} transform={`translate(${side ? 850 : 230} ${600 + r * 180}) scale(0.9)`}>
          <Glyph k={r + side * 3} c={STONE2} />
        </g>
      )),
    )}
    <rect x={-100} y={1200} width={1280} height={800} fill="#8A6A3E" />
    <Glow id="gTp" x={540} y={900} r={300} c="#FFB84A" o={0.3} />
  </g>
);
export const S29: React.FC<SP> = ({t}) => (
  <g>
    <Temple t={t} />
    <Torch x={330} y={1180} s={1.3} t={t} seed={1} />
    <Torch x={750} y={1180} s={1.3} t={t} seed={2} />
    <Torch x={80} y={1420} s={1.7} t={t} seed={3} />
    <Torch x={1000} y={1420} s={1.7} t={t} seed={4} />
  </g>
);

// ---------------------------------------------------------------- 30 muro de jeroglíficos a la luz de la antorcha
export const S30: React.FC<SP> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill={STONE} />
    {Array.from({length: 9}).map((_, r) => (
      <g key={r}>
        <line x1={-200} y1={r * 230 + 20} x2={1280} y2={r * 230 + 20} stroke={STONE2} strokeWidth={8} />
        {Array.from({length: 6}).map((__, c) => (
          <g key={c} transform={`translate(${90 + c * 180} ${130 + r * 230}) scale(${0.85 + 0.2 * rand(r * 9 + c, 2)})`}>
            <Glyph k={Math.floor(rand(r * 9 + c, 3) * 6)} c={(r + c) % 4 === 0 ? GOLD : (r + c) % 4 === 1 ? '#2E7FB8' : STONE2} />
          </g>
        ))}
      </g>
    ))}
    {/* cartucho real: el nombre */}
    <g transform="translate(540 980)">
      <rect x={-110} y={-300} width={220} height={600} rx={110} fill={STONE} stroke={GOLD} strokeWidth={14} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(0 ${-170 + i * 170}) scale(0.9)`}>
          <Glyph k={i * 2 + 1} c={GOLD} />
        </g>
      ))}
      <rect x={-130} y={300} width={260} height={20} fill={GOLD} stroke={INK} strokeWidth={4} />
    </g>
    <rect x={-200} y={-200} width={1480} height={2320} fill="#1A0E06" opacity={0.45} />
    <Glow id="g30" x={540 + 80 * Math.sin(t * 0.03)} y={900} r={700} c="#FFB84A" o={0.45 + 0.06 * Math.sin(t * 0.5)} />
  </g>
);

// ---------------------------------------------------------------- 31 la madre con el bebé
const Room: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sky id="sRm" stops={['#2A1A10', '#4A2E1C']} />
    <rect x={-100} y={200} width={1280} height={1100} fill="#B88A50" />
    {Array.from({length: 5}).map((_, c) => (
      <g key={c} transform={`translate(${120 + c * 210} 380) scale(0.7)`}>
        <Glyph k={c} c="#8A6A3E" />
      </g>
    ))}
    <rect x={-100} y={1300} width={1280} height={700} fill="#6E4E2C" />
    <Glow id="gRm" x={180} y={1000} r={600} c="#FFB84A" o={0.4 + 0.05 * Math.sin(t * 0.4)} />
    {/* lámpara de aceite */}
    <g transform="translate(160 1180)">
      <rect x={-20} y={0} width={40} height={120} fill={STONE2} stroke={INK} strokeWidth={6} />
      <path d="M-60,0 Q0,40 60,0 Q0,-20 -60,0 Z" fill={CLAY} stroke={INK} strokeWidth={6} />
      <path d={`M40,-6 Q30,-40 ${48 + 3 * Math.sin(t * 0.5)},-70 Q66,-40 56,-6 Z`} fill="#FF9F1A" stroke={INK} strokeWidth={4} />
    </g>
  </g>
);
const Mother: React.FC<{x: number; y: number; s: number; g: number; face?: 'smile' | 'happy' | 'normal' | 'wow'}> = ({x, y, s, g, face = 'smile'}) => {
  const b = {x: x + 40 * s, y: y - 175 * s};
  return (
    <g>
      <P x={x} y={y} s={s} outfit="gown" color="#F7F2E6" hair="egypt" collar face={face} blink={blinkAt(g, 70)} pose={pose({la: reachP(x, y, s, -1, b.x - 50 * s, b.y + 10 * s, 1), ra: reachP(x, y, s, 1, b.x + 40 * s, b.y + 10 * s, 1), tilt: 6})} />
      <Baby x={b.x} y={b.y} s={s * 0.9} boy rot={-10} />
    </g>
  );
};
export const S31: React.FC<SP> = ({t, g}) => (
  <g>
    <Room t={t} />
    <Mother x={520} y={1640} s={2.3} g={g} />
  </g>
);
// ---------------------------------------------------------------- 32 el sacerdote le susurra el nombre al bebé
const Priest: React.FC<{x: number; y: number; s: number; g: number; face?: 'normal' | 'think' | 'frown' | 'wow' | 'grin'; pose?: ReturnType<typeof pose>; flip?: boolean; talk?: boolean}> = ({x, y, s, g, face = 'think', pose: ps, flip, talk}) => (
  <P x={x} y={y} s={s} outfit="linen" hair="none" leopard collar face={face} pose={ps} blink={blinkAt(g, 72)} flip={flip} talk={talk ? talkAt(g) : 0} />
);
export const S32: React.FC<SP> = ({t, g}) => {
  const M = {x: 300, y: 1640, s: 2.1};
  return (
    <g>
      <Room t={t} />
      <Mother x={M.x} y={M.y} s={M.s} g={g} face="normal" />
      <Priest x={820} y={1640} s={2.1} g={g} flip talk face="think" pose={pose({lean: -10, la: [30, 40], ra: [70, 60]})} />
      {/* susurro: aire dorado */}
      {Array.from({length: 4}).map((_, k) => {
        const u = ((t * 0.025 + k / 4) % 1 + 1) % 1;
        const x = 700 - u * 220;
        return <path key={k} d={`M${x},${1020 + 10 * Math.sin(u * 8)} q-14,-14 0,-28 q14,-14 0,-28`} stroke={YEL} strokeWidth={8} fill="none" opacity={Math.sin(u * Math.PI)} strokeLinecap="round" />;
      })}
      <Glow id="g32" x={420} y={1000} r={200} c={YEL} o={0.25 + 0.1 * Math.sin(t * 0.2)} />
    </g>
  );
};

// ---------------------------------------------------------------- 33 el sacerdote escribe en la vasija
export const Pot: React.FC<{x: number; y: number; s?: number; rot?: number; write?: number}> = ({x, y, s = 1, rot = 0, write = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-60,-220 L60,-220 L66,-190 Q160,-150 150,-60 Q140,0 0,10 Q-140,0 -150,-60 Q-160,-150 -66,-190 Z" fill={CLAY} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-90,-170 Q0,-150 90,-170" stroke="#8A4A22" strokeWidth={8} fill="none" />
    {[0, 1, 2].map((i) => {
      const k = Math.min(1, Math.max(0, write * 3 - i));
      return k > 0 ? (
        <g key={i} transform={`translate(${-80 + i * 80} -80) scale(${0.45 * k})`} opacity={k}>
          <Glyph k={i * 2} c="#1A1A1A" />
        </g>
      ) : null;
    })}
  </g>
);
export const S33: React.FC<SP> = ({t, g}) => {
  const w = Math.min(1, t / 100);
  const pen = {x: 470 + 240 * ((w * 3) % 1), y: 1220};
  const Pr = {x: 820, y: 1640, s: 2.0};
  return (
    <g>
      <Room t={t} />
      <rect x={200} y={1300} width={680} height={60} fill="#5A3A22" stroke={INK} strokeWidth={8} />
      <Pot x={540} y={1300} s={1.5} write={w} />
      <Priest x={Pr.x} y={Pr.y} s={Pr.s} g={g} flip face="think" pose={pose({ra: reachP(Pr.x, Pr.y, Pr.s, 1, pen.x + 30, pen.y - 30, 1, true), la: [20, 30]})} />
      <line x1={pen.x} y1={pen.y} x2={pen.x + 60} y2={pen.y - 90} stroke="#3A2416" strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};
// ---------------------------------------------------------------- 34 levanta la vasija
export const S34: React.FC<SP> = ({t, g}) => {
  const Pr = {x: 540, y: 1700, s: 2.0};
  const up = Math.min(1, t / 14);
  const pot = {x: 540, y: 980 - 140 * up};
  return (
    <g>
      <Room t={t} />
      <Glow id="g34" x={540} y={800} r={420} c="#FFB84A" o={0.3} />
      <Priest x={Pr.x} y={Pr.y} s={Pr.s} g={g} face="frown" pose={pose({la: reachP(Pr.x, Pr.y, Pr.s, -1, pot.x - 150, pot.y - 50, -1), ra: reachP(Pr.x, Pr.y, Pr.s, 1, pot.x + 150, pot.y - 50, -1)})} />
      <Pot x={pot.x} y={pot.y} s={1.15} />
    </g>
  );
};
// ---------------------------------------------------------------- 35 la vasija se rompe (cámara lenta)
export const S35: React.FC<SP> = ({t}) => {
  const u = Math.min(1, t / 70);
  return (
    <g>
      <Room t={t} />
      <rect x={-200} y={-200} width={1480} height={2320} fill="#1A0E06" opacity={0.3} />
      <Glow id="g35" x={540} y={1300} r={500} c={YEL} o={0.5 * (1 - u)} />
      {Array.from({length: 16}).map((_, i) => {
        const a = (i / 16) * Math.PI * 2 + rand(i, 3);
        const sp = 300 + 400 * rand(i, 4);
        const x = 540 + Math.cos(a) * sp * u;
        const y = 1300 + Math.sin(a) * sp * 0.6 * u - 500 * u + 700 * u * u;
        const sz = 30 + 50 * rand(i, 5);
        return (
          <path
            key={i}
            d={`M0,${-sz} L${sz * 0.8},${-sz * 0.2} L${sz * 0.4},${sz * 0.7} L${-sz * 0.6},${sz * 0.4} Z`}
            fill={i % 4 === 0 ? '#8A4A22' : CLAY}
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
            transform={`translate(${x} ${y}) rotate(${(rand(i, 6) - 0.5) * 720 * u})`}
          />
        );
      })}
      {/* polvo y destellos dorados: el nombre se libera */}
      {Array.from({length: 24}).map((_, i) => {
        const a = rand(i, 7) * Math.PI * 2;
        const r = 50 + 500 * u * rand(i, 8);
        return <circle key={i} cx={540 + Math.cos(a) * r} cy={1300 + Math.sin(a) * r * 0.7 - 200 * u} r={6 + 10 * rand(i, 9)} fill={i % 2 ? YEL2 : '#E6C9A0'} opacity={(1 - u) * 0.9} />;
      })}
      <circle cx={540} cy={1300} r={40 + 500 * u} fill="none" stroke={YEL} strokeWidth={16 * (1 - u)} opacity={1 - u} />
    </g>
  );
};

// ---------------------------------------------------------------- 36 Ra en su trono dorado
const Palace: React.FC<{t: number}> = ({t}) => (
  <g>
    <Sky id="sPl" stops={['#2A1A40', '#5A2A50', '#C9853A']} />
    <EgyColumn x={110} y={1500} h={1200} />
    <EgyColumn x={970} y={1500} h={1200} />
    <rect x={-100} y={1400} width={1280} height={600} fill="#8A6A3E" />
    <Glow id="gPl" x={540} y={700} r={600} c="#FFB84A" o={0.25 + 0.03 * Math.sin(t * 0.1)} />
  </g>
);
const GoldThrone: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-620} width={300} height={620} rx={20} fill={GOLD} stroke={INK} strokeWidth={12} />
    <rect x={-110} y={-580} width={220} height={360} rx={14} fill="#2E7FB8" stroke={INK} strokeWidth={8} />
    <rect x={-200} y={-250} width={400} height={70} rx={14} fill={GOLD} stroke={INK} strokeWidth={10} />
    <rect x={-210} y={-280} width={60} height={280} rx={12} fill={GOLD2} stroke={INK} strokeWidth={10} />
    <rect x={150} y={-280} width={60} height={280} rx={12} fill={GOLD2} stroke={INK} strokeWidth={10} />
  </g>
);
const Ra: React.FC<{x: number; y: number; s: number; g: number; disk: number; face?: 'normal' | 'wow' | 'sad' | 'frown'; pose?: ReturnType<typeof pose>}> = ({x, y, s, g, disk, face = 'normal', pose: ps}) => (
  <P x={x} y={y} s={s} outfit="linen" color="#F7F2E6" falcon sundisk={disk} collar face={face} blink={blinkAt(g, 80)} pose={ps} />
);
export const RaScene: React.FC<{t: number; g: number; disk: number; children?: React.ReactNode}> = ({t, g, disk, children}) => (
  <g>
    <Palace t={t} />
    <GoldThrone x={540} y={1400} s={1.5} />
    <Ra x={540} y={1400} s={1.8} g={g} disk={disk} pose={pose({la: [30, 40], ra: [30, 40], ll: [80, -80], rl: [80, -80]})} />
    {children}
  </g>
);
export const S36: React.FC<SP> = ({t, g}) => <RaScene t={t} g={g} disk={0.35 + 0.1 * Math.sin(t * 0.1)} />;
// ---------------------------------------------------------------- 37 Isis le susurra a Ra
export const Isis: React.FC<{x: number; y: number; s: number; g: number; wings?: number; face?: 'grin' | 'smile' | 'think' | 'happy'; pose?: ReturnType<typeof pose>; flip?: boolean; talk?: boolean}> = ({x, y, s, g, wings = 0, face = 'grin', pose: ps, flip, talk}) => (
  <P x={x} y={y} s={s} outfit="gown" color="#F7F2E6" hair="egypt" isis collar wings={wings} face={face} pose={ps} blink={blinkAt(g, 90)} flip={flip} talk={talk ? talkAt(g) : 0} />
);
export const S37: React.FC<SP> = ({t, g}) => (
  <RaScene t={t} g={g} disk={0.3}>
    <Isis x={860} y={1440} s={1.7} g={g} flip talk face="grin" pose={pose({lean: -12, la: [20, 30], ra: reachP(860, 1440, 1.7, 1, 700, 830, 1, true)})} />
    {Array.from({length: 3}).map((_, k) => {
      const u = ((t * 0.03 + k / 3) % 1 + 1) % 1;
      return <path key={k} d={`M${760 - u * 110},${850} q-12,-12 0,-24 q12,-12 0,-24`} stroke={YEL} strokeWidth={7} fill="none" opacity={Math.sin(u * Math.PI)} />;
    })}
  </RaScene>
);
// ---------------------------------------------------------------- 38 Isis brilla con las alas abiertas
export const S38: React.FC<SP> = ({t, g}) => {
  const w = Math.min(1, t / 30);
  return (
    <g>
      <Palace t={t} />
      <rect x={-200} y={-200} width={1480} height={2320} fill="#1A0E20" opacity={0.4} />
      {Array.from({length: 16}).map((_, i) => {
        const a = (i / 16) * 360 + t * 0.4;
        return <rect key={i} x={-14} y={-1200} width={28} height={1100} fill={YEL2} opacity={0.18 * w} transform={`translate(540 900) rotate(${a})`} />;
      })}
      <Glow id="g38" x={540} y={900} r={700} c={YEL} o={0.75 * w} />
      <Isis x={540} y={1560} s={2.1} g={g} wings={w} face="happy" pose={pose({la: [150, 0], ra: [150, 0]})} />
      {Array.from({length: 26}).map((_, i) => {
        const u = ((t * 0.008 + rand(i, 3)) % 1 + 1) % 1;
        return <circle key={i} cx={100 + rand(i, 4) * 880} cy={1500 - u * 1300} r={5 + 8 * rand(i, 5)} fill={YEL2} opacity={w * Math.sin(u * Math.PI)} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- 39 los libros se cierran
export const S39: React.FC<SP> = ({t}) => <Shelf t={t} glow={Math.max(0.25, 1 - t / 120)} pull={Math.max(0, 1 - t / 60)} close={Math.min(1, t / 90)} />;
export const unused3 = {STONE2};
