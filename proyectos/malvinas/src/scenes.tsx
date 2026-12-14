// Escenas del video «¿Cómo se llegó a Malvinas?». Mundo vertical de 1080x1920.
import React from 'react';
import {rand} from './cam';
import {INK, Question, WHITE, YEL} from './draw';
import {SP} from './kit';
import {
  Arrow, AtlMap, BAI, BAW, Blip, ColdSea, Doc, Factory, Flag, FlagCloth, GEORG, Glow, GreyShip, Guy, Haze, ISL, ISLW, J_GRAY, J_MIL, J_SAIL, J_SUIT, J_WORK, LANDC, LON,
  MALV_E, Mountains, PS, SEA, SGE, SailShip, ShipIcon, Sign, SouthMap, STEEL, clamp, easeBack, pose, smooth,
} from './world';
import {TOTAL, wf} from './story';

// ---------------------------------------------------------------- MAP0 el presentador frente al mapa del Atlántico Sur (primer y último plano)
export const MAP0: React.FC<SP> = ({t, g}) => {
  // bandera chiquita en las Georgias durante el gancho
  const fl = g < wf(31) ? clamp((g - wf(1)) / 14) * clamp((wf(31) - g) / 10) : 0;
  // dos posturas: banderitas a los costados del presentador
  const two = g < wf(42) ? clamp((g - wf(27)) / 10) * clamp((wf(31) + 30 - g) / 10) : 0;
  // final: tres símbolos sobrios (se van antes del último cuadro)
  const end = g > wf(330) ? clamp((g - wf(338)) / 14) * clamp((TOTAL - 50 - g) / 16) : 0;
  const blip = clamp((g - 6) / 10) * (g > TOTAL - 40 ? clamp((TOTAL - 24 - g) / 16) : 1);
  return (
    <g>
      <SouthMap t={t} />
      {blip > 0 && <Blip x={ISL[0]} y={ISL[1]} t={g} o={blip} />}
      {fl > 0 && <Flag x={SGE[0] - 10} y={SGE[1] - 6} s={0.5 * easeBack(fl)} kind="ar" t={t} up={1} pole={200} />}
      {end > 0 && (
        <g opacity={end}>
          <Flag x={BAI[0]} y={BAI[1]} s={0.55} kind="ar" t={t} pole={200} />
          <Flag x={ISL[0] + 170} y={ISL[1] - 200} s={0.55} kind="uk" t={t + 20} pole={200} />
        </g>
      )}
      {two > 0 && (
        <g opacity={two}>
          <Flag x={330} y={1810} s={0.9 * easeBack(two)} kind="ar" t={t} />
          <Flag x={980} y={1810} s={0.9 * easeBack(two)} kind="uk" t={t + 13} />
        </g>
      )}
      <Doc x={600} y={1880} s={1.55} g={g} t={t} pose={pose({ra: [70, 50], la: [16, 14]})} talk={g > 4 && g < TOTAL - 30} />
    </g>
  );
};

// ---------------------------------------------------------------- TIME línea de tiempo: casi 200 años
const YEARS = [1833, 1965, 1982, 2026];
export const TIME: React.FC<SP> = ({t}) => {
  const x0 = 100;
  const x1 = 980;
  const yx = (y: number) => x0 + ((y - 1833) / (2026 - 1833)) * (x1 - x0);
  const p = smooth(t / 60);
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill={SEA} />
      <Haze o={0.25} />
      <path d={`M${x0},960 L${x0 + (x1 - x0) * p},960`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <path d={`M${x0},960 L${x0 + (x1 - x0) * p},960`} stroke={LANDC} strokeWidth={16} strokeLinecap="round" />
      {YEARS.map((y, i) => {
        const x = yx(y);
        const on = p * (x1 - x0) + x0 >= x - 2;
        return on ? (
          <g key={y}>
            <circle cx={x} cy={960} r={26} fill={i === 0 ? YEL : WHITE} stroke={INK} strokeWidth={7} />
            <text x={x} y={i % 2 ? 1080 : 890} textAnchor="middle" fontFamily="Club" fontSize={54} fill={WHITE} stroke={INK} strokeWidth={10} paintOrder="stroke">
              {y}
            </text>
          </g>
        ) : null;
      })}
      {/* reloj de arena */}
      <g transform={`translate(540 600) rotate(${clamp((t - 20) / 30) * 180})`}>
        <path d="M-70,-110 L70,-110 L10,0 L70,110 L-70,110 L-10,0 Z" fill="#E6EBEF" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <path d={`M-50,${-90 + 60 * clamp(t / 80)} L50,${-90 + 60 * clamp(t / 80)} L8,-6 L-8,-6 Z`} fill={YEL} />
        <path d={`M-8,6 L8,6 L${30 + 20 * clamp(t / 80)},90 L${-30 - 20 * clamp(t / 80)},90 Z`} fill={YEL} />
        <path d="M-90,-110 L90,-110 M-90,110 L90,110" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      </g>
      <Doc x={230} y={1600} s={1.2} g={t + wf(31)} t={t} pose={pose({ra: [120, -20]})} />
    </g>
  );
};

