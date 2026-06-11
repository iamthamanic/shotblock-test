import { loadFont as loadNoto } from '@remotion/google-fonts/NotoSansSC';
import { loadFont as loadMono } from '@remotion/google-fonts/IBMPlexMono';

const noto = loadNoto('normal', { weights: ['400', '700', '900'] });
const mono = loadMono('normal', { weights: ['400', '600'] });

export const FONT_ZH = noto.fontFamily;
export const FONT_MONO = mono.fontFamily;

export const C = {
  bg: '#0a0b10',
  bgPanel: '#101117',
  ink: '#e8e4d8',
  inkDim: '#8b93a3',
  accent: '#e8b04b',
  blue: '#5aa7d9',
  line: '#262b36',
};
