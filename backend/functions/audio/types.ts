import { AudioResponse } from '../../shared/types.js';

export interface AudioRequest {
  text: string;
  language: 'en' | 'hi';
}

export type GenerateAudioResponse = AudioResponse;
