// Escenas del video «¿Qué pasaría si mañana te convertís en narco?». Mundo vertical de 1080x1920. Tono oscuro, sin violencia gráfica.
import React from 'react';
import {rand} from './cam';
import {INK, Jersey, WHITE, YEL} from './draw';
import {SP} from './kit';
import {Doc, Glow, Guy, Haze, clamp, easeBack, pose, smooth} from './world';
import {TOTAL, wf} from './story';

const BG = '#1B1C1F';
const BG2 = '#2B2D32';
const GRAY = '#6B6E75';
const GRAY2 = '#9A9DA3';
const GREEN = '#3E9E5A';
const GREEN2 = '#7FCB8F';
const RED = '#B23A32';
const J_MAN: Jersey = {c1: '#4A4D55', shorts: '#2A2B30'};
const J_BOSS: Jersey = {c1: '#E9E6DE', shorts: '#2A2B30'};
const J_GRAYC: Jersey = {c1: '#7A7D84', shorts: '#4A4C52'};
const J_ORANGE: Jersey = {c1: '#C46A2C', shorts: '#8A4A20'};

// ---------------------------------------------------------------- piezas
const Room: React.FC<{c1?: string; c2?: string; floor?: number}> = ({c1 = BG, c2 = BG2, floor = 1500}) => (
  <g>
    <rect x={-800} y={-800} width={2680} height={3520} fill={c1} />
    <rect x={-800} y={floor} width={2680} height={1400} fill={c2} />
    <path d={`M-800,${floor} L1880,${floor}`} stroke={INK} strokeWidth={10} />
  </g>
);
// billete verde
const Bill: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-60} y={-28} width={120} height={56} rx={6} fill={GREEN} stroke={INK} strokeWidth={6} />
    <rect x={-48} y={-18} width={96} height={36} rx={4} fill="none" stroke={GREEN2} strokeWidth={3} />
    <circle cx={0} cy={0} r={12} fill={GREEN2} stroke={INK} strokeWidth={3} />
  </g>
);
// fajo atado con una gomita
const Wad: React.FC<{x: number; y: number; s?: number; band?: string}> = ({x, y, s = 1, band = YEL}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-64} y={-40} width={128} height={40} rx={5} fill={GREEN} stroke={INK} strokeWidth={6} />
    {[-30, -20, -10].map((yy) => (
      <path key={yy} d={`M-60,${yy} L60,${yy}`} stroke={GREEN2} strokeWidth={2} />
    ))}
    <rect x={-10} y={-44} width={20} height={48} rx={4} fill={band} stroke={INK} strokeWidth={4} />
  </g>
);
// montaña de billetes
const MoneyHill: React.FC<{x: number; y: number; w: number; h: number; seed?: number}> = ({x, y, w, h, seed = 1}) => (
  <g>
    <path d={`M${x - w / 2},${y} Q${x - w / 3},${y - h} ${x},${y - h} Q${x + w / 3},${y - h} ${x + w / 2},${y} Z`} fill={GREEN} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {Array.from({length: Math.round(w / 40)}).map((_, i) => {
      const u = rand(i, seed);
      const xx = x - w * 0.4 + u * w * 0.8;
      const top = y - h * (1 - Math.pow((xx - x) / (w / 2), 2)) * 0.95;
      return <Bill key={i} x={xx} y={top + rand(i, seed + 1) * (y - top) * 0.8 + 20} s={0.6} r={rand(i, seed + 2) * 60 - 30} />;
    })}
  </g>
);
// valija: llena o vacía, abierta o cerrada
const Case: React.FC<{x: number; y: number; s?: number; open?: number; full?: boolean}> = ({x, y, s = 1, open = 1, full = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-110} width={300} height={110} rx={14} fill="#3A3026" stroke={INK} strokeWidth={9} />
    {full && open > 0.1 &&
      Array.from({length: 8}).map((_, i) => <Wad key={i} x={-95 + (i % 4) * 63} y={-58 - Math.floor(i / 4) * 30} s={0.48} />)}
    {!full && open > 0.1 && <rect x={-130} y={-96} width={260} height={84} rx={8} fill="#241D16" />}
    <g transform={`translate(0 -110) scale(1 ${Math.cos((open * Math.PI) / 2) * 0.999 + 0.001})`}>
      <rect x={-150} y={-110} width={300} height={110} rx={14} fill="#4A3D30" stroke={INK} strokeWidth={9} />
    </g>
    {open < 0.5 && <path d="M-40,-230 Q0,-270 40,-230" stroke={INK} strokeWidth={10} fill="none" />}
  </g>
);
// reloj de arena: k = arena que queda arriba (1 lleno, 0 vacío)
const Hourglass: React.FC<{x: number; y: number; s?: number; k: number; t: number; flow?: boolean}> = ({x, y, s = 1, k, t, flow = true}) => {
  const top = clamp(k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-130} y={-250} width={260} height={30} rx={8} fill="#5A4636" stroke={INK} strokeWidth={8} />
      <rect x={-130} y={220} width={260} height={30} rx={8} fill="#5A4636" stroke={INK} strokeWidth={8} />
      <path d="M-100,-220 Q-100,-60 -14,0 Q-100,60 -100,220 L100,220 Q100,60 14,0 Q100,-60 100,-220 Z" fill="#DCE3EA" fillOpacity={0.25} stroke={INK} strokeWidth={8} />
      {top > 0.01 && <path d={`M${-90 * top},${-20 - 180 * top} L${90 * top},${-20 - 180 * top} L10,-10 L-10,-10 Z`} fill={YEL} />}
      <path d={`M-90,214 Q0,${214 - 170 * (1 - top)} 90,214 Z`} fill={YEL} />
      {flow && top > 0.01 && <path d={`M0,-6 L0,${210 - 160 * (1 - top)}`} stroke={YEL} strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-t * 3} />}
    </g>
  );
};
// silueta de Colombia (aproximada) y de México
const COL = 'M180,40 L300,10 L360,60 L330,120 L420,150 L520,170 L560,260 L520,330 L560,420 L540,520 L470,560 L430,690 L380,640 L330,560 L220,520 L130,470 L60,400 L90,320 L60,240 L110,170 L120,90 Z';
const MEX = 'M20,40 L260,30 L330,120 L420,140 L470,260 L520,330 L600,340 L640,300 L700,310 L660,400 L560,430 L470,470 L380,420 L280,360 L200,240 L130,150 L110,230 L160,330 L120,320 L60,190 Z';
const Calendar: React.FC<{x: number; y: number; s?: number; top: string; big: string; c?: string; rot?: number}> = ({x, y, s = 1, top, big, c = WHITE, rot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
    <rect x={-150} y={-170} width={300} height={340} rx={16} fill={c} stroke={INK} strokeWidth={9} />
    <rect x={-150} y={-170} width={300} height={90} rx={16} fill={RED} stroke={INK} strokeWidth={9} />
    {[-90, 90].map((xx) => (
      <rect key={xx} x={xx - 10} y={-196} width={20} height={50} rx={8} fill={GRAY} stroke={INK} strokeWidth={5} />
    ))}
    <text x={0} y={-108} textAnchor="middle" fontFamily="Club" fontSize={48} fill={WHITE}>
      {top}
    </text>
    <text x={0} y={90} textAnchor="middle" fontFamily="Club" fontSize={big.length > 3 ? 92 : 150} fill={INK}>
      {big}
    </text>
  </g>
);
const Bars: React.FC<{x: number; y: number; w: number; h: number; open?: number}> = ({x, y, w, h, open = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform={`translate(${-w / 2} 0) scale(${1 - 0.85 * open} 1) translate(${w / 2} 0)`}>
      <rect x={-w / 2} y={-h} width={w} height={h} fill="none" stroke={INK} strokeWidth={12} />
      {Array.from({length: Math.floor(w / 60)}).map((_, i) => (
        <path key={i} d={`M${-w / 2 + 30 + i * 60},${-h} L${-w / 2 + 30 + i * 60},0`} stroke={GRAY2} strokeWidth={14} />
      ))}
      <path d={`M${-w / 2},${-h / 2} L${w / 2},${-h / 2}`} stroke={GRAY2} strokeWidth={12} />
    </g>
  </g>
);
const Rat: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean}> = ({x, y, s = 1, t, flip}) => {
  const chew = Math.sin(t * 0.9) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d={`M-70,-10 Q-150,${-30 + chew} -170,10`} stroke={INK} strokeWidth={7} fill="none" />
      <ellipse cx={0} cy={-30} rx={75} ry={42} fill={GRAY} stroke={INK} strokeWidth={8} />
      <circle cx={70} cy={-42 + chew} r={32} fill={GRAY} stroke={INK} strokeWidth={8} />
      <circle cx={60} cy={-76 + chew} r={16} fill={GRAY2} stroke={INK} strokeWidth={6} />
      <circle cx={84} cy={-48 + chew} r={6} fill={INK} />
      <circle cx={102} cy={-34 + chew} r={7} fill="#E58FA0" stroke={INK} strokeWidth={3} />
      <path d="M-40,8 L-40,0 M30,8 L30,0" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};
const Scale: React.FC<{x: number; y: number; s?: number; tilt: number}> = ({x, y, s = 1, tilt}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,0 L0,320" stroke={INK} strokeWidth={14} />
    <path d="M-80,320 L80,320" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <circle cx={0} cy={-6} r={16} fill={YEL} stroke={INK} strokeWidth={6} />
    <g transform={`rotate(${tilt})`}>
      <path d="M-230,0 L230,0" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      {[-230, 230].map((xx) => (
        <g key={xx} transform={`translate(${xx} 0) rotate(${-tilt})`}>
          <path d="M0,0 L-70,130 M0,0 L70,130" stroke={INK} strokeWidth={6} />
          <path d="M-95,130 Q0,190 95,130 Z" fill={GRAY2} stroke={INK} strokeWidth={7} />
        </g>
      ))}
    </g>
  </g>
);
const Bulb: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g>
    <path d={`M${x},-800 L${x},${y - 30}`} stroke={INK} strokeWidth={6} />
    <circle cx={x} cy={y} r={30} fill={YEL} stroke={INK} strokeWidth={6} />
    <Glow id={`bl${x}`} x={x} y={y} r={420} c={YEL} o={0.18 + 0.03 * Math.sin(t * 0.7)} />
  </g>
);
// el presentador
const Pres: React.FC<{x: number; y: number; s: number; g: number; t: number; ps?: Partial<Parameters<typeof pose>[0]>; face?: 'normal' | 'think' | 'smile'; flip?: boolean}> = ({x, y, s, g, t, ps = {}, face = 'think', flip}) => (
  <Doc x={x} y={y} s={s} g={g} t={t} face={face} pose={pose(ps)} flip={flip} talk={g > 3 && g < TOTAL - 20} />
);

