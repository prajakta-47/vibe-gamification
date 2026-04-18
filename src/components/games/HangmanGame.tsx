// components/games/HangmanGame.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { HangmanWord, CourseId } from '../../types/games';
import { getRandomWord } from '../../data/wordBank';

// ─── Types ────────────────────────────────────────────────────────────────────

interface HangmanGameProps {
  courseId: CourseId;
  difficulty?: HangmanWord['difficulty'];
  onGameEnd?: (won: boolean, wrongGuesses: number) => void;
}

interface HangmanState {
  word: string;
  hint: string;
  guessed: Set<string>;
  wrongCount: number;
  done: boolean;
  won: boolean;
}

const MAX_WRONG = 6;

// ─── Gallows SVG stages ───────────────────────────────────────────────────────

const GallowsSVG: React.FC<{ wrongCount: number }> = ({ wrongCount }) => (
  <svg viewBox="0 0 120 130" width={120} height={130} aria-label={`Hangman: ${wrongCount} wrong guesses`}>
    {/* Gallows structure */}
    <line x1="10" y1="120" x2="110" y2="120" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <line x1="30"  y1="120" x2="30"  y2="10"  stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <line x1="30"  y1="10"  x2="70"  y2="10"  stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    <line x1="70"  y1="10"  x2="70"  y2="25"  stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    {/* Head */}
    {wrongCount >= 1 && <circle cx="70" cy="35" r="10" stroke="currentColor" strokeWidth="2" fill="none" />}
    {/* Body */}
    {wrongCount >= 2 && <line x1="70" y1="45" x2="70" y2="80" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    {/* Left arm */}
    {wrongCount >= 3 && <line x1="70" y1="55" x2="50" y2="70" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    {/* Right arm */}
    {wrongCount >= 4 && <line x1="70" y1="55" x2="90" y2="70" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    {/* Left leg */}
    {wrongCount >= 5 && <line x1="70" y1="80" x2="50" y2="105" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    {/* Right leg */}
    {wrongCount >= 6 && <line x1="70" y1="80" x2="90" y2="105" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
  </svg>
);

// ─── Component ────────────────────────────────────────────────────────────────

const HangmanGame: React.FC<HangmanGameProps> = ({ courseId, difficulty, onGameEnd }) => {
  const [state, setState] = useState<HangmanState>(() => {
    const w = getRandomWord(courseId, difficulty);
    return { 
      word: w.word.toUpperCase(), 
      hint: w.hint, 
      guessed: new Set<string>(), 
      wrongCount: 0, 
      done: false, 
      won: false 
    };
  });

  const newGame = useCallback(() => {
    const w = getRandomWord(courseId, difficulty);
    setState({ 
      word: w.word.toUpperCase(), 
      hint: w.hint, 
      guessed: new Set<string>(), 
      wrongCount: 0, 
      done: false, 
      won: false 
    });
  }, [courseId, difficulty]);

  const guessLetter = useCallback((letter: string) => {
    setState(prev => {
      if (prev.done || prev.guessed.has(letter)) return prev;
      const guessed = new Set(prev.guessed);
      guessed.add(letter);
      const wrongCount = prev.word.includes(letter) ? prev.wrongCount : prev.wrongCount + 1;
      const won = prev.word.split('').every(c => guessed.has(c));
      const done = won || wrongCount >= MAX_WRONG;
      return { ...prev, guessed, wrongCount, won, done };
    });
  }, []);

  // Keyboard support
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (/^[a-z]$/.test(key)) {
        e.preventDefault();
        guessLetter(key.toUpperCase());
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [guessLetter]);

  // Notify parent when game ends
  useEffect(() => {
    if (state.done) {
      onGameEnd?.(state.won, state.wrongCount);
    }
  }, [state.done, state.won, state.wrongCount, onGameEnd]);

  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  return (
    <div className="hangman-game" role="main" aria-label="Hangman game">
      {/* Gallows */}
      <div className="hangman-gallows" style={{ textAlign: 'center', color: 'var(--color-text-secondary)', marginBottom: 8 }}>
        <GallowsSVG wrongCount={state.wrongCount} />
        <p style={{ fontSize: 12, marginTop: 4 }}>
          {MAX_WRONG - state.wrongCount} chances left
        </p>
      </div>

      {/* Hint */}
      <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', textAlign: 'center', fontStyle: 'italic', marginBottom: 12 }}>
        Hint: {state.hint}
      </p>

      {/* Word display */}
      <div
        style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 20 }}
        aria-label={`Word: ${state.word.split('').map(c => (state.guessed.has(c) ? c : '_')).join(' ')}`}
      >
        {state.word.split('').map((char, i) => (
          <div
            key={i}
            style={{
              width: 32, height: 40,
              borderBottom: '2px solid var(--color-text-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, fontWeight: 500, textTransform: 'uppercase',
              color: state.won && !state.guessed.has(char) ? 'var(--color-text-success)' : 'var(--color-text-primary)',
            }}
          >
            {state.guessed.has(char) || state.done ? char : ''}
          </div>
        ))}
      </div>

      {/* Letter buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginBottom: 16 }}>
        {ALPHABET.map(letter => {
          const guessed = state.guessed.has(letter);
          const correct = guessed && state.word.includes(letter);
          const wrong = guessed && !state.word.includes(letter);
          return (
            <button
              key={letter}
              disabled={guessed || state.done}
              onClick={() => guessLetter(letter)}
              aria-label={`Guess letter ${letter}`}
              style={{
                width: 34, height: 34,
                border: '0.5px solid',
                borderColor: correct ? 'var(--color-border-success)' : wrong ? 'var(--color-border-danger)' : 'var(--color-border-secondary)',
                borderRadius: 'var(--border-radius-md)',
                fontSize: 13, fontWeight: 500, cursor: guessed || state.done ? 'default' : 'pointer',
                background: correct ? 'var(--color-background-success)' : wrong ? 'var(--color-background-danger)' : 'var(--color-background-primary)',
                color: correct ? 'var(--color-text-success)' : wrong ? 'var(--color-text-danger)' : 'var(--color-text-primary)',
                opacity: guessed ? 0.5 : 1,
                textTransform: 'uppercase',
              }}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {/* Result banner */}
      {state.done && (
        <div
          style={{
            padding: '10px 16px',
            borderRadius: 'var(--border-radius-md)',
            textAlign: 'center',
            fontSize: 14, fontWeight: 500,
            background: state.won ? 'var(--color-background-success)' : 'var(--color-background-danger)',
            color: state.won ? 'var(--color-text-success)' : 'var(--color-text-danger)',
            marginBottom: 12,
          }}
          role="alert"
        >
          {state.won
            ? `Correct! The word was "${state.word}" 🎉`
            : `Game over. The word was "${state.word}"`}
        </div>
      )}

      {/* New game button */}
      <div style={{ textAlign: 'center' }}>
        <button
          onClick={newGame}
          style={{
            padding: '8px 20px',
            border: '0.5px solid var(--color-border-secondary)',
            borderRadius: 'var(--border-radius-md)',
            fontSize: 13, cursor: 'pointer',
            background: 'var(--color-background-primary)',
            color: 'var(--color-text-primary)',
          }}
        >
          New word
        </button>
      </div>
    </div>
  );
};

export default HangmanGame;