import React from 'react';
import {W, H} from './story';

export type Cam = {x: number; y: number; z: number; r: number};
export type Ease = 'smooth' | 'out' | 'in' | 'inout';
// Una llave: desde el cuadro f, la cámara va a estos valores en d cuadros (d = 0 es un corte).
export type Key = {f: number; x?: number; y?: number; z?: number; r?: number; d?: number; e?: Ease};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smoother = (u: number) => {
  u = clamp(u);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const easeOut = (u: number, p = 3) => 1 - Math.pow(1 - clamp(u), p);
export const easeIn = (u: number, p = 3) => Math.pow(clamp(u), p);
export const ease = (u: number, e: Ease = 'smooth') =>
  e === 'out' ? easeOut(u) : e === 'in' ? easeIn(u) : e === 'inout' ? smoother(u) : smoother(u);
// 0 -> 1 -> 0 en [a, b]
export const bump = (f: number, a: number, b: number) => (f <= a || f >= b ? 0 : Math.sin((Math.PI * (f - a)) / (b - a)));
// interpola una lista [cuadro, valor] con suavizado
export const track = (f: number, pts: [number, number][], e: Ease = 'smooth') => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f < pts[i][0]) {
      const [fa, va] = pts[i - 1];
      const [fb, vb] = pts[i];
      return lerp(va, vb, ease((f - fa) / (fb - fa), e));
    }
  }
  return pts[pts.length - 1][1];
};

function moveTo(from: Cam, k: Key, f: number): Cam {
  const u = k.d ? ease((f - k.f) / k.d, k.e) : 1;
  return {
    x: lerp(from.x, k.x ?? from.x, u),
    y: lerp(from.y, k.y ?? from.y, u),
    z: Math.exp(lerp(Math.log(from.z), Math.log(k.z ?? from.z), u)),
    r: lerp(from.r, k.r ?? from.r, u),
  };
}

function stateAt(keys: Key[], _n: number, f: number): Cam {
  // las llaves van ordenadas por cuadro; cada movimiento parte de donde estaba la cámara al empezar
  const k0 = keys[0];
  let from: Cam = {x: k0.x ?? W / 2, y: k0.y ?? H / 2, z: k0.z ?? 1, r: k0.r ?? 0};
  let c = from;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    from = i > 1 ? moveTo(from, keys[i - 1], k.f) : from;
    c = moveTo(from, k, f);
  }
  return c;
}

export type CamFx = {
  keys: Key[];
  start: number; // inicio de la escena (para el acercamiento lento de base)
  push?: number; // acercamiento lento de base por cuadro (0.0009 = 0.09 %)
  punches?: {f: number; a: number; until?: number}[]; // zoom rápido
  shakes?: {f: number; a: number}[]; // sacudón
  drift?: number; // px de deriva suave
};

export function camera(fx: CamFx, f: number): Cam {
  const c = stateAt(fx.keys, fx.keys.length, f);
  const t = f - fx.start;
  let z = c.z * (1 + (fx.push ?? 0.0009) * t);
  for (const p of fx.punches ?? []) {
    if (f < p.f || (p.until !== undefined && f >= p.until)) continue;
    const u = f - p.f;
    const rise = easeOut(u / 4, 3);
    const settle = 1 - 0.35 * smoother((u - 4) / 40);
    z *= 1 + p.a * rise * settle;
  }
  const d = fx.drift ?? 10;
  let x = c.x + d * Math.sin(t * 0.045 + 1.3) / Math.max(1, c.z);
  let y = c.y + d * 0.7 * Math.sin(t * 0.033 + 0.4) / Math.max(1, c.z);
  let r = c.r + 0.35 * Math.sin(t * 0.027);
  for (const s of fx.shakes ?? []) {
    const u = f - s.f;
    if (u < 0 || u > 8) continue;
    const decay = Math.pow(1 - u / 8, 1.6);
    const sg = u % 2 === 0 ? 1 : -1;
    x += (s.a * decay * sg) / c.z;
    y += (s.a * 0.6 * decay * -sg) / c.z;
    r += 1.6 * decay * sg * (s.a / 40);
  }
  return {x, y, z, r};
}

// Capa con paralaje: p = 1 es el plano principal, p < 1 más lejos (se mueve y acerca menos), p > 1 más cerca.
export const Layer: React.FC<{cam: Cam; p?: number; children?: React.ReactNode; opacity?: number}> = ({
  cam,
  p = 1,
  children,
  opacity,
}) => {
  const zp = Math.pow(cam.z, p);
  const cx = W / 2 + (cam.x - W / 2) * p;
  const cy = H / 2 + (cam.y - H / 2) * p;
  return (
    <g
      opacity={opacity}
      transform={`translate(${W / 2} ${H / 2}) rotate(${cam.r}) scale(${zp}) translate(${-cx} ${-cy})`}
    >
      {children}
    </g>
  );
};

// generador pseudoaleatorio determinista
export const rand = (i: number, s = 0) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
