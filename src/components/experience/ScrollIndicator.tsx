/**
 * SCROLL INDICATOR
 * ================
 * A single white dot that slides down an invisible rail as the visitor moves
 * through the site. Its movement is one line in buildMasterTimeline.ts
 * (addScrollIndicator); size and position come from SCROLL_INDICATOR.
 */
import { SCROLL_INDICATOR } from "@/config/experience.config";

export function ScrollIndicator() {
  const { sizePx, railLengthVh, edgeOffsetPx } = SCROLL_INDICATOR;
  return (
    <div
      data-anim="scroll-rail"
      className="scroll-rail"
      aria-hidden="true"
      style={{ height: `${railLengthVh}vh`, right: edgeOffsetPx, width: sizePx }}
    >
      <span
        data-anim="scroll-dot"
        className="scroll-rail__dot"
        style={{ width: sizePx, height: sizePx }}
      />
    </div>
  );
}
