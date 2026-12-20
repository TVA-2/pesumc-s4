/**
 * OPENING SCENE
 * =============
 * Two independent layers:
 *
 *   1. BACKGROUND  - the full-screen image. An inner element pans sideways on
 *                    its own clock; the outer element is moved by scroll.
 *   2. TITLE       - "PESU / MINECRAFT", tilted back like the Star Wars crawl.
 *
 * HOW THE PERSPECTIVE WORKS
 * -------------------------
 * `perspective` on the "camera" element places an imaginary viewer that many
 * pixels in front of the screen. Anything inside that is rotated or pushed
 * along the Z axis (towards/away from the viewer) is then drawn with real
 * foreshortening: far parts get smaller.
 *
 * The "plane" element is rotated around the X axis (`rotateX`), so its top
 * edge leans away from the viewer. The title lies on that plane. When scroll
 * moves the title upward ON THE PLANE, it travels away from the camera and
 * shrinks towards the vanishing point (`perspective-origin`).
 *
 * The scroll-driven movement itself is defined in buildMasterTimeline.ts.
 */
import { OPENING } from "@/config/experience.config";
import { OPENING_TITLE } from "@/content/site.content";
import { ASSETS } from "@/assets";

export function OpeningScene() {
  const { pan, title } = OPENING;

  return (
    <div className="opening">
      {/* Layer 1: background. Outer = scroll, inner image = slow pan. */}
      <div data-anim="opening-background" className="opening__background">
        <img
          data-anim="opening-pan"
          className="opening__image"
          src={ASSETS.openingBackground}
          alt=""
          fetchPriority="high"
          decoding="async"
          draggable={false}
          // Drawn wider than the screen by the pan distance, so the pan never reveals an edge.
          style={{ width: `calc(100% + ${pan.distanceVw}vw)` }}
        />
        <div className="opening__shade" />
      </div>

      {/* Layer 2: title. camera -> tilted plane -> title (moved by scroll). */}
      <div
        className="opening__camera"
        style={{
          perspective: `${title.perspectivePx}px`,
          perspectiveOrigin: `50% ${title.vanishingPointY}%`,
        }}
      >
        <div
          className="opening__plane"
          style={{
            top: `${title.positionY}%`,
            transform: `translateY(-50%) rotateX(${title.tiltDegrees}deg)`,
          }}
        >
          <h1 data-anim="opening-title" className="opening__title">
            <span>{OPENING_TITLE.lineOne}</span>
            <span>{OPENING_TITLE.lineTwo}</span>
          </h1>
        </div>
      </div>
    </div>
  );
}
