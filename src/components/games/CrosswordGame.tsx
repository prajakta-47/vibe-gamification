// components/games/CrosswordGame.tsx
// Educational Games — Issue #545
// Drop into: src/components/games/CrosswordGame.tsx

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { CrosswordPuzzle, CrosswordWord, CourseId } from '../../types/games';
import { getDailyCrossword } from '../../data/wordBank';

// ─── Types ────────────────────────────────────────────────────────────────────

interface CrosswordGameProps {
  courseId: CourseId;
  puzzle?: CrosswordPuzzle; // Pass explicitly, or component will load daily puzzle
  onComplete?: (completionPct: number) => void;
}

interface CWState {
  puzzle: CrosswordPuzzle;
  grid: (string | null)[][];       // null = black cell, string = answer letter
  entered: string[][];             // what the user has typed
  activeWordIdx: number | null;
  activeCell: { r: number; c: number } | null;
  cellNums: Record<string, number>;
  done: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildGrid(puzzle: CrosswordPuzzle): {
  grid: (string | null)[][];
  cellNums: Record<string, number>;
} {
  const grid: (string | null)[][] = Array.from({ length: puzzle.size }, () =>
    Array(puzzle.size).fill(null),
  );
  const cellNums: Record<string, number> = {};

  puzzle.words.forEach(w => {
    for (let i = 0; i < w.word.length; i++) {
      const r = w.dir === 'across' ? w.row : w.row + i;
      const c = w.dir === 'across' ? w.col + i : w.col;
      grid[r][c] = w.word[i].toUpperCase();
      if (i === 0) cellNums[`${r},${c}`] = w.num;
    }
  });

  return { grid, cellNums };
}

function getCellsForWord(w: CrosswordWord): Array<{ r: number; c: number }> {
  return Array.from({ length: w.word.length }, (_, i) => ({
    r: w.dir === 'across' ? w.row : w.row + i,
    c: w.dir === 'across' ? w.col + i : w.col,
  }));
}

function calcProgress(grid: (string | null)[][], entered: string[][]): { correct: number; total: number } {
  let correct = 0, total = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] !== null) {
        total++;
        if (entered[r][c] === grid[r][c]) correct++;
      }
    }
  }
  return { correct, total };
}

// ─── Component ────────────────────────────────────────────────────────────────

