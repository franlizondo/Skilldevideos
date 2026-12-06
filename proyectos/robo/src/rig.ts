// Ayudas para poses: brazo que llega a un punto (cinemática inversa de dos tramos) y posición de la mano.
import {Limb} from './draw';

const L1 = 62;
const L2 = 58;
const SHY = -236;

// mano (en coordenadas del mundo) de un brazo con pose [a1, a2]; side -1 = brazo izquierdo de la pantalla
export const handAt = (x: number, y: number, s: number, side: -1 | 1, [a1, a2]: Limb, flip = false) => {
  const sd = side * (flip ? -1 : 1);
  const t1 = (a1 * Math.PI) / 180;
  const t2 = t1 + (a2 * Math.PI) / 180;
  const lx = Math.sin(t1) * L1 + Math.sin(t2) * L2;
  const ly = SHY + Math.cos(t1) * L1 + Math.cos(t2) * L2;
  return {x: x + sd * lx * s, y: y + ly * s};
};

// pose de brazo para que la mano llegue a (hx, hy) del mundo. bend: hacia qué lado dobla el codo (1 = hacia abajo/afuera)
export const reach = (x: number, y: number, s: number, side: -1 | 1, hx: number, hy: number, bend = 1, flip = false): Limb => {
  const sd = side * (flip ? -1 : 1);
  const dx = ((hx - x) / s) * sd;
  const dy = (hy - y) / s - SHY;
  let d = Math.hypot(dx, dy);
  d = Math.min(Math.max(d, 8), L1 + L2 - 0.5);
  const phi = Math.atan2(dx, dy);
  const cb = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d);
  const B = Math.acos(Math.max(-1, Math.min(1, cb)));
  const t1 = phi - B * bend;
  const ex = Math.sin(t1) * L1;
  const ey = Math.cos(t1) * L1;
  const k = Math.min(1, (L1 + L2 - 0.5) / Math.hypot(dx, dy));
  const t2 = Math.atan2(dx * k - ex, dy * k - ey);
  return [(t1 * 180) / Math.PI, ((t2 - t1) * 180) / Math.PI];
};

// personajes con ropa (Person): los brazos salen del borde del hombro, no del cuello
export const SHX = 30;
const ox = (x: number, s: number, side: -1 | 1, flip: boolean) => x + side * (flip ? -1 : 1) * SHX * s;
export const handAtP = (x: number, y: number, s: number, side: -1 | 1, pose: Limb, flip = false) => handAt(ox(x, s, side, flip), y, s, side, pose, flip);
export const reachP = (x: number, y: number, s: number, side: -1 | 1, hx: number, hy: number, bend = 1, flip = false): Limb =>
  reach(ox(x, s, side, flip), y, s, side, hx, hy, bend, flip);
