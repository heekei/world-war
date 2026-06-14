import { useRef, useEffect, useCallback, useState } from 'react';
import type { Cell, Nation } from '@/types/game';
import { getTerrainBaseColor, blendColors } from '@/utils/colors';

interface GameCanvasProps {
  grid: Cell[][];
  player: Nation;
  aiNations: Nation[];
  selectedCell: { x: number; y: number } | null;
  onCellClick: (x: number, y: number) => void;
}

const GRID_SIZE = 20;
const BASE_CELL_SIZE = 30;
const BASE_CANVAS_SIZE = BASE_CELL_SIZE * GRID_SIZE;

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function getNationColor(nations: Nation[], nationId: string): string | null {
  const nation = nations.find(n => n.id === nationId);
  return nation ? nation.color : null;
}

export function GameCanvas({ grid, player, aiNations, selectedCell, onCellClick }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [cellSize, setCellSize] = useState(BASE_CELL_SIZE);
  const canvasSize = cellSize * GRID_SIZE;

  const allNations = [player, ...aiNations];

  // Calculate responsive cell size
  useEffect(() => {
    function updateSize() {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const availableWidth = rect.width - 16; // padding
        const availableHeight = rect.height - 16;
        const maxSize = Math.min(availableWidth, availableHeight, BASE_CANVAS_SIZE);
        const newCellSize = Math.floor(maxSize / GRID_SIZE);
        setCellSize(Math.max(12, newCellSize)); // minimum 12px per cell
      }
    }
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasSize, canvasSize);
    const cs = cellSize;

    // Draw grid cells
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const cell = grid[y]?.[x];
        if (!cell) continue;

        const px = x * cs;
        const py = y * cs;
        const padding = Math.max(1, Math.floor(cs * 0.03));
        const radius = Math.max(2, Math.floor(cs * 0.13));

        // Base terrain color
        const baseColor = getTerrainBaseColor(cell.terrain);

        // Blend with nation color if owned
        if (cell.owner && cell.owner !== 'revealed') {
          const nationColor = getNationColor(allNations, cell.owner);
          if (nationColor) {
            ctx.fillStyle = blendColors(baseColor, nationColor, 0.65);
          } else {
            ctx.fillStyle = baseColor;
          }
        } else {
          ctx.fillStyle = baseColor;
        }

        roundRect(ctx, px + padding, py + padding, cs - padding * 2, cs - padding * 2, radius);
        ctx.fill();

        // Player territory glow
        if (cell.owner === player.id) {
          ctx.save();
          ctx.shadowColor = `${player.color}66`;
          ctx.shadowBlur = Math.max(4, cs * 0.2);
          ctx.strokeStyle = `${player.color}40`;
          ctx.lineWidth = Math.max(1, cs * 0.03);
          roundRect(ctx, px + 0.5, py + 0.5, cs - 1, cs - 1, radius);
          ctx.stroke();
          ctx.restore();
        }

        // Selected cell highlight
        if (selectedCell?.x === x && selectedCell?.y === y) {
          ctx.save();
          ctx.strokeStyle = '#c9a961';
          ctx.lineWidth = Math.max(2, cs * 0.07);
          ctx.shadowColor = 'rgba(201, 169, 97, 0.6)';
          ctx.shadowBlur = Math.max(8, cs * 0.4);
          roundRect(ctx, px + 0.5, py + 0.5, cs - 1, cs - 1, radius);
          ctx.stroke();
          ctx.restore();
        }

        // City icon
        if (cell.hasCity && cell.cityName) {
          const cx = px + cs / 2;
          const cy = py + cs / 2;
          const isPlayerCity = cell.owner === player.id;
          const color = isPlayerCity ? '#c9a961' : '#8b949e';
          const bw = Math.max(2, cs * 0.17); // building width
          const bh = Math.max(3, cs * 0.27); // building height

          ctx.fillStyle = color;
          // Main building
          ctx.fillRect(cx - bw * 1.2, cy - bh * 0.5, bw, bh);
          // Side buildings
          ctx.fillRect(cx - bw * 0.3, cy - bh * 0.3, bw * 0.8, bh * 0.75);
          ctx.fillRect(cx + bw * 0.5, cy - bh * 0.15, bw * 0.6, bh * 0.6);

          if (isPlayerCity) {
            ctx.save();
            ctx.shadowColor = 'rgba(201, 169, 97, 0.5)';
            ctx.shadowBlur = Math.max(4, cs * 0.15);
            ctx.fillRect(cx - bw * 1.2, cy - bh * 0.5, bw, bh);
            ctx.restore();
          }
        }

        // Army badge
        if (cell.armyCount > 0) {
          const cx = px + cs / 2 + cs * 0.2;
          const cyBadge = py + cs / 2 - cs * 0.2;
          const isPlayerArmy = cell.owner === player.id;
          const badgeColor = isPlayerArmy ? '#c25151' : '#555b66';
          const badgeRadius = Math.max(4, cs * 0.27);

          ctx.beginPath();
          ctx.arc(cx, cyBadge, badgeRadius, 0, Math.PI * 2);
          ctx.fillStyle = badgeColor;
          ctx.fill();

          ctx.strokeStyle = isPlayerArmy ? '#e06666' : '#6b7280';
          ctx.lineWidth = Math.max(0.5, cs * 0.03);
          ctx.stroke();

          ctx.fillStyle = '#e8e8e8';
          const fontSize = Math.max(6, Math.floor(cs * 0.3));
          ctx.font = `bold ${fontSize}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(cell.armyCount), cx, cyBadge);
        }
      }
    }
  }, [grid, player, aiNations, selectedCell, allNations, cellSize, canvasSize]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Handle mouse click
  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvasSize / rect.width;
    const scaleY = canvasSize / rect.height;

    const x = Math.floor(((e.clientX - rect.left) * scaleX) / cellSize);
    const y = Math.floor(((e.clientY - rect.top) * scaleY) / cellSize);

    if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
      onCellClick(x, y);
    }
  }, [onCellClick, cellSize, canvasSize]);

  // Handle touch
  const handleTouch = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const touch = e.touches[0] || e.changedTouches[0];
    if (!touch) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvasSize / rect.width;
    const scaleY = canvasSize / rect.height;

    const x = Math.floor(((touch.clientX - rect.left) * scaleX) / cellSize);
    const y = Math.floor(((touch.clientY - rect.top) * scaleY) / cellSize);

    if (x >= 0 && x < GRID_SIZE && y >= 0 && y < GRID_SIZE) {
      onCellClick(x, y);
    }
  }, [onCellClick, cellSize, canvasSize]);

  return (
    <div
      ref={containerRef}
      className="game-panel"
      style={{
        padding: 8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        flex: 1,
        minHeight: 0,
      }}
    >
      <canvas
        ref={canvasRef}
        width={canvasSize}
        height={canvasSize}
        onClick={handleClick}
        onTouchStart={handleTouch}
        style={{
          width: canvasSize,
          height: canvasSize,
          maxWidth: '100%',
          maxHeight: '100%',
          cursor: 'pointer',
          touchAction: 'none',
        }}
      />
    </div>
  );
}
