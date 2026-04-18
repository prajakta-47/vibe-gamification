// types/games.ts
export type GameType = 'hangman' | 'crossword';

export type CourseId = 'mern' | 'react' | 'node' | 'python' | 'devops';

export interface Course {
  id: CourseId;
  name: string;
  color: string;
}

export interface HangmanWord {
  word: string;
  hint: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface CrosswordWord {
  word: string;
  clue: string;
  row: number;
  col: number;
  dir: 'across' | 'down';
  num: number;
}

export interface CrosswordPuzzle {
  id: string;
  date: string;
  size: number;
  words: CrosswordWord[];
  title?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface DailyChallenge {
  date: string;
  courseId: CourseId;
  hangmanWord: HangmanWord;
  crosswordPuzzle: CrosswordPuzzle;
  completedGames: GameType[];
}

export interface GameScore {
  userId: string;
  courseId: CourseId;
  gameType: GameType;
  date: string;
  won: boolean;
  attempts?: number;
  completionPct?: number;
  timeTakenSeconds?: number;
}

export interface StudentGameProgress {
  userId: string;
  streakDays: number;
  lastPlayedDate: string;
  totalWins: number;
  scoreHistory: GameScore[];
}

// New types for crossword game state
export interface CrosswordCell {
  row: number;
  col: number;
  letter: string | null;
  isBlack: boolean;
  number?: number;
}

export interface CrosswordGameState {
  puzzle: CrosswordPuzzle | null;
  grid: CrosswordCell[][];
  userInputs: string[][];
  activeRow: number | null;
  activeCol: number | null;
  activeWordId: string | null;
  completed: boolean;
  startTime: number | null;
  elapsedTime: number;
  filledCount: number;
  totalCount: number;
}