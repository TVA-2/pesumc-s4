/**
 * LOADING SCREEN
 * ==============
 * A direct port of the loader on the current pesumc.top site: the Minecraft
 * "world generation" map on a dirt background with "Loading terrain... N%".
 * The drawing logic and colours are unchanged; only the code was tidied up.
 *
 * How the map grows: the square is treated as four sides (top, bottom, left,
 * right), each split into segments. Every frame a few random segments are
 * pushed outward from the centre, limited by the loading progress. Each grid
 * cell is then coloured by how far inside the generated area it is.
 */
import { useEffect, useRef, useState } from "react";
import { LOADER } from "@/config/experience.config";
import { ASSETS } from "@/assets";

const GRID_CELLS = 45; // the map is 45 x 45 cells
const CELL_PX = 8; // each cell is drawn 8 x 8 canvas pixels
const CENTER = Math.floor(GRID_CELLS / 2);
const MAX_RADIUS = CENTER;
const SEGMENTS_PER_SIDE = 15;
const START_RADIUS = -8;
const SIDES = ["top", "bottom", "left", "right"] as const;
type Side = (typeof SIDES)[number];

/** Chunk-status colours used by Minecraft's own world-generation screen. */
const COLORS = {
  background: "#000000",
  empty: "#545454",
  biomes: "#80B252",
  carvers: "#303572",
  features: "#21C600",
  full: "#FFFFFF",
} as const;

type Props = {
  /** 0 to 100: how much of the site's assets have loaded. */
  progress: number;
  /** Called once the map has finished and the loader should leave. */
  onGenerated: () => void;
};

