/**
 * STAR GENERATION
 * ===============
 * Produces the list of stars for one layer. The positions come from a seeded
 * random generator: the same seed always gives the same sky, so the server and
 * the browser draw identical stars and nothing flickers on load.
 */
import type { StarLayerConfig } from "@/config/experience.config";

export type Star = {
  /** Horizontal position, % of the layer width. */
  left: number;
  /** Vertical position, % of the layer height. */
  top: number;
  sizePx: number;
  opacity: number;
};

/** Small, fast, repeatable random-number generator ("mulberry32"). Returns values from 0 to 1. */
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateStars(layer: StarLayerConfig, seed: number): Star[] {
  const random = createSeededRandom(seed);
  const [minOpacity, maxOpacity] = layer.opacityRange;
  const round = (value: number) => Math.round(value * 100) / 100;

  return Array.from({ length: layer.count }, () => {
    const sizeIndex = Math.floor(random() * layer.sizesPx.length);
    return {
      left: round(random() * 100),
      top: round(random() * 100),
      sizePx: layer.sizesPx[sizeIndex] ?? 1,
      opacity: round(minOpacity + random() * (maxOpacity - minOpacity)),
    };
  });
}