// ---------------------------------------------------------------- HOOK el presentador le da la valija a un stickman común (primer y último plano)
export const HOOK: React.FC<SP> = ({t, g}) => {
  // la entrega pasa en el primer segundo; en el último plano (al revés) la valija vuelve al presentador: bucle exacto
  const give = Math.min(clamp((g - 8) / 26), clamp((TOTAL - 9 - g) / 26));
  const gray = g < wf(30) ? clamp((g - wf(12)) / 10) : 0;
  const sand = clamp(1 - (g - wf(12)) / 160);
  const cx = 470 + 170 * smooth(give);
  return (
    <g>
      <Room />
      <Bulb x={540} y={500} t={t} />
      <rect x={-800} y={-800} width={2680} height={3520} fill="#77797E" opacity={0.55 * gray} />
      <Pres x={260} y={1640} s={1.25} g={g} t={t} face={gray > 0.5 ? 'think' : 'normal'} ps={{ra: [80 - 60 * give, 30 - 20 * give], la: [14, 10]}} />
      <Guy x={830} y={1640} s={1.25} j={J_MAN} t={t} seed={3} flip face={give > 0.6 && gray < 0.5 ? 'smile' : gray > 0.5 ? 'wow' : 'normal'} pose={pose({ra: [20 + 60 * give, 30 * give], la: [14 + 30 * give, 10]})} />
      <Case x={cx} y={1500} s={0.9} open={smooth(clamp((g - wf(4)) / 12)) * (g < TOTAL - 40 ? 1 : 0)} />
      {gray > 0 && <Hourglass x={540} y={760} s={1.1 * easeBack(gray)} k={sand} t={t} />}
    </g>
  );
};

