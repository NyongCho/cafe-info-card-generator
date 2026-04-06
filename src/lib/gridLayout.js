export const GRID_PRESETS = [
  { rows: 2, cols: 4 },
  { rows: 3, cols: 3 },
  { rows: 2, cols: 5 },
  { rows: 4, cols: 4 },
];
export const DEFAULT_TILE_SCALE = 100;
export const MIN_TILE_SCALE = 70;
export const MAX_TILE_SCALE = 150;
export const DEFAULT_TILE_DENSITY = {
  paddingFactor: "2.25",
  paddingCap: "6",
  gapFactor: "1.15",
  gapCap: "4",
  iconFactor: "44",
  iconCap: "80",
  labelFactor: "10.8",
  labelCap: "20",
};

function toPositiveInteger(value) {
  const numeric = Number.parseInt(value, 10);

  if (Number.isNaN(numeric) || numeric < 1) {
    return 1;
  }

  return numeric;
}

export function clampGrid(value) {
  return Math.min(6, Math.max(1, toPositiveInteger(value)));
}

export function clampTileScale(value) {
  const numeric = Number.parseInt(value, 10);

  if (Number.isNaN(numeric)) {
    return DEFAULT_TILE_SCALE;
  }

  return Math.min(MAX_TILE_SCALE, Math.max(MIN_TILE_SCALE, numeric));
}

export function getCaptureAspectRatio(rows, cols) {
  const safeRows = toPositiveInteger(rows);
  const safeCols = toPositiveInteger(cols);

  return safeCols / safeRows;
}

export function getTileDensityConfig({ rows, cols }) {
  return DEFAULT_TILE_DENSITY;
}

export function getEnabledItems(items) {
  return items.filter((item) => item.enabled);
}

export function getGridStats({ items, rows, cols }) {
  const enabledCount = getEnabledItems(items).length;
  const totalCells = rows * cols;
  const visibleCount = Math.min(enabledCount, totalCells);
  const remainingCount = Math.max(totalCells - visibleCount, 0);
  const overflowCount = Math.max(enabledCount - totalCells, 0);

  return {
    enabledCount,
    totalCells,
    visibleCount,
    remainingCount,
    overflowCount,
  };
}
