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
  /** When true, sliding is replaced by gentle cross-fades. */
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
  addScrollIndicator(timeline, find, schedule);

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
 */
function addEnvironmentReveal(timeline: gsap.core.Timeline, find: Find, schedule: SceneSchedule, reducedMotion: boolean) {
  const first = schedule.sections[0];
  if (!first) return;
  const panel = find(`section-${first.id}`);
  const content = find(`section-content-${first.id}`);
  const stars = find("starfield");
  const duration = first.restAt - first.enterStart;

  if (reducedMotion) {
    gsap.set(panel, { autoAlpha: 0 });
    timeline.to(panel, { autoAlpha: 1, duration }, first.enterStart);
  } else {
    // Start one screen below, plus the height of the soft edge, so no part of it shows early.
    // (The panel is exactly one screen tall, so 1% of its height = 1vh.)
    gsap.set(panel, { yPercent: 100 + NIGHT.environmentSoftEdgeVh, autoAlpha: 0 });
    timeline.set(panel, { autoAlpha: 1 }, first.enterStart);
    timeline.to(panel, { yPercent: 0, duration, ease: "power1.out" }, first.enterStart);
  }
  timeline.to(stars, { autoAlpha: 0, duration }, first.enterStart);

  // The text arrives during the second half of the reveal.
  gsap.set(content, { autoAlpha: 0, y: reducedMotion ? 0 : 40 });
  timeline.to(content, { autoAlpha: 1, y: 0, duration: duration * 0.5, ease: "power2.out" }, first.enterStart + duration * 0.5);
}

/**
 * SECTION TRANSITIONS — the arriving section starts off-screen in the direction
 * given by `enterFrom` and slides to the centre. The leaving section slides the
 * opposite way, more slowly (`exitParallax`), and is covered by the new one.
 * xPercent/yPercent are percentages of the element's own size; each panel fills
 * the screen, so 100 = one full screen away.
 */
function addSectionTransitions(timeline: gsap.core.Timeline, find: Find, schedule: SceneSchedule, reducedMotion: boolean) {
  const { exitParallax, contentDriftPercent, ease } = SECTION_TRANSITION;

  schedule.sections.forEach((slot, index) => {
    if (index === 0) return; // handled by the environment reveal
    const previous = schedule.sections[index - 1];
    if (!previous) return;

    const arriving = find(`section-${slot.id}`);
    const arrivingContent = find(`section-content-${slot.id}`);
    const leaving = find(`section-${previous.id}`);
    const duration = slot.restAt - slot.enterStart;
    const { x, y } = slot.enterFrom;

    if (reducedMotion) {
      gsap.set(arriving, { autoAlpha: 0 });
      timeline.to(arriving, { autoAlpha: 1, duration }, slot.enterStart);
      return;
    }

    // Start position: off-screen and hidden until its turn comes.
    gsap.set(arriving, { xPercent: x * 100, yPercent: y * 100, autoAlpha: 0 });
    timeline.set(arriving, { autoAlpha: 1 }, slot.enterStart);
    timeline.to(arriving, { xPercent: 0, yPercent: 0, duration, ease }, slot.enterStart);

    // The text drifts a little further than its background, adding depth.
    if (contentDriftPercent > 0) {
      timeline.from(
        arrivingContent,
        { xPercent: x * contentDriftPercent, yPercent: y * contentDriftPercent, duration, ease },
        slot.enterStart,
      );
    }

    timeline.to(
      leaving,
      { xPercent: -x * 100 * exitParallax, yPercent: -y * 100 * exitParallax, duration, ease },
      slot.enterStart,
    );
    // Once fully covered, hide the old section so the browser stops drawing it.
    timeline.set(leaving, { autoAlpha: 0 }, slot.restAt);
  });
}

/** SCROLL INDICATOR — the dot slides down its rail across the whole timeline. */
function addScrollIndicator(timeline: gsap.core.Timeline, find: Find, schedule: SceneSchedule) {
  const dot = find("scroll-dot")[0];
  const rail = find("scroll-rail")[0];
  if (!dot || !rail) return;
  timeline.to(dot, { y: () => rail.clientHeight - dot.clientHeight, duration: schedule.total }, 0);
}
