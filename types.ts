import { Assistant } from './assistants';

export type { Assistant };

export enum AppMode {
  HOME,
  CHAT,
  CALLS_HOME,
  VIDEO_CALL,
  VOICE_CALL,
  IMAGE_GEN,
  VIDEO_GEN,
  GAMES,
  CREATION_HUB,
}

export enum Game {
  NONE,
  TIC_TAC_TOE,
  GUESS_THE_NUMBER,
}

export type TicTacToeBoard = (string | null)[];

export enum ChatRole {
  USER = 'user',
  MODEL = 'model',
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface ChatMessage {
  role: ChatRole;
  text: string;
  sources?: GroundingSource[];
}
