import React from 'react';
import {Composition} from 'remotion';
import {GPS} from './GPS';
import {FPS, H, TOTAL, W} from './story';

export const RemotionRoot: React.FC = () => (
  <Composition id="GPS" component={GPS} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