// ---------------------------------------------------------------- DREAM montañas de billetes
export const DREAM: React.FC<SP> = ({t, g}) => (
  <g>
    <Room c1="#16241B" c2="#20342A" floor={1450} />
    <Glow id="drg" x={540} y={1100} r={800} c={GREEN2} o={0.15} />
    <MoneyHill x={260} y={1460} w={620} h={520} seed={2} />
    <MoneyHill x={820} y={1460} w={720} h={720} seed={5} />
    <MoneyHill x={540} y={1520} w={520} h={300} seed={8} />
    {Array.from({length: 10}).map((_, i) => {
      const u = ((t * 0.012 + rand(i, 3)) % 1 + 1) % 1;
      return <Bill key={i} x={rand(i, 4) * 1080} y={-100 + u * 1500} s={0.7} r={t * 2 + i * 40} />;
    })}
    <Pres x={160} y={1800} s={1.0} g={g} t={t} ps={{ra: [120, -20]}} />
  </g>
);
// el jefe con sombrero sobre su fortuna
export const FORT: React.FC<SP> = ({t, g}) => (
  <g>
    <Room c1="#16241B" c2="#20342A" floor={1450} />
    <MoneyHill x={540} y={1460} w={900} h={460} seed={11} />
    <g>
      <Guy x={540} y={1040} s={1.0} j={J_BOSS} t={t} seed={4} face="smile" pose={pose({la: [150, -20], ra: [150, -20]})} />
      {/* sombrero genérico */}
      <g transform="translate(540 1040)">
        <ellipse cx={0} cy={-338} rx={92} ry={18} fill="#3A3026" stroke={INK} strokeWidth={7} />
        <path d="M-56,-340 L-48,-400 Q0,-416 48,-400 L56,-340 Z" fill="#3A3026" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </g>
    </g>
    <Haze o={0.08 * clamp((g - wf(53)) / 30)} />
  </g>
);
// la lista de los más ricos: filas sin nombres, una con el sombrero, que se repite 7 veces
export const LIST: React.FC<SP> = ({t, g}) => {
  const k = clamp((g - wf(68)) / 40);
  return (
    <g>
      <Room c1="#1E1F23" c2="#2B2D32" floor={1700} />
      <rect x={140} y={330} width={800} height={1250} rx={20} fill="#E7E3D8" stroke={INK} strokeWidth={10} />
      {Array.from({length: 8}).map((_, i) => {
        const me = i === 3;
        const y = 420 + i * 145;
        return (
          <g key={i}>
            <rect x={180} y={y - 50} width={720} height={110} rx={12} fill={me ? YEL : '#D2CDBF'} stroke={INK} strokeWidth={6} />
            <text x={240} y={y + 26} textAnchor="middle" fontFamily="Club" fontSize={64} fill={INK}>
              {i + 1}
            </text>
            <circle cx={340} cy={y + 4} r={36} fill={WHITE} stroke={INK} strokeWidth={6} />
            {me && <ellipse cx={340} cy={y - 26} rx={48} ry={10} fill="#3A3026" stroke={INK} strokeWidth={5} />}
            {me && <path d="M312,-28 L316,-62 Q340,-70 364,-62 L368,-28 Z" transform={`translate(0 ${y})`} fill="#3A3026" stroke={INK} strokeWidth={5} />}
            <rect x={400} y={y - 10} width={me ? 420 : 300 + rand(i, 2) * 140} height={26} rx={13} fill={me ? '#B89400' : GRAY2} />
          </g>
        );
      })}
      {/* siete marcas, una por año */}
      {Array.from({length: 7}).map((_, i) => (
        <path key={i} d={`M${200 + i * 100},1640 l30,40 l50,-80`} stroke={YEL} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp(k * 7 - i)} />
      ))}
      <Glow id="lst" x={540} y={855} r={300} c={YEL} o={0.12 + 0.05 * Math.sin(t * 0.2)} />
    </g>
  );
};
// gomitas elásticas atando fajos
export const BANDS: React.FC<SP> = ({t, g}) => {
  const cols = [YEL, '#E5534B', '#4FA3E0', '#9B6BD6', '#F09A3E'];
  return (
    <g>
      <Room c1="#1E1F23" c2="#3A3026" floor={1300} />
      <rect x={-200} y={1300} width={1480} height={900} fill="#4A3D30" />
      {Array.from({length: 24}).map((_, i) => {
        const x = 160 + (i % 6) * 152;
        const y = 1290 - Math.floor(i / 6) * 44;
        const on = clamp((g - wf(84) - i * 1.2) / 5);
        return <Wad key={i} x={x} y={y} s={1.1} band={on > 0.5 ? cols[i % 5] : GREEN} />;
      })}
      {/* gomitas sueltas */}
      {Array.from({length: 14}).map((_, i) => (
        <ellipse key={`g${i}`} cx={120 + rand(i, 5) * 840} cy={1400 + rand(i, 6) * 260} rx={34} ry={14} fill="none" stroke={cols[i % 5]} strokeWidth={7} transform={`rotate(${rand(i, 7) * 180} ${120 + rand(i, 5) * 840} ${1400 + rand(i, 6) * 260})`} />
      ))}
      <Bulb x={540} y={560} t={t} />
    </g>
  );
};
// galpón con ratas que mordisquean billetes
export const RATS: React.FC<SP> = ({t, g}) => (
  <g>
    <Room c1="#18191C" c2="#2A2620" floor={1350} />
    {/* paredes de galpón */}
    {Array.from({length: 12}).map((_, i) => (
      <path key={i} d={`M${-200 + i * 120},-800 L${-200 + i * 120},1350`} stroke="#25272B" strokeWidth={10} />
    ))}
    {Array.from({length: 20}).map((_, i) => (
      <Wad key={i} x={120 + (i % 5) * 210} y={1350 - Math.floor(i / 5) * 42} s={1.4} band={YEL} />
    ))}
    {/* pedacitos mordidos */}
    {Array.from({length: 16}).map((_, i) => {
      const u = ((t * 0.03 + rand(i, 2)) % 1 + 1) % 1;
      return <rect key={`p${i}`} x={200 + rand(i, 3) * 700} y={1230 + u * 300} width={18} height={10} fill={GREEN} stroke={INK} strokeWidth={2} transform={`rotate(${t * 6 + i * 30} ${200 + rand(i, 3) * 700} ${1230 + u * 300})`} />;
    })}
    <Rat x={300} y={1180} s={1.1} t={t} />
    <Rat x={760} y={1180} s={1.0} t={t + 5} flip />
    <Rat x={540} y={1400} s={1.25} t={t + 9} />
    <Glow id="rts" x={540} y={1100} r={500} c={YEL} o={0.1} />
    <Haze o={0.15 * clamp((g - wf(95)) / 10)} />
  </g>
);

