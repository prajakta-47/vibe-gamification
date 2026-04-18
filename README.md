# Educational Games — Issue #545

Interactive educational games (Hangman & Crossword) embedded in the student dashboard, tailored to their enrolled course (e.g. MERN).

---

## Files in this PR

```
src/
├── types/
│   └── games.ts              ← All TypeScript interfaces
├── data/
│   └── wordBank.ts           ← Word banks + crossword puzzles per course
├── components/games/
│   ├── GamesWidget.tsx       ← Top-level embed component (use this in the dashboard)
│   ├── HangmanGame.tsx       ← Hangman game component
│   └── CrosswordGame.tsx     ← Crossword game component
└── routes/
    └── games.ts              ← Express API routes
```

---

## How to embed in the student dashboard

```tsx
import GamesWidget from './components/games/GamesWidget';

// Inside your StudentDashboard component:
<GamesWidget
  studentId={currentUser.id}
  enrolledCourseId="mern"         // from the student's enrolled courses
  onScoreSaved={(score) => {
    fetch('/api/games/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(score),
    });
  }}
/>
```

---

## Backend setup

Register the router in `app.ts` / `server.ts`:

```ts
import gamesRouter from './routes/games';
app.use('/api/games', gamesRouter);
```

### API endpoints

| Method | Path                           | Description                          |
|--------|--------------------------------|--------------------------------------|
| GET    | `/api/games/daily-challenge`   | Today's hangman word + crossword     |
| POST   | `/api/games/score`             | Save a game result                   |
| GET    | `/api/games/progress/:userId`  | Get student's streak & history       |

Query params for GET daily-challenge: `?courseId=mern`

---

## Adding more courses / words

Open `src/data/wordBank.ts` and add entries to `HANGMAN_WORDS` and `CROSSWORD_PUZZLES`:

```ts
python: [
  { word: 'generator', hint: 'Function using yield instead of return', difficulty: 'medium' },
  ...
],
```

For crosswords, place words carefully — cells must overlap correctly (shared letters at intersections). Validate with the grid builder before committing.

---

## Supported courses

| courseId | Label                   |
|----------|-------------------------|
| `mern`   | MERN Stack Development  |
| `react`  | React Fundamentals      |
| `node`   | Node.js & Express       |
| `python` | Python Development      |
| `devops` | DevOps & Cloud          |

---

## Features

- Hangman game with SVG gallows, keyboard support, hint display
- Crossword with click-to-select, auto-advance cursor, progress bar
- Course-aware: word banks are scoped per course
- Daily challenge rotation (by date)
- Score saving via callback (plug into any API)
- 7-day streak display
- Fully typed with TypeScript
- Accessible (ARIA labels, keyboard navigation)
- Works with your existing CSS variable theme (light + dark mode)

---

## TODO for team integration

- [ ] Wire `onScoreSaved` to your real API call
- [ ] Replace mock data in `routes/games.ts` with real DB models
- [ ] Fetch `streakDays` from `GET /api/games/progress/:userId` in `GamesWidget.tsx`
- [ ] Add more crossword puzzles to `wordBank.ts` (currently 2 for MERN)
- [ ] Hook up course enrollment: pass `enrolledCourseId` from the student's profile
