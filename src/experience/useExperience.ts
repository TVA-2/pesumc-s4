/**
 * useExperience
 * =============
 * Wires four things together and cleans all of them up when the page closes:
 *
 * 1. LENIS (smooth scrolling). Lenis eases the page's scroll position towards
 *    where the wheel/touch asked it to go, which removes the stepped feel of a
 *    mouse wheel. It still scrolls the real page, so the keyboard, touch and
 *    browser search keep working.
 *
 * 2. SCROLLTRIGGER. It watches the tall, empty "scroll track" element. The
 *    track's height is what gives the page something to scroll through. As the
 *    track passes the viewport, ScrollTrigger reports progress from 0 to 1 and
 *    moves the master timeline's playhead to the same fraction ("scrub").
 *
 * 3. THE MASTER TIMELINE (buildMasterTimeline.ts), which positions every layer.
 *
 * 4. SNAP. On desktop, Lenis Snap moves one resting stop per wheel gesture.
 *    On phones, native CSS scroll snap (with scroll-snap-stop: always) handles
 *    one section per swipe without Lenis intercepting touch.
 *
 * Scroll position ─▶ ScrollTrigger progress ─▶ timeline playhead ─▶ layer transforms
 */
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Snap from "lenis/snap";
import {
  BREAKPOINTS,
  NAVIGATION,
  OPENING,
  SCROLL,
  type SectionId,
} from "@/config/experience.config";
import { useIsNarrowScreen } from "@/hooks/use-is-narrow-screen";
import { buildMasterTimeline } from "./buildMasterTimeline";
import {
  computeSceneSchedule,
  restTimeOf,
  sceneAtTime,
  snapStopsOf,
  type SceneId,
} from "./sceneSchedule";

/** Decelerating ease: starts quickly and settles smoothly without a dead pause. */
function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

type Options = {
  stageRef: RefObject<HTMLElement | null>;
  trackRef: RefObject<HTMLElement | null>;
  /** Scrolling stays locked while this is true (used by the loading screen). */
  locked: boolean;
  reducedMotion: boolean;
};

