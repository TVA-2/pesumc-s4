/**
 * PANEL GEOMETRY
 * ==============
 * Every section panel is drawn LARGER than the screen, so that its edges never
 * show as a line while pages change:
 *
 *      feather         the screen           overscan
 *   ├───────────┼──────────────────────┼───────────┤
 *   see-through      what you see at       spare picture that
 *   to solid         rest                  slides into view when
 *   (soft edge)                            this panel moves away
 *
 * - FEATHER sits on the side(s) the panel arrives from (left, and top for a
 *   diagonal arrival). A CSS mask fades it, so the panel dissolves into the
 *   page before it.
 * - OVERSCAN sits on the opposite side(s). When the NEXT panel arrives, this
 *   one slides away a little (`exitParallax`); the overscan fills the gap so
 *   its far edge is never exposed.
 *
 * This file only does arithmetic. SectionPanel.tsx uses it for the sizes and
 * buildMasterTimeline.ts uses it to convert "screens" into percentages.
 */
import { SECTION_ORDER, SECTION_TRANSITION, type SectionId } from "@/config/experience.config";

export type PanelGeometry = {
  /** Where the panel arrives from (copied from the config). */
  enterFrom: { x: number; y: number };
  /** Soft edge on the left, in % of the screen width. */
  featherX: number;
  /** Soft edge on the top, in % of the screen height. */
  featherY: number;
  /** Spare width on the right, in % of the screen width. */
  overscanX: number;
  /** Spare height on the bottom, in % of the screen height. */
  overscanY: number;
  /** Full panel width and height, in % of the screen. */
  width: number;
  height: number;
};

export function panelGeometry(id: SectionId): PanelGeometry {
  const index = SECTION_ORDER.findIndex((section) => section.id === id);
  const enterFrom = SECTION_ORDER[index]?.enterFrom ?? { x: 1, y: 0 };
  const next = SECTION_ORDER[index + 1]?.enterFrom ?? { x: 0, y: 0 };
  const { edgeFeather, exitParallax } = SECTION_TRANSITION;

  const featherX = enterFrom.x > 0 ? edgeFeather.widthVw : 0;
  const featherY = enterFrom.y > 0 ? edgeFeather.heightVh : 0;
  // This panel will slide away by (next direction × exitParallax) screens; cover exactly that.
  const overscanX = Math.abs(next.x) * exitParallax * 100;
  const overscanY = Math.abs(next.y) * exitParallax * 100;

  return {
    enterFrom,
    featherX,
    featherY,
    overscanX,
    overscanY,
    width: 100 + featherX + overscanX,
    height: 100 + featherY + overscanY,
  };
}

/**
 * GSAP's xPercent/yPercent are percentages of the ELEMENT's size, and a panel
 * is bigger than the screen. These convert a distance in screens (1 = one full
 * screen) into that percentage.
 */
export function screensToXPercent(geometry: PanelGeometry, screens: number) {
  return (screens * 100 * 100) / geometry.width;
}
export function screensToYPercent(geometry: PanelGeometry, screens: number) {
  return (screens * 100 * 100) / geometry.height;
}

/**
 * The off-screen starting position of a panel: far enough that its soft edge
 * is off screen too (one screen plus the feather, in the arrival direction).
 */
export function panelStartPercent(geometry: PanelGeometry) {
  const { enterFrom, featherX, featherY } = geometry;
  return {
    xPercent: screensToXPercent(geometry, enterFrom.x * (1 + featherX / 100)),
    yPercent: screensToYPercent(geometry, enterFrom.y * (1 + featherY / 100)),
  };
}
