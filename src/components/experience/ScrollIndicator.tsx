/**
 * SCROLL INDICATOR
 * ================
 * A single white dot that slides down an invisible rail as the visitor moves
 * through the site. Its movement is one line in buildMasterTimeline.ts
 * (addScrollIndicator); size and position come from SCROLL_INDICATOR.
 *
 * Clicking or dragging along the rail scrolls the page to that position.
 */
import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { SCROLL_INDICATOR } from "@/config/experience.config";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function ScrollIndicator() {
  const { sizePx, railLengthVh, edgeOffsetPx } = SCROLL_INDICATOR;
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<number | null>(null);

  const scrollFromPointer = (clientY: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const travel = Math.max(rect.height - sizePx, 1);
    const fraction = clamp((clientY - rect.top - sizePx / 2) / travel, 0, 1);
    const root = document.scrollingElement ?? document.documentElement;
    const maxScroll = Math.max(root.scrollHeight - window.innerHeight, 0);
    if (maxScroll <= 0) return;
    window.scrollTo({ top: fraction * maxScroll, behavior: "auto" });
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    dragRef.current = event.pointerId;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    scrollFromPointer(event.clientY);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current !== event.pointerId) return;
    scrollFromPointer(event.clientY);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current !== event.pointerId) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div
      ref={railRef}
      data-anim="scroll-rail"
      className="scroll-rail"
      aria-hidden="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={() => {
        dragRef.current = null;
      }}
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
