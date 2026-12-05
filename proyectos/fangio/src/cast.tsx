// Personajes y ayudas comunes del short de Fangio.
import React from 'react';
import {Cam, Layer, clamp, easeIn, rand} from './cam';
import {INK, WHITE, YEL, Pose, POSE_STAND, SpeedLines} from './draw';
import {Person, PFace} from './person';
import {ScreenRect} from './common';
import {Facades, Palm, RaceCar, SeaWall, Sun, TURQ, SUNSET, SUNSET2} from './cuba';

// ---------------------------------------------------------------- Fangio (siempre igual)
export const Fangio: React.FC<{
  x: number;
  y: number;
  s?: number;
  pose?: Pose;
  face?: PFace;
  blink?: boolean;
  talk?: number;
  helmet?: boolean;
  goggles?: boolean;
  old?: boolean;
  back?: boolean;
  flip?: boolean;
  look?: number;
  noLegs?: boolean;
}> = ({old, ...p}) => <Person outfit="leather" hair={old ? 'white' : 'slick'} {...p} />;

// ---------------------------------------------------------------- jóvenes rebeldes (camisa clara + brazalete)
const SHIRTS = ['#EAF4FF', '#F3EBD3', '#E6F7EE', '#FFF1D6'];
export const Rebel: React.FC<{
  x: number;
  y: number;
  s?: number;
  k?: number;
  pose?: Pose;
  face?: PFace;
  blink?: boolean;
  talk?: number;
  old?: boolean;
  flip?: boolean;
  look?: number;
  noLegs?: boolean;
  back?: boolean;
  noBand?: boolean;
}> = ({k = 0, old, noBand, ...p}) => (
  <Person outfit="shirt" color={SHIRTS[k % SHIRTS.length]} hair={old ? (k % 2 ? 'gray' : 'white') : 'young'} armband={!noBand} {...p} />
);

// barba (para el líder de la sierra) en la posición de la cabeza
export const Beard: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <path
    transform={`translate(${x} ${y - 296 * s}) scale(${s})`}
    d="M-48,8 Q-46,60 0,64 Q46,60 48,8 Q34,30 20,26 Q0,34 -20,26 Q-34,30 -48,8 Z"
    fill="#2A1C12"
    stroke={INK}
    strokeWidth={5}
    strokeLinejoin="round"
  />
);

// ---------------------------------------------------------------- casco de carrera solo (bajo el foco)
export const HelmetObj: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-150,40 Q-160,-150 0,-160 Q160,-150 150,40 Z" fill="#F1E6C8" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <path d="M-150,30 Q-170,120 -110,150 L-90,40 Z M150,30 Q170,120 110,150 L90,40 Z" fill="#7A4A2A" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M-20,-158 L20,-158 L20,38 L-20,38 Z" fill="#D62828" />
    <path d="M-150,40 Q-160,-150 0,-160 Q160,-150 150,40 Z" fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    <rect x={-150} y={-40} width={300} height={34} rx={14} fill="#5A3E28" stroke={INK} strokeWidth={8} />
    <circle cx={-62} cy={-24} r={48} fill="#9FD8E8" stroke={INK} strokeWidth={10} />
    <circle cx={62} cy={-24} r={48} fill="#9FD8E8" stroke={INK} strokeWidth={10} />
    <path d="M-82,-44 Q-70,-56 -52,-50 M42,-50 Q54,-56 72,-44" stroke={WHITE} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

// ---------------------------------------------------------------- cámara lenta: el tiempo avanza a ritmo k entre a y b
export const slow = (f: number, a: number, b: number, k = 0.3) => (f < a ? f : f < b ? a + (f - a) * k : a + (b - a) * k + (f - b));

// repetir un fondo que se desplaza (para travelling infinito)
export const Scroll: React.FC<{off: number; period: number; children: React.ReactNode}> = ({off, period, children}) => {
  const o = ((off % period) + period) % period;
  return (
    <g>
      <g transform={`translate(${-o} 0)`}>{children}</g>
      <g transform={`translate(${period - o} 0)`}>{children}</g>
    </g>
  );
};

// cielo de La Habana (de día o al atardecer)
export const Sky: React.FC<{sunset?: boolean; night?: boolean}> = ({sunset, night}) => (
  <g>
    <ScreenRect fill={night ? '#14213D' : sunset ? '#FFB27A' : '#9EE3F0'} />
    {sunset && <rect x={-200} y={-200} width={1480} height={900} fill="#F28C6B" opacity={0.6} />}
    {night &&
      Array.from({length: 40}).map((_, i) => <circle key={i} cx={rand(i, 1) * 1080} cy={rand(i, 2) * 1100} r={3 + rand(i, 3) * 4} fill={WHITE} opacity={0.6} />)}
  </g>
);

