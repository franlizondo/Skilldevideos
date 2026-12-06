import React from 'react';
import {Composition} from 'remotion';
import {Robo} from './Main';
import {FPS, H, TOTAL, W} from './story';

export const RemotionRoot: React.FC = () => (
  <Composition id="ROBO" component={Robo} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
