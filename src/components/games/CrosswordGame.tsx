// components/games/CrosswordGame.tsx (Fixed version)
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { CrosswordPuzzle, CrosswordWord, CourseId } from '../../types/games';
import { getDailyCrossword, getRandomCrossword } from '../../data/wordBank';

interface CrosswordGameProps {
  courseId: CourseId;
  puzzle?: CrosswordPuzzle;
  onComplete?: (completionPct: number, timeTaken?: number) => void;
}

interface CellPosition {
  row: number;
  col: number;
}

interface GameState {
  puzzle: CrosswordPuzzle | null;
  grid: (string | null)[][];
  userInputs: string[][];
  cellNumbers: Record<string, number>;
  activeRow: number | null;
  activeCol: number | null;
  activeWordId: string | null;
  completed: boolean;
  startTime: number | null;
  elapsedTime: number;
  filledCount: number;
  totalCount: number;
}

// Helper functions
function buildGrid(puzzle: CrosswordPuzzle): {
  grid: (string | null)[][];
  cellNumbers: Record<string, number>;
} {
  const size = puzzle.size;
  const grid: (string | null)[][] = Array(size).fill(null).map(() => Array(size).fill(null));
  const cellNumbers: Record<string, number> = {};

  puzzle.words.forEach(word => {
    for (let i = 0; i < word.word.length; i++) {
      const row = word.dir === 'across' ? word.row : word.row + i;
      const col = word.dir === 'across' ? word.col + i : word.col;
      
      if (row < size && col < size) {
        grid[row][col] = word.word[i].toUpperCase();
        if (i === 0) {
          cellNumbers[`${row},${col}`] = word.num;
        }
      }
    }
  });

  return { grid, cellNumbers };
}

function getWordCells(word: CrosswordWord): CellPosition[] {
  const cells: CellPosition[] = [];
  for (let i = 0; i < word.word.length; i++) {
    cells.push({
      row: word.dir === 'across' ? word.row : word.row + i,
      col: word.dir === 'across' ? word.col + i : word.col
    });
  }
  return cells;
}

function calculateProgress(grid: (string | null)[][], inputs: string[][]): { filled: number; total: number } {
  let filled = 0;
  let total = 0;
  
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] !== null) {
        total++;
        if (inputs[row]?.[col] && inputs[row][col] !== '') {
          filled++;
        }
      }
    }
  }
  
  return { filled, total };
}

function findWordAtCell(puzzle: CrosswordPuzzle, row: number, col: number, direction?: 'across' | 'down'): CrosswordWord | null {
  return puzzle.words.find(word => {
    if (direction && word.dir !== direction) return false;
    const cells = getWordCells(word);
    return cells.some(cell => cell.row === row && cell.col === col);
  }) || null;
}

const CrosswordGame: React.FC<CrosswordGameProps> = ({ courseId, puzzle: propPuzzle, onComplete }) => {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  const [state, setState] = useState<GameState>(() => {
    const puzzle = propPuzzle || getDailyCrossword(courseId);
    if (!puzzle) throw new Error(`No crossword puzzle found for course: ${courseId}`);
    
    const { grid, cellNumbers } = buildGrid(puzzle);
    const userInputs: string[][] = Array(puzzle.size).fill(null).map(() => Array(puzzle.size).fill(''));
    const { filled, total } = calculateProgress(grid, userInputs);
    
    return {
      puzzle,
      grid,
      userInputs,
      cellNumbers,
      activeRow: null,
      activeCol: null,
      activeWordId: null,
      completed: false,
      startTime: Date.now(),
      elapsedTime: 0,
      filledCount: filled,
      totalCount: total
    };
  });

  // Timer effect
  useEffect(() => {
    if (state.startTime && !state.completed) {
      timerRef.current = setInterval(() => {
        setState(prev => ({
          ...prev,
          elapsedTime: Math.floor((Date.now() - (prev.startTime || 0)) / 1000)
        }));
      }, 1000);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.startTime, state.completed]);

  // Check completion
  useEffect(() => {
    if (!state.completed && state.filledCount === state.totalCount && state.totalCount > 0) {
      // Verify all answers are correct
      let allCorrect = true;
      for (let row = 0; row < state.grid.length; row++) {
        for (let col = 0; col < state.grid[row].length; col++) {
          if (state.grid[row][col] !== null) {
            const userValue = state.userInputs[row]?.[col];
            const correctValue = state.grid[row][col];
            if (!userValue || userValue.toUpperCase() !== correctValue) {
              allCorrect = false;
              break;
            }
          }
        }
      }
      
      if (allCorrect) {
        setState(prev => ({ ...prev, completed: true }));
        onComplete?.(100, state.elapsedTime);
      }
    }
  }, [state.filledCount, state.totalCount, state.completed, state.grid, state.userInputs, state.elapsedTime, onComplete]);

  const focusCell = useCallback((row: number, col: number) => {
    setTimeout(() => {
      const key = `${row},${col}`;
      inputRefs.current[key]?.focus();
    }, 50);
  }, []);

  const updateProgress = useCallback((inputs: string[][]) => {
    const { filled, total } = calculateProgress(state.grid, inputs);
    setState(prev => ({ ...prev, filledCount: filled, totalCount: total, userInputs: inputs }));
  }, [state.grid]);

  const handleCellClick = useCallback((row: number, col: number) => {
    if (!state.puzzle || state.grid[row][col] === null) return;
    
    let activeWord = findWordAtCell(state.puzzle, row, col, undefined);
    let activeWordId = activeWord ? `${activeWord.dir}-${activeWord.num}` : null;
    
    setState(prev => ({
      ...prev,
      activeRow: row,
      activeCol: col,
      activeWordId
    }));
    
    focusCell(row, col);
  }, [state.puzzle, state.grid, focusCell]);

  const handleInputChange = useCallback((row: number, col: number, value: string) => {
    if (!state.puzzle || state.grid[row][col] === null) return;
    
    const letter = value.toUpperCase().slice(0, 1);
    const newInputs = [...state.userInputs];
    
    if (!newInputs[row]) newInputs[row] = [];
    newInputs[row][col] = letter;
    
    updateProgress(newInputs);
    
    // Auto-advance to next cell in active word
    if (letter && state.activeWordId && state.puzzle) {
      const [dir, num] = state.activeWordId.split('-');
      const word = state.puzzle.words.find(w => w.dir === dir && w.num === parseInt(num));
      
      if (word) {
        const cells = getWordCells(word);
        const currentIndex = cells.findIndex(cell => cell.row === row && cell.col === col);
        
        if (currentIndex >= 0 && currentIndex < cells.length - 1) {
          const nextCell = cells[currentIndex + 1];
          setState(prev => ({
            ...prev,
            activeRow: nextCell.row,
            activeCol: nextCell.col
          }));
          focusCell(nextCell.row, nextCell.col);
        }
      }
    }
  }, [state.puzzle, state.userInputs, state.activeWordId, updateProgress, focusCell]);

  const handleKeyDown = useCallback((row: number, col: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      
      const currentValue = state.userInputs[row]?.[col];
      
      if (currentValue && currentValue !== '') {
        // Clear current cell
        const newInputs = [...state.userInputs];
        if (newInputs[row]) newInputs[row][col] = '';
        updateProgress(newInputs);
      } else if (state.activeWordId && state.puzzle) {
        // Move to previous cell
        const [dir, num] = state.activeWordId.split('-');
        const word = state.puzzle.words.find(w => w.dir === dir && w.num === parseInt(num));
        
        if (word) {
          const cells = getWordCells(word);
          const currentIndex = cells.findIndex(cell => cell.row === row && cell.col === col);
          
          if (currentIndex > 0) {
            const prevCell = cells[currentIndex - 1];
            setState(prev => ({
              ...prev,
              activeRow: prevCell.row,
              activeCol: prevCell.col
            }));
            focusCell(prevCell.row, prevCell.col);
          }
        }
      }
    }
  }, [state.userInputs, state.activeWordId, state.puzzle, updateProgress, focusCell]);

  const handleNewPuzzle = useCallback(() => {
    const newPuzzle = getRandomCrossword(courseId);
    if (!newPuzzle) return;
    
    const { grid, cellNumbers } = buildGrid(newPuzzle);
    const userInputs: string[][] = Array(newPuzzle.size).fill(null).map(() => Array(newPuzzle.size).fill(''));
    const { filled, total } = calculateProgress(grid, userInputs);
    
    setState({
      puzzle: newPuzzle,
      grid,
      userInputs,
      cellNumbers,
      activeRow: null,
      activeCol: null,
      activeWordId: null,
      completed: false,
      startTime: Date.now(),
      elapsedTime: 0,
      filledCount: filled,
      totalCount: total
    });
  }, [courseId]);

  const handleCheckAnswers = useCallback(() => {
    const newInputs = [...state.userInputs];
    let hasChanges = false;
    
    for (let row = 0; row < state.grid.length; row++) {
      for (let col = 0; col < state.grid[row].length; col++) {
        const gridValue = state.grid[row][col];
        if (gridValue !== null) {
          const userValue = state.userInputs[row]?.[col];
          const userValueUpper = userValue ? userValue.toUpperCase() : '';
          const correctValue = gridValue;
          
          if (!userValueUpper || userValueUpper !== correctValue) {
            if (!newInputs[row]) newInputs[row] = [];
            newInputs[row][col] = correctValue;
            hasChanges = true;
          }
        }
      }
    }
    
    if (hasChanges) {
      updateProgress(newInputs);
    }
  }, [state.grid, state.userInputs, updateProgress]);

  const handleRevealAll = useCallback(() => {
    const newInputs = [...state.userInputs];
    
    for (let row = 0; row < state.grid.length; row++) {
      for (let col = 0; col < state.grid[row].length; col++) {
        const gridValue = state.grid[row][col];
        if (gridValue !== null) {
          if (!newInputs[row]) newInputs[row] = [];
          newInputs[row][col] = gridValue;
        }
      }
    }
    
    updateProgress(newInputs);
  }, [state.grid, updateProgress]);

  const getHighlightedCells = useCallback((): Set<string> => {
    const highlighted = new Set<string>();
    
    if (state.activeWordId && state.puzzle) {
      const [dir, num] = state.activeWordId.split('-');
      const word = state.puzzle.words.find(w => w.dir === dir && w.num === parseInt(num));
      
      if (word) {
        getWordCells(word).forEach(cell => {
          highlighted.add(`${cell.row},${cell.col}`);
        });
      }
    }
    
    return highlighted;
  }, [state.activeWordId, state.puzzle]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const highlightedCells = getHighlightedCells();
  const acrossWords = state.puzzle?.words.filter(w => w.dir === 'across') || [];
  const downWords = state.puzzle?.words.filter(w => w.dir === 'down') || [];
  const progressPercent = state.totalCount > 0 ? (state.filledCount / state.totalCount) * 100 : 0;

  if (!state.puzzle) return <div>Loading puzzle...</div>;

  return (
    <div className="crossword-game">
      {/* Header with Timer and Progress */}
      <div className="crossword-header">
        <div className="puzzle-title">
          <h3>{state.puzzle.title || 'MERN Crossword'}</h3>
          {state.startTime && !state.completed && (
            <span className="timer">⏱️ {formatTime(state.elapsedTime)}</span>
          )}
        </div>
        
        <div className="progress-section">
          <div className="progress-stats">
            <span>{state.filledCount}/{state.totalCount} letters</span>
            <span>{Math.round(progressPercent)}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
        
        <div className="control-buttons">
          <button onClick={handleCheckAnswers} className="btn-check">✓ Check Answers</button>
          <button onClick={handleRevealAll} className="btn-reveal">🔍 Reveal All</button>
          <button onClick={handleNewPuzzle} className="btn-new">🎲 New Puzzle</button>
        </div>
      </div>

    {/* Crossword Grid */}
      <div className="crossword-container">
        <div 
          className="crossword-grid" 
          style={{ 
            gridTemplateColumns: `repeat(${state.puzzle!.size}, 50px)` 
          }}
        >
          {Array.from({ length: state.puzzle!.size }, (_, row) =>
            Array.from({ length: state.puzzle!.size }, (_, col) => {
              const isBlack = state.grid[row]?.[col] === null;
              const key = `${row},${col}`;
              const isActive = state.activeRow === row && state.activeCol === col;
              const isHighlighted = highlightedCells.has(key);
              const userValue = state.userInputs[row]?.[col] || '';
              const gridValue = state.grid[row]?.[col];
              const isCorrect = !isBlack && userValue && gridValue && userValue.toUpperCase() === gridValue;
              const isIncorrect = !isBlack && userValue && gridValue && userValue.toUpperCase() !== gridValue;
              
              let cellClass = 'crossword-cell';
              if (isBlack) cellClass += ' black-cell';
              if (isActive) cellClass += ' active-cell';
              if (isHighlighted && !isActive) cellClass += ' highlighted-cell';
              if (isCorrect) cellClass += ' correct-cell';
              if (isIncorrect) cellClass += ' incorrect-cell';
              
              return (
                <div
                  key={key}
                  className={cellClass}
                  onClick={() => !isBlack && handleCellClick(row, col)}
                >
                  {state.cellNumbers[key] && (
                    <span className="cell-number">{state.cellNumbers[key]}</span>
                  )}
                  {!isBlack && (
                    <input
                      ref={el => { inputRefs.current[key] = el; }}
                      type="text"
                      maxLength={1}
                      value={userValue}
                      onChange={e => handleInputChange(row, col, e.target.value)}
                      onKeyDown={e => handleKeyDown(row, col, e)}
                      className="cell-input"
                      aria-label={`Cell ${row + 1}, ${col + 1}`}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Clues Section */}
      <div className="clues-container">
        <div className="clues-column">
          <h4>Across</h4>
          {acrossWords.map(word => {
            const wordId = `${word.dir}-${word.num}`;
            const isActive = state.activeWordId === wordId;
            
            return (
              <div
                key={wordId}
                className={`clue-item ${isActive ? 'active-clue' : ''}`}
                onClick={() => {
                  const cells = getWordCells(word);
                  if (cells.length > 0) {
                    setState(prev => ({
                      ...prev,
                      activeRow: cells[0].row,
                      activeCol: cells[0].col,
                      activeWordId: wordId
                    }));
                    focusCell(cells[0].row, cells[0].col);
                  }
                }}
              >
                <span className="clue-number">{word.num}.</span>
                <span className="clue-text">{word.clue}</span>
                <span className="clue-length">({word.word.length})</span>
              </div>
            );
          })}
        </div>
        
        <div className="clues-column">
          <h4>Down</h4>
          {downWords.map(word => {
            const wordId = `${word.dir}-${word.num}`;
            const isActive = state.activeWordId === wordId;
            
            return (
              <div
                key={wordId}
                className={`clue-item ${isActive ? 'active-clue' : ''}`}
                onClick={() => {
                  const cells = getWordCells(word);
                  if (cells.length > 0) {
                    setState(prev => ({
                      ...prev,
                      activeRow: cells[0].row,
                      activeCol: cells[0].col,
                      activeWordId: wordId
                    }));
                    focusCell(cells[0].row, cells[0].col);
                  }
                }}
              >
                <span className="clue-number">{word.num}.</span>
                <span className="clue-text">{word.clue}</span>
                <span className="clue-length">({word.word.length})</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Completion Banner */}
      {state.completed && (
        <div className="completion-banner">
          🎉 Congratulations! You completed the puzzle in {formatTime(state.elapsedTime)}! 🎉
        </div>
      )}
    </div>
  );
};

export default CrosswordGame;