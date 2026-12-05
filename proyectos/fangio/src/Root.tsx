import React from 'react';
import {Composition} from 'remotion';
import {Fangio} from './Main';
import {FPS, H, TOTAL, W} from './story';

export const RemotionRoot: React.FC = () => (
  <Composition id="FANGIO" component={Fangio} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
