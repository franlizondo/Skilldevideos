// Video horizontal «Qué le pasa a tu cuerpo cuando corres» (El Club del Dato): imágenes con zoom lento, punch-ins, whip pans, sacudones, números y subtítulos.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import palabras from './palabras.json';
import {SC} from './scenes';
import {BLACK, G, KEYWORDS, STAMP_SPANS, NUMBERS, PUNCHES, SHAKES, SHOTS, SLOWMO, Shot, TOTAL, W, H, WHIPS} from './story';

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
      return {dx: -2400 * u * u, blur: 60 * u};
    }
    if (F >= w && F < w + WHIP_N) {
      const u = 1 - (F - w + 1) / (WHIP_N + 1);
      return {dx: 2400 * u * u, blur: 60 * u};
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

// el decorado stickman del plano, con zoom lento hacia el foco (fracciones del mundo de 1920x1080); fy1 hace bajar la cámara
const ShotView: React.FC<{s: Shot; F: number}> = ({s, F}) => {
  const u = localU(s, F);
  const e = s.z0 > s.z1 ? smooth(u) : u;
  const z = lerp(s.z0, s.z1, e);
  const hx = W / 2 / z;
  const hy = H / 2 / z;
  const cx = clamp(lerp(s.fx0, s.fx1, e) * W, hx, W - hx);
  const cy = clamp(lerp(s.fy, s.fy1 ?? s.fy, s.fy1 !== undefined ? smooth(u) : e) * H, hy, H - hy);
  const Scene = SC[s.img];
  const t = s.rev ? s.b - 1 - F : F - s.t0;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
      <g transform={`translate(${W / 2} ${H / 2}) scale(${z}) translate(${-cx} ${-cy})`}>{Scene ? <Scene t={t} g={F + (s.gs ?? 0)} /> : null}</g>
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
  const key = KEYWORDS.has(k - G);
  const fs = Math.min(key ? 118 : 100, 1500 / (0.76 * w.length));
  // las cifras dichas en varias palabras se muestran juntas: la animación arranca en la primera
  let k0 = k;
  while (k0 > 0 && WORDS[k0 - 1].w === WORDS[k].w) k0--;
  const u = (F - (WORDS[k0].f - 1)) / 4;
  const sc = 0.7 + 0.3 * back(u, 3);
  return (
    <g transform={`translate(960 958) scale(${sc}) rotate(${key ? -2 : 0})`}>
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
  [681, '3.804', 0], [797, '2015', 0], [946, '5-10 MIN', 0], [956, '< 9,7 KM/H', 0],
  [1290, '55.137', 0], [1313, '-30%', 0], [1325, '-45%', 0], [1341, '+3 AÑOS', 0], [1357, '5-10 MIN', 0],
];
const Labels: React.FC<{F: number}> = ({F}) => {
  const out: React.ReactNode[] = [];
  [0, 1].forEach((slot) => {
    const list = LABELS.filter((l) => l[2] === slot);
    let k = -1;
    for (let i = 0; i < list.length; i++) if (F >= WORDS[list[i][0] + G].f - 2) k = i;
    if (k < 0) return;
    const a = WORDS[list[k][0] + G].f - 2;
    // un nombre se va cuando aparece el año siguiente
    const nextYear = slot === 1 ? LABELS.find((l) => l[2] === 0 && l[0] > list[k][0]) : undefined;
    const end = Math.min(k + 1 < list.length ? WORDS[list[k + 1][0] + G].f - 2 : 1e9, nextYear ? WORDS[nextYear[0] + G].f - 2 : 1e9, a + 75);
    if (F >= end) return;
    const t = F - a;
    const o = Math.min(1, (end - F) / 6);
    const txt = list[k][1];
    const fs = slot === 0 ? Math.min(130, 1500 / (0.72 * txt.length)) : Math.min(84, 1400 / (0.75 * txt.length));
    const y = slot === 0 ? 150 : 255;
    const sc = 0.6 + 0.4 * back(t / 7, 2.6);
    out.push(
      <g key={slot} transform={`translate(960 ${y}) scale(${sc}) rotate(${slot === 0 ? -4 : 3})`} opacity={o}>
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

// sello de goma del veredicto: cae grande, golpea y queda torcido
const Stamp: React.FC<{F: number}> = ({F}) => {
  const st = STAMP_SPANS.find((x) => F >= x.a && F < x.b);
  if (!st) return null;
  const t = F - st.a;
  const k = t < 5 ? 2.4 - 1.4 * (t / 5) : 1 + 0.06 * Math.exp(-(t - 5) / 3) * Math.cos((t - 5) * 1.4);
  const o = Math.min(1, t / 3, (st.b - F) / 5);
  const fs = st.txt.length > 6 ? 150 : 190;
  const w = st.txt.length * fs * 0.78 + 120;
  const h = st.sub ? 330 : 250;
  return (
    <g transform={`translate(960 470) rotate(-9) scale(${k})`} opacity={o}>
      <rect x={-w / 2 + 10} y={-h / 2 + 12} width={w} height={h} rx={30} fill={INK} opacity={0.25} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={30} fill="#FFF8E6" opacity={0.92} stroke={st.c} strokeWidth={22} />
      <rect x={-w / 2 + 26} y={-h / 2 + 26} width={w - 52} height={h - 52} rx={18} fill="none" stroke={st.c} strokeWidth={8} />
      <text x={0} y={st.sub ? 0 : fs * 0.36} textAnchor="middle" fontFamily="Club" fontSize={fs} fill={st.c} letterSpacing={6}>
        {st.txt}
      </text>
      {st.sub && (
        <text x={0} y={100} textAnchor="middle" fontFamily="Club" fontSize={64} fill={st.c} letterSpacing={4}>
          {st.sub}
        </text>
      )}
    </g>
  );
};

const SWAY_N = Math.max(1, Math.round((TOTAL - 1) / 240));
const LOGO_A = WORDS[1465 + G].f - 2;
const Logo: React.FC<{F: number}> = ({F}) => {
  const t = F - LOGO_A;
  if (t < 0 || F > TOTAL - 34) return null;
  const k = back(t / 9, 2.2);
  const o = F > TOTAL - 48 ? (TOTAL - 34 - F) / 14 : 1;
  return (
    <g transform={`translate(960 140) scale(${0.75 * k}) rotate(-2)`} opacity={o}>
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
  // vaivén suave del mar (periódico: vale 0 en el primer y en el último cuadro, para el bucle)
  const ph = (2 * Math.PI * SWAY_N * F) / (TOTAL - 1);
  const swR = 0.4 * Math.sin(ph);
  const swY = 5 * Math.sin(2 * ph);
  const swX = 7 * Math.sin(ph * 0.5 + 0.0) * Math.sin(ph);
  const black = BLACK.some(([a, b]) => F >= a && F < b);
  // destello corto en los cortes del principio de cada dato
  const flash = NUMBERS.some(([a]) => F >= a && F < a + 4) ? 0.5 * (1 - (F - NUMBERS.find(([a]) => F >= a && F < a + 4)![0]) / 4) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: INK, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${sh.x + wh.dx + swX}px, ${sh.y + swY}px) rotate(${sh.r + swR}deg) scale(${p * 1.03})`,
          filter: `contrast(1.08) saturate(1.06)${wh.blur > 0.5 ? ` blur(${wh.blur / 6}px)` : ''}`,
        }}
      >
        <ShotView s={s} F={F} />
      </AbsoluteFill>
      {/* viñeta y franjas oscuras para leer los subtítulos */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.4) 100%)'}} />
      {black && <AbsoluteFill style={{backgroundColor: '#000'}} />}
      {flash > 0 && <AbsoluteFill style={{backgroundColor: '#FFF3C4', opacity: flash}} />}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', fontFamily: 'Club'}}>
        <BigNumber F={F} />
        <Labels F={F} />
        <Stamp F={F} />
        <Logo F={F} />
        <Subs F={F} />
      </svg>
    </AbsoluteFill>
  );
};