export function useExperience({ stageRef, trackRef, locked, reducedMotion }: Options) {
  const schedule = useMemo(() => computeSceneSchedule(), []);
  const verticalOnly = useIsNarrowScreen(BREAKPOINTS.mobile);
  const [activeScene, setActiveScene] = useState<SceneId>("opening");
  const lenisRef = useRef<Lenis | null>(null);
  const snapRef = useRef<Snap | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const hasResetScrollRef = useRef(false);

  useEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;

    // A refresh always returns to the opening scene, regardless of the previous scroll position.
    // Later rebuilds (resize, reduced-motion change, hot update) keep the visitor's place.
    if (!hasResetScrollRef.current) {
      hasResetScrollRef.current = true;
      window.scrollTo(0, 0);
    }

    gsap.registerPlugin(ScrollTrigger);
    // Phone browsers resize the window when the address bar hides; ignoring that avoids jumps.
    ScrollTrigger.config({ ignoreMobileResize: true });

    // gsap.context records everything created inside it, so one revert() undoes it all.
    const context = gsap.context(() => {
      const timeline = buildMasterTimeline({ stage, schedule, reducedMotion, verticalOnly });

      // The slow background pan runs on its own clock; it only plays on the opening scene.
      const pan = reducedMotion ? null : createBackgroundPan(stage);

      let lastScene: SceneId | null = null;
      triggerRef.current = ScrollTrigger.create({
        animation: timeline,
        trigger: track,
        start: "top top", // progress 0 when the top of the track meets the top of the screen
        end: "bottom bottom", // progress 1 when the bottom of the track meets the bottom of the screen
        scrub: true, // tie the playhead directly to scroll (Lenis already supplies the smoothing)
        invalidateOnRefresh: true, // re-read function-based values (pixel distances) after a resize
        onUpdate: (self) => {
          const scene = sceneAtTime(schedule, self.progress * schedule.total);
          if (scene === lastScene) return; // only touch React when the scene really changes
          lastScene = scene;
          setActiveScene(scene);
          if (pan) {
            if (scene === "opening") pan.play();
            else pan.pause();
          }
        },
      });
    }, stage);

    // Desktop uses Lenis for smooth wheel scrolling and Snap. Phones use native
    // scrolling with CSS scroll snap so touch momentum stays reliable.
    let removeTicker: (() => void) | null = null;
    let updateSnapPoints: (() => void) | null = null;
    let removeSnapPoints: Array<() => void> = [];
    let snap: Snap | null = null;

    if (!reducedMotion && !verticalOnly) {
      const lenis = new Lenis({
        lerp: SCROLL.smoothness,
        wheelMultiplier: SCROLL.wheelMultiplier,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      // Drive Lenis from GSAP's frame loop so both update in the same frame.
      const onTick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);
      removeTicker = () => gsap.ticker.remove(onTick);

      // `lock` makes every wheel/touch gesture move exactly one stop.
      const snapInstance = new Snap(lenis, {
        type: "lock",
        debounce: 0,
        duration: SCROLL.snapDurationSeconds,
        easing: easeOutCubic,
      });
      snap = snapInstance;
      snapRef.current = snapInstance;

      const stopTimes = snapStopsOf(schedule);
      const updatePoints = () => {
        removeSnapPoints.forEach((remove) => remove());
        removeSnapPoints = [];
        const trigger = triggerRef.current;
        if (!trigger) return;
        for (const time of stopTimes) {
          const y = Math.round(
            trigger.start + (time / schedule.total) * (trigger.end - trigger.start),
          );
          removeSnapPoints.push(snapInstance.add(y));
        }
      };
      updateSnapPoints = updatePoints;

      updatePoints();
      ScrollTrigger.addEventListener("refresh", updatePoints);
    }

    return () => {
      if (updateSnapPoints) ScrollTrigger.removeEventListener("refresh", updateSnapPoints);
      removeSnapPoints.forEach((remove) => remove());
      snap?.destroy();
      snapRef.current = null;
      removeTicker?.();
      lenisRef.current?.destroy();
      lenisRef.current = null;
      triggerRef.current = null;
      context.revert();
    };
  }, [stageRef, trackRef, schedule, reducedMotion, verticalOnly]);

  // Lock scrolling while the loading screen is up.
  useEffect(() => {
    const root = document.documentElement;
    if (locked) {
      lenisRef.current?.stop();
      snapRef.current?.stop();
      root.style.overflow = "hidden";
    } else {
      lenisRef.current?.start();
      snapRef.current?.start();
      root.style.overflow = "";
    }
    return () => {
      root.style.overflow = "";
    };
  }, [locked]);

  /**
   * Jump straight to a section (used by the menu). The timeline position of the
   * section is converted back into a scroll position:
   *   scrollY = trackStart + (sectionTime / totalTime) × scrollable distance
   * A quick fade hides the jump so the visitor does not see every scene rush past.
   */
  const jumpToSection = useCallback(
    (id: SectionId, onArrive?: () => void) => {
      const trigger = triggerRef.current;
      const veil = stageRef.current?.querySelector<HTMLElement>('[data-anim="jump-veil"]');
      if (!trigger) return;
      const fraction = restTimeOf(schedule, id) / schedule.total;
      const target = Math.round(trigger.start + fraction * (trigger.end - trigger.start));

      const go = () => {
        if (lenisRef.current) lenisRef.current.scrollTo(target, { immediate: true, force: true });
        else window.scrollTo(0, target);
        ScrollTrigger.update();
        onArrive?.();
      };

      if (!veil) return go();
      gsap
        .timeline()
        .to(veil, { autoAlpha: 1, duration: NAVIGATION.jumpFadeSeconds, ease: "power1.out" })
        .add(go)
        .to(
          veil,
          { autoAlpha: 0, duration: NAVIGATION.jumpFadeSeconds, ease: "power1.in" },
          "+=0.05",
        );
    },
    [schedule, stageRef],
  );

  return { schedule, activeScene, jumpToSection };
}

/**
 * BACKGROUND PAN — the image is drawn wider than the screen by `distanceVw`,
 * then slid sideways by that same amount, so its edge never shows.
 * With loop "yoyo" it eases to a stop and drifts back: no visible seam.
 */
function createBackgroundPan(stage: HTMLElement) {
  const image = stage.querySelector<HTMLElement>('[data-anim="opening-pan"]');
  if (!image) return null;
  const { direction, distanceVw, durationSeconds, loop } = OPENING.pan;
  const from = direction === "left" ? 0 : -distanceVw;
  const to = direction === "left" ? -distanceVw : 0;
  return gsap.fromTo(
    image,
    { x: `${from}vw` },
    {
      x: `${to}vw`,
      duration: durationSeconds,
      ease: loop === "yoyo" ? "sine.inOut" : "none",
      repeat: loop === "yoyo" ? -1 : 0,
      yoyo: loop === "yoyo",
    },
  );
}
