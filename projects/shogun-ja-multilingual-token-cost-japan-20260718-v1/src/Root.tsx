import React from 'react';
import {Composition} from 'remotion';
import timing from './timing-data.json';
import {fps} from './content';
import {ShogunVideo} from './ShogunVideo';
import {ShogunThumbnail} from './ShogunThumbnail';
import './styles.css';

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="ShogunJa"
        component={ShogunVideo}
        durationInFrames={timing.durationFrames}
        fps={fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="ShogunThumbnail"
        component={ShogunThumbnail}
        durationInFrames={1}
        fps={fps}
        width={1280}
        height={720}
      />
    </>
  );
};