export function LoadingScreen({ progress, onGenerated }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(progress);
  const [shownPercent, setShownPercent] = useState(0);
  const [mapComplete, setMapComplete] = useState(false);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Leave shortly after both the assets and the map animation are finished.
  useEffect(() => {
    if (progress < 100 || shownPercent < 100 || !mapComplete) return;
    const timer = window.setTimeout(onGenerated, LOADER.completeHoldMs);
    return () => window.clearTimeout(timer);
  }, [progress, shownPercent, mapComplete, onGenerated]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) return;

    const startedAt = performance.now();
    const radius: Record<Side, number[]> = {
      top: new Array<number>(SEGMENTS_PER_SIDE).fill(START_RADIUS),
      bottom: new Array<number>(SEGMENTS_PER_SIDE).fill(START_RADIUS),
      left: new Array<number>(SEGMENTS_PER_SIDE).fill(START_RADIUS),
      right: new Array<number>(SEGMENTS_PER_SIDE).fill(START_RADIUS),
    };
    const painted = new Map<number, string>(); // remembers each cell's colour to avoid repainting
    const at = (side: Side, segment: number) => radius[side][segment] ?? START_RADIUS;
    const smallestRadius = () => Math.min(...SIDES.flatMap((side) => radius[side]));

    canvas.width = GRID_CELLS * CELL_PX;
    canvas.height = GRID_CELLS * CELL_PX;
    context.fillStyle = COLORS.background;
    context.fillRect(0, 0, canvas.width, canvas.height);

    /** Generated radius in the direction of a given cell, blended between the two nearest segments. */
    const radiusTowards = (column: number, row: number) => {
      const dx = column - CENTER;
      const dy = row - CENTER;
      const horizontal = Math.abs(dx) >= Math.abs(dy);
      const side: Side = horizontal ? (dx < 0 ? "left" : "right") : dy < 0 ? "top" : "bottom";
      const along = (((horizontal ? dy : dx) + MAX_RADIUS) / (2 * MAX_RADIUS)) * SEGMENTS_PER_SIDE;
      const lower = Math.max(0, Math.min(SEGMENTS_PER_SIDE - 1, Math.floor(along)));
      const upper = Math.max(0, Math.min(SEGMENTS_PER_SIDE - 1, Math.ceil(along)));
      const blend = along - Math.floor(along);
      return at(side, lower) * (1 - blend) + at(side, upper) * blend;
    };

    /** Pick a segment to grow, favouring the middle of each side. */
    const pickSegment = (limit: number) => {
      const smallest = smallestRadius();
      const candidates: { side: Side; segment: number; weight: number }[] = [];
      for (const side of SIDES) {
        for (let segment = 0; segment < SEGMENTS_PER_SIDE; segment++) {
          const current = at(side, segment);
          if (current >= Math.min(MAX_RADIUS, limit) || current > smallest + 1.6) continue;
          const fromMiddle = Math.abs(segment - SEGMENTS_PER_SIDE / 2);
          candidates.push({
            side,
            segment,
            weight: Math.pow(SEGMENTS_PER_SIDE / 2 - fromMiddle + 1, 1.5),
          });
        }
      }
      if (candidates.length === 0) return null;
      let roll = Math.random() * candidates.reduce((sum, candidate) => sum + candidate.weight, 0);
      for (const candidate of candidates) {
        roll -= candidate.weight;
        if (roll <= 0) return candidate;
      }
      return candidates[candidates.length - 1] ?? null;
    };

    /** Push one segment outward and drag its neighbours along a little. */
    const grow = (side: Side, segment: number, amount: number, limit: number) => {
      const cap = Math.min(limit, smallestRadius() + 8, MAX_RADIUS);
      const values = radius[side];
      values[segment] = Math.min(MAX_RADIUS, cap, at(side, segment) + amount);
      for (let offset = 1; offset <= 2; offset++) {
        const neighbourValue = at(side, segment) - offset * 0.3;
        for (const neighbour of [segment - offset, segment + offset]) {
          if (neighbour < 0 || neighbour >= SEGMENTS_PER_SIDE) continue;
          values[neighbour] = Math.min(
            MAX_RADIUS,
            cap,
            Math.max(at(side, neighbour), neighbourValue),
          );
        }
      }
    };

    let frame = 0;
    const draw = () => {
      // The shown percentage never runs ahead of the real loading, nor faster than the minimum duration.
      const timePercent = Math.min(
        100,
        ((performance.now() - startedAt) / LOADER.minimumDurationMs) * 100,
      );
      const percent = Math.min(progressRef.current, timePercent);
      setShownPercent(Math.round(percent));

      const limit = START_RADIUS + ((MAX_RADIUS - START_RADIUS) * percent) / 100;
      const growthSteps = percent >= 100 ? 18 : Math.max(5, Math.round(5 + percent / 9));
      for (let step = 0; step < growthSteps; step++) {
        const choice = pickSegment(limit);
        if (!choice) break;
        grow(choice.side, choice.segment, 0.45 + Math.random() * 0.3, limit);
      }

      for (let column = 0; column < GRID_CELLS; column++) {
        for (let row = 0; row < GRID_CELLS; row++) {
          const ring = Math.max(Math.abs(column - CENTER), Math.abs(row - CENTER));
          const generated = radiusTowards(column, row);
          const depth = Math.max(ring - generated, -1 - (MAX_RADIUS - ring - 8));
          let color: string | null = null;
          if (depth < -1) color = COLORS.full;
          else if (depth < 0) color = COLORS.features;
          else if (depth < 1) color = COLORS.carvers;
          else if (depth < 2) color = COLORS.biomes;
          else if (ring <= generated + 8) color = COLORS.empty;

          const key = column * GRID_CELLS + row;
          if (color && painted.get(key) !== color) {
            context.fillStyle = color;
            context.fillRect(column * CELL_PX, row * CELL_PX, CELL_PX, CELL_PX);
            painted.set(key, color);
          }
        }
      }

      setMapComplete(SIDES.every((side) => radius[side].every((value) => value >= MAX_RADIUS)));
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="loader" style={{ backgroundImage: `url(${ASSETS.loaderDirt})` }}>
      <p className="loader__text" role="status">
        {mapComplete && progress >= 100
          ? "World generation complete!"
          : `Loading terrain... ${shownPercent}%`}
      </p>
      <canvas
        ref={canvasRef}
        className="loader__map"
        aria-label="Minecraft world generation loading animation"
      />
    </div>
  );
}
