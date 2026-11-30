export type ParticipantId = 'zoraida' | 'adrianj' | 'adrian' | 'ismer' | 'alexander' | string;

export interface UserPreferences {
  snack?: string;
  colorOrSize?: string;
  smileWish?: string;
}

export interface Participant {
  id: string;
  name: string;
  phone: string;
  pin: string;
  targetId: string | null;
  hasEntered: boolean;
  discovered: boolean;
  preferences?: UserPreferences;
  lastActiveAt?: string;
}

export type ClueCategory = 'wish' | 'mystery' | 'diversion';

export interface Clue {
  id: string;
  authorId: string; // kept private on server
  category: ClueCategory;
  icon: string;
  text: string;
  reactions?: Record<string, number>;
  createdAt: string;
}

export interface GameState {
  isDrawn: boolean;
  drawnAt: string | null;
  participants: Participant[];
  clues: Clue[];
}

export interface PublicParticipant {
  id: string;
  name: string;
  hasEntered: boolean;
  discovered: boolean;
  preferences?: UserPreferences;
}

export interface PublicClue {
  id: string;
  category: ClueCategory;
  icon: string;
  text: string;
  reactions?: Record<string, number>;
  createdAt: string;
}

export interface PublicGameState {
  isDrawn: boolean;
  drawnAt: string | null;
  participants: PublicParticipant[];
  clues: PublicClue[];
}
