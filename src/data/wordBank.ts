// data/wordBank.ts
import { CourseId, HangmanWord, CrosswordPuzzle } from '../types/games';
import { getRandomPuzzle, getAllPuzzles, getPuzzleById } from '../utils/crosswordGenerator';

// ─── HANGMAN WORD BANKS ───────────────────────────────────────────────────────

export const HANGMAN_WORDS: Record<CourseId, HangmanWord[]> = {
  mern: [
    { word: 'REACT', hint: 'UI library for building interfaces', difficulty: 'easy' },
    { word: 'MONGO', hint: 'NoSQL database in the MERN stack', difficulty: 'easy' },
    { word: 'EXPRESS', hint: 'Minimal Node.js web framework', difficulty: 'easy' },
    { word: 'NODE', hint: 'JS server-side runtime environment', difficulty: 'easy' },
    { word: 'API', hint: 'Interface for client-server communication', difficulty: 'easy' },
    { word: 'PROPS', hint: 'Read-only data passed to components', difficulty: 'medium' },
    { word: 'SCHEMA', hint: 'MongoDB document structure definition', difficulty: 'medium' },
    { word: 'STATE', hint: 'Mutable data inside a React component', difficulty: 'medium' },
    { word: 'STORE', hint: 'Central place for app state (Redux)', difficulty: 'medium' },
    { word: 'HOOK', hint: 'useState, useEffect are React ___s', difficulty: 'medium' },
    { word: 'ROUTE', hint: 'URL path mapping in Express', difficulty: 'medium' },
    { word: 'QUERY', hint: 'Request sent to a database', difficulty: 'medium' },
    { word: 'TOKEN', hint: 'JWT is a type of auth ___', difficulty: 'hard' },
    { word: 'MIDDLEWARE', hint: 'Function between request and response', difficulty: 'hard' },
    { word: 'CONTEXT', hint: 'React API for sharing state without Redux', difficulty: 'hard' },
    { word: 'MONGODB', hint: 'Full name of the NoSQL database', difficulty: 'hard' },
    { word: 'JWT', hint: 'JSON Web Token for authentication', difficulty: 'hard' },
    { word: 'AXIOS', hint: 'Popular HTTP client for API calls', difficulty: 'hard' }
  ],
  react: [],
  node: [],
  python: [],
  devops: []
};

// ─── CROSSWORD PUZZLES (Using the generator) ───────────────────────────────────

// Get a random crossword puzzle
export function getRandomCrossword(courseId: CourseId, difficulty?: 'easy' | 'medium' | 'hard'): CrosswordPuzzle | null {
  if (courseId !== 'mern') return null;
  return getRandomPuzzle(difficulty);
}

// Get daily crossword (rotates based on date)
export function getDailyCrossword(courseId: CourseId): CrosswordPuzzle | null {
  if (courseId !== 'mern') return null;
  
  const puzzles = getAllPuzzles();
  if (puzzles.length === 0) return null;
  
  // Use date to determine which puzzle to show
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  const puzzleIndex = dayOfYear % puzzles.length;
  
  return puzzles[puzzleIndex];
}

// Get puzzle by ID
export function getCrosswordById(id: string): CrosswordPuzzle | null {
  return getPuzzleById(id) || null;
}

// ─── HANGMAN HELPERS ──────────────────────────────────────────────────────────

export function getRandomWord(
  courseId: CourseId,
  difficulty?: HangmanWord['difficulty']
): HangmanWord {
  const bank = HANGMAN_WORDS[courseId] ?? HANGMAN_WORDS.mern;
  const filtered = difficulty ? bank.filter(w => w.difficulty === difficulty) : bank;
  const pool = filtered.length > 0 ? filtered : bank;
  return { ...pool[Math.floor(Math.random() * pool.length)] };
}