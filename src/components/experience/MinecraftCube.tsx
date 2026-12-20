/**
 * MINECRAFT CUBE
 * ==============
 * A reusable 6-sided CSS 3D cube used for the community links in "Who are we?".
 *
 * Motion is driven by requestAnimationFrame and refs, so dragging or hovering a
 * cube never causes a React re-render. On phones a swipe rotates the cube; a
 * clean tap (drag distance below DRAG_THRESHOLD_PX) follows the link normally.
 */
import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/utils";

export type CubeFaceTextures = {
  front: string;
  back: string;
  left: string;
  right: string;
  top: string;
  bottom: string;
};

type Props = {
  href: string;
  /** Full accessible description, e.g. "Open PESU Minecraft on Discord". */
  label: string;
  faces: CubeFaceTextures;
  /** Pauses the animation loop while the section is off screen. */
  active: boolean;
  reducedMotion: boolean;
  /** Optional short text printed on the front face. */
  caption?: string;
  sizePx?: number;
  className?: string;
};

const REST_ROT_X = -18;
const REST_ROT_Y = 24;
const HOVER_LERP_DAMPING = 0.08;
const IDLE_RETURN_MS = 1500;
const DRAG_THRESHOLD_PX = 6;
const DRAG_SENSITIVITY = 0.55;
const MAX_ROT_X = 85;
const BREATH_PERIOD_MS = 1800;
const BREATH_AMPLITUDE_PX = 3;
const HOVER_TILT_X_DEG = 12;
const HOVER_TILT_Y_DEG = 18;

