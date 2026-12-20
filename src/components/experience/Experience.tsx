/**
 * EXPERIENCE
 * ==========
 * The top-level component. It lays out the page and hands the motion to
 * `useExperience`.
 *
 * PAGE STRUCTURE
 * --------------
 *   <main class="stage">      fixed to the screen; every scene is layered inside it
 *     NightSky                bottom layer, always there
 *     OpeningScene            covers the sky until it scrolls away
 *     Section backgrounds     one layer per section, below all section text
 *     Section content         text layers, above every section background
 *   </main>
 *   <div class="scroll-track">  an empty, very tall element. It is the only thing
 *                               that actually scrolls; its height decides how long
 *                               the journey is (one screen per timeline unit).
 *   NavigationMenu, PersistentServerIp, ScrollIndicator   fixed overlays
 *   LoadingScreen             shown first, on top of everything
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { LOADER, NIGHT, type SectionId } from "@/config/experience.config";
import { ASSETS } from "@/assets";
import { useExperience } from "@/experience/useExperience";
import { snapStopsOf } from "@/experience/sceneSchedule";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { LoadingScreen } from "./LoadingScreen";
import { NavigationMenu } from "./NavigationMenu";
import { NightSky } from "./NightSky";
import { OpeningScene } from "./OpeningScene";
import { PersistentServerIp } from "./PersistentServerIp";
import { ScrollIndicator } from "./ScrollIndicator";
import { CommunitySection } from "./sections/CommunitySection";
import { CreatorsSection } from "./sections/CreatorsSection";
import { FeaturesSection } from "./sections/FeaturesSection";
import { JoinSection } from "./sections/JoinSection";
import { WhoSection } from "./sections/WhoSection";
import { WorldSection } from "./sections/WorldSection";

const LOADED_FLAG = "pesu_loaded_s4_prototype";
/** Images that must be ready before the loader leaves. */
const PRELOAD_IMAGES = [ASSETS.openingBackground, ASSETS.whoEnvironment, ASSETS.navigationIcon];

export function Experience() {
  const stageRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { loading, leaving, progress, finishLoading } = useLoadingState();
  const [openModContents, setOpenModContents] = useState(false);

  const { schedule, activeScene, jumpToSection } = useExperience({
    stageRef,
    trackRef,
    locked: loading,
    reducedMotion,
  });
  const activeSection = activeScene === "opening" ? null : activeScene;
  const snapStops = snapStopsOf(schedule);

  const handleNavigate = useCallback(
    (section: SectionId, focus?: string, openPopover?: string) => {
      const shouldOpenModContents = openPopover === "mod-contents";
      if (!shouldOpenModContents) setOpenModContents(false);
      jumpToSection(section, () => {
        if (shouldOpenModContents) setOpenModContents(true);
        if (!focus) return;
        // Wait a moment for the section to become interactive, then move focus to the requested link.
        window.setTimeout(() => {
          stageRef.current?.querySelector<HTMLElement>(`[data-focus-target="${focus}"]`)?.focus();
        }, 80);
      });
    },
    [jumpToSection],
  );

  return (
    <>
      <main
        ref={stageRef}
        className="stage"
        // The soft edge between sky and environment is read by experience.css.
        style={{ ["--soft-edge" as string]: `${NIGHT.environmentSoftEdgeVh}vh` }}
      >
        <NightSky />
        <OpeningScene />
        <WhoSection
          active={activeScene === "who"}
          openModContents={openModContents}
          onOpenModContentsChange={setOpenModContents}
          reducedMotion={reducedMotion}
        />
        <FeaturesSection active={activeScene === "features"} />
        <WorldSection active={activeScene === "world"} />
        <JoinSection active={activeScene === "join"} />
        <CreatorsSection active={activeScene === "creators"} />
        <CommunitySection active={activeScene === "community"} />
        <div data-anim="jump-veil" className="jump-veil" aria-hidden="true" />
        <ScrollIndicator />
      </main>

      {/* Height = (timeline length + 1) screens: one screen is always visible, the rest is scrolled through. */}
      <div
        ref={trackRef}
        className="scroll-track"
        style={{ height: `${(schedule.total + 1) * 100}vh` }}
        aria-hidden="true"
      >
        {snapStops.map((time) => (
          <div key={time} className="scroll-stop" style={{ top: `${time * 100}vh` }} />
        ))}
      </div>

      <NavigationMenu
        activeSection={activeSection}
        onNavigate={handleNavigate}
        reducedMotion={reducedMotion}
      />
      <PersistentServerIp visible={activeSection !== null} />

      {loading ? (
        <div
          className="loader-layer"
          data-leaving={leaving}
          style={{ transitionDuration: `${LOADER.fadeOutSeconds}s` }}
        >
          <LoadingScreen progress={progress} onGenerated={finishLoading} />
        </div>
      ) : null}
    </>
  );
}

/**
 * Tracks asset loading for the loading screen. `progress` rises as each image
 * and the fonts finish; the loader leaves once it reaches 100 and the map
 * animation completes.
 */
function useLoadingState() {
  const [loading, setLoading] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (LOADER.skipOnRepeatVisit && sessionStorage.getItem(LOADED_FLAG) === "1") {
      setLoading(false);
      return;
    }

    let cancelled = false;
    let done = 0;
    const total = PRELOAD_IMAGES.length + 1; // +1 for the fonts
    const step = () => {
      done += 1;
      if (!cancelled) setProgress(Math.min(100, Math.round((done / total) * 100)));
    };

    PRELOAD_IMAGES.forEach((src) => {
      const image = new Image();
      image.onload = step;
      image.onerror = step;
      image.src = src;
    });
    void document.fonts.ready.then(step, step);

    // Never let a slow connection hold the visitor on the loader forever.
    const timeout = window.setTimeout(() => !cancelled && setProgress(100), LOADER.assetTimeoutMs);
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, []);

  const finishLoading = useCallback(() => {
    sessionStorage.setItem(LOADED_FLAG, "1");
    setLeaving(true); // start the fade
    window.setTimeout(() => setLoading(false), LOADER.fadeOutSeconds * 1000);
  }, []);

  return { loading, leaving, progress, finishLoading };
}
