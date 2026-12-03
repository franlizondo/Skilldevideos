import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Cam, clamp, easeIn, easeOut, lerp, smoother} from './cam';
import {CamMod, SceneProps, WORDS, back} from './common';
import {INK, WHITE, YEL} from './draw';
import {SCENES, TOTAL, WHIP, ZOOM_IN, ZOOM_OUT, KEYWORDS, LOOP_HANDOFF, W, H} from './story';
import {Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, source5, target4} from './scenesA';
import {Scene7, Scene8, Scene9, Scene10, Scene11, source11, target10} from './scenesB';

const RENDER: Record<number, React.FC<SceneProps>> = {
  1: Scene1, 2: Scene2, 3: Scene3, 4: Scene4, 5: Scene5, 6: Scene6, 7: Scene7, 8: Scene8, 9: Scene9, 10: Scene10, 11: Scene11,
};
// a qué objeto entra la cámara al salir (transición por zoom) y de cuál sale la escena nueva
const EXIT_TARGET: Record<number, (f: number) => {x: number; y: number}> = {4: target4, 10: () => target10};
const ENTER_SOURCE: Record<number, {x: number; y: number}> = {5: source5, 11: source11};

const id: CamMod = (c) => c;

type Part = {scene: number; f: number; mod: CamMod; blur: number; blurKind: 'h' | 'u'; opacity: number};

function parts(F: number): Part[] {
  // el final (después de LOOP_HANDOFF) es la escena 1 con cuadros negativos
  if (F >= LOOP_HANDOFF) return [{scene: 1, f: F - TOTAL, mod: id, blur: 0, blurKind: 'u', opacity: 1}];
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
const clean = (w: string) => w.replace(/^[¿¡]+/, '').replace(/[.,:;…?!]+$/, '').toUpperCase();
const Subs: React.FC<{F: number}> = ({F}) => {
  let k = -1;
  for (let i = 0; i < WORDS.length; i++) {
    const a = WORDS[i].f - 1;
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

export const GPS: React.FC = () => {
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
          <filter id="mbFly" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="40 6" />
          </filter>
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

export const unused = {smoother, H};
export type {Cam};
