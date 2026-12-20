/**
 * EXPERIENCE CONFIG
 * =================
 * Every number that shapes the motion of the site lives in this one file.
 * Change a value here, save, and the preview updates. Nothing else needs editing.
 *
 * TIME UNITS
 * ----------
 * The whole site is driven by ONE scroll-controlled timeline (see
 * `src/experience/buildMasterTimeline.ts`). Timeline durations below are measured
 * in "screens of scrolling": a duration of 1 means "the visitor scrolls one full
 * viewport height while this happens". 0.5 = half a screen, 2 = two screens.
 * Bigger number = slower, longer sequence.
 */

// ---------------------------------------------------------------------------
// LOADING SCREEN (ported from the current pesumc.top site)
// ---------------------------------------------------------------------------
export const LOADER = {
  /** Shortest time the loader stays up, so the map animation is never cut off (ms). */
  minimumDurationMs: 900,
  /** Pause on the finished map before the loader leaves (ms). */
  completeHoldMs: 120,
  /** Fade-out duration of the loader (seconds). */
  fadeOutSeconds: 0.25,
  /** Give up waiting for slow assets after this long (ms). */
  assetTimeoutMs: 5000,
  /** Skip the loader on repeat visits within the same browser tab (as the current site does). */
  skipOnRepeatVisit: true,
} as const;

// ---------------------------------------------------------------------------
// OPENING SCENE
// ---------------------------------------------------------------------------
export const OPENING = {
  /** The slow sideways drift of the background. Runs on its own clock, not on scroll. */
  pan: {
    /** "left" or "right". */
    direction: "left" as "left" | "right",
    /** How far the image travels, in % of the viewport width. Also how much wider than the screen the image is drawn. */
    distanceVw: 14,
    /** Seconds for one full pass. Speed = distance / duration, so raise this to slow the pan. */
    durationSeconds: 80,
    /**
     * What happens at the end of a pass. "yoyo" eases to a stop and drifts back,
     * which never shows a seam. "once" simply stops at the end.
     */
    loop: "yoyo" as "yoyo" | "once",
  },

  /** The tilted title. Perspective values are explained in OpeningScene.tsx. */
  title: {
    /** Distance of the imaginary camera from the page, in px. Smaller = more dramatic tilt. */
    perspectivePx: 520,
    /** How far the title plane leans back, in degrees. 0 = flat, facing the viewer. */
    tiltDegrees: 42,
    /** Vertical position of the vanishing point, in % of the screen height. */
    vanishingPointY: 28,
    /** Vertical position of the title block, in % of the screen height (its centre). */
    positionY: 52,
  },

  /** How the opening leaves the screen as the visitor scrolls. */
  exit: {
    /** Screens of scrolling the whole exit takes. */
    duration: 1,
    /** The background starts first; the title waits this long (in screens) before following. */
    titleDelay: 0.12,
    /** How far up the background slides, in % of its own height. */
    backgroundTravelPercent: 22,
    /** How far the title travels along its tilted plane, in % of the viewport height. */
    titleTravelVh: 110,
  },
} as const;

// ---------------------------------------------------------------------------
// NIGHT SKY
// ---------------------------------------------------------------------------
export type StarLayerConfig = {
  /** Number of stars in this layer on a desktop screen. */
  count: number;
  /** Possible star sizes in px. Each star picks one at random. Whole numbers keep the pixel look. */
  sizesPx: readonly number[];
  /** Lowest and highest opacity a star in this layer can have (0 to 1). */
  opacityRange: readonly [number, number];
  /** How far this layer drifts upward across the night sequence, in % of the viewport height. Different values per layer create the parallax. */
  travelVh: number;
};

export const NIGHT = {
  /** Screens of scrolling spent in the night sky after the opening has left. */
  duration: 1.5,
  /** Screens of scrolling the first environment takes to rise in, starting immediately after the night sky finishes. */
  environmentRevealDuration: 0.9,
  /** Height of the soft edge where the stars dissolve into the environment, in % of the viewport height. */
  environmentSoftEdgeVh: 45,
  /** On screens narrower than BREAKPOINTS.mobile, multiply every layer's star count by this. */
  mobileDensityFactor: 0.55,
  /** Change this number to get a different (but still repeatable) star arrangement. */
  randomSeed: 2024,
  /** Far layer first, near layer last. Add or remove entries freely. */
  layers: [
    { count: 150, sizesPx: [1, 2], opacityRange: [0.3, 0.65], travelVh: 14 },
    { count: 80, sizesPx: [2, 3], opacityRange: [0.5, 0.85], travelVh: 34 },
    { count: 34, sizesPx: [3, 4], opacityRange: [0.7, 1], travelVh: 62 },
  ] as readonly StarLayerConfig[],
} as const;

