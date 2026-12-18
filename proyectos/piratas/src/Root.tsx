import React from 'react';
import {Composition} from 'remotion';
import {Datos} from './Main';
import {Thumb} from './Thumb';
import {FPS, H, TOTAL, W} from './story';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="PIRATAS" component={Datos} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="MINIATURA" component={Thumb} durationInFrames={1} fps={FPS} width={W} height={H} />
  </>
);