// ---------------------------------------------------------------- SHIP1833 el barco británico llega a las islas (travelling lateral)
export const SHIP1833: React.FC<SP> = ({t}) => {
  const sx = -200 + t * 3.2;
  return (
    <g>
      <ColdSea t={t} id="s33" hor={1150} snow={false} />
      {/* costa de la isla */}
      <path d="M560,1150 Q700,1010 860,1040 Q980,990 1300,1060 L1300,1200 L560,1200 Z" fill="#8F9EA9" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M600,1150 Q760,1080 900,1100 Q1040,1080 1300,1120 L1300,1170 L600,1170 Z" fill="#7C8C6A" stroke={INK} strokeWidth={6} />
      <SailShip x={sx} y={1240} s={1.1} t={t} flag="uk" />
      <Haze c="#5B6B7A" o={0.12} />
    </g>
  );
};

// ---------------------------------------------------------------- SPLIT las dos posturas sobre 1833
export const SPLIT: React.FC<SP> = ({t, g}) => {
  const L = g < wf(75);
  return (
    <g>
      <defs>
        <clipPath id="spl">
          <rect x={-600} y={-600} width={1136} height={3120} />
        </clipPath>
        <clipPath id="spr">
          <rect x={544} y={-600} width={1140} height={3120} />
        </clipPath>
      </defs>
      {/* izquierda: versión argentina — la población se va en un bote */}
      <g clipPath="url(#spl)">
        <ColdSea t={t} id="sl" hor={1200} snow={false} />
        <path d="M-200,1200 Q100,1080 380,1130 L540,1200 Z" fill="#8F9EA9" stroke={INK} strokeWidth={8} />
        <SailShip x={280} y={1330} s={0.7} t={t} flag="ar" flip />
        {[0, 1, 2].map((i) => (
          <Guy key={i} x={150 + i * 80} y={1200 + 6 * Math.sin(t * 0.1 + i)} s={0.42} j={J_GRAY} t={t + i * 9} seed={i + 1} face="think" />
        ))}
        <Sign x={270} y={760} text="ARGENTINA" s={1.05} c={L ? YEL : WHITE} />
      </g>
      {/* derecha: versión británica — se va la guarnición, los pobladores se quedan */}
      <g clipPath="url(#spr)">
        <ColdSea t={t + 30} id="sr" hor={1200} snow={false} />
        <path d="M560,1200 Q820,1050 1200,1110 L1300,1200 Z" fill="#8F9EA9" stroke={INK} strokeWidth={8} />
        {/* casitas de los pobladores */}
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${880 + i * 150} ${1130 - i * 20})`}>
            <rect x={-50} y={-70} width={100} height={70} fill="#E6EBEF" stroke={INK} strokeWidth={6} />
            <path d="M-62,-70 L0,-118 L62,-70 Z" fill={UKRISH} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </g>
        ))}
        <Guy x={760} y={1190} s={0.42} t={t} seed={4} face="normal" pose={pose({ra: [150, -10]})} />
        <Guy x={830} y={1180} s={0.42} t={t} seed={5} />
        <SailShip x={880} y={1340} s={0.7} t={t + 15} flag="uk" />
        <Sign x={810} y={760} text="REINO UNIDO" s={1.05} c={!L ? YEL : WHITE} />
      </g>
      <rect x={530} y={-600} width={20} height={3120} fill={INK} />
      <rect x={536} y={-600} width={8} height={3120} fill={YEL} />
      {/* presentador al centro */}
      <Doc x={540} y={1880} s={1.25} g={g} t={t} pose={pose(L ? {la: [110, 10], ra: [16, 10]} : {ra: [110, 10], la: [16, 10]})} />
    </g>
  );
};
const UKRISH = '#9E5A4C';

// ---------------------------------------------------------------- UN edificio con columnas y cartel «ONU 1965»
export const UN: React.FC<SP> = ({t}) => (
  <g>
    <rect x={-600} y={-600} width={2280} height={3120} fill="#A9B7C3" />
    <rect x={-600} y={1500} width={2280} height={1200} fill="#8D9AA5" />
    <g transform="translate(540 1500)">
      <path d="M-420,-600 L420,-600 L0,-800 Z" fill="#E6EBEF" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <rect x={-440} y={-600} width={880} height={50} fill="#E6EBEF" stroke={INK} strokeWidth={9} />
      {[-340, -170, 0, 170, 340].map((cx) => (
        <g key={cx}>
          <rect x={cx - 36} y={-550} width={72} height={480} fill="#F2F4F6" stroke={INK} strokeWidth={8} />
          <path d={`M${cx - 12},-540 L${cx - 12},-80 M${cx + 12},-540 L${cx + 12},-80`} stroke={INK} strokeWidth={3} opacity={0.3} />
        </g>
      ))}
      <rect x={-480} y={-70} width={960} height={40} fill="#E6EBEF" stroke={INK} strokeWidth={8} />
      <rect x={-520} y={-30} width={1040} height={40} fill="#E6EBEF" stroke={INK} strokeWidth={8} />
    </g>
    <Sign x={540} y={790} text="ONU 1965" s={1.4} c={YEL} />
    {/* banderas genéricas celestes de la sede */}
    {[160, 920].map((x, i) => (
      <g key={x}>
        <path d={`M${x},1500 L${x},1050`} stroke={INK} strokeWidth={12} />
        <path d={`M${x},1060 q60,${-10 + 10 * Math.sin(t * 0.15 + i)} 120,0 l0,80 q-60,${10 * Math.sin(t * 0.15 + i)} -120,0 Z`} fill="#8FB6D9" stroke={INK} strokeWidth={6} />
      </g>
    ))}
  </g>
);

// ---------------------------------------------------------------- TABLE la mesa: el apretón de manos que nunca ocurre
export const TABLE: React.FC<SP> = ({t, g}) => {
  const reachU = Math.sin(clamp(t / 90) * Math.PI) * 0.8; // se acercan y se vuelven a alejar
  const A = {x: 300, y: 1500, s: 1.15};
  const B = {x: 780, y: 1500, s: 1.15};
  const cal = g >= wf(122);
  const yr = cal ? 1966 + Math.min(15, Math.floor((g - wf(122)) / 4)) : 1965;
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#7E8E9C" />
      <rect x={-600} y={1380} width={2280} height={1200} fill="#5E6C78" />
      {/* calendario en la pared */}
      <g transform="translate(540 560)">
        <rect x={-130} y={-120} width={260} height={230} rx={14} fill={WHITE} stroke={INK} strokeWidth={8} />
        <rect x={-130} y={-120} width={260} height={60} rx={14} fill={STEEL} stroke={INK} strokeWidth={8} />
        <text x={0} y={60} textAnchor="middle" fontFamily="Club" fontSize={74} fill={INK}>
          {yr}
        </text>
        {cal &&
          [0, 1, 2].map((i) => {
            const u = (((g - wf(122)) / 12 + i / 3) % 1 + 1) % 1;
            return <rect key={i} x={-110 + 200 * u} y={-60 + 500 * u * u} width={200} height={150} fill={WHITE} stroke={INK} strokeWidth={5} opacity={1 - u} transform={`rotate(${u * 60} 0 0)`} />;
          })}
      </g>
      {/* mesa */}
      <rect x={120} y={1290} width={840} height={40} rx={10} fill="#8A6A4F" stroke={INK} strokeWidth={8} />
      <path d="M180,1330 L180,1500 M900,1330 L900,1500" stroke={INK} strokeWidth={14} />
      <Guy x={A.x} y={A.y} s={A.s} j={J_SUIT} t={t} seed={2} face="think" pose={pose({ra: [70 + 30 * reachU, -10 - 30 * reachU], la: [30, 40]})} />
      <Guy x={B.x} y={B.y} s={B.s} j={J_SUIT} t={t + 20} seed={3} face="think" flip pose={pose({ra: [70 + 30 * reachU, -10 - 30 * reachU], la: [30, 40]})} />
      {/* carpetas */}
      <rect x={210} y={1240} width={150} height={52} rx={6} fill="#C9B27A" stroke={INK} strokeWidth={6} />
      <rect x={720} y={1240} width={150} height={52} rx={6} fill="#C9B27A" stroke={INK} strokeWidth={6} />
      {cal && <Question x={540} y={1000} s={0.9} rot={6 * Math.sin(t * 0.1)} />}
    </g>
  );
};

// ---------------------------------------------------------------- GEN el militar frente al gráfico que baja; multitud descontenta; la nube
const Chart: React.FC<{x: number; y: number; t: number; p: number}> = ({x, y, p}) => {
  const pts: [number, number][] = [
    [0, 40], [80, 20], [160, 70], [240, 60], [320, 140], [400, 130], [480, 230], [560, 300],
  ];
  const n = Math.max(1, Math.floor(p * (pts.length - 1)) + 1);
  const d = pts.slice(0, n).map(([a, b], i) => `${i ? 'L' : 'M'}${a},${b}`).join(' ');
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-60} y={-120} width={680} height={520} rx={16} fill="#E6EBEF" stroke={INK} strokeWidth={9} />
      <path d="M0,-80 L0,360 L580,360" stroke={INK} strokeWidth={7} fill="none" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M0,${i * 100} L580,${i * 100}`} stroke={STEEL} strokeWidth={2} opacity={0.4} />
      ))}
      <path d={d} stroke="#B5452F" strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {p >= 1 && <path d="M560,300 L530,250 L600,270 Z" fill="#B5452F" stroke={INK} strokeWidth={4} />}
    </g>
  );
};
export const GEN: React.FC<SP> = ({t, g}) => {
  const G = {x: 760, y: 1640, s: 1.35};
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#8796A3" />
      <rect x={-600} y={1500} width={2280} height={1200} fill="#5E6C78" />
      <Chart x={120} y={520} t={t} p={clamp((g - wf(141)) / 40) + (g < wf(141) ? 0.3 : 0)} />
      <Guy x={G.x} y={G.y} s={G.s} j={J_MIL} hat="mil" t={t} seed={6} face="normal" pose={pose({la: [40, 70], ra: [24, 14]})} />
    </g>
  );
};
export const CROWD: React.FC<SP> = ({t}) => (
  <g>
    <rect x={-600} y={-600} width={2280} height={3120} fill="#8796A3" />
    {/* balcón con el militar */}
    <rect x={300} y={560} width={480} height={360} fill="#B9C3CC" stroke={INK} strokeWidth={9} />
    <rect x={380} y={620} width={320} height={300} fill="#5E6C78" stroke={INK} strokeWidth={7} />
    <Guy x={540} y={880} s={0.85} j={J_MIL} hat="mil" t={t} seed={6} pose={pose({ra: [130, 10]})} />
    <rect x={280} y={860} width={520} height={30} fill="#E6EBEF" stroke={INK} strokeWidth={7} />
    {/* multitud descontenta */}
    {Array.from({length: 24}).map((_, i) => {
      const row = Math.floor(i / 8);
      const x = 60 + (i % 8) * 135 + (row % 2 ? 60 : 0);
      const y = 1460 + row * 170;
      return <Guy key={i} x={x} y={y} s={0.6 + row * 0.08} j={[J_GRAY, J_WORK, J_SUIT][(i + row) % 3]} t={t + i * 7} seed={i} face="think" pose={pose({la: [10, -20], ra: [10, -20], tilt: -8 + 4 * rand(i, 2)})} />;
    })}
  </g>
);
export const CLOUD: React.FC<SP> = ({t}) => {
  const G = {x: 300, y: 1680, s: 1.4};
  const k = easeBack(clamp(t / 16));
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#8796A3" />
      <rect x={-600} y={1560} width={2280} height={1200} fill="#5E6C78" />
      <Guy x={G.x} y={G.y} s={G.s} j={J_MIL} hat="mil" t={t} seed={6} face="think" pose={pose({ra: [150, -60], la: [20, 20]})} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={420 + i * 60} cy={1180 - i * 70} r={(14 + i * 10) * k} fill={WHITE} stroke={INK} strokeWidth={6} />
      ))}
      <g transform={`translate(700 780) scale(${k})`}>
        <path d="M-300,60 Q-340,-60 -220,-100 Q-200,-220 -60,-200 Q20,-290 150,-210 Q300,-240 320,-100 Q420,-20 320,90 Q300,200 150,170 Q40,250 -80,180 Q-260,230 -300,60 Z" fill={WHITE} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {/* islas con la bandera */}
        <path d="M-150,80 q40,-50 110,-30 q40,-20 60,20 q-20,50 -90,40 q-50,20 -80,-30 Z" fill={LANDC} stroke={INK} strokeWidth={6} />
        <g transform="translate(-10 70)">
          <path d="M0,0 L0,-200" stroke={INK} strokeWidth={9} />
          <g transform="translate(4 -200)">
            <FlagCloth kind="ar" w={150} h={100} t={t} />
          </g>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- MAPG zoom a las Georgias del Sur
