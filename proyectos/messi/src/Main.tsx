// Short stickman «¿Y si Messi y Cristiano nunca hubieran jugado?»: imágenes con zoom lento, punch-ins, whip pans, sacudones, números y subtítulos.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import palabras from './palabras.json';
import {SC} from './scenes';
import {BLACK, KEYWORDS, NUMBERS, PUNCHES, SHAKES, SHOTS, SLOWMO, Shot, TOTAL, W, H, WHIPS} from './story';

const INK = '#0A0A0A';
const YEL = '#FFD21F';
const WHITE = '#FFFFFF';
type Word = {w: string; s: number; e: number; f: number};
const WORDS = palabras as Word[];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => u * u * (3 - 2 * u);
const back = (u: number, k = 1.70158) => {
  const x = clamp(u) - 1;
  return 1 + (k + 1) * x * x * x + k * x * x;
};
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// punch-in: golpe rápido de zoom que se relaja
const punchAt = (F: number) => {
  let k = 0;
  for (const p of PUNCHES) {
    const t = F - p;
    if (t >= 0 && t < 14) k = Math.max(k, Math.exp(-t / 4) * (t < 2 ? t / 2 : 1));
  }
  return 1 + 0.09 * k;
};
const shakeAt = (F: number) => {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const [s, a] of SHAKES) {
    const t = F - s;
    if (t >= 0 && t < 18) {
      const d = a * Math.exp(-t / 5);
      x += d * (rnd(F * 3 + 1) - 0.5) * 2;
      y += d * (rnd(F * 3 + 2) - 0.5) * 2;
      r += 0.04 * d * (rnd(F * 3 + 3) - 0.5);
    }
  }
  return {x, y, r};
};
// whip pan: barrido horizontal con desenfoque al cambiar de dato
const WHIP_N = 6;
const whipAt = (F: number) => {
  for (const w of WHIPS) {
    if (F >= w - WHIP_N && F < w) {
      const u = (F - (w - WHIP_N) + 1) / (WHIP_N + 1);
      return {dx: -1400 * u * u, blur: 60 * u};
    }
    if (F >= w && F < w + WHIP_N) {
      const u = 1 - (F - w + 1) / (WHIP_N + 1);
      return {dx: 1400 * u * u, blur: 60 * u};
    }
  }
  return {dx: 0, blur: 0};
};

// tiempo local del plano (con cámara lenta en los tramos marcados)
const localU = (s: Shot, F: number) => {
  let u = (F - s.a) / (s.b - s.a);
  for (const [a, b] of SLOWMO) if (s.a === a) u = Math.pow(clamp((F - a) / (b - a)), 0.6) * 0.5;
  return clamp(u);
};

// el decorado stickman del plano, con zoom lento hacia el foco (fracciones del mundo de 1080x1920)
const ShotView: React.FC<{s: Shot; F: number}> = ({s, F}) => {
  const u = localU(s, F);
  const e = s.z0 > s.z1 ? smooth(u) : u;
  const z = lerp(s.z0, s.z1, e);
  const hx = 540 / z;
  const hy = 960 / z;
  const cx = clamp(lerp(s.fx0, s.fx1, e) * W, hx, W - hx);
  const cy = clamp(s.fy * H, hy, H - hy);
  const Scene = SC[s.img];
  const t = s.rev ? s.b - 1 - F : F - s.t0;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
      <g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{Scene ? <Scene t={t} g={F} /> : null}</g>
    </svg>
  );
};

