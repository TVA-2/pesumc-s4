/**
 * MASTER TIMELINE
 * ===============
 * One GSAP timeline describes the whole journey from the opening title to the
 * last section. It never plays by itself: ScrollTrigger (see useExperience.ts)
 * moves its playhead to match the scroll position. Scroll to 40% of the page
 * and the timeline sits at 40% of its length. Scrolling back rewinds it.
 *
 * HOW ELEMENTS ARE FOUND
 * ----------------------
 * Components mark the layers they want animated with a `data-anim="..."`
 * attribute. This file looks those up inside the stage, so components hold no
 * animation code and this file holds no markup.
 *
 * WHAT IS ANIMATED
 * ----------------
 * Only `transform` (x, y, xPercent, yPercent) and `opacity`. The browser can
 * animate these on the graphics card without recalculating the page layout,
 * which is what keeps the motion smooth on ordinary hardware.
 */
import gsap from "gsap";
import {
  NIGHT,
  OPENING,
  SECTION_TRANSITION,
} from "@/config/experience.config";
import type { SceneSchedule } from "./sceneSchedule";

type BuildOptions = {
  stage: HTMLElement;
  schedule: SceneSchedule;
  /** When true, sections swap instantly instead of sliding. */
  reducedMotion: boolean;
};

export function buildMasterTimeline({ stage, schedule, reducedMotion }: BuildOptions) {
  // `find("name")` returns the elements inside the stage marked data-anim="name".
  const select = gsap.utils.selector(stage);
  const find = (name: string) => select(`[data-anim="${name}"]`);

  // ease "none" = linear. With scroll-driven motion, linear means the layer
  // moves in exact proportion to the scroll wheel.
  const timeline = gsap.timeline({ paused: true, defaults: { ease: "none" } });

  addOpeningExit(timeline, find, schedule, reducedMotion);
  addNightSky(timeline, find, schedule, reducedMotion);
  addEnvironmentReveal(timeline, find, schedule, reducedMotion);
  addSectionTransitions(timeline, find, schedule, reducedMotion);
  addScrollIndicator(timeline, schedule);

  // Keep the timeline exactly as long as the schedule says, so scroll
  // positions and navigation jumps always line up with the sections.
  timeline.set({}, {}, schedule.total);

  return timeline;
}

type Find = (name: string) => HTMLElement[];

/**
 * OPENING EXIT — the background and the title leave as two separate layers.
 * The background starts at position 0; the title starts `titleDelay` later.
 * Because they start at different moments and travel different distances,
 * they slide against each other: that offset is the parallax.
 */
function addOpeningExit(timeline: gsap.core.Timeline, find: Find, schedule: SceneSchedule, reducedMotion: boolean) {
  const { exit } = OPENING;
  const background = find("opening-background");
  const title = find("opening-title");

  timeline.to(
    background,
    {
      yPercent: reducedMotion ? 0 : -exit.backgroundTravelPercent,
      autoAlpha: 0, // autoAlpha = opacity, plus visibility:hidden once it reaches 0
      duration: schedule.openingEnd,
      ease: "power1.in", // fades slowly at first so the image does not vanish too early
    },
    0,
  );

  timeline.to(
    title,
    {
      // The title element sits inside a tilted plane (see OpeningScene.tsx), so
      // moving it "up" in its own coordinates makes it recede into the distance.
      // A function value is re-read on resize, so it always matches the screen.
      y: () => (reducedMotion ? 0 : -(exit.titleTravelVh / 100) * window.innerHeight),
      autoAlpha: 0,
      duration: Math.max(0.1, schedule.openingEnd - exit.titleDelay),
      ease: "power1.in",
    },
    exit.titleDelay,
  );
}

/**
 * NIGHT SKY — every star layer drifts upward over the same stretch of scroll,
 * but each travels a different distance (`travelVh`). Far layers move a little,
 * near layers move a lot. Same time, different distance = different speed.
 */
function addNightSky(timeline: gsap.core.Timeline, find: Find, schedule: SceneSchedule, reducedMotion: boolean) {
  if (reducedMotion) return;
  find("star-layer").forEach((layer, index) => {
    const travelVh = NIGHT.layers[index]?.travelVh ?? 0;
    timeline.to(
      layer,
      { y: () => -(travelVh / 100) * window.innerHeight, duration: schedule.nightEnd },
      0,
    );
  });
}

/**
 * ENVIRONMENT REVEAL — the first environment rises from below while the stars
 * fade. Its top edge is a soft gradient (CSS mask in experience.css), so the
 * sky appears to turn into the landscape instead of being covered by a hard line.
 *
 * Background and text are separate layers. The text starts later than its
 * background, which gives it the same parallax lag as every later section.
 */
