// components/games/GamesWidget.tsx
import React, { useState, useCallback, useEffect } from 'react';
import HangmanGame from './HangmanGame';
import CrosswordGame from './CrosswordGame';
import { CourseId, GameType, GameScore } from '../../types/games';

// ─── Types ────────────────────────────────────────────────────────────────────

interface GamesWidgetProps {
  studentId: string;
  enrolledCourseId: CourseId;
  onScoreSaved?: (score: GameScore) => void;
}

// ─── Streak Component with localStorage ───────────────────────────────────────

const StreakDots: React.FC<{ streakDays: number }> = ({ streakDays }) => {
  const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 16 }}>
      {DAYS.map((day, i) => {
        const done = i < streakDays;
        const today = i === streakDays;
        return (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <div
              style={{
                width: 10, height: 10, borderRadius: '50%',
                background: done ? '#639922' : today ? '#378ADD' : 'var(--color-border-tertiary)',
              }}
            />
            <span style={{ fontSize: 9, color: 'var(--color-text-tertiary)' }}>{day}</span>
          </div>
        );
      })}
    </div>
  );
};

// ─── Streak Management ────────────────────────────────────────────────────────

const getStoredStreak = (studentId: string): number => {
  const key = `game-streak-${studentId}`;
  const lastPlayedKey = `last-played-${studentId}`;
  
  const stored = localStorage.getItem(key);
  const lastPlayed = localStorage.getItem(lastPlayedKey);
  const today = new Date().toISOString().split('T')[0];
  
  if (!lastPlayed) return 0;
  
  const lastDate = new Date(lastPlayed);
  const currentDate = new Date(today);
  const diffDays = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return parseInt(stored || '0');
  if (diffDays === 1) return parseInt(stored || '0') + 1;
  return 0; // Streak broken
};

const updateStreak = (studentId: string, playedToday: boolean) => {
  const key = `game-streak-${studentId}`;
  const lastPlayedKey = `last-played-${studentId}`;
  const today = new Date().toISOString().split('T')[0];
  const lastPlayed = localStorage.getItem(lastPlayedKey);
  
  if (!playedToday) return;
  
  if (lastPlayed === today) return; // Already updated today
  
  let newStreak = 1;
  if (lastPlayed) {
    const lastDate = new Date(lastPlayed);
    const currentDate = new Date(today);
    const diffDays = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      const currentStreak = parseInt(localStorage.getItem(key) || '0');
      newStreak = currentStreak + 1;
    }
  }
  
  localStorage.setItem(key, newStreak.toString());
  localStorage.setItem(lastPlayedKey, today);
};

// ─── Component ────────────────────────────────────────────────────────────────

const COURSE_LABELS: Record<CourseId, string> = {
  mern: 'MERN Stack Development',
  react: 'React Fundamentals',
  node: 'Node.js & Express',
  python: 'Python Development',
  devops: 'DevOps & Cloud',
};

const GamesWidget: React.FC<GamesWidgetProps> = ({ studentId, enrolledCourseId, onScoreSaved }) => {
  const [activeGame, setActiveGame] = useState<GameType>('hangman');
  const [streakDays, setStreakDays] = useState(0);
  const [gamesPlayedToday, setGamesPlayedToday] = useState<Set<GameType>>(new Set());

  // Load streak on mount
  useEffect(() => {
    const streak = getStoredStreak(studentId);
    setStreakDays(streak);
  }, [studentId]);

  const handleGamePlayed = useCallback((gameType: GameType) => {
    setGamesPlayedToday(prev => {
      const newSet = new Set(prev);
      if (!newSet.has(gameType)) {
        newSet.add(gameType);
        updateStreak(studentId, true);
        // Update streak display
        setStreakDays(getStoredStreak(studentId));
      }
      return newSet;
    });
  }, [studentId]);

  const handleHangmanEnd = useCallback((won: boolean, attempts: number) => {
    const score: GameScore = {
      userId: studentId,
      courseId: enrolledCourseId,
      gameType: 'hangman',
      date: new Date().toISOString().split('T')[0],
      won,
      attempts,
    };
    onScoreSaved?.(score);
    handleGamePlayed('hangman');
    console.info('[GamesWidget] Hangman score saved:', score);
  }, [studentId, enrolledCourseId, onScoreSaved, handleGamePlayed]);

  const handleCrosswordComplete = useCallback((completionPct: number) => {
    const score: GameScore = {
      userId: studentId,
      courseId: enrolledCourseId,
      gameType: 'crossword',
      date: new Date().toISOString().split('T')[0],
      won: completionPct === 100,
      completionPct,
    };
    onScoreSaved?.(score);
    handleGamePlayed('crossword');
    console.info('[GamesWidget] Crossword score saved:', score);
  }, [studentId, enrolledCourseId, onScoreSaved, handleGamePlayed]);

  const tabStyle = (game: GameType): React.CSSProperties => ({
    padding: '8px 18px',
    border: '0.5px solid',
    borderColor: activeGame === game ? 'var(--color-border-primary)' : 'var(--color-border-secondary)',
    borderRadius: 'var(--border-radius-md)',
    fontSize: 13, cursor: 'pointer',
    background: 'var(--color-background-primary)',
    color: activeGame === game ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
    fontWeight: activeGame === game ? 500 : 400,
  });

  return (
    <section aria-label="Daily learning games" style={{ maxWidth: 680 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 500, margin: 0, color: 'var(--color-text-primary)' }}>
            Daily Learning Games
          </h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 0 }}>
            {COURSE_LABELS[enrolledCourseId]}
          </p>
        </div>
        <span
          style={{
            marginLeft: 'auto',
            background: 'var(--color-background-info)',
            color: 'var(--color-text-info)',
            fontSize: 11, fontWeight: 500,
            padding: '3px 10px', borderRadius: 20,
          }}
        >
          Daily Challenge
        </span>
      </div>

      {/* Streak */}
      <p style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 6px' }}>
        Your streak
      </p>
      <StreakDots streakDays={streakDays} />

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button style={tabStyle('hangman')} onClick={() => setActiveGame('hangman')}>Hangman</button>
        <button style={tabStyle('crossword')} onClick={() => setActiveGame('crossword')}>Crossword</button>
      </div>

      {/* Game card */}
      <div
        style={{
          background: 'var(--color-background-primary)',
          border: '0.5px solid var(--color-border-tertiary)',
          borderRadius: 'var(--border-radius-lg)',
          padding: '1.25rem',
        }}
      >
        {activeGame === 'hangman' && (
          <>
            <p style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
              Guess the {COURSE_LABELS[enrolledCourseId]} term
            </p>
            <HangmanGame
              courseId={enrolledCourseId}
              onGameEnd={handleHangmanEnd}
            />
          </>
        )}
        {activeGame === 'crossword' && (
          <>
            <p style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
              MERN crossword — daily
            </p>
            <CrosswordGame
              courseId={enrolledCourseId}
              onComplete={handleCrosswordComplete}
            />
          </>
        )}
      </div>
    </section>
  );
};

export default GamesWidget;