'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, HelpCircle, Gift, Trophy, ArrowRight, RefreshCw } from 'lucide-react';

interface WordSearchProps {
  currentUser: {
    id: string;
    pin: string;
    name: string;
    targetName: string | null;
  };
  onSuccess: (targetName: string) => void;
  onChangeUser: () => void;
}

const GRID_SIZE = 10;

// Normalize text: remove accents and uppercase
function normalizeWord(word: string): string {
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

interface CellPos {
  r: number;
  c: number;
}

interface GridData {
  grid: string[][];
  wordPath: CellPos[];
  word: string;
}

function generateGrid(targetWord: string): GridData {
  const word = normalizeWord(targetWord);
  const grid: string[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => '')
  );

  const directions = [
    { dr: 0, dc: 1 },  // horizontal right
    { dr: 1, dc: 0 },  // vertical down
    { dr: 1, dc: 1 },  // diagonal down-right
    { dr: -1, dc: 1 }, // diagonal up-right
    { dr: 0, dc: -1 }, // horizontal left
    { dr: -1, dc: 0 }, // vertical up
  ];

  // Try random placement
  let placed = false;
  let wordPath: CellPos[] = [];

  const maxAttempts = 200;
  for (let attempt = 0; attempt < maxAttempts && !placed; attempt++) {
    const dir = directions[Math.floor(Math.random() * directions.length)];
    const startR = Math.floor(Math.random() * GRID_SIZE);
    const startC = Math.floor(Math.random() * GRID_SIZE);

    const endR = startR + dir.dr * (word.length - 1);
    const endC = startC + dir.dc * (word.length - 1);

    if (endR >= 0 && endR < GRID_SIZE && endC >= 0 && endC < GRID_SIZE) {
      // Check collision
      let canPlace = true;
      const path: CellPos[] = [];
      for (let i = 0; i < word.length; i++) {
        const r = startR + dir.dr * i;
        const c = startC + dir.dc * i;
        if (grid[r][c] !== '' && grid[r][c] !== word[i]) {
          canPlace = false;
          break;
        }
        path.push({ r, c });
      }

      if (canPlace) {
        path.forEach((pos, idx) => {
          grid[pos.r][pos.c] = word[idx];
        });
        wordPath = path;
        placed = true;
      }
    }
  }

  // Fallback to top row horizontal if random failed
  if (!placed) {
    wordPath = [];
    for (let i = 0; i < word.length; i++) {
      grid[0][i] = word[i];
      wordPath.push({ r: 0, c: i });
    }
  }

  // Fill empty cells with random letters
  const letters = 'ABCDEGHILMNOPRSTUVWXYZ';
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
  }

  return { grid, wordPath, word };
}

export default function WordSearch({
  currentUser,
  onSuccess,
  onChangeUser,
}: WordSearchProps) {
  const [gridData, setGridData] = useState<GridData | null>(null);
  const [selectedCells, setSelectedCells] = useState<CellPos[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [isSolved, setIsSolved] = useState(false);
  const [discoveredTarget, setDiscoveredTarget] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const gridContainerRef = useRef<HTMLDivElement | null>(null);

  // Initialize or re-generate word search
  const initBoard = useCallback(() => {
    if (!currentUser.targetName) return;
    const data = generateGrid(currentUser.targetName);
    setGridData(data);
    setSelectedCells([]);
    setIsSelecting(false);
    setShowHint(false);
  }, [currentUser.targetName]);

  useEffect(() => {
    initBoard();
  }, [initBoard]);

  // Check if cell is in selected list
  const isCellSelected = (r: number, c: number) => {
    return selectedCells.some((cell) => cell.r === r && cell.c === c);
  };

  // Check if cell is first hint letter
  const isHintCell = (r: number, c: number) => {
    if (!showHint || !gridData || gridData.wordPath.length === 0) return false;
    const first = gridData.wordPath[0];
    return first.r === r && first.c === c;
  };

  // Build straight line between start and end cell
  const getLineCells = (start: CellPos, end: CellPos): CellPos[] => {
    const dr = end.r - start.r;
    const dc = end.c - start.c;
    const dist = Math.max(Math.abs(dr), Math.abs(dc));
    if (dist === 0) return [start];

    const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
    const stepC = dc === 0 ? 0 : dc / Math.abs(dc);

    // Only allow straight lines (horizontal, vertical, diagonal)
    if (Math.abs(dr) !== 0 && Math.abs(dc) !== 0 && Math.abs(dr) !== Math.abs(dc)) {
      return [start];
    }

    const cells: CellPos[] = [];
    for (let i = 0; i <= dist; i++) {
      cells.push({
        r: start.r + stepR * i,
        c: start.c + stepC * i,
      });
    }
    return cells;
  };

  // Validate selection against target word
  const checkSelection = async (cells: CellPos[]) => {
    if (!gridData) return;

    const selectedString = cells.map((pos) => gridData.grid[pos.r][pos.c]).join('');
    const reversedString = selectedString.split('').reverse().join('');

    if (selectedString === gridData.word || reversedString === gridData.word) {
      // Solved!
      setIsSolved(true);
      setDiscoveredTarget(currentUser.targetName);

      // Trigger Confetti explosion
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#d4af37', '#10b981', '#ef4444', '#ffffff', '#f59e0b'],
      });

      // Notify backend
      try {
        setIsLoading(true);
        await fetch('/api/game/discover', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: currentUser.id,
            pin: currentUser.pin,
          }),
        });
      } catch (err) {
        console.error('Error saving discovery:', err);
      } finally {
        setIsLoading(false);
      }
    } else {
      // Clear selection after small delay
      setTimeout(() => setSelectedCells([]), 350);
    }
  };

  // Pointer / Touch Handlers
  const handleCellPointerDown = (r: number, c: number) => {
    if (isSolved) return;
    setIsSelecting(true);
    setSelectedCells([{ r, c }]);
  };

  const handleCellPointerEnter = (r: number, c: number) => {
    if (!isSelecting || isSolved || selectedCells.length === 0) return;
    const start = selectedCells[0];
    const line = getLineCells(start, { r, c });
    setSelectedCells(line);
  };

  const handlePointerUp = () => {
    if (!isSelecting || isSolved) return;
    setIsSelecting(false);
    if (selectedCells.length > 1) {
      checkSelection(selectedCells);
    }
  };

  // Touch Move coordinate resolver for mobile swipe
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSelecting || isSolved || selectedCells.length === 0) return;
    const touch = e.touches[0];
    const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
    if (targetEl) {
      const rStr = targetEl.getAttribute('data-r');
      const cStr = targetEl.getAttribute('data-c');
      if (rStr !== null && cStr !== null) {
        const r = parseInt(rStr, 10);
        const c = parseInt(cStr, 10);
        const start = selectedCells[0];
        const line = getLineCells(start, { r, c });
        setSelectedCells(line);
      }
    }
  };

  if (!currentUser.targetName) {
    return (
      <div className="w-full max-w-md mx-auto p-6 text-center text-white">
        <p className="text-amber-200">Aún no se ha realizado el sorteo.</p>
        <button
          onClick={onChangeUser}
          className="mt-4 px-4 py-2 bg-emerald-800 rounded-lg text-sm"
        >
          Volver
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto px-4 py-4 animate-fade-in text-white">
      {/* Top Bar with user greetings */}
      <div className="flex items-center justify-between mb-4 bg-emerald-950/60 border border-amber-500/20 rounded-xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xl">✨</span>
          <div>
            <div className="text-xs text-emerald-300/80">Jugando como</div>
            <div className="text-sm font-bold text-amber-200">{currentUser.name}</div>
          </div>
        </div>
        <button
          onClick={onChangeUser}
          className="text-xs text-white/60 hover:text-white px-2 py-1 rounded bg-white/5 border border-white/10 cursor-pointer"
        >
          Cambiar
        </button>
      </div>

      {/* Instructions Card */}
      <div className="text-center mb-4">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-300">
          La Sopa de Letras Secreta 🔍
        </h2>
        <p className="text-xs text-emerald-200/90 mt-1">
          Encuentra el nombre de la persona a quien te toca regalar. ¡Arrastra o toca las letras!
        </p>
      </div>

      {/* 9x9 Interactive Grid */}
      {gridData && (
        <div
          ref={gridContainerRef}
          onPointerUp={handlePointerUp}
          onTouchEnd={handlePointerUp}
          onTouchMove={handleTouchMove}
          className="w-full aspect-square max-w-[360px] mx-auto bg-[#0a2318] p-2.5 sm:p-3 rounded-2xl border-2 border-amber-500/40 shadow-2xl shadow-emerald-950 grid grid-cols-10 gap-1 select-none touch-none-select"
        >
          {gridData.grid.map((row, r) =>
            row.map((letter, c) => {
              const selected = isCellSelected(r, c);
              const hint = isHintCell(r, c);

              return (
                <div
                  key={`${r}-${c}`}
                  data-r={r}
                  data-c={c}
                  onPointerDown={() => handleCellPointerDown(r, c)}
                  onPointerEnter={() => handleCellPointerEnter(r, c)}
                  className={`w-full h-full aspect-square flex items-center justify-center rounded-lg font-mono font-bold text-sm sm:text-base transition-all duration-150 cursor-pointer ${
                    selected
                      ? 'bg-amber-400 text-emerald-950 scale-105 shadow-md shadow-amber-400/50'
                      : hint
                      ? 'bg-amber-500/40 text-amber-200 border-2 border-amber-300 animate-pulse'
                      : 'bg-emerald-900/50 text-white/90 hover:bg-emerald-800/80 active:scale-95'
                  }`}
                >
                  {letter}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Help & Hint Button */}
      <div className="flex items-center justify-between mt-4 max-w-[360px] mx-auto">
        <button
          onClick={() => setShowHint(true)}
          type="button"
          disabled={showHint || isSolved}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
            showHint
              ? 'bg-amber-400/20 text-amber-200 border-amber-400/40'
              : 'bg-white/5 hover:bg-white/10 text-emerald-200 border-white/10'
          }`}
        >
          <HelpCircle className="w-4 h-4 text-amber-300" />
          <span>{showHint ? 'Primera letra iluminada 💡' : 'Necesito una pista'}</span>
        </button>

        <button
          onClick={initBoard}
          type="button"
          disabled={isSolved}
          className="flex items-center gap-1 text-xs text-white/60 hover:text-white px-2.5 py-2 rounded-xl bg-white/5 border border-white/10 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reordenar</span>
        </button>
      </div>

      {/* Solved Celebration Modal */}
      {isSolved && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-sm bg-gradient-to-b from-[#133827] to-[#0a1f16] border-2 border-amber-400 rounded-3xl p-6 sm:p-8 text-center shadow-2xl shadow-emerald-950 text-white">
            <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-amber-500 to-amber-200 text-emerald-950 flex items-center justify-center text-3xl mb-4 shadow-lg animate-bounce">
              🎉
            </div>

            <span className="text-xs uppercase tracking-widest text-amber-300 font-bold">
              ¡Misterio Resuelto!
            </span>

            <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mt-1">
              ¡Te tocó regalarle a:
            </h3>

            <div className="my-4 py-3 px-4 bg-amber-400/20 border border-amber-300/50 rounded-2xl">
              <span className="text-2xl sm:text-3xl font-black text-amber-300 tracking-wide">
                {discoveredTarget || currentUser.targetName}
              </span>
            </div>

            <p className="text-xs text-emerald-200/90 leading-relaxed mb-6">
              ¡Guarda el secreto en silencio! Ahora puedes pasar al tablero de pistas para ver deseos y dejar mensajes anónimos.
            </p>

            <button
              onClick={() => onSuccess(discoveredTarget || currentUser.targetName || '')}
              type="button"
              className="w-full py-3.5 px-6 rounded-xl font-bold text-base text-emerald-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-400 shadow-lg shadow-amber-950/60 flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
            >
              <span>Ir al Tablero de Pistas</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
