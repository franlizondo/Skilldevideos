import React from 'react';
import {Composition} from 'remotion';
import {Enrique} from './Main';
import {FPS, H, TOTAL, W} from './story';

export const RemotionRoot: React.FC = () => (
  <Composition id="ENRIQUE" component={Enrique} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