function addEnvironmentReveal(timeline: gsap.core.Timeline, find: Find, schedule: SceneSchedule, reducedMotion: boolean) {
  const first = schedule.sections[0];
  if (!first) return;
  const background = find(`section-background-${first.id}`);
  const text = find(`section-${first.id}`);
  const stars = find("starfield");
  const duration = first.restAt - first.enterStart;
  const lag = Math.min(SECTION_TRANSITION.contentLag, duration * 0.9);
  const textStart = first.enterStart + lag;
  const textDuration = duration - lag;

  if (reducedMotion) {
    // Instant visibility change: section text never fades.
    gsap.set([...background, ...text], { autoAlpha: 0 });
    timeline.set([...background, ...text], { autoAlpha: 1 }, first.enterStart);
  } else {
    // Start one screen below, plus the height of the soft edge, so no part of it shows early.
    // The background is taller than the screen for its mask, so its vertical
    // offset is set in pixels; the text layer is exactly one screen tall.
    const fromVh = 100 + NIGHT.environmentSoftEdgeVh;
    gsap.set(background, { y: () => (fromVh / 100) * window.innerHeight, autoAlpha: 0 });
    gsap.set(text, { yPercent: fromVh, autoAlpha: 0 });
    timeline.set(background, { autoAlpha: 1 }, first.enterStart);
    timeline.to(background, { y: 0, duration, ease: "power1.out" }, first.enterStart);
    timeline.set(text, { autoAlpha: 1 }, textStart);
    timeline.to(text, { yPercent: 0, duration: textDuration, ease: "power1.out" }, textStart);
  }
  timeline.to(stars, { autoAlpha: 0, duration }, first.enterStart);
}

/**
 * SECTION TRANSITIONS — backgrounds and text move as separate layers.
 *
 * Backgrounds start immediately and travel exactly one full screen, so the
 * leaving and arriving backgrounds meet edge-to-edge with no overlap.
 *
 * Text waits `contentLag` before it starts moving. It travels the same full
 * distance, so both outgoing and incoming text lag behind their backgrounds and
 * still finish in the correct place. Text is never faded.
 * Backgrounds use viewport pixels on Y (their heights can include a soft edge);
 * text layers are one screen tall, so their yPercent maps 100 = one screen.
 */
function addSectionTransitions(timeline: gsap.core.Timeline, find: Find, schedule: SceneSchedule, reducedMotion: boolean) {
  const { contentLag, ease } = SECTION_TRANSITION;

  schedule.sections.forEach((slot, index) => {
    if (index === 0) return; // handled by the environment reveal
    const previous = schedule.sections[index - 1];
    if (!previous) return;

    const arrivingBackground = find(`section-background-${slot.id}`);
    const arriving = find(`section-${slot.id}`);
    const leavingBackground = find(`section-background-${previous.id}`);
    const leaving = find(`section-${previous.id}`);
    const duration = slot.restAt - slot.enterStart;
    const lag = Math.min(contentLag, duration * 0.9);
    const textStart = slot.enterStart + lag;
    const textDuration = duration - lag;
    const { x, y } = slot.enterFrom;

    if (reducedMotion) {
      // Instant swap: no sliding and no text fades.
      gsap.set([...arrivingBackground, ...arriving], { autoAlpha: 0 });
      timeline.set([...arrivingBackground, ...arriving], { autoAlpha: 1 }, slot.enterStart);
      timeline.set([...leavingBackground, ...leaving], { autoAlpha: 0 }, slot.enterStart);
      return;
    }

    // Start positions: off-screen and hidden until each layer's turn comes.
    // Backgrounds move by viewport pixels on the Y axis because the "who"
    // background is taller than the screen for its soft edge; this keeps every
    // seam at exactly one viewport from edge to edge.
    gsap.set(arrivingBackground, {
      xPercent: x * 100,
      y: () => y * window.innerHeight,
      autoAlpha: 0,
    });
    gsap.set(arriving, { xPercent: x * 100, yPercent: y * 100, autoAlpha: 0 });

    // Backgrounds move immediately and stitch edge-to-edge.
    timeline.set(arrivingBackground, { autoAlpha: 1 }, slot.enterStart);
    timeline.to(
      arrivingBackground,
      { xPercent: 0, y: 0, duration, ease },
      slot.enterStart,
    );
    timeline.to(
      leavingBackground,
      { xPercent: -x * 100, y: () => -y * window.innerHeight, duration, ease },
      slot.enterStart,
    );

    // Text follows the same path, but starts late. No opacity animation.
    timeline.set(arriving, { autoAlpha: 1 }, textStart);
    timeline.to(
      arriving,
      { xPercent: 0, yPercent: 0, duration: textDuration, ease },
      textStart,
    );
    timeline.to(
      leaving,
      { xPercent: -x * 100, yPercent: -y * 100, duration: textDuration, ease },
      textStart,
    );

    // Once both layers are fully off-screen, hide them so the browser stops drawing them.
    timeline.set([...leavingBackground, ...leaving], { autoAlpha: 0 }, slot.restAt);
  });
}

/**
 * SCROLL INDICATOR — the dot slides down its rail across the whole timeline.
 * The indicator is a fixed overlay outside the stage, so it is looked up in
 * the document rather than with `find`.
 */
function addScrollIndicator(timeline: gsap.core.Timeline, schedule: SceneSchedule) {
  const dot = document.querySelector<HTMLElement>('[data-anim="scroll-dot"]');
  const rail = document.querySelector<HTMLElement>('[data-anim="scroll-rail"]');
  if (!dot || !rail) return;
  timeline.to(dot, { y: () => rail.clientHeight - dot.clientHeight, duration: schedule.total }, 0);
}
