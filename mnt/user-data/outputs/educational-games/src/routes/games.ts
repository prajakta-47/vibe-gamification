// routes/games.ts (Node.js + Express + TypeScript)
// Educational Games — Issue #545
// Drop into: src/routes/games.ts
// Register in your app.ts: app.use('/api/games', gamesRouter);

import { Router, Request, Response } from 'express';
import { CourseId, GameScore } from '../types/games';
// Adjust import path to match your project structure
// import { HANGMAN_WORDS, CROSSWORD_PUZZLES, getRandomWord, getDailyCrossword } from '../data/wordBank';

const router = Router();

// ─── Middleware: auth check (plug in your existing auth middleware here) ───────
// router.use(requireAuth);   // uncomment once integrated

// ─── GET /api/games/daily-challenge?courseId=mern ────────────────────────────
// Returns today's hangman word + crossword puzzle for the given course.
// In production: rotate crossword puzzles by date (modulo puzzle count or via DB).
router.get('/daily-challenge', (req: Request, res: Response) => {
  const courseId = (req.query.courseId as CourseId) ?? 'mern';
  const validCourses: CourseId[] = ['mern', 'react', 'node', 'python', 'devops'];

  if (!validCourses.includes(courseId)) {
    return res.status(400).json({ error: 'Invalid courseId' });
  }

  // TODO: replace mocks below with your real data helpers once wordBank.ts is integrated
  const todayISO = new Date().toISOString().split('T')[0];

  // Mock response — swap with: getRandomWord(courseId) and getDailyCrossword(courseId)
  res.json({
    date: todayISO,
    courseId,
    hangmanWord: {
      word: 'mongoose',
      hint: 'ODM library for MongoDB and Node.js',
      difficulty: 'medium',
    },
    crosswordPuzzle: {
      id: 'mern-cw-001',
      date: todayISO,
      size: 7,
      words: [
        { word: 'REACT',  row: 0, col: 1, dir: 'across', num: 1, clue: 'UI library for building interfaces' },
        { word: 'MONGO',  row: 0, col: 1, dir: 'down',   num: 1, clue: 'NoSQL database in the MERN stack'   },
        { word: 'API',    row: 2, col: 0, dir: 'across', num: 2, clue: 'Interface for client–server comms'  },
        { word: 'NODE',   row: 0, col: 5, dir: 'down',   num: 3, clue: 'JS server-side runtime'             },
        { word: 'PROPS',  row: 4, col: 1, dir: 'across', num: 4, clue: 'Read-only data in React'            },
        { word: 'SCHEMA', row: 1, col: 3, dir: 'down',   num: 5, clue: 'MongoDB document structure'        },
      ],
    },
    completedGames: [],
  });
});

// ─── POST /api/games/score ────────────────────────────────────────────────────
// Save a game result. Call this from the frontend onGameEnd / onComplete callbacks.
router.post('/score', async (req: Request, res: Response) => {
  const score: GameScore = req.body;

  // Basic validation
  if (!score.userId || !score.courseId || !score.gameType || !score.date) {
    return res.status(400).json({ error: 'Missing required score fields' });
  }

  try {
    // TODO: replace with your DB model, e.g.:
    // await GameScoreModel.create(score);
    // await StudentProgressModel.findOneAndUpdate(
    //   { userId: score.userId },
    //   { $inc: { totalWins: score.won ? 1 : 0 }, $push: { scoreHistory: score } },
    //   { upsert: true },
    // );

    console.info('[games/score] Score recorded:', score);
    res.status(201).json({ success: true, score });
  } catch (err) {
    console.error('[games/score] Error saving score:', err);
    res.status(500).json({ error: 'Failed to save score' });
  }
});

// ─── GET /api/games/progress/:userId ─────────────────────────────────────────
// Return the student's streak and history.
router.get('/progress/:userId', async (req: Request, res: Response) => {
  const { userId } = req.params;

  try {
    // TODO: replace with: await StudentProgressModel.findOne({ userId });
    res.json({
      userId,
      streakDays: 3,
      lastPlayedDate: new Date().toISOString().split('T')[0],
      totalWins: 12,
      scoreHistory: [],
    });
  } catch (err) {
    console.error('[games/progress] Error fetching progress:', err);
    res.status(500).json({ error: 'Failed to fetch progress' });
  }
});

export default router;