// ---------------------------------------------------------------- PRICE el mapa de Colombia en gris
export const MAPCO: React.FC<SP> = ({t, g}) => {
  const grayK = clamp((g - wf(106)) / 30);
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={BG} />
      <g transform="translate(240 520) scale(1.0)">
        <path d={COL} fill={grayK > 0.5 ? GRAY : GREEN} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <circle cx={190} cy={250} r={14 + 4 * Math.sin(t * 0.2)} fill={YEL} stroke={INK} strokeWidth={5} />
      </g>
      {/* grietas: la guerra contra el Estado */}
      {g > wf(112) && (
        <path d="M300,700 L380,820 L350,900 L460,1000 L430,1080" transform="translate(0 0)" stroke={INK} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={`${clamp((g - wf(114)) / 20)} 2`} />
      )}
    </g>
  );
};
// el atril vacío: la silueta del ministro se va de cuadro y queda el micrófono caído
export const PODIUM: React.FC<SP> = ({t, g}) => {
  const gone = clamp((g - wf(129)) / 18);
  const shadow = clamp((g - wf(126)) / 14);
  return (
    <g>
      <Room c1="#26282C" c2="#34363B" floor={1550} />
      <rect x={140} y={300} width={800} height={460} fill="#3A3C42" stroke={INK} strokeWidth={8} />
      <g opacity={1 - gone} transform={`translate(${-500 * smooth(gone)} 0)`}>
        <Guy x={540} y={1380} s={1.15} j={{c1: '#8A8D94', shorts: '#55585E'}} t={t} seed={2} />
      </g>
      {/* atril */}
      <path d="M380,1550 L420,1180 L660,1180 L700,1550 Z" fill="#4A3D30" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <g transform={`rotate(${40 * smooth(gone)} 540 1180)`}>
        <path d="M540,1180 L540,1080" stroke={INK} strokeWidth={8} />
        <ellipse cx={540} cy={1068} rx={16} ry={22} fill={GRAY} stroke={INK} strokeWidth={5} />
      </g>
      {/* sombra que cruza */}
      <rect x={-800 + 2600 * shadow} y={-800} width={900} height={3520} fill="#000" opacity={0.55 * Math.sin(Math.PI * shadow)} />
    </g>
  );
};
// la cuenta regresiva arranca
export const CLOCK: React.FC<SP> = ({t, g}) => {
  const a = (g - wf(139)) * 3;
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={BG} />
      <g transform="translate(540 900)">
        <circle r={340} fill="#E7E3D8" stroke={INK} strokeWidth={14} />
        {Array.from({length: 12}).map((_, i) => (
          <path key={i} d="M0,-300 L0,-260" transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        ))}
        <path d={`M0,0 L0,-${200}`} transform={`rotate(${-a / 12})`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <path d="M0,0 L0,-280" transform={`rotate(${-a})`} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        <circle r={18} fill={INK} />
        {/* arco que se cierra */}
        <circle r={370} fill="none" stroke={YEL} strokeWidth={18} pathLength={1} strokeDasharray={`${clamp(1 - (g - wf(139)) / 120)} 2`} transform="rotate(-90)" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- FALL celda abierta y un stickman que corre
export const CELL: React.FC<SP> = ({t, g}) => {
  const o = clamp((g - wf(169)) / 10);
  const run = clamp((g - wf(170)) / 30);
  return (
    <g>
      <Room c1="#2A2C30" c2="#3A3C41" floor={1500} />
      <Bars x={540} y={1500} w={600} h={800} open={o} />
      <Guy x={540 + 700 * run} y={1500} s={1.0} j={J_BOSS} t={t} seed={5} face="wow" flip={false} pose={run > 0 ? pose({la: [40 * Math.sin(t * 0.6), 30], ra: [-40 * Math.sin(t * 0.6), 30], ll: [30 * Math.sin(t * 0.6), 10], rl: [-30 * Math.sin(t * 0.6), 10], lean: 10}) : pose({})} />
    </g>
  );
};
// la cacería: un círculo que se achica sobre el mapa
export const HUNT: React.FC<SP> = ({t, g}) => {
  const k = clamp((g - wf(172)) / 150);
  const crumble = clamp((g - wf(177)) / 30);
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={BG} />
      <g transform="translate(240 520)">
        <path d={COL} fill={GRAY} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <circle cx={190} cy={250} r={360 - 300 * smooth(k)} fill="none" stroke={RED} strokeWidth={12} strokeDasharray="30 18" strokeDashoffset={t * 2} />
        <circle cx={190} cy={250} r={10} fill={YEL} stroke={INK} strokeWidth={4} />
      </g>
      {/* el cártel se desmorona: bloques que caen */}
      {g > wf(176) &&
        Array.from({length: 10}).map((_, i) => {
          const row = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3;
          const col = i < 4 ? i : i < 7 ? i - 4 : i < 9 ? i - 7 : 0;
          const x = 540 + (col - (3 - row) / 2) * 130;
          const y = 1660 - row * 90;
          const fall = clamp(crumble * 2 - rand(i, 3));
          return <rect key={i} x={x - 60} y={y - 80 + 400 * fall * fall} width={120} height={80} fill={GRAY2} stroke={INK} strokeWidth={6} transform={`rotate(${fall * (rand(i, 4) * 80 - 40)} ${x} ${y})`} />;
        })}
    </g>
  );
};
// el calendario: 1 dic, 44 años / 2 dic 1993
export const CAL: React.FC<SP> = ({t, g}) => {
  const turn = clamp((g - wf(191)) / 12);
  const second = clamp((g - wf(196)) / 10);
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={BG} />
      <Calendar x={320} y={720} s={1.2} top="1 DIC" big="44" rot={-4} c={turn > 0.5 ? '#C9C5BA' : WHITE} />
      {second > 0 && <Calendar x={770} y={1520} s={1.2 * easeBack(second)} top="2 DIC" big="1993" rot={4} />}
      {g < wf(196) && <Calendar x={770} y={1520} s={1.2} top="2 DIC" big="1993" rot={4} c={WHITE} />}
    </g>
  );
};
// la casa chica de noche: un stickman en el techo, que se pierde en la sombra
export const ROOF: React.FC<SP> = ({t, g}) => {
  const dark = clamp((g - wf(205)) / 40);
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill="#121418" />
      {Array.from({length: 30}).map((_, i) => (
        <circle key={i} cx={rand(i, 1) * 1300 - 100} cy={rand(i, 2) * 900} r={3} fill={WHITE} opacity={0.4} />
      ))}
      <rect x={-800} y={1600} width={2680} height={1200} fill="#24262A" />
      <g>
        <rect x={260} y={1150} width={560} height={450} fill="#4A4C52" stroke={INK} strokeWidth={10} />
        <path d="M220,1160 L540,900 L860,1160 Z" fill="#6A3A2C" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <rect x={340} y={1260} width={120} height={110} fill={YEL} stroke={INK} strokeWidth={7} opacity={0.8} />
        <rect x={600} y={1400} width={120} height={200} fill="#2A2420" stroke={INK} strokeWidth={7} />
      </g>
      <g opacity={1 - dark}>
        <Guy x={600 + 120 * clamp((g - wf(200)) / 60)} y={1010} s={0.8} j={J_BOSS} t={t} seed={5} face="wow" pose={pose({la: [60, 20], ra: [-30, 20], lean: 12})} />
      </g>
      <rect x={-800} y={-800} width={2680} height={3520} fill="#000" opacity={0.75 * dark} />
    </g>
  );
};

