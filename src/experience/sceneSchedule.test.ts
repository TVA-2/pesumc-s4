import { describe, expect, it } from "vitest";
import { NIGHT, OPENING, SECTION_ORDER, SECTION_TRANSITION } from "@/config/experience.config";
import { computeSceneSchedule, snapStopsOf } from "./sceneSchedule";

describe("computeSceneSchedule", () => {
  it("starts the first section only after the night sky has finished", () => {
    const schedule = computeSceneSchedule();
    const who = schedule.sections[0]!;

    expect(schedule.nightEnd).toBe(OPENING.exit.duration + NIGHT.duration);
    expect(who.id).toBe("who");
    expect(who.enterStart).toBe(schedule.nightEnd);
    expect(who.restAt).toBe(schedule.nightEnd + NIGHT.environmentRevealDuration);
  });

  it("brings the first section straight up from below", () => {
    const who = computeSceneSchedule().sections[0]!;
    expect(who.enterFrom).toEqual({ x: 0, y: 1 });
  });

  it("waits for the first reveal to finish before starting later sections", () => {
    const schedule = computeSceneSchedule();
    const who = schedule.sections[0]!;
    const features = schedule.sections[1]!;

    expect(features.enterStart).toBe(who.restAt + SECTION_TRANSITION.holdDuration);
    expect(schedule.total).toBe(schedule.sections.at(-1)!.restAt + SECTION_TRANSITION.holdDuration);
    expect(schedule.sections.map((slot) => slot.id)).toEqual(
      SECTION_ORDER.map((section) => section.id),
    );
  });

  it("stops separately after the opening exit and night sky drift", () => {
    const schedule = computeSceneSchedule();
    expect(snapStopsOf(schedule)).toEqual([
      0,
      schedule.openingEnd,
      schedule.nightEnd,
      ...schedule.sections.map((slot) => slot.restAt),
    ]);
  });
});
