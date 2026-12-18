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
  /** The last part of the night during which the first environment rises in (screens). Must be smaller than `duration`. */
  environmentRevealDuration: 0.9,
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
 * `enterFrom` says where a section comes FROM, as a fraction of the screen.
 * Every section arrives from the right-hand side, in one of two ways:
 *   { x: 1, y: 0 }  slides in from the right
 *   { x: 1, y: 1 }  slides in from the bottom-right corner (diagonal)
 * Keep x above 0 and y at 0 or above: the soft blended edge (see `edgeFeather`
 * below) is drawn on the left side of a section, and on its top when y > 0.
 * The previous section moves away in the opposite direction.
 *
 * "who" is the first section: it arrives out of the night sky while the stars fade.
 */
export type SectionId = "who" | "features" | "world" | "join" | "creators" | "community";

export const SECTION_ORDER: readonly { id: SectionId; enterFrom: { x: number; y: number } }[] = [
  { id: "who", enterFrom: { x: 1, y: 1 } },
  { id: "features", enterFrom: { x: 1, y: 0 } },
  { id: "world", enterFrom: { x: 1, y: 1 } },
  { id: "join", enterFrom: { x: 1, y: 0 } },
  { id: "creators", enterFrom: { x: 1, y: 1 } },
  { id: "community", enterFrom: { x: 1, y: 0 } },
];

export const SECTION_TRANSITION = {
  /** Screens of scrolling a section rests fully on screen before the next transition begins. */
  holdDuration: 0.6,
  /** Screens of scrolling one section-to-section transition takes. */
  duration: 1,
  /**
   * How far the leaving section moves compared with the arriving one.
   * 1 = they travel together like one long strip. Lower values make the leaving
   * section lag behind and get covered, which adds depth.
   */
  exitParallax: 0.3,
  /** Extra drift of a section's text relative to its background while it arrives, in % of the screen. 0 turns it off. */
  contentDriftPercent: 6,
  /**
   * EDGE FEATHER: how wide the soft, see-through edge of an arriving section is.
   * The section dissolves into the one before it across this distance, so no
   * hard page boundary is visible. Bigger = softer and more blended; 0 = hard edge.
   */
  edgeFeather: {
    /** Width of the soft left edge, in % of the screen width. */
    widthVw: 36,
    /** Height of the soft top edge (diagonal arrivals only), in % of the screen height. */
    heightVh: 44,
  },
  /**
   * How much of a transition the leaving section's text takes to fade out (0 to 1).
   * Stops two sections' text from showing through each other in the soft edge.
   */
  leavingTextFadePortion: 0.6,
  /** GSAP ease name for transitions. "none" is perfectly linear; "power2.inOut" starts and ends gently. */
  ease: "power2.inOut",
} as const;

// ---------------------------------------------------------------------------
// SCROLLING
// ---------------------------------------------------------------------------
export const SCROLL = {
  /** Lenis smoothing. 1 = no smoothing, 0.05 = very floaty. */
  smoothness: 0.1,
  /** Mouse-wheel distance multiplier. */
  wheelMultiplier: 1,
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