export const MAPG: React.FC<SP> = ({t}) => (
  <g>
    <SouthMap t={t} />
    <Blip x={SGE[0]} y={SGE[1]} t={t} s={1.2} />
    <path d={`M${ISL[0] + 60},${ISL[1]} Q${(ISL[0] + SGE[0]) / 2},${ISL[1] - 160} ${SGE[0] - 60},${SGE[1] - 10}`} stroke={WHITE} strokeWidth={6} strokeDasharray="16 16" fill="none" opacity={0.6} />
  </g>
);

// ---------------------------------------------------------------- FACT la factoría ballenera y el contrato
export const FACT: React.FC<SP> = ({t}) => (
  <g>
    <ColdSea t={t} id="ft" hor={1380} />
    <Mountains y={1180} />
    <rect x={-800} y={1150} width={2680} height={240} fill="#9AA6B1" stroke={INK} strokeWidth={8} />
    <Factory x={560} y={1330} s={0.95} />
    {/* empresario con el contrato */}
    <Guy x={300} y={1640} s={1.2} j={J_SUIT} t={t} seed={8} face="normal" pose={pose({ra: [110, -40], la: [14, 10]})} />
    <g transform={`translate(420 ${1300 + 4 * Math.sin(t * 0.12)}) rotate(-8)`}>
      <rect x={-50} y={-70} width={110} height={140} fill={WHITE} stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M-30,${-45 + i * 22} L40,${-45 + i * 22}`} stroke={STEEL} strokeWidth={5} />
      ))}
      <path d="M-20,50 q15,-14 30,0 q15,14 30,-4" stroke={INK} strokeWidth={4} fill="none" />
    </g>
  </g>
);

// ---------------------------------------------------------------- SHIPG el buque gris se acerca a la costa helada (travelling lateral)
export const SHIPG: React.FC<SP> = ({t}) => (
  <g>
    <ColdSea t={t} id="sg" hor={1200} scroll={t * 4} />
    <g transform={`translate(${380 - t * 2} 0)`}>
      <Mountains y={1180} x0={400} />
      <rect x={500} y={1150} width={2400} height={60} fill="#9AA6B1" stroke={INK} strokeWidth={8} />
      <g transform="translate(900 1160) scale(0.45)">
        <Factory x={0} y={0} />
      </g>
    </g>
    <GreyShip x={-120 + t * 3.4} y={1330} s={1.05} t={t} flag="ar" />
  </g>
);

// ---------------------------------------------------------------- LAND desembarcan con cascos y herramientas
export const LAND: React.FC<SP> = ({t}) => (
  <g>
    <ColdSea t={t} id="ld" hor={1050} />
    <Mountains y={1040} />
    <rect x={-800} y={1020} width={2680} height={1200} fill="#9AA6B1" stroke={INK} strokeWidth={8} />
    <g transform="translate(820 1140) scale(0.6)">
      <Factory x={0} y={0} />
    </g>
    {[0, 1, 2, 3, 4].map((i) => {
      const x = -80 + i * 150 + t * 2.2;
      const ph = t * 0.35 + i;
      const y = 1560 + (i % 2) * 80;
      return (
        <Guy
          key={i}
          x={x}
          y={y}
          s={0.95}
          j={J_WORK}
          hat="hard"
          t={t + i * 5}
          seed={i + 10}
          pose={pose({ll: [6 + 18 * Math.sin(ph), 0], rl: [6 - 18 * Math.sin(ph), 0], la: [20 + 14 * Math.sin(ph), 30], ra: i % 2 ? [60, 40] : [20 - 14 * Math.sin(ph), 30]})}
        />
      );
    })}
  </g>
);
// FLAGUP uno levanta la bandera sobre las ruinas
export const FLAGUP: React.FC<SP> = ({t, g}) => {
  const up = smooth((g - wf(220)) / 30);
  return (
    <g>
      <ColdSea t={t} id="fu" hor={1050} />
      <Mountains y={1040} />
      <rect x={-800} y={1020} width={2680} height={1200} fill="#9AA6B1" stroke={INK} strokeWidth={8} />
      <g transform="translate(560 1260) scale(0.8)">
        <Factory x={0} y={0} />
      </g>
      <Flag x={620} y={1560} s={1.5} kind="ar" t={t} up={up} pole={340} />
      <Guy x={500} y={1640} s={1.1} j={J_WORK} hat="hard" t={t} seed={3} face="normal" pose={pose({ra: [150 - 40 * up, -10], la: [150 - 30 * up, -20]})} />
      <Guy x={260} y={1700} s={1.0} j={J_WORK} hat="hard" t={t + 9} seed={4} />
      <Guy x={850} y={1720} s={1.0} j={J_WORK} hat="hard" t={t + 19} seed={5} flip />
    </g>
  );
};

// ---------------------------------------------------------------- SPLITW quiénes eran: obreros o militares
export const SPLITW: React.FC<SP> = ({t, g}) => {
  const R = g >= wf(241);
  return (
    <g>
      <defs>
        <clipPath id="swl">
          <rect x={-600} y={-600} width={1136} height={3120} />
        </clipPath>
        <clipPath id="swr">
          <rect x={544} y={-600} width={1140} height={3120} />
        </clipPath>
      </defs>
      <g clipPath="url(#swl)">
        <rect x={-600} y={-600} width={2280} height={3120} fill="#9AA6B1" />
        {[0, 1, 2].map((i) => (
          <Guy key={i} x={110 + i * 160} y={1500 - (i % 2) * 40} s={0.95} j={J_WORK} hat="hard" t={t + i * 9} seed={i + 1} pose={pose({ra: i === 1 ? [40, 60] : [16, 10]})} />
        ))}
        {/* herramientas */}
        <path d="M280,1430 L330,1300 M310,1290 L360,1320" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <Sign x={270} y={760} text="ARGENTINA" s={1.05} c={!R ? YEL : WHITE} />
      </g>
      <g clipPath="url(#swr)">
        <rect x={-600} y={-600} width={2280} height={3120} fill="#8796A3" />
        {[0, 1, 2].map((i) => (
          <Guy key={i} x={650 + i * 160} y={1500 - (i % 2) * 40} s={0.95} j={i === 1 ? J_MIL : J_WORK} hat={i === 1 ? 'mil' : 'hard'} t={t + i * 9} seed={i + 1} />
        ))}
        <Sign x={810} y={760} text="GRAN BRETAÑA" s={1.0} c={R ? YEL : WHITE} />
      </g>
      <rect x={530} y={-600} width={20} height={3120} fill={INK} />
      <rect x={536} y={-600} width={8} height={3120} fill={YEL} />
      <Question x={540} y={1000} s={0.9} rot={6 * Math.sin(t * 0.1)} />
    </g>
  );
};

// ---------------------------------------------------------------- LONDON Londres protesta: tensión entre las dos capitales
export const LONDON: React.FC<SP> = ({t}) => (
  <g>
    <AtlMap t={t} />
    {[LON, BAW].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={18} fill={YEL} stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <Sign x={LON[0]} y={LON[1] - 90} text="LONDRES" s={0.9} />
    <Sign x={BAW[0] + 190} y={BAW[1] + 90} text="BUENOS AIRES" s={0.9} />
    {/* línea de tensión que vibra */}
    {(() => {
      const n = 18;
      const pts: string[] = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const x = BAW[0] + (LON[0] - BAW[0]) * u;
        const y = BAW[1] + (LON[1] - BAW[1]) * u;
        const off = (i % 2 ? 1 : -1) * 22 * Math.min(1, t / 40) * (0.6 + 0.4 * Math.sin(t * 0.5 + i));
        pts.push(`${x + off},${y + off * 0.4}`);
      }
      return <polyline points={pts.join(' ')} stroke="#C4553A" strokeWidth={8} fill="none" strokeLinejoin="round" />;
    })()}
  </g>
);

// ---------------------------------------------------------------- INV flecha de Buenos Aires a las islas
export const INV: React.FC<SP> = ({t}) => {
  const d = `M${BAI[0]},${BAI[1]} Q${BAI[0] + 260},${(BAI[1] + ISL[1]) / 2} ${ISL[0] + 10},${ISL[1] - 60}`;
  return (
    <g>
      <SouthMap t={t} />
      <circle cx={BAI[0]} cy={BAI[1]} r={18} fill={YEL} stroke={INK} strokeWidth={6} />
      <Arrow d={d} p={smooth(t / 40)} head={[ISL[0] + 10, ISL[1] - 60, 110]} />
      <Blip x={ISL[0]} y={ISL[1]} t={t} />
    </g>
  );
};
// TOWN el pueblo de las islas: unas 1.800 personas
export const TOWN: React.FC<SP> = ({t}) => (
  <g>
    <ColdSea t={t} id="tw" hor={1100} snow={false} />
    <path d="M-800,1150 Q200,980 1880,1120 L1880,2400 L-800,2400 Z" fill="#8E9C7E" stroke={INK} strokeWidth={8} />
    {Array.from({length: 9}).map((_, i) => {
      const x = 60 + i * 120;
      const y = 1230 + (i % 3) * 60;
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x={-46} y={-64} width={92} height={64} fill={['#E6EBEF', '#D9C9A8', '#C9D3DC'][i % 3]} stroke={INK} strokeWidth={6} />
          <path d={`M-56,-64 L0,-104 L56,-64 Z`} fill={['#9E5A4C', '#5E6C78', '#7C6A55'][i % 3]} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={-12} y={-34} width={24} height={34} fill="#5E6C78" stroke={INK} strokeWidth={4} />
        </g>
      );
    })}
    {Array.from({length: 7}).map((_, i) => (
      <Guy key={i} x={120 + i * 140} y={1560 + (i % 2) * 70} s={0.55} j={[J_GRAY, J_SAIL, J_WORK][i % 3]} t={t + i * 9} seed={i + 20} />
    ))}
    {/* ovejas */}
    {[0, 1, 2].map((i) => (
      <g key={`o${i}`} transform={`translate(${200 + i * 300} ${1800 + (i % 2) * 40})`}>
        <ellipse cx={0} cy={0} rx={46} ry={30} fill={WHITE} stroke={INK} strokeWidth={6} />
        <circle cx={44} cy={-12} r={14} fill="#3A4552" />
      </g>
    ))}
  </g>
);
// FLEET la flota cruza el océano desde Gran Bretaña
export const FLEET: React.FC<SP> = ({t, g}) => {
  const d = `M${LON[0]},${LON[1] + 40} C${LON[0] - 80},${LON[1] + 500} ${ISLW[0] + 420},${ISLW[1] - 600} ${ISLW[0] + 30},${ISLW[1] - 20}`;
  const p = smooth(t / 70);
  const many = clamp((g - wf(293)) / 20);
  return (
    <g>
      <AtlMap t={t} />
      <circle cx={LON[0]} cy={LON[1]} r={16} fill={YEL} stroke={INK} strokeWidth={6} />
      <Blip x={ISLW[0]} y={ISLW[1]} t={t} s={0.8} />
      <Arrow d={d} p={p} head={[ISLW[0] + 30, ISLW[1] - 20, 125]} />
      {Array.from({length: 26}).map((_, i) => {
        const u = 0.05 + 0.9 * (i / 26);
        if (u > p) return null;
        const k = i < 6 ? 1 : many;
        const y = LON[1] + (ISLW[1] - LON[1]) * u + 40 * Math.sin(i * 1.7);
        const x = LON[0] + (ISLW[0] - LON[0]) * u + 80 * Math.sin(u * Math.PI) * 2.2 + 40 * Math.cos(i * 2.3);
        return k > 0 ? <ShipIcon key={i} x={x} y={y} s={1.6} o={k} /> : null;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- CAL74 el calendario: 74 días, 14 de junio
export const CAL74: React.FC<SP> = ({t}) => {
  const n = Math.min(74, Math.floor(t / 1.2));
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#6E7F90" />
      <Haze o={0.15} />
      <g transform="translate(540 720)">
        <rect x={-300} y={-280} width={600} height={560} rx={24} fill={WHITE} stroke={INK} strokeWidth={10} />
        <rect x={-300} y={-280} width={600} height={120} rx={24} fill={STEEL} stroke={INK} strokeWidth={10} />
        <text x={0} y={-198} textAnchor="middle" fontFamily="Club" fontSize={60} fill={WHITE}>
          1982
        </text>
        {Array.from({length: 74}).map((_, i) => {
          const cx = -250 + (i % 10) * 55;
          const cy = -110 + Math.floor(i / 10) * 52;
          return <rect key={i} x={cx} y={cy} width={44} height={40} rx={6} fill={i < n ? '#5E6C78' : '#E6EBEF'} stroke={INK} strokeWidth={3} />;
        })}
      </g>
    </g>
  );
};
// MEMO recuerdo sobrio: tres luces sobre el mapa
export const MEMO: React.FC<SP> = ({t}) => (
  <g>
    <SouthMap t={t} />
    <Haze o={0.45} />
    {[
      [ISL[0] - 160, ISL[1] - 220, 'ar'],
      [ISL[0] + 160, ISL[1] - 220, 'uk'],
    ].map(([x, y, k], i) => (
      <g key={i} opacity={clamp((t - i * 12) / 14)}>
        <Flag x={x as number} y={(y as number) + 140} s={0.7} kind={k as 'ar' | 'uk'} t={t + i * 20} pole={220} />
      </g>
    ))}
    <g opacity={clamp((t - 24) / 14)}>
      <Glow id="mg" x={ISL[0]} y={ISL[1]} r={140} c={YEL} o={0.25} />
      <circle cx={ISL[0]} cy={ISL[1]} r={14} fill={YEL} stroke={INK} strokeWidth={5} />
    </g>
  </g>
);
// CHAIR el militar se va y deja una silla vacía
export const CHAIR: React.FC<SP> = ({t}) => {
  const out = smooth((t - 10) / 50);
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#8796A3" />
      <rect x={-600} y={1500} width={2280} height={1200} fill="#5E6C78" />
      {/* silla */}
      <g transform="translate(540 1500)">
        <rect x={-110} y={-420} width={220} height={260} rx={16} fill="#7A4E3A" stroke={INK} strokeWidth={9} />
        <rect x={-130} y={-170} width={260} height={50} rx={10} fill="#8A5A44" stroke={INK} strokeWidth={9} />
        <path d="M-110,-120 L-110,0 M110,-120 L110,0" stroke={INK} strokeWidth={16} strokeLinecap="round" />
      </g>
      <g opacity={1 - clamp((out - 0.8) / 0.2)}>
        <Guy x={540 + 900 * out} y={1540} s={1.2} j={J_MIL} hat="mil" t={t} seed={6} flip pose={pose({ll: [6 + 20 * Math.sin(t * 0.3), 0], rl: [6 - 20 * Math.sin(t * 0.3), 0]})} />
      </g>
    </g>
  );
};

export const SC: Record<string, React.FC<SP>> = {MAP0, TIME, SHIP1833, SPLIT, UN, TABLE, GEN, CROWD, CLOUD, MAPG, FACT, SHIPG, LAND, FLAGUP, SPLITW, LONDON, INV, TOWN, FLEET, CAL74, MEMO, CHAIR};
export const unused = {MALV_E, GEORG, SEA, WHITE, GreyShip, Haze};
