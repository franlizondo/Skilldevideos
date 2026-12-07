import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cam, clamp, easeIn, easeOut, lerp, smoother} from './cam';
import {CamMod, SceneProps, WORDS, back} from './common';
import {INK, WHITE, YEL} from './draw';
import {SCENES, WHIP, ZOOM_IN, ZOOM_OUT, KEYWORDS, W, H} from './story';
import * as A from './scenes1';
import * as B from './scenes2';
import * as C from './scenes3';

const RENDER: Record<number, React.FC<SceneProps>> = {
  1: A.Scene1, 2: A.Scene2, 3: A.Scene3, 4: A.Scene4, 5: A.Scene5, 6: A.Scene6, 7: A.Scene7, 8: A.Scene8, 9: A.Scene9, 10: A.Scene10, 11: A.Scene11, 12: A.Scene12, 13: A.Scene13, 14: A.Scene14, 15: A.Scene15,
  16: B.Scene16, 17: B.Scene17, 18: B.Scene18, 19: B.Scene19, 20: B.Scene20, 21: B.Scene21, 22: B.Scene22, 23: B.Scene23, 24: B.Scene24, 25: B.Scene25, 26: B.Scene26, 27: B.Scene27,
  28: C.Scene28, 29: C.Scene29, 30: C.Scene30, 31: C.Scene31, 32: C.Scene32, 33: C.Scene33, 34: C.Scene34, 35: C.Scene35, 36: C.Scene36, 37: C.Scene37, 38: C.Scene38,
};
// a qué objeto entra la cámara al salir (transición por zoom) y de cuál sale la escena nueva
const EXIT_TARGET: Record<number, (f: number) => {x: number; y: number}> = {15: A.target15, 18: B.target18, 20: B.target20, 22: B.target22, 24: B.target24};
const ENTER_SOURCE: Record<number, {x: number; y: number}> = {16: B.CARD, 19: B.CARD, 21: B.source21, 23: B.CARD, 25: B.CARD};

const id: CamMod = (c) => c;

type Part = {scene: number; f: number; mod: CamMod; blur: number; blurKind: 'h' | 'u'; opacity: number};

function parts(F: number): Part[] {
  const i = SCENES.findIndex((s) => F >= s.a && F < s.b);
  const S = SCENES[i];
  const N = SCENES[i + 1];
  const out: Part[] = [];
  let mod: CamMod = id;
  let blur = 0;
  let blurKind: 'h' | 'u' = 'h';
  // entrada
  if (S.enter === 'whip' && F < S.a + WHIP) {
    const u = (F - S.a + 1) / (WHIP + 1);
    const k = 1 - easeOut(u, 2);
    mod = (c) => ({...c, x: c.x - (1500 * k) / c.z});
    blur = 90 * k;
  } else if (S.enter === 'zoom' && F < S.a + ZOOM_IN) {
    const u = (F - S.a) / ZOOM_IN;
    const k = 1 - easeOut(u, 3);
    const src = ENTER_SOURCE[S.id];
    mod = (c) => ({...c, x: lerp(c.x, src.x, k), y: lerp(c.y, src.y, k), z: c.z * Math.exp(3.0 * k)});
    blur = 10 * k;
    blurKind = 'u';
  }
  // salida
  if (N && N.enter === 'whip' && F >= N.a - WHIP) {
    const u = (F - (N.a - WHIP) + 1) / (WHIP + 1);
    const k = easeIn(u, 2);
    const prev = mod;
    mod = (c) => {
      const d = prev(c);
      return {...d, x: d.x + (1500 * k) / d.z};
    };
    blur = Math.max(blur, 90 * k);
    blurKind = 'h';
  } else if (N && N.enter === 'zoom' && F >= N.a - ZOOM_OUT) {
    const u = (F - (N.a - ZOOM_OUT)) / ZOOM_OUT;
    const k = easeIn(u, 2.4);
    const tgt = EXIT_TARGET[S.id](F);
    const prev = mod;
    mod = (c) => {
      const d = prev(c);
      return {...d, x: lerp(d.x, tgt.x, smoother(u)), y: lerp(d.y, tgt.y, smoother(u)), z: d.z * Math.exp(3.2 * k)};
    };
    blur = Math.max(blur, 10 * k);
    blurKind = 'u';
  }
  out.push({scene: S.id, f: F, mod, blur, blurKind, opacity: 1});
  // fundido corto dentro del objeto: la escena nueva aparece encima
  if (N && N.enter === 'zoom' && F >= N.a - 3) {
    const src = ENTER_SOURCE[N.id];
    out.push({
      scene: N.id,
      f: N.a,
      mod: (c) => ({...c, x: src.x, y: src.y, z: c.z * Math.exp(3.0)}),
      blur: 10,
      blurKind: 'u',
      opacity: (F - (N.a - 3) + 1) / 4,
    });
  }
  return out;
}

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
  const fs = Math.min(key ? 150 : 132, 900 / (0.76 * w.length));
  const u = (F - (WORDS[k].f - 1)) / 4;
  const s = 0.7 + 0.3 * back(u, 3);
  return (
    <g transform={`translate(540 1180) scale(${s}) rotate(${key ? -3 : 0})`}>
      <text x={7} y={10} textAnchor="middle" fontFamily="Club" fontSize={fs} fill={INK} stroke={INK} strokeWidth={fs * 0.2} strokeLinejoin="round" opacity={0.45}>
        {w}
      </text>
      <text x={0} y={0} textAnchor="middle" fontFamily="Club" fontSize={fs} fill={key ? YEL : WHITE} stroke={INK} strokeWidth={fs * 0.18} strokeLinejoin="round" paintOrder="stroke">
        {w}
      </text>
    </g>
  );
};

