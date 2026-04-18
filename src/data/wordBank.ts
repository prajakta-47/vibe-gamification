// data/wordBank.ts
// Educational Games — Word Bank
// Add more courses by extending COURSE_WORD_BANKS

import { CourseId, HangmanWord, CrosswordPuzzle } from '../types/games';

// ─── HANGMAN WORD BANKS ───────────────────────────────────────────────────────

export const HANGMAN_WORDS: Record<CourseId, HangmanWord[]> = {
  mern: [
    { word: 'mongodb',    hint: 'NoSQL document database in MERN',              difficulty: 'easy'   },
    { word: 'express',    hint: 'Minimal Node.js web framework',                difficulty: 'easy'   },
    { word: 'react',      hint: 'UI component library by Meta',                 difficulty: 'easy'   },
    { word: 'nodejs',     hint: 'JavaScript runtime for the server',            difficulty: 'easy'   },
    { word: 'mongoose',   hint: 'ODM library for MongoDB and Node.js',          difficulty: 'medium' },
    { word: 'middleware', hint: 'Function sitting between request and response', difficulty: 'medium' },
    { word: 'schema',     hint: 'Structure definition for MongoDB documents',   difficulty: 'medium' },
    { word: 'component',  hint: 'Reusable building block in React',             difficulty: 'medium' },
    { word: 'useeffect',  hint: 'React Hook for side effects',                  difficulty: 'hard'   },
    { word: 'usestate',   hint: 'React Hook for local state',                   difficulty: 'hard'   },
    { word: 'router',     hint: 'Handles navigation in React apps',             difficulty: 'medium' },
    { word: 'promise',    hint: 'Async pattern before async/await',             difficulty: 'medium' },
    { word: 'props',      hint: 'Read-only data passed to React components',    difficulty: 'easy'   },
    { word: 'context',    hint: 'React API for sharing state without Redux',    difficulty: 'hard'   },
    { word: 'jwt',        hint: 'JSON Web Token — common auth pattern',         difficulty: 'hard'   },
    { word: 'cors',       hint: 'Cross-Origin Resource Sharing header policy',  difficulty: 'hard'   },
    { word: 'endpoint',   hint: 'Specific URL route exposed by a REST API',     difficulty: 'medium' },
    { word: 'aggregation',hint: 'MongoDB pipeline for data transformation',     difficulty: 'hard'   },
    { word: 'populate',   hint: 'Mongoose method to join referenced documents', difficulty: 'hard'   },
    { word: 'virtual',    hint: 'Mongoose computed field not stored in DB',     difficulty: 'hard'   },
  ],
  react: [
    { word: 'jsx',        hint: 'HTML-like syntax used in React files',         difficulty: 'easy'   },
    { word: 'usememo',    hint: 'Hook that memoizes expensive computations',    difficulty: 'hard'   },
    { word: 'suspense',   hint: 'React component for lazy-loading',             difficulty: 'hard'   },
    { word: 'reducer',    hint: 'Function managing state transitions',          difficulty: 'medium' },
    { word: 'lifecycle',  hint: 'Phases a React component goes through',        difficulty: 'medium' },
    { word: 'portals',    hint: 'Renders children outside the parent DOM node', difficulty: 'hard'   },
  ],
  node: [
    { word: 'eventloop',  hint: 'Core concurrency mechanism in Node.js',        difficulty: 'hard'   },
    { word: 'stream',     hint: 'Reading/writing data chunk by chunk',          difficulty: 'medium' },
    { word: 'cluster',    hint: 'Node.js module for multi-process apps',        difficulty: 'hard'   },
    { word: 'buffer',     hint: 'Temporary storage for binary data in Node',    difficulty: 'medium' },
    { word: 'npm',        hint: 'Node Package Manager',                         difficulty: 'easy'   },
  ],
  python: [
    { word: 'generator',  hint: 'Function using yield instead of return',       difficulty: 'medium' },
    { word: 'decorator',  hint: 'Wraps a function to extend its behavior',      difficulty: 'hard'   },
    { word: 'flask',      hint: 'Lightweight Python web framework',             difficulty: 'easy'   },
    { word: 'django',     hint: 'Batteries-included Python framework',          difficulty: 'easy'   },
  ],
  devops: [
    { word: 'docker',     hint: 'Containerisation platform',                    difficulty: 'easy'   },
    { word: 'kubernetes', hint: 'Container orchestration system',               difficulty: 'hard'   },
    { word: 'pipeline',   hint: 'Automated series of CI/CD steps',              difficulty: 'medium' },
    { word: 'nginx',      hint: 'Popular reverse proxy and web server',         difficulty: 'medium' },
  ],
};

