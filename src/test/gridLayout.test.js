import { describe, expect, test } from "vitest";
import {
  clampTileScale,
  DEFAULT_TILE_DENSITY,
  getCaptureAspectRatio,
  getTileDensityConfig,
} from "../lib/gridLayout";
import { normalizeIconClass } from "../lib/icon";

describe("grid layout helpers", () => {
  test("uses column / row ratio for 2x5", () => {
    expect(getCaptureAspectRatio(2, 5)).toBe(2.5);
  });

  test("uses tile-based density tokens instead of viewport units", () => {
    expect(getTileDensityConfig({ rows: 1, cols: 5 })).toMatchObject({
      paddingFactor: DEFAULT_TILE_DENSITY.paddingFactor,
      gapFactor: DEFAULT_TILE_DENSITY.gapFactor,
      iconFactor: DEFAULT_TILE_DENSITY.iconFactor,
      labelFactor: DEFAULT_TILE_DENSITY.labelFactor,
    });
  });

  test("keeps the same base tile layout for 2x4 and 4x4", () => {
    expect(getTileDensityConfig({ rows: 2, cols: 4 })).toEqual(
      getTileDensityConfig({ rows: 4, cols: 4 }),
    );
  });

  test("clamps tile scale to the supported range", () => {
    expect(clampTileScale("20")).toBe(70);
    expect(clampTileScale("999")).toBe(150);
  });
});

describe("icon normalization", () => {
  test("falls back to question icon", () => {
    expect(normalizeIconClass("")).toBe("ph-question");
  });

  test("picks the phosphor token from mixed input", () => {
    expect(normalizeIconClass("foo ph-coffee bar")).toBe("ph-coffee");
  });
});