// ---------------------------------------------------------------------------
// SECTIONS AND THEIR TRANSITIONS
// ---------------------------------------------------------------------------
/**
 * `enterFrom` says where a section comes FROM, as a fraction of the screen:
 *   { x: 1, y: 0 }  slides in from the right  (horizontal)
 *   { x: -1, y: 0 } slides in from the left   (horizontal)
 *   { x: 0, y: 1 }  rises from below          (vertical)
 *   { x: 0.12, y: 1 } rises from below with a slight sideways drift (subtle diagonal)
 * The previous section moves away in the opposite direction.
 *
 * On phones, every section ignores these directions and moves vertically only,
 * so scrolling never slides the page sideways.
 *
 * "who" rises in immediately after the night sky finishes (see NIGHT above),
 * so it does not use a section-to-section transition.
 */
export type SectionId = "who" | "features" | "world" | "join" | "creators" | "community";

export const SECTION_ORDER: readonly { id: SectionId; enterFrom: { x: number; y: number } }[] = [
  { id: "who", enterFrom: { x: 0, y: 1 } },
  { id: "features", enterFrom: { x: 1, y: 0 } },
  { id: "world", enterFrom: { x: 0.12, y: 1 } },
  { id: "join", enterFrom: { x: -1, y: 0 } },
  { id: "creators", enterFrom: { x: 0, y: 1 } },
  { id: "community", enterFrom: { x: 1, y: 0.1 } },
];

export const SECTION_TRANSITION = {
  /**
   * Screens of scrolling a section rests fully on screen before the next transition begins.
   * Kept at 0 so every snapped step is continuous motion with no dead scroll.
   */
  holdDuration: 0,
  /** Screens of scrolling one section-to-section transition takes. */
  duration: 1,
  /**
   * Screens the text waits before it starts moving with its section. The
   * background starts immediately, so the text visibly lags behind it. Both the
   * arriving and leaving text use this same delay.
   */
  contentLag: 0.16,
  /** GSAP ease name for transitions. "none" is perfectly linear; "power2.inOut" starts and ends gently. */
  ease: "power2.inOut",
} as const;

// ---------------------------------------------------------------------------
// "WHO ARE WE?" LAYOUT
// ---------------------------------------------------------------------------
/**
 * Manual nudges for the first section. Every value is a pixel offset from the
 * responsive CSS layout, so small visual adjustments never require component
 * changes. Positive X moves right; positive Y moves down.
 */
export const WHO_LAYOUT = {
  desktop: {
    contentPaddingTop: 48,
    contentPaddingBottom: 28,
    copyOffsetX: 0,
    copyOffsetY: 0,
    actionsOffsetX: 0,
    actionsOffsetY: 0,
    cubesOffsetX: 0,
    cubesOffsetY: -90,
    cubeSizePx: 150,
    cubeGapPx: 32,
  },
  mobile: {
    contentPaddingTop: 20,
    contentPaddingBottom: 16,
    copyOffsetX: 0,
    copyOffsetY: 0,
    actionsOffsetX: 0,
    actionsOffsetY: 0,
    cubesOffsetX: 0,
    cubesOffsetY: 0,
    cubeSizePx: 70,
    cubeGapPx: 10,
  },
} as const;

// ---------------------------------------------------------------------------
// SCROLLING
// ---------------------------------------------------------------------------
export const SCROLL = {
  /** Lenis smoothing. 1 = no smoothing, 0.05 = very floaty. */
  smoothness: 0.1,
  /** Mouse-wheel distance multiplier. */
  wheelMultiplier: 1,
  /** Seconds one desktop snap step takes. Lower is snappier; higher is smoother. */
  snapDurationSeconds: 0.7,
} as const;

// ---------------------------------------------------------------------------
// NAVIGATION MENU (command block)
// ---------------------------------------------------------------------------
export const NAVIGATION = {
  /** Size of the command-block button in px. */
  iconSizePx: 44,
  /** Seconds the menu takes to unfold. */
  unfoldSeconds: 0.45,
  /** Starting angle of the fold, in degrees. The menu swings from this angle to 0 (flat). */
  unfoldAngleDegrees: -75,
  /** Delay between one menu item appearing and the next (seconds). */
  itemStaggerSeconds: 0.045,
  /** Seconds of the quick fade that hides the jump when a menu item is chosen. */
  jumpFadeSeconds: 0.3,
} as const;

// ---------------------------------------------------------------------------
// SCROLL INDICATOR (the white dot)
// ---------------------------------------------------------------------------
export const SCROLL_INDICATOR = {
  /** Diameter of the dot in px. */
  sizePx: 8,
  /** Length of the invisible rail the dot travels along, in % of the viewport height. */
  railLengthVh: 36,
  /** Distance from the right edge of the screen in px. */
  edgeOffsetPx: 10,
} as const;

// ---------------------------------------------------------------------------
// PERSISTENT SERVER IP
// ---------------------------------------------------------------------------
export const PERSISTENT_IP = {
  /** Vertical position on the right edge, in % of the screen height. 50 = halfway up. */
  positionY: 62,
  /** Distance from the right edge in px. */
  edgeOffsetPx: 26,
  /** How long the "Copied" confirmation stays (ms). */
  copiedMessageMs: 1800,
} as const;

// ---------------------------------------------------------------------------
// RESPONSIVE BREAKPOINTS
// ---------------------------------------------------------------------------
export const BREAKPOINTS = {
  /** Below this width (px) the site uses its phone settings (fewer stars). */
  mobile: 640,
} as const;