// ---------------------------------------------------------------- el Malecón de costado, para travellings
// scroll = cuánto avanzó la cámara (px del plano principal)
export const MaleconSide: React.FC<{cam: Cam; scroll: number; f: number; sunset?: boolean; crowd?: boolean; children?: React.ReactNode; fore?: React.ReactNode}> = ({
  cam,
  scroll,
  f,
  sunset,
  crowd,
  children,
  fore,
}) => (
  <g>
    <Sky sunset={sunset} />
    <Layer cam={cam} p={0.2}>
      <Sun x={820} y={420} r={110} color={sunset ? SUNSET : SUNSET2} />
    </Layer>
    <Layer cam={cam} p={0.45}>
      <Scroll off={scroll * 0.35} period={3000}>
        <Facades x={-300} y={1260} n={11} seed={2} />
      </Scroll>
    </Layer>
    <Layer cam={cam} p={0.75}>
      <Scroll off={scroll * 0.7} period={1500}>
        {[0, 1].map((i) => (
          <Palm key={i} x={100 + i * 760} y={1330} s={0.85} f={f} lean={i ? -6 : 7} />
        ))}
        {crowd &&
          Array.from({length: 14}).map((_, i) => (
            <g key={'c' + i} transform={`translate(${i * 107} ${1330 - 4 * Math.abs(Math.sin(f * 0.3 + i))})`}>
              <rect x={-26} y={-120} width={52} height={90} rx={14} fill={['#F4A261', '#2EC4C9', '#E76F51', '#FFD21F', '#9B5DE5', '#F15BB5'][i % 6]} stroke={INK} strokeWidth={6} />
              <circle cx={0} cy={-150} r={30} fill={WHITE} stroke={INK} strokeWidth={6} />
              {i % 3 === 0 && <line x1={22} y1={-110} x2={40 + 10 * Math.sin(f * 0.5 + i)} y2={-190} stroke={INK} strokeWidth={8} strokeLinecap="round" />}
            </g>
          ))}
        <rect x={-10} y={1310} width={1520} height={26} fill={WHITE} stroke={INK} strokeWidth={6} />
        {Array.from({length: 15}).map((_, i) => (
          <rect key={'b' + i} x={i * 100} y={1310} width={50} height={26} fill="#D62828" />
        ))}
      </Scroll>
    </Layer>
    <Layer cam={cam} p={1}>
      <rect x={-1200} y={1330} width={3600} height={420} fill="#4A4E5A" />
      <line x1={-1200} y1={1336} x2={2400} y2={1336} stroke={INK} strokeWidth={10} />
      <Scroll off={scroll} period={400}>
        {Array.from({length: 8}).map((_, i) => (
          <rect key={i} x={-800 + i * 400} y={1530} width={200} height={18} fill={WHITE} opacity={0.8} />
        ))}
      </Scroll>
      {children}
    </Layer>
    <Layer cam={cam} p={1.25}>
      <Scroll off={scroll * 1.25} period={2400}>
        <SeaWall x0={-1200} x1={3600} y={1990} f={f} />
      </Scroll>
      {fore}
    </Layer>
  </g>
);

// mundo de la escena 1 (y del final, para el bucle): el auto de carrera a toda velocidad por el Malecón
export const RaceWorld: React.FC<{g: number; cam: Cam}> = ({g, cam}) => (
  <MaleconSide cam={cam} scroll={g * 46} f={g} crowd>
    <SpeedLines x={-300} y={1360} w={1700} h={300} f={g} n={10} o={0.6} />
    <RaceCar x={540} y={1610 + 4 * Math.sin(g * 1.3)} s={1.05} f={g} tilt={-1 + 0.6 * Math.sin(g * 0.9)} />
    <g opacity={0.5}>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={170 - ((g * 9 + i * 30) % 90) * 2} cy={1560 - i * 10} r={22 + ((g * 9 + i * 30) % 90) * 0.4} fill="#C8CDD8" />
      ))}
    </g>
  </MaleconSide>
);

// destello de flash de fotos (en pantalla)
export const Glare: React.FC<{o: number}> = ({o}) =>
  o > 0.01 ? (
    <g opacity={clamp(o)}>
      <ScreenRect fill={WHITE} />
    </g>
  ) : null;

// apagado de TV vieja: la imagen se aplasta a una línea
export const TvOff: React.FC<{u: number; children: React.ReactNode}> = ({u, children}) => {
  if (u <= 0) return <g>{children}</g>;
  const sy = Math.max(0.004, 1 - easeIn(clamp(u / 0.7), 2.2));
  const sx = u < 0.7 ? 1 : Math.max(0.01, 1 - easeIn((u - 0.7) / 0.3, 2));
  return (
    <g>
      <ScreenRect fill={INK} />
      <g transform={`translate(540 960) scale(${sx} ${sy}) translate(-540 -960)`}>
        {children}
        <g opacity={clamp(u * 1.6)}>
          <ScreenRect fill={WHITE} />
        </g>
      </g>
    </g>
  );
};

export const pose = (p: Partial<Pose>): Pose => ({...POSE_STAND, ...p});
export const unusedCast = {YEL, TURQ, SUNSET2};