const CrosswordGame: React.FC<CrosswordGameProps> = ({ courseId, puzzle: propPuzzle, onComplete }) => {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const buildState = useCallback((puzzle: CrosswordPuzzle): CWState => {
    const { grid, cellNums } = buildGrid(puzzle);
    const entered: string[][] = Array.from({ length: puzzle.size }, () => Array(puzzle.size).fill(''));
    return { puzzle, grid, entered, activeWordIdx: null, activeCell: null, cellNums, done: false };
  }, []);

  const [state, setState] = useState<CWState>(() => {
    const p = propPuzzle ?? getDailyCrossword(courseId);
    if (!p) throw new Error(`No crossword puzzle found for course: ${courseId}`);
    return buildState(p);
  });

  const reset = useCallback(() => {
    const p = propPuzzle ?? getDailyCrossword(courseId);
    if (!p) return;
    setState(buildState(p));
  }, [propPuzzle, courseId, buildState]);

  // Focused input helper
  const focusCell = (r: number, c: number) => {
    setTimeout(() => inputRefs.current[`${r},${c}`]?.focus(), 0);
  };

  const selectWord = (wordIdx: number, startCell?: { r: number; c: number }) => {
    setState(prev => ({
      ...prev,
      activeWordIdx: wordIdx,
      activeCell: startCell ?? getCellsForWord(prev.puzzle.words[wordIdx])[0],
    }));
  };

  const handleCellClick = (r: number, c: number) => {
    if (state.grid[r][c] === null) return;

    // If clicking the already-active cell, toggle direction
    const sameCell = state.activeCell?.r === r && state.activeCell?.c === c;
    let wordIdx = state.activeWordIdx;

    if (sameCell && wordIdx !== null) {
      // Try to find a word in the other direction through this cell
      const currentDir = state.puzzle.words[wordIdx].dir;
      const otherDir = currentDir === 'across' ? 'down' : 'across';
      const alt = state.puzzle.words.findIndex(
        w => w.dir === otherDir && getCellsForWord(w).some(cell => cell.r === r && cell.c === c),
      );
      if (alt >= 0) wordIdx = alt;
    } else {
      const match = state.puzzle.words.findIndex(w =>
        getCellsForWord(w).some(cell => cell.r === r && cell.c === c),
      );
      if (match >= 0) wordIdx = match;
    }

    setState(prev => ({ ...prev, activeCell: { r, c }, activeWordIdx: wordIdx }));
    focusCell(r, c);
  };

  const handleInput = (r: number, c: number, value: string) => {
    const letter = value.toUpperCase().slice(-1);

    setState(prev => {
      const entered = prev.entered.map(row => [...row]);
      entered[r][c] = letter;

      // Advance cursor along active word
      let nextCell = prev.activeCell;
      if (letter && prev.activeWordIdx !== null) {
        const word = prev.puzzle.words[prev.activeWordIdx];
        const cells = getCellsForWord(word);
        const idx = cells.findIndex(cell => cell.r === r && cell.c === c);
        if (idx >= 0 && idx < cells.length - 1) {
          nextCell = cells[idx + 1];
        }
      }

      const { correct, total } = calcProgress(prev.grid, entered);
      const done = correct === total && total > 0;
      return { ...prev, entered, activeCell: nextCell, done };
    });

    if (letter) {
      const word = state.activeWordIdx !== null ? state.puzzle.words[state.activeWordIdx] : null;
      if (word) {
        const cells = getCellsForWord(word);
        const idx = cells.findIndex(cell => cell.r === r && cell.c === c);
        if (idx >= 0 && idx < cells.length - 1) {
          focusCell(cells[idx + 1].r, cells[idx + 1].c);
        }
      }
    }
  };

  const handleKeyDown = (r: number, c: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace') {
      setState(prev => {
        if (prev.entered[r][c]) {
          const entered = prev.entered.map(row => [...row]);
          entered[r][c] = '';
          return { ...prev, entered };
        }
        // Move back
        if (prev.activeWordIdx !== null) {
          const word = prev.puzzle.words[prev.activeWordIdx];
          const cells = getCellsForWord(word);
          const idx = cells.findIndex(cell => cell.r === r && cell.c === c);
          if (idx > 0) {
            const prevCell = cells[idx - 1];
            focusCell(prevCell.r, prevCell.c);
            return { ...prev, activeCell: prevCell };
          }
        }
        return prev;
      });
    }
  };

  // Notify parent on completion
  const { correct, total } = calcProgress(state.grid, state.entered);
  useEffect(() => {
    if (state.done) onComplete?.(total > 0 ? Math.round((correct / total) * 100) : 0);
  }, [state.done, correct, total, onComplete]);

  const highlightSet = new Set<string>();
  if (state.activeWordIdx !== null) {
    getCellsForWord(state.puzzle.words[state.activeWordIdx]).forEach(cell =>
      highlightSet.add(`${cell.r},${cell.c}`),
    );
  }

  const progressPct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const acrossWords = state.puzzle.words.filter(w => w.dir === 'across');
  const downWords   = state.puzzle.words.filter(w => w.dir === 'down');

  return (
    <div className="crossword-game">
      {/* Progress bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
          {correct}/{total} letters correct
        </span>
        <button
          onClick={reset}
          style={{
            padding: '4px 12px', fontSize: 12,
            border: '0.5px solid var(--color-border-secondary)',
            borderRadius: 'var(--border-radius-md)',
            cursor: 'pointer', background: 'var(--color-background-primary)',
            color: 'var(--color-text-primary)',
          }}
        >
          Reset
        </button>
      </div>
      <div style={{ height: 6, background: 'var(--color-border-tertiary)', borderRadius: 3, overflow: 'hidden', marginBottom: 16 }}>
        <div style={{ height: '100%', width: `${progressPct}%`, background: '#378ADD', borderRadius: 3, transition: 'width 0.3s' }} />
      </div>

      {/* Grid */}
      <div style={{ overflowX: 'auto', marginBottom: 16 }}>
        <div
          style={{
            display: 'inline-grid',
            gridTemplateColumns: `repeat(${state.puzzle.size}, 34px)`,
            gap: 2,
            background: 'var(--color-border-tertiary)',
            padding: 2,
            borderRadius: 4,
          }}
          role="grid"
          aria-label="Crossword grid"
        >
          {Array.from({ length: state.puzzle.size }, (_, r) =>
            Array.from({ length: state.puzzle.size }, (_, c) => {
              const key = `${r},${c}`;
              const isBlack = state.grid[r][c] === null;
              const isActive = state.activeCell?.r === r && state.activeCell?.c === c;
              const isHighlight = highlightSet.has(key);
              const isCorrect = !isBlack && state.entered[r][c] === state.grid[r][c] && state.entered[r][c] !== '';

              return (
                <div
                  key={key}
                  role="gridcell"
                  style={{
                    width: 34, height: 34,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative',
                    background: isBlack
                      ? 'var(--color-text-primary)'
                      : isActive
                      ? 'var(--color-background-info)'
                      : isCorrect
                      ? 'var(--color-background-success)'
                      : isHighlight
                      ? 'var(--color-background-secondary)'
                      : 'var(--color-background-primary)',
                    cursor: isBlack ? 'default' : 'pointer',
                  }}
                  onClick={() => !isBlack && handleCellClick(r, c)}
                >
                  {state.cellNums[key] && (
                    <span style={{ position: 'absolute', top: 1, left: 2, fontSize: 8, color: 'var(--color-text-secondary)', userSelect: 'none' }}>
                      {state.cellNums[key]}
                    </span>
                  )}
                  {!isBlack && (
                    <input
                      ref={el => { inputRefs.current[key] = el; }}
                      maxLength={1}
                      value={state.entered[r][c]}
                      onChange={e => handleInput(r, c, e.target.value)}
                      onKeyDown={e => handleKeyDown(r, c, e)}
                      onClick={() => handleCellClick(r, c)}
                      aria-label={`Cell ${r + 1},${c + 1}`}
                      style={{
                        width: '100%', height: '100%',
                        border: 'none', background: 'transparent',
                        textAlign: 'center', fontSize: 14, fontWeight: 500,
                        outline: 'none', textTransform: 'uppercase',
                        color: 'var(--color-text-primary)', cursor: 'pointer',
                      }}
                    />
                  )}
                </div>
              );
            }),
          )}
        </div>
      </div>

      {/* Clues */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: 12 }}>
        <div>
          <h4 style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
            Across
          </h4>
          {acrossWords.map(w => {
            const idx = state.puzzle.words.indexOf(w);
            const isActive = state.activeWordIdx === idx;
            return (
              <div
                key={w.num + w.dir}
                onClick={() => selectWord(idx)}
                style={{
                  padding: '4px 6px', borderRadius: 4, cursor: 'pointer',
                  marginBottom: 2, lineHeight: 1.4,
                  background: isActive ? 'var(--color-background-info)' : 'transparent',
                  color: isActive ? 'var(--color-text-info)' : 'var(--color-text-secondary)',
                }}
              >
                <strong style={{ color: 'var(--color-text-primary)' }}>{w.num}.</strong> {w.clue}
              </div>
            );
          })}
        </div>
        <div>
          <h4 style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
            Down
          </h4>
          {downWords.map(w => {
            const idx = state.puzzle.words.indexOf(w);
            const isActive = state.activeWordIdx === idx;
            return (
              <div
                key={w.num + w.dir}
                onClick={() => selectWord(idx)}
                style={{
                  padding: '4px 6px', borderRadius: 4, cursor: 'pointer',
                  marginBottom: 2, lineHeight: 1.4,
                  background: isActive ? 'var(--color-background-info)' : 'transparent',
                  color: isActive ? 'var(--color-text-info)' : 'var(--color-text-secondary)',
                }}
              >
                <strong style={{ color: 'var(--color-text-primary)' }}>{w.num}.</strong> {w.clue}
              </div>
            );
          })}
        </div>
      </div>

      {/* Completion banner */}
      {state.done && (
        <div
          role="alert"
          style={{
            marginTop: 16, padding: '10px 16px',
            borderRadius: 'var(--border-radius-md)',
            textAlign: 'center', fontSize: 14, fontWeight: 500,
            background: 'var(--color-background-success)',
            color: 'var(--color-text-success)',
          }}
        >
          Puzzle complete! Excellent work 🎉
        </div>
      )}
    </div>
  );
};

export default CrosswordGame;
