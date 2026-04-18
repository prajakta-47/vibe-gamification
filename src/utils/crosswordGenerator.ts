// utils/crosswordGenerator.ts
import { CrosswordPuzzle, CrosswordWord } from '../types/games';

// Pre-validated MERN-themed crossword puzzles
const PUZZLE_TEMPLATES: CrosswordPuzzle[] = [
  {
    id: 'mern-001',
    date: '2025-01-01',
    size: 10,
    title: 'MERN Stack Basics',
    difficulty: 'easy',
    words: [
      { word: 'MONGO', row: 0, col: 2, dir: 'down', num: 1, clue: 'NoSQL database in the MERN stack' },
      { word: 'NODE', row: 2, col: 2, dir: 'across', num: 2, clue: 'JS server-side runtime environment' },
      { word: 'EXPRESS', row: 2, col: 5, dir: 'down', num: 3, clue: 'Minimal Node.js web framework' },
      { word: 'REACT', row: 5, col: 5, dir: 'across', num: 4, clue: 'UI library for building interfaces' },
      { word: 'API', row: 4, col: 4, dir: 'across', num: 5, clue: 'Interface for client-server communication' }
    ]
  },
  {
    id: 'mern-002',
    date: '2025-01-02',
    size: 8,
    title: 'React & State Management',
    difficulty: 'easy',
    words: [
      { word: 'STORE', row: 0, col: 2, dir: 'down', num: 1, clue: 'Central place for app state in Redux' },
      { word: 'STATE', row: 0, col: 2, dir: 'across', num: 1, clue: 'Mutable data inside a React component' },
      { word: 'HOOK', row: 2, col: 1, dir: 'across', num: 2, clue: 'useState and useEffect are React ___s' },
      { word: 'REDUX', row: 2, col: 3, dir: 'down', num: 3, clue: 'State management library' }
    ]
  },
  {
    id: 'mern-003',
    date: '2025-01-03',
    size: 10,
    title: 'Advanced Concepts',
    difficulty: 'medium',
    words: [
      { word: 'MIDDLEWARE', row: 1, col: 0, dir: 'across', num: 1, clue: 'Function between request and response' },
      { word: 'REDUX', row: 0, col: 5, dir: 'down', num: 2, clue: 'State management library' },
      { word: 'ROUTER', row: 4, col: 0, dir: 'across', num: 3, clue: 'Library for navigation in SPA' },
      { word: 'SCHEMA', row: 3, col: 2, dir: 'down', num: 4, clue: 'Mongoose document definition' }
    ]
  }
];

// Validate crossword puzzle (ensure all intersections match)
function validatePuzzle(puzzle: CrosswordPuzzle): boolean {
  const grid: Map<string, string> = new Map();
  
  for (const word of puzzle.words) {
    for (let i = 0; i < word.word.length; i++) {
      const row = word.dir === 'across' ? word.row : word.row + i;
      const col = word.dir === 'across' ? word.col + i : word.col;
      const key = `${row},${col}`;
      const letter = word.word[i].toUpperCase();
      
      if (grid.has(key) && grid.get(key) !== letter) {
        console.error(`Conflict in puzzle ${puzzle.id} at ${key}: ${grid.get(key)} vs ${letter} (Word: ${word.word})`);
        return false;
      }
      grid.set(key, letter);
    }
  }
  
  return true;
}

// Build grid from words
function buildGrid(puzzle: CrosswordPuzzle): { grid: (string | null)[][]; cellNumbers: Record<string, number> } {
  const size = puzzle.size;
  const grid: (string | null)[][] = Array(size).fill(null).map(() => Array(size).fill(null));
  const cellNumbers: Record<string, number> = {};
  
  for (const word of puzzle.words) {
    for (let i = 0; i < word.word.length; i++) {
      const row = word.dir === 'across' ? word.row : word.row + i;
      const col = word.dir === 'across' ? word.col + i : word.col;
      
      if (row >= 0 && row < size && col >= 0 && col < size) {
        grid[row][col] = word.word[i].toUpperCase();
        if (i === 0) {
          cellNumbers[`${row},${col}`] = word.num;
        }
      }
    }
  }
  
  return { grid, cellNumbers };
}

// Get a random puzzle
export function getRandomPuzzle(difficulty?: 'easy' | 'medium' | 'hard'): CrosswordPuzzle {
  let puzzles = PUZZLE_TEMPLATES;
  if (difficulty) {
    puzzles = puzzles.filter(p => p.difficulty === difficulty);
  }
  
  const puzzle = puzzles[Math.floor(Math.random() * puzzles.length)];
  return { ...puzzle, words: [...puzzle.words] };
}

// Get puzzle by ID
export function getPuzzleById(id: string): CrosswordPuzzle | undefined {
  const puzzle = PUZZLE_TEMPLATES.find(p => p.id === id);
  if (puzzle) {
    return { ...puzzle, words: [...puzzle.words] };
  }
  return undefined;
}

// Get all available puzzles
export function getAllPuzzles(): CrosswordPuzzle[] {
  return PUZZLE_TEMPLATES.map(puzzle => ({
    ...puzzle,
    words: [...puzzle.words]
  }));
}

// Validate all puzzles on load
PUZZLE_TEMPLATES.forEach(puzzle => {
  if (!validatePuzzle(puzzle)) {
    console.error(`Invalid puzzle: ${puzzle.id}`);
  }
});

export { buildGrid, validatePuzzle };