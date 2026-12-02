'use client';

import { useMemo } from 'react';

const QR_SIZE = 29;
const FINDERS: readonly [number, number][] = [
  [0, 0],
  [0, QR_SIZE - 7],
  [QR_SIZE - 7, 0],
];
const ALIGN = QR_SIZE - 9;

function inFinderZone(row: number, col: number) {
  return FINDERS.some(
    ([finderRow, finderCol]) =>
      row >= finderRow - 1 &&
      row <= finderRow + 7 &&
      col >= finderCol - 1 &&
      col <= finderCol + 7,
  );
}

function inAlignmentZone(row: number, col: number) {
  return row >= ALIGN - 1 && row <= ALIGN + 5 && col >= ALIGN - 1 && col <= ALIGN + 5;
}

function moduleOn(row: number, col: number, seed: number) {
  let hash =
    Math.imul(row + 1, 0x1f123bb5) ^
    Math.imul(col + 1, 0x5bd1e995) ^
    Math.imul(seed + 1, 0x27d4eb2d);
  hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
  hash ^= hash >>> 13;
  return (hash >>> 0) % 100 < 46;
}

export function RedeemQr({ seed }: { seed: number }) {
  const modules = useMemo(() => {
    const cells: { row: number; col: number }[] = [];
    for (let row = 0; row < QR_SIZE; row += 1) {
      for (let col = 0; col < QR_SIZE; col += 1) {
        if (inFinderZone(row, col) || inAlignmentZone(row, col)) continue;

        if (row === 6 && col >= 8 && col <= QR_SIZE - 9) {
          if (col % 2 === 0) cells.push({ row, col });
          continue;
        }
        if (col === 6 && row >= 8 && row <= QR_SIZE - 9) {
          if (row % 2 === 0) cells.push({ row, col });
          continue;
        }
        if (moduleOn(row, col, seed)) cells.push({ row, col });
      }
    }
    return cells;
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${QR_SIZE + 4} ${QR_SIZE + 4}`}
      className="h-full w-full"
      role="img"
      aria-label="Secure redemption QR code"
    >
      <rect x="0" y="0" width={QR_SIZE + 4} height={QR_SIZE + 4} fill="#FFFFFF" />
      <g fill="#0B3D22" shapeRendering="crispEdges">
        {modules.map(({ row, col }) => (
          <rect key={`${row}-${col}`} x={col + 2} y={row + 2} width="1" height="1" />
        ))}
        {FINDERS.map(([finderRow, finderCol]) => (
          <g key={`${finderRow}-${finderCol}`}>
            <rect x={finderCol + 2} y={finderRow + 2} width="7" height="7" fill="#0B3D22" />
            <rect x={finderCol + 3} y={finderRow + 3} width="5" height="5" fill="#FFFFFF" />
            <rect x={finderCol + 4} y={finderRow + 4} width="3" height="3" fill="#0B3D22" />
          </g>
        ))}
        <rect x={ALIGN + 2} y={ALIGN + 2} width="5" height="5" fill="#0B3D22" />
        <rect x={ALIGN + 3} y={ALIGN + 3} width="3" height="3" fill="#FFFFFF" />
        <rect x={ALIGN + 4} y={ALIGN + 4} width="1" height="1" fill="#0B3D22" />
      </g>
    </svg>
  );
}
