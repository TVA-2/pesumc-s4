/**
 * SCENE SCHEDULE
 * ==============
 * Turns the durations in the config into exact positions on the master timeline.
 * This file contains no animation; it only does the arithmetic, so the timeline
 * builder, the navigation and the scroll track all agree on where things are.
 *
 * Positions are in "screens of scrolling" (see the note at the top of the config).
 *
 *   0 ── opening exit ──▶ openingEnd
 *        night sky ───────────────────────▶ nightEnd
 *                                           └─ environment reveal ──▶ ("who" at rest)
 *   then for every later section:  hold ─▶ transition ─▶ (section at rest)
 */
import {
  NIGHT,
  OPENING,
  SECTION_ORDER,
  SECTION_TRANSITION,
  type SectionId,
} from "@/config/experience.config";

export type SceneId = "opening" | SectionId;

export type SectionSlot = {
  id: SectionId;
  /** When this section starts arriving. */
  enterStart: number;
  /** When this section is fully on screen and at rest. */
  restAt: number;
  enterFrom: { x: number; y: number };
};

/**
 * The direction a section actually moves in. Phones force every transition to
 * rise from below and leave upward; larger screens keep the configured direction.
 */
export function resolveEnterFrom(
  enterFrom: { x: number; y: number },
  verticalOnly: boolean,
): { x: number; y: number } {
  return verticalOnly ? { x: 0, y: 1 } : enterFrom;
}

export type SceneSchedule = {
  openingEnd: number;
  nightEnd: number;
  environmentRevealStart: number;
  sections: SectionSlot[];
  /** Total length of the timeline. */
  total: number;
};

export function computeSceneSchedule(): SceneSchedule {
  const openingEnd = OPENING.exit.duration;
  const nightEnd = openingEnd + NIGHT.duration;
  // The environment waits for the full night sequence, then rises vertically.
  const environmentRevealStart = nightEnd;
  const environmentRevealEnd = environmentRevealStart + NIGHT.environmentRevealDuration;

  const sections: SectionSlot[] = [];
  let cursor = environmentRevealEnd;

  SECTION_ORDER.forEach((section, index) => {
    if (index === 0) {
      // The first section is revealed after the night sky has finished.
      sections.push({
        id: section.id,
        enterStart: environmentRevealStart,
        restAt: environmentRevealEnd,
        enterFrom: section.enterFrom,
      });
      return;
    }
    const enterStart = cursor + SECTION_TRANSITION.holdDuration;
    const restAt = enterStart + SECTION_TRANSITION.duration;
    sections.push({ id: section.id, enterStart, restAt, enterFrom: section.enterFrom });
    cursor = restAt;
  });

  // A final hold so the last section is not cut off at the very end of the page.
  const total = cursor + SECTION_TRANSITION.holdDuration;
  return { openingEnd, nightEnd, environmentRevealStart, sections, total };
}

/**
 * Which scene is "current" at a given timeline position. A section becomes
 * current halfway through its arrival.
 */
export function sceneAtTime(schedule: SceneSchedule, time: number): SceneId {
  let current: SceneId = "opening";
  for (const slot of schedule.sections) {
    const halfway = (slot.enterStart + slot.restAt) / 2;
    if (time >= halfway) current = slot.id;
  }
  return current;
}

/** Timeline position where a section sits at rest. Used by the navigation menu. */
export function restTimeOf(schedule: SceneSchedule, id: SectionId): number {
  return schedule.sections.find((slot) => slot.id === id)?.restAt ?? 0;
}

/**
 * Timeline positions where a scroll gesture should come to rest. The opening
 * exit and night sky each get their own stop so a single swipe cannot rush
 * through the whole opening sequence and night drift on the way to "who".
 */
export function snapStopsOf(schedule: SceneSchedule): number[] {
  const times = [
    0,
    schedule.openingEnd,
    schedule.nightEnd,
    ...schedule.sections.map((slot) => slot.restAt),
  ];
  return times.filter((time, index) => index === 0 || time !== times[index - 1]);
}
