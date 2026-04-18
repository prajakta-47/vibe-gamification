// types/games.ts
// Educational Games Feature — Issue #545
// Drop this into your src/types/ folder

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
  date: string; // ISO date string — used for "daily" puzzle
  size: number;
  words: CrosswordWord[];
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
  attempts?: number;         // Hangman: wrong guesses used
  completionPct?: number;    // Crossword: % of cells correct
  timeTakenSeconds?: number;
}

export interface StudentGameProgress {
  userId: string;
  streakDays: number;
  lastPlayedDate: string;
  totalWins: number;
  scoreHistory: GameScore[];
}
