import React from 'react';
import {Cam, Layer, clamp, rand} from './cam';
import {INK, WHITE, YEL, SKY} from './draw';
import palabras from './palabras.json';

export type Word = {w: string; s: number; e: number; f: number};
export const WORDS = palabras as Word[];
export type CamMod = (c: Cam) => Cam;
export type SceneProps = {f: number; mod: CamMod};

export const back = (u: number, k = 1.70158) => {
  u = clamp(u);
  return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2);
};

// boca: se mueve mientras suena una palabra
export const talkAt = (f: number) => {
  const w = WORDS.find((x) => f >= x.s * 30 && f <= x.e * 30);
  return w ? Math.abs(Math.sin(f * 0.95)) : 0;
};
// parpadeo cada 0.5-2.3 s
export const blinkAt = (f: number, seed = 0) => {
  let t = 0;
  let i = 0;
  while (t < f + 200) {
    t += 15 + rand(i, seed) * 54;
    if (f >= t && f < t + 4) return true;
    i++;
  }
  return false;
};

export const ScreenRect: React.FC<{fill: string}> = ({fill}) => <rect x={-200} y={-200} width={1480} height={2320} fill={fill} />;

// ---------------------------------------------------------------- laboratorio del presentador (fondo amarillo de marca)
export const Lab: React.FC<{cam: Cam; rays?: number; children?: React.ReactNode; fg?: boolean; wall?: React.ReactNode}> = ({cam, rays, children, fg = true, wall}) => {
  const dots: React.ReactNode[] = [];
  for (let gx = -700; gx < 1800; gx += 72)
    for (let gy = -500; gy < 2500; gy += 72) dots.push(<circle key={`${gx}_${gy}`} cx={gx + ((gy / 72) % 2) * 36} cy={gy} r={7} />);
  const flask = (x: number, c: string, k: number) => (
    <g key={k} transform={`translate(${x} 640)`}>
      <path d="M-14,-120 L14,-120 L14,-70 L52,-6 Q56,0 48,0 L-48,0 Q-56,0 -52,-6 L-14,-70 Z" fill={WHITE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-34,-26 L34,-26 L46,-6 L-46,-6 Z" fill={c} />
    </g>
  );
  return (
    <g>
      <ScreenRect fill={YEL} />
      <Layer cam={cam} p={0.3}>
        <g fill={INK} opacity={0.1}>
          {dots}
        </g>
      </Layer>
      {rays !== undefined && (
        <Layer cam={cam} p={0.5}>
          <g transform={`translate(540 900) rotate(${rays})`} opacity={0.35}>
            {Array.from({length: 14}).map((_, i) => (
              <path key={i} d="M0,0 L-160,-1800 L160,-1800 Z" fill={WHITE} transform={`rotate(${(i * 360) / 14})`} />
            ))}
          </g>
        </Layer>
      )}
      <Layer cam={cam} p={0.65}>
        <rect x={-300} y={640} width={1700} height={22} fill={INK} />
        {flask(90, '#3FA9F5', 1)}
        {flask(250, '#FF6B6B', 2)}
        {flask(1010, '#8EDB6A', 3)}
        <g transform="translate(860 470)">
          <rect x={-100} y={-120} width={200} height={200} rx={8} fill={WHITE} stroke={INK} strokeWidth={10} />
          <rect x={-78} y={-98} width={156} height={156} fill="#F2D9A6" stroke={INK} strokeWidth={6} />
          <g transform="translate(0 -14)" fill={INK}>
            <ellipse cx={0} cy={20} rx={30} ry={24} />
            <circle cx={-34} cy={-14} r={12} />
            <circle cx={-12} cy={-34} r={12} />
            <circle cx={14} cy={-34} r={12} />
            <circle cx={36} cy={-14} r={12} />
          </g>
        </g>
      </Layer>
      <Layer cam={cam} p={1}>
        <rect x={-800} y={1625} width={2700} height={1400} fill="#F2B800" />
        <line x1={-800} y1={1625} x2={1900} y2={1625} stroke={INK} strokeWidth={10} />
        {wall}
        {children}
      </Layer>
      {fg && (
        <Layer cam={cam} p={1.35}>
          <g transform="translate(-60 1760)">
            <rect x={-300} y={0} width={420} height={500} fill={WHITE} stroke={INK} strokeWidth={12} />
            <g transform="translate(0 0)">
              <path d="M-14,-120 L14,-120 L14,-70 L52,-6 Q56,0 48,0 L-48,0 Q-56,0 -52,-6 L-14,-70 Z" fill={WHITE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
              <path d="M-34,-26 L34,-26 L46,-6 L-46,-6 Z" fill={YEL} />
            </g>
          </g>
        </Layer>
      )}
    </g>
  );
};

export const SkyBg = () => <ScreenRect fill={SKY} />;
