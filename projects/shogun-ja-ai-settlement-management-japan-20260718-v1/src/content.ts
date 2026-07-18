import data from './content-data.json';

export const fps = 30;
export type Scene = {
  id: string;
  title: string;
  kicker: string;
  narration: string;
  subtitles: string[];
  cards: string[];
  copy: string;
  bg: 'bg-01.png' | 'bg-02.png' | 'bg-03.png';
  mode: 'opening' | 'workflow' | 'agent' | 'coding' | 'problem' | 'routing' | 'solution' | 'closing';
};
export const scenes = data.scenes as Scene[];
export const metadata = data.metadata;