// ---------------------------------------------------------------- subtítulos palabra por palabra
const clean = (w: string) => w.replace(/["“”«»]/g, '').replace(/^[¿¡]+/, '').replace(/[.,:;…?!]+$/, '').toUpperCase();
const Subs: React.FC<{F: number}> = ({F}) => {
  let k = -1;
  for (let i = 0; i < WORDS.length; i++) {
    const a = i === 0 ? 2 : WORDS[i].f - 1;
    const nextA = i + 1 < WORDS.length ? WORDS[i + 1].f - 1 : 1e9;
    const end = Math.min(nextA, Math.round(WORDS[i].e * 30) + 8);
    if (F >= a && F < end) k = i;
  }
  if (k < 0) return null;
  const w = clean(WORDS[k].w);
  const key = KEYWORDS.has(k);
  const fs = Math.min(key ? 150 : 128, 900 / (0.76 * w.length));
  const u = (F - (WORDS[k].f - 1)) / 4;
  const sc = 0.7 + 0.3 * back(u, 3);
  return (
    <g transform={`translate(540 1640) scale(${sc}) rotate(${key ? -3 : 0})`}>
      <text x={7} y={10} textAnchor="middle" fontFamily="Club" fontSize={fs} fill={INK} stroke={INK} strokeWidth={fs * 0.2} strokeLinejoin="round" opacity={0.5}>
        {w}
      </text>
      <text x={0} y={0} textAnchor="middle" fontFamily="Club" fontSize={fs} fill={key ? YEL : WHITE} stroke={INK} strokeWidth={fs * 0.18} strokeLinejoin="round" paintOrder="stroke">
        {w}
      </text>
    </g>
  );
};

// número grande de cada dato
const BigNumber: React.FC<{F: number}> = ({F}) => {
  for (const [a, n] of NUMBERS) {
    const t = F - a;
    if (t >= 0 && t < 80) {
      const s = 1.8 - 0.8 * back(t / 9, 2.2) + 0.002 * t;
      const o = t > 66 ? 1 - (t - 66) / 14 : 1;
      const glow = Math.max(0, 1 - t / 20);
      return (
        <g transform={`translate(540 600) scale(${s}) rotate(${-4 + 2 * Math.sin(t * 0.08)})`} opacity={o}>
          <circle r={260} fill={YEL} opacity={0.25 * glow} />
          <text x={14} y={150} textAnchor="middle" fontFamily="Club" fontSize={460} fill={INK} opacity={0.5}>
            {n}
          </text>
          <text x={0} y={136} textAnchor="middle" fontFamily="Club" fontSize={460} fill={YEL} stroke={INK} strokeWidth={34} strokeLinejoin="round" paintOrder="stroke">
            {n}
          </text>
        </g>
      );
    }
  }
  return null;
};


// años y nombres en amarillo: [palabra, texto, 0 = año (arriba) | 1 = nombre]
const LABELS: [number, string, number][] = [
  [2, 'MESSI', 1], [4, 'CRISTIANO', 1], [27, '2008', 0], [29, '2023', 0], [36, 'MESSI', 1], [38, 'CRISTIANO', 1], [43, 'MESSI', 1], [45, 'CRISTIANO', 1],
  [51, 'MODRIĆ', 1], [53, '2018', 0], [55, 'BENZEMA', 1], [57, '2022', 0], [73, '2010', 0], [79, 'INIESTA', 1], [81, 'XAVI', 1], [83, 'MESSI', 1], [88, 'INIESTA', 1],
  [89, '2015', 0], [91, '2017', 0], [97, 'NEYMAR', 1], [100, 'NEYMAR', 1], [106, '2016', 0], [107, 'GRIEZMANN', 1], [108, '2019', 0], [109, 'VAN DIJK', 1],
  [111, '2021', 0], [112, 'LEWANDOWSKI', 1], [113, '2023', 0], [114, 'HAALAND', 1], [137, '2024', 0], [138, 'RODRI', 1], [139, '2025', 0], [140, 'DEMBÉLÉ', 1],
  [141, '2026', 0], [142, 'HARRY KANE', 1], [148, 'MBAPPÉ', 1], [151, 'LAMINE YAMAL', 1], [161, 'MESSI', 1], [196, 'MESSI', 1], [198, 'CRISTIANO', 1],
];
const Labels: React.FC<{F: number}> = ({F}) => {
  const out: React.ReactNode[] = [];
  [0, 1].forEach((slot) => {
    const list = LABELS.filter((l) => l[2] === slot);
    let k = -1;
    for (let i = 0; i < list.length; i++) if (F >= WORDS[list[i][0]].f - 2) k = i;
    if (k < 0) return;
    const a = WORDS[list[k][0]].f - 2;
    // un nombre se va cuando aparece el año siguiente
    const nextYear = slot === 1 ? LABELS.find((l) => l[2] === 0 && l[0] > list[k][0]) : undefined;
    const end = Math.min(k + 1 < list.length ? WORDS[list[k + 1][0]].f - 2 : 1e9, nextYear ? WORDS[nextYear[0]].f - 2 : 1e9, a + 75);
    if (F >= end) return;
    const t = F - a;
    const o = Math.min(1, (end - F) / 6);
    const txt = list[k][1];
    const fs = slot === 0 ? 170 : Math.min(110, 880 / (0.75 * txt.length));
    const y = slot === 0 ? 250 : 400;
    const sc = 0.6 + 0.4 * back(t / 7, 2.6);
    out.push(
      <g key={slot} transform={`translate(540 ${y}) scale(${sc}) rotate(${slot === 0 ? -4 : 3})`} opacity={o}>
        <text x={8} y={10} textAnchor="middle" fontFamily="Club" fontSize={fs} fill={INK} stroke={INK} strokeWidth={fs * 0.22} strokeLinejoin="round" opacity={0.55}>
          {txt}
        </text>
        <text x={0} y={0} textAnchor="middle" fontFamily="Club" fontSize={fs} fill={YEL} stroke={INK} strokeWidth={fs * 0.2} strokeLinejoin="round" paintOrder="stroke">
          {txt}
        </text>
      </g>,
    );
  });
  return <>{out}</>;
};
// cartelito «Ejercicio hipotético» al principio
const Hipo: React.FC<{F: number}> = ({F}) => {
  const a = 8;
  const b = WORDS[26].f - 2;
  if (F < a || F >= b) return null;
  const k = back((F - a) / 8, 2.2);
  const o = Math.min(1, (b - F) / 8);
  return (
    <g transform={`translate(800 120) scale(${k}) rotate(3)`} opacity={o}>
      <rect x={-230} y={-40} width={460} height={76} rx={14} fill={INK} stroke={YEL} strokeWidth={5} />
      <text x={0} y={14} textAnchor="middle" fontFamily="Club" fontSize={40} fill={YEL}>
        EJERCICIO HIPOTÉTICO
      </text>
    </g>
  );
};

const LOGO_A = WORDS[225].f - 2;
const Logo: React.FC<{F: number}> = ({F}) => {
  const t = F - LOGO_A;
  if (t < 0 || F > TOTAL - 34) return null;
  const k = back(t / 9, 2.2);
  const o = F > TOTAL - 48 ? (TOTAL - 34 - F) / 14 : 1;
  return (
    <g transform={`translate(540 380) scale(${0.9 * k}) rotate(-3)`} opacity={o}>
      <rect x={-450} y={-95} width={900} height={190} rx={34} fill={INK} />
      <rect x={-438} y={-83} width={876} height={166} rx={26} fill="none" stroke={YEL} strokeWidth={6} />
      <text x={0} y={32} textAnchor="middle" fontFamily="Club" fontSize={88} fill={YEL} textLength={800} lengthAdjust="spacingAndGlyphs">
        EL CLUB DEL DATO
      </text>
    </g>
  );
};

export const Datos: React.FC = () => {
  const F = useCurrentFrame();
  const [handle] = useState(() => delayRender('fuente'));
  useEffect(() => {
    const ff = new FontFace('Club', `url(${staticFile('montserrat-900.woff2')})`, {weight: '400'});
    ff.load().then((x) => {
      (document.fonts as unknown as {add: (f: FontFace) => void}).add(x);
      continueRender(handle);
    });
  }, [handle]);
  const s = SHOTS.find((x) => F >= x.a && F < x.b) ?? SHOTS[SHOTS.length - 1];
  const p = punchAt(F);
  const sh = shakeAt(F);
  const wh = whipAt(F);
  const black = BLACK.some(([a, b]) => F >= a && F < b);
  // destello corto en los cortes del principio de cada dato
  const flash = NUMBERS.some(([a]) => F >= a && F < a + 4) ? 0.5 * (1 - (F - NUMBERS.find(([a]) => F >= a && F < a + 4)![0]) / 4) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: INK, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${sh.x + wh.dx}px, ${sh.y}px) rotate(${sh.r}deg) scale(${p})`,
          filter: `contrast(1.08) saturate(1.06)${wh.blur > 0.5 ? ` blur(${wh.blur / 6}px)` : ''}`,
        }}
      >
        <ShotView s={s} F={F} />
      </AbsoluteFill>
      {/* viñeta y franjas oscuras para leer los subtítulos */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)'}} />
      {black && <AbsoluteFill style={{backgroundColor: '#000'}} />}
      {flash > 0 && <AbsoluteFill style={{backgroundColor: '#FFF3C4', opacity: flash}} />}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', fontFamily: 'Club'}}>
        <BigNumber F={F} />
        <Hipo F={F} />
        <Labels F={F} />
        <Logo F={F} />
        <Subs F={F} />
      </svg>
    </AbsoluteFill>
  );
};