export const Enrique: React.FC = () => {
  const F = useCurrentFrame();
  const [handle] = useState(() => delayRender('fuente'));
  useEffect(() => {
    const ff = new FontFace('Club', `url(${staticFile('montserrat-900.woff2')})`, {weight: '400'});
    ff.load().then((x) => {
      (document.fonts as unknown as {add: (f: FontFace) => void}).add(x);
      continueRender(handle);
    });
  }, [handle]);
  const ps = parts(F);
  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{fontFamily: 'Club'}}>
        <defs>
          <filter id="mbH" x="-20%" y="-5%" width="140%" height="110%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${Math.max(0.01, ps[0].blur)} 0`} />
          </filter>
          <filter id="mbU" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={Math.max(0.01, ps[0].blur)} />
          </filter>
          <filter id="mbU2" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <filter id="silh" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 0.06  0 0 0 0 0.06  0 0 0 0 0.08  0 0 0 1 0" />
          </filter>
          <filter id="sepia" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0.393 0.769 0.189 0 0  0.349 0.686 0.168 0 0  0.272 0.534 0.131 0 0  0 0 0 1 0" />
          </filter>
          <filter id="gray" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <filter id="ghost" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0.3 0.3 0.3 0 0.45  0.3 0.3 0.3 0 0.55  0.3 0.3 0.3 0 0.7  0 0 0 1 0" />
          </filter>
          <radialGradient id="greenGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3DFF7A" stopOpacity={0.55} />
            <stop offset="60%" stopColor="#3DFF7A" stopOpacity={0.12} />
            <stop offset="100%" stopColor="#3DFF7A" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="vignette" cx="50%" cy="50%" r="75%">
            <stop offset="55%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#2b1a05" stopOpacity={0.55} />
          </radialGradient>
        </defs>
        {ps.map((p, i) => {
          const Comp = RENDER[p.scene];
          const filt = i > 0 ? 'url(#mbU2)' : p.blur > 0.5 ? (p.blurKind === 'h' ? 'url(#mbH)' : 'url(#mbU)') : undefined;
          return (
            <g key={i} filter={filt} opacity={clamp(p.opacity)}>
              <Comp f={p.f} mod={p.mod} />
            </g>
          );
        })}
        <Subs F={F} />
      </svg>
    </AbsoluteFill>
  );
};

export const unused = {smoother, H, lerp};
export type {Cam};