// ---------------------------------------------------------------- OTRO FINAL el túnel
export const TUNNEL: React.FC<SP> = ({t, g}) => (
  <g>
    <rect x={-800} y={-800} width={2680} height={3520} fill="#3A3026" />
    {/* la cárcel arriba */}
    <rect x={-800} y={-800} width={2680} height={1300} fill="#2A2C30" />
    <rect x={180} y={180} width={720} height={320} fill="#55585E" stroke={INK} strokeWidth={10} />
    {Array.from({length: 8}).map((_, i) => (
      <rect key={i} x={220 + i * 85} y={240} width={40} height={60} fill="#1B1C1F" />
    ))}
    {/* túnel */}
    <path d="M-200,1240 Q540,1160 1280,1260 L1280,1460 Q540,1360 -200,1440 Z" fill="#1A1510" stroke={INK} strokeWidth={8} />
    {Array.from({length: 6}).map((_, i) => (
      <circle key={i} cx={((i * 260 + t * 2) % 1500) - 200} cy={1250} r={10} fill={YEL} opacity={0.6} />
    ))}
    <Guy x={540 + (t * 1.5) % 400 - 200} y={1410} s={0.55} j={J_BOSS} t={t} seed={5} pose={pose({lean: 30, la: [60, 30], ra: [40, 30], ll: [20 * Math.sin(t * 0.4), 20], rl: [-20 * Math.sin(t * 0.4), 20]})} />
    {g > wf(228) && <Glow id="tun" x={540} y={1330} r={300} c={YEL} o={0.1} />}
  </g>
);
// la balanza de la justicia
export const JUST: React.FC<SP> = ({t, g}) => {
  const tilt = -18 * smooth(clamp((g - wf(240)) / 20)) + 2 * Math.sin(t * 0.05);
  return (
    <g>
      <Room c1="#1E1F23" c2="#2B2D32" floor={1600} />
      <Scale x={540} y={1000} s={1.25} tilt={tilt} />
      {g > wf(252) && <MoneyHill x={540 - 230 * 1.25 * Math.cos((tilt * Math.PI) / 180)} y={1000 + 1.25 * (-230 * Math.sin((tilt * Math.PI) / 180) + 140)} w={180} h={90} seed={3} />}
    </g>
  );
};
// la celda gris con la ventana angosta
export const CELLW: React.FC<SP> = ({t}) => (
  <g>
    <Room c1="#5A5D63" c2="#45484D" floor={1500} />
    <rect x={505} y={480} width={70} height={360} fill="#9CC3E6" stroke={INK} strokeWidth={10} />
    <ellipse cx={540} cy={560 + 10 * Math.sin(t * 0.02)} rx={40} ry={16} fill={WHITE} opacity={0.8} />
    <Glow id="win" x={540} y={660} r={260} c="#BFD9F0" o={0.18} />
    <rect x={160} y={1340} width={420} height={70} fill="#7A7D84" stroke={INK} strokeWidth={8} />
    <Guy x={300} y={1500} s={1.0} j={J_ORANGE} t={t} seed={6} face="think" pose={pose({la: [30, 60], ra: [30, 60], ll: [70, -80], rl: [70, -80], bob: 60})} />
  </g>
);

