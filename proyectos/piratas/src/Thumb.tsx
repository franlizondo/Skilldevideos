// Miniatura del short de piratas (1080x1920): el presentador con sombrero pirata en el puerto y el título.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {SC} from './scenes';
import {wf} from './story';

const T: React.FC<{y: number; size: number; c: string; children: string; rot?: number}> = ({y, size, c, children, rot = -3}) => (
  <g transform={`translate(540 ${y}) rotate(${rot})`}>
    <text x={10} y={14} textAnchor="middle" fontFamily="Club" fontSize={size} fill="#111" stroke="#111" strokeWidth={size * 0.22} strokeLinejoin="round" opacity={0.55}>
      {children}
    </text>
    <text x={0} y={0} textAnchor="middle" fontFamily="Club" fontSize={size} fill={c} stroke="#111" strokeWidth={size * 0.2} strokeLinejoin="round" paintOrder="stroke">
      {children}
    </text>
  </g>
);

export const Thumb: React.FC = () => {
  const [handle] = useState(() => delayRender('fuente'));
  useEffect(() => {
    const ff = new FontFace('Club', `url(${staticFile('montserrat-900.woff2')})`, {weight: '400'});
    ff.load().then((x) => {
      (document.fonts as unknown as {add: (f: FontFace) => void}).add(x);
      continueRender(handle);
    });
  }, [handle]);
  const Hook = SC.HOOK;
  const g = wf(30);
  const z = 1.18;
  const cx = 470;
  const cy = 1180;
  return (
    <AbsoluteFill style={{backgroundColor: '#111', overflow: 'hidden'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>
          <Hook t={g} g={g} />
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)'}} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', fontFamily: 'Club'}}>
        <T y={300} size={120} c="#FFFFFF">¿Y SI MAÑANA</T>
        <T y={460} size={150} c="#FFD21F">TE HACÉS</T>
        <T y={640} size={170} c="#FFD21F">PIRATA?</T>
        <g transform="translate(540 1780) rotate(2)">
          <rect x={-470} y={-80} width={940} height={130} rx={26} fill="#111" />
          <rect x={-458} y={-68} width={916} height={106} rx={20} fill="none" stroke="#FFD21F" strokeWidth={6} />
          <text x={0} y={10} textAnchor="middle" fontFamily="Club" fontSize={62} fill="#FFD21F">
            EL CLUB DEL DATO
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
