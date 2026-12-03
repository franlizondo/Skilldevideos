import React from 'react';
import {Composition} from 'remotion';
import {Dedos} from './Main';
import {FPS, H, TOTAL, W} from './story';

export const RemotionRoot: React.FC = () => (
  <Composition id="DEDOS" component={Dedos} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