// ---------------------------------------------------------------- LOS QUE PONEN EL CUERPO
export const MAPMX: React.FC<SP> = ({t, g}) => {
  const off = clamp((g - wf(309)) / 120);
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={BG} />
      <g transform="translate(180 620) scale(1.05)">
        <path d={MEX} fill={GRAY} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        {Array.from({length: 90}).map((_, i) => {
          const x = 80 + rand(i, 1) * 560;
          const y = 60 + rand(i, 2) * 380;
          const lit = rand(i, 3) > off;
          return <circle key={i} cx={x} cy={y} r={9} fill={lit ? '#E7E3D8' : '#3A3C42'} stroke={INK} strokeWidth={3} />;
        })}
      </g>
    </g>
  );
};
// la oferta de trabajo brillante que se rompe y deja ver la trampa
export const JOB: React.FC<SP> = ({t, g}) => {
  const brk = clamp((g - wf(332)) / 14);
  return (
    <g>
      <Room c1="#1A1B1E" c2="#2A2C30" floor={1600} />
      {/* la trampa detrás */}
      <g transform="translate(540 1000)" opacity={brk}>
        <path d="M-220,140 L220,140" stroke={GRAY2} strokeWidth={16} />
        {Array.from({length: 9}).map((_, i) => (
          <path key={i} d={`M${-200 + i * 50},140 L${-180 + i * 50},40 L${-160 + i * 50},140`} fill={GRAY2} stroke={INK} strokeWidth={5} />
        ))}
        <path d="M-220,140 Q0,-180 220,140" fill="none" stroke={GRAY2} strokeWidth={14} />
        <Bill x={0} y={110} s={0.8} />
      </g>
      {/* el cartel brillante: maletín, billete y tilde, sin texto */}
      {[0, 1].map((side) => {
        const dx = (side ? 1 : -1) * 420 * brk * brk;
        const rot = (side ? 1 : -1) * 25 * brk;
        return (
          <g key={side} opacity={1 - brk * 0.8} transform={`translate(${dx} ${300 * brk * brk}) rotate(${rot} 540 1000)`}>
            <clipPath id={`job${side}`}>
              <path d={side ? 'M545,-800 L1880,-800 L1880,2720 L520,2720 L560,1100 L520,950 Z' : 'M-800,-800 L545,-800 L520,950 L560,1100 L520,2720 L-800,2720 Z'} />
            </clipPath>
            <g clipPath={`url(#job${side})`}>
              <rect x={170} y={720} width={740} height={560} rx={30} fill={YEL} stroke={INK} strokeWidth={12} />
              {Array.from({length: 14}).map((_, i) => (
                <circle key={i} cx={200 + (i % 7) * 113} cy={i < 7 ? 750 : 1250} r={14} fill={Math.floor(t / 6 + i) % 2 ? WHITE : '#FFF3A0'} stroke={INK} strokeWidth={4} />
              ))}
              <rect x={260} y={880} width={200} height={150} rx={18} fill="#4A3D30" stroke={INK} strokeWidth={8} />
              <path d="M320,880 L320,850 L400,850 L400,880" stroke={INK} strokeWidth={8} fill="none" />
              <Bill x={640} y={950} s={1.4} />
              <path d="M520,1130 l60,60 l120,-140" stroke={GREEN} strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        );
      })}
      <Guy x={180} y={1600} s={0.9} j={J_MAN} t={t} seed={7} face={brk > 0.5 ? 'wow' : 'smile'} />
    </g>
  );
};