// ─── CROSSWORD PUZZLES ────────────────────────────────────────────────────────
// Each puzzle has a date — the backend can serve today's puzzle via /api/games/daily-crossword?courseId=mern
// Add more puzzles and rotate them by date in the API layer.

export const CROSSWORD_PUZZLES: Record<CourseId, CrosswordPuzzle[]> = {
  mern: [
    {
      id: 'mern-cw-001',
      date: '2025-01-01', // assigned by backend rotation, not hard-coded in prod
      size: 7,
      words: [
        { word: 'REACT',  row: 0, col: 1, dir: 'across', num: 1, clue: 'UI library for building interfaces'         },
        { word: 'MONGO',  row: 0, col: 1, dir: 'down',   num: 1, clue: 'NoSQL database in the MERN stack'           },
        { word: 'API',    row: 2, col: 0, dir: 'across', num: 2, clue: 'Interface for client–server communication'  },
        { word: 'NODE',   row: 0, col: 5, dir: 'down',   num: 3, clue: 'JS server-side runtime environment'        },
        { word: 'PROPS',  row: 4, col: 1, dir: 'across', num: 4, clue: 'Read-only data passed to components'       },
        { word: 'SCHEMA', row: 1, col: 3, dir: 'down',   num: 5, clue: 'MongoDB document structure definition'     },
      ],
    },
    {
      id: 'mern-cw-002',
      date: '2025-01-02',
      size: 7,
      words: [
        { word: 'STATE',  row: 0, col: 1, dir: 'across', num: 1, clue: 'Mutable data inside a React component'     },
        { word: 'STORE',  row: 0, col: 1, dir: 'down',   num: 1, clue: 'Central place for app state (Redux)'       },
        { word: 'HOOK',   row: 2, col: 0, dir: 'across', num: 2, clue: 'useState, useEffect are React ___s'        },
        { word: 'ROUTE',  row: 0, col: 5, dir: 'down',   num: 3, clue: 'URL path mapping in Express'               },
        { word: 'QUERY',  row: 4, col: 1, dir: 'across', num: 4, clue: 'Request sent to a database'                },
        { word: 'TOKEN',  row: 1, col: 3, dir: 'down',   num: 5, clue: 'JWT is a type of auth ___'                 },
      ],
    },
  ],
  react: [],
  node:   [],
  python: [],
  devops: [],
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────

/** Pick a random hangman word for a course, optionally filtering by difficulty */
export function getRandomWord(
  courseId: CourseId,
  difficulty?: HangmanWord['difficulty'],
): HangmanWord {
  const bank = HANGMAN_WORDS[courseId] ?? HANGMAN_WORDS.mern;
  const filtered = difficulty ? bank.filter(w => w.difficulty === difficulty) : bank;
  const pool = filtered.length > 0 ? filtered : bank;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Get today's crossword for a course (falls back to first puzzle if no date match) */
export function getDailyCrossword(courseId: CourseId): CrosswordPuzzle | null {
  const puzzles = CROSSWORD_PUZZLES[courseId];
  if (!puzzles || puzzles.length === 0) return null;
  const today = new Date().toISOString().split('T')[0];
  return puzzles.find(p => p.date === today) ?? puzzles[0];
}