/** Returns the equivalent of `target` (mod 360) closest to `current`. */
function nearestEquivalentAngle(current: number, target: number) {
  const delta = ((((target - current + 540) % 360) + 360) % 360) - 180;
  return current + delta;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function MinecraftCube({
  href,
  label,
  faces,
  active,
  reducedMotion,
  caption,
  sizePx,
  className,
}: Props) {
  const rotorRef = useRef<HTMLSpanElement>(null);
  const pointerRef = useRef<{
    pointerId: number;
    lastX: number;
    lastY: number;
    draggedDistance: number;
  } | null>(null);
  const rotationRef = useRef({ x: REST_ROT_X, y: REST_ROT_Y });
  const targetRef = useRef({ x: REST_ROT_X, y: REST_ROT_Y });
  const hoverRef = useRef(false);
  const hoverOffsetRef = useRef({ x: 0, y: 0 });
  const lastInteractionRef = useRef(0);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    const rotor = rotorRef.current;
    if (!rotor) return;

    if (reducedMotion) {
      rotationRef.current = { x: REST_ROT_X, y: REST_ROT_Y };
      targetRef.current = { x: REST_ROT_X, y: REST_ROT_Y };
      rotor.style.transform = `rotateX(${REST_ROT_X}deg) rotateY(${REST_ROT_Y}deg)`;
      return;
    }
    if (!active) return;

    if (typeof requestAnimationFrame !== "function") {
      rotor.style.transform = `rotateX(${REST_ROT_X}deg) rotateY(${REST_ROT_Y}deg)`;
      return;
    }

    lastInteractionRef.current = 0;
    let rafId = 0;

    const tick = (now: number) => {
      const rotation = rotationRef.current;

      if (!pointerRef.current) {
        const idle = now - lastInteractionRef.current >= IDLE_RETURN_MS;
        if (idle) {
          const restY = nearestEquivalentAngle(rotation.y, REST_ROT_Y);
          const hover = hoverRef.current ? hoverOffsetRef.current : { x: 0, y: 0 };
          targetRef.current.x = REST_ROT_X + hover.x;
          targetRef.current.y = restY + hover.y;
        }

        rotation.x += (targetRef.current.x - rotation.x) * HOVER_LERP_DAMPING;
        rotation.y += (targetRef.current.y - rotation.y) * HOVER_LERP_DAMPING;
      }

      const bob = Math.sin((now / BREATH_PERIOD_MS) * Math.PI * 2) * BREATH_AMPLITUDE_PX;
      rotor.style.transform =
        `translate3d(0, ${bob.toFixed(2)}px, 0) ` +
        `rotateX(${rotation.x.toFixed(2)}deg) rotateY(${rotation.y.toFixed(2)}deg)`;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    };
  }, [active, reducedMotion]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    suppressClickRef.current = false;
    hoverRef.current = false;
    hoverOffsetRef.current = { x: 0, y: 0 };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointerRef.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
      draggedDistance: 0,
    };
    targetRef.current = { ...rotationRef.current };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    const pointer = pointerRef.current;
    if (pointer) {
      if (pointer.pointerId !== event.pointerId) return;

      const dx = event.clientX - pointer.lastX;
      const dy = event.clientY - pointer.lastY;
      pointer.lastX = event.clientX;
      pointer.lastY = event.clientY;
      pointer.draggedDistance += Math.hypot(dx, dy);

      rotationRef.current = {
        x: clamp(rotationRef.current.x - dy * DRAG_SENSITIVITY, -MAX_ROT_X, MAX_ROT_X),
        y: rotationRef.current.y + dx * DRAG_SENSITIVITY,
      };
      targetRef.current = { ...rotationRef.current };
      return;
    }

    if (reducedMotion || event.pointerType !== "mouse") return;

    // Gentle tilt towards the cursor while hovering.
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    hoverRef.current = true;
    hoverOffsetRef.current = {
      x: -ny * HOVER_TILT_X_DEG,
      y: nx * HOVER_TILT_Y_DEG,
    };
  };

  const finishPointer = (event: ReactPointerEvent<HTMLAnchorElement>, cancelled = false) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return;

    pointerRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    lastInteractionRef.current = performance.now();
    targetRef.current = { ...rotationRef.current };
    if (cancelled || pointer.draggedDistance >= DRAG_THRESHOLD_PX) {
      suppressClickRef.current = true;
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    finishPointer(event);
  };

  const handlePointerCancel = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    finishPointer(event, true);
  };

  const handlePointerLeave = () => {
    hoverRef.current = false;
    hoverOffsetRef.current = { x: 0, y: 0 };
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("minecraft-cube", className)}
      aria-label={label}
      title={label}
      draggable={false}
      onDragStart={(event) => event.preventDefault()}
      onClick={(event) => {
        if (!suppressClickRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClickRef.current = false;
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") hoverRef.current = true;
      }}
      onPointerLeave={handlePointerLeave}
      style={sizePx ? { ["--cube-size" as string]: `${sizePx}px` } : undefined}
    >
      <span className="minecraft-cube__camera" aria-hidden="true">
        <span
          ref={rotorRef}
          className="minecraft-cube__rotor"
          style={{ transform: `rotateX(${REST_ROT_X}deg) rotateY(${REST_ROT_Y}deg)` }}
        >
          <span className="minecraft-cube__face minecraft-cube__face--front">
            <img src={faces.front} alt="" draggable={false} decoding="async" />
            {caption ? <span className="minecraft-cube__caption">{caption}</span> : null}
          </span>
          <span className="minecraft-cube__face minecraft-cube__face--back">
            <img src={faces.back} alt="" draggable={false} decoding="async" />
          </span>
          <span className="minecraft-cube__face minecraft-cube__face--left">
            <img src={faces.left} alt="" draggable={false} decoding="async" />
          </span>
          <span className="minecraft-cube__face minecraft-cube__face--right">
            <img src={faces.right} alt="" draggable={false} decoding="async" />
          </span>
          <span className="minecraft-cube__face minecraft-cube__face--top">
            <img src={faces.top} alt="" draggable={false} decoding="async" />
          </span>
          <span className="minecraft-cube__face minecraft-cube__face--bottom">
            <img src={faces.bottom} alt="" draggable={false} decoding="async" />
          </span>
        </span>
      </span>
    </a>
  );
}