// ---------------------------------------------------------------- CIERRE tres finales, la valija vacía y el reloj sin arena
export const THREE: React.FC<SP> = ({t, g}) => {
  const a = clamp((g - wf(342)) / 8);
  const b = clamp((g - wf(343)) / 8);
  const c = clamp((g - wf(345)) / 8);
  return (
    <g>
      <rect x={-800} y={-800} width={2680} height={3520} fill={BG} />
      {/* lápida sin nombre */}
      <g transform={`translate(220 1200) scale(${easeBack(a)})`}>
        <path d="M-110,0 L-110,-220 Q0,-320 110,-220 L110,0 Z" fill={GRAY} stroke={INK} strokeWidth={10} />
        <path d="M0,-210 L0,-90 M-50,-160 L50,-160" stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <rect x={-160} y={0} width={320} height={30} fill={GRAY2} stroke={INK} strokeWidth={8} />
      </g>
      {/* rejas */}
      <g transform={`translate(540 1230) scale(${easeBack(b)})`}>
        <Bars x={0} y={0} w={240} h={330} />
      </g>
      {/* escondido: una sombra con ojos */}
      <g transform={`translate(860 1200) scale(${easeBack(c)})`}>
        <path d="M-130,0 Q-130,-300 0,-300 Q130,-300 130,0 Z" fill="#0A0A0C" stroke={GRAY} strokeWidth={8} />
        <circle cx={-30} cy={-180} r={12} fill={YEL} opacity={Math.floor(t / 50) % 4 === 0 && t % 50 < 5 ? 0 : 1} />
        <circle cx={30} cy={-180} r={12} fill={YEL} opacity={Math.floor(t / 50) % 4 === 0 && t % 50 < 5 ? 0 : 1} />
      </g>
    </g>
  );
};
export const EMPTY: React.FC<SP> = ({t, g}) => (
  <g>
    <Room />
    <Bulb x={540} y={500} t={t} />
    <rect x={-800} y={-800} width={2680} height={3520} fill="#77797E" opacity={0.4} />
    <Hourglass x={540} y={830} s={1.0} k={0} t={t} flow={false} />
    <Guy x={830} y={1640} s={1.25} j={J_MAN} t={t} seed={3} flip face="think" pose={pose({})} />
    <Case x={420} y={1640} s={0.9} open={1} full={false} />
  </g>
);

export const SC: Record<string, React.FC<SP>> = {HOOK, DREAM, FORT, LIST, BANDS, RATS, MAPCO, PODIUM, CLOCK, CELL, HUNT, CAL, ROOF, TUNNEL, JUST, CELLW, MAPMX, JOB, THREE, EMPTY};
