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
  /** Increment to trigger a one-off auto-rotation spin (scheduled by the parent). */
  autoSpinSignal?: number;
};

const REST_ROT_X = -18;
const REST_ROT_Y = 24;
/** Spring stiffness/damping per 60fps frame for returning to rest. */
const ROTATION_STIFFNESS = 0.03;
const ROTATION_DAMPING = 0.88;
const TILT_STIFFNESS = 0.045;
const TILT_DAMPING = 0.84;
const SCALE_STIFFNESS = 0.06;
const SCALE_DAMPING = 0.86;
const DRAG_THRESHOLD_PX = 6;
const DRAG_SENSITIVITY = 0.45;
const DRAG_RESISTANCE = 0.92;
/** Hands control back to the spring when a held pointer stops moving. */
const DRAG_IDLE_MS = 120;
const MAX_FRAME_DT_MS = 33;
const FRAME_MS = 1000 / 60;
const MAX_ANGULAR_VELOCITY = 32;
const MAX_ROT_X = 85;
const BREATH_PERIOD_MS = 1800;
const BREATH_AMPLITUDE_PX = 3;
const HOVER_TILT_X_DEG = 12;
const HOVER_TILT_Y_DEG = 18;
/** Mouse movement this close to the cube also rotates it like a drag. */
const PROXIMITY_PADDING_PX = 120;
const HOVER_SCALE = 1.035;
/** Idle auto-rotation: an accelerating spin chosen by the shared scheduler. */
const AUTO_SPIN_ANGLES_DEG: readonly number[] = [120, 220];
const AUTO_SPIN_ACCEL_MIN_DEG_PER_SEC2 = 600;
const AUTO_SPIN_ACCEL_MAX_DEG_PER_SEC2 = 1400;
const AUTO_SPIN_PEAK_SPEED_MIN_DEG_PER_SEC = 360;
const AUTO_SPIN_PEAK_SPEED_MAX_DEG_PER_SEC = 720;
/** Stronger damping while the spring settles from an auto Y-axis spin. */
const AUTO_SPIN_SETTLE_DAMPING_Y = 0.8;

type CubeMotion = {
  rotX: number;
  rotY: number;
  velX: number;
  velY: number;
  tiltX: number;
  tiltY: number;
  tiltVelX: number;
  tiltVelY: number;
  scale: number;
  scaleVel: number;
};

type AutoSpin = {
  axis: "x" | "y";
  direction: 1 | -1;
  remainingDeg: number;
  velocityDegPerSec: number;
  accelerationDegPerSec2: number;
  peakSpeedDegPerSec: number;
};

function applyPointerRotation(motion: CubeMotion, dx: number, dy: number, elapsed: number) {
  const scale = DRAG_SENSITIVITY * DRAG_RESISTANCE;
  let deltaX = -dy * scale;
  const deltaY = dx * scale;

  // Add a little resistance when pushing past the vertical tilt limit.
  const projectedX = motion.rotX + deltaX;
  if (Math.abs(projectedX) > MAX_ROT_X) {
    const overshoot = Math.abs(projectedX) - MAX_ROT_X;
    deltaX -= Math.sign(deltaX) * overshoot * 0.75;
  }

  const frames = Math.max(elapsed / FRAME_MS, 0.25);
  const instantVelX = clamp(deltaX / frames, -MAX_ANGULAR_VELOCITY, MAX_ANGULAR_VELOCITY);
  const instantVelY = clamp(deltaY / frames, -MAX_ANGULAR_VELOCITY, MAX_ANGULAR_VELOCITY);
  motion.velX = clamp(
    motion.velX * 0.35 + instantVelX * 0.65,
    -MAX_ANGULAR_VELOCITY,
    MAX_ANGULAR_VELOCITY,
  );
  motion.velY = clamp(
    motion.velY * 0.35 + instantVelY * 0.65,
    -MAX_ANGULAR_VELOCITY,
    MAX_ANGULAR_VELOCITY,
  );
  motion.rotX = clamp(motion.rotX + deltaX, -MAX_ROT_X, MAX_ROT_X);
  motion.rotY += deltaY;
}

/** Returns the equivalent of `target` (mod 360) closest to `current`. */
function nearestEquivalentAngle(current: number, target: number) {
  const delta = ((((target - current + 540) % 360) + 360) % 360) - 180;
  return current + delta;
}

/** Wraps `angle` by whole turns so it stays within 180deg of `center`. */
function wrapAngleNear(angle: number, center: number) {
  const delta = ((((angle - center + 180) % 360) + 360) % 360) - 180;
  return center + delta;
}

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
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
  autoSpinSignal = 0,
}: Props) {
  const rotorRef = useRef<HTMLSpanElement>(null);
  const anchorRef = useRef<HTMLAnchorElement>(null);
  const pointerRef = useRef<{
    pointerId: number;
    lastX: number;
    lastY: number;
    lastMoveAt: number;
    draggedDistance: number;
    dragging: boolean;
  } | null>(null);
  const proximityRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    lastMoveAt: 0,
  });
  const motionRef = useRef<CubeMotion>({
    rotX: REST_ROT_X,
    rotY: REST_ROT_Y,
    velX: 0,
    velY: 0,
    tiltX: 0,
    tiltY: 0,
    tiltVelX: 0,
    tiltVelY: 0,
    scale: 1,
    scaleVel: 0,
  });
  const hoverRef = useRef(false);
  const tiltTargetRef = useRef({ x: 0, y: 0 });
  const lastFrameRef = useRef(0);
  const suppressClickRef = useRef(false);
  const pendingAutoSpinRef = useRef(false);
  const lastAutoSpinSignalRef = useRef(autoSpinSignal);
  const autoSpinRef = useRef<AutoSpin | null>(null);

  useEffect(() => {
    if (autoSpinSignal === lastAutoSpinSignalRef.current) return;
    lastAutoSpinSignalRef.current = autoSpinSignal;
    pendingAutoSpinRef.current = true;
  }, [autoSpinSignal]);

  useEffect(() => {
    const rotor = rotorRef.current;
    if (!rotor) return;

    if (reducedMotion) {
      motionRef.current = {
        rotX: REST_ROT_X,
        rotY: REST_ROT_Y,
        velX: 0,
        velY: 0,
        tiltX: 0,
        tiltY: 0,
        tiltVelX: 0,
        tiltVelY: 0,
        scale: 1,
        scaleVel: 0,
      };
      hoverRef.current = false;
      tiltTargetRef.current = { x: 0, y: 0 };
      proximityRef.current.active = false;
      pendingAutoSpinRef.current = false;
      autoSpinRef.current = null;
      rotor.style.transform = `rotateX(${REST_ROT_X}deg) rotateY(${REST_ROT_Y}deg)`;
      return;
    }
    if (!active) return;

    if (typeof requestAnimationFrame !== "function") {
      rotor.style.transform = `rotateX(${REST_ROT_X}deg) rotateY(${REST_ROT_Y}deg)`;
      return;
    }

    lastFrameRef.current = 0;
    proximityRef.current.active = false;
    let yAutoSettle = false;
    let rafId = 0;

    const tick = (now: number) => {
      const motion = motionRef.current;
      const pointer = pointerRef.current;
      const proximity = proximityRef.current;

      if (pointer?.dragging && now - pointer.lastMoveAt >= DRAG_IDLE_MS) {
        pointer.dragging = false;
      }
      if (proximity.active && now - proximity.lastMoveAt >= DRAG_IDLE_MS) {
        proximity.active = false;
      }
      const dragging = pointer?.dragging === true || proximity.active;

      if (dragging) {
        autoSpinRef.current = null;
        yAutoSettle = false;
      }

      if (pendingAutoSpinRef.current) {
        pendingAutoSpinRef.current = false;
        // Ignore a scheduled spin if the visitor is currently rotating the cube.
        if (!dragging) {
          autoSpinRef.current = {
            axis: Math.random() < 0.5 ? "x" : "y",
            direction: Math.random() < 0.5 ? -1 : 1,
            remainingDeg:
              AUTO_SPIN_ANGLES_DEG[Math.floor(Math.random() * AUTO_SPIN_ANGLES_DEG.length)] ?? 360,
            velocityDegPerSec: 0,
            accelerationDegPerSec2: randomBetween(
              AUTO_SPIN_ACCEL_MIN_DEG_PER_SEC2,
              AUTO_SPIN_ACCEL_MAX_DEG_PER_SEC2,
            ),
            peakSpeedDegPerSec: randomBetween(
              AUTO_SPIN_PEAK_SPEED_MIN_DEG_PER_SEC,
              AUTO_SPIN_PEAK_SPEED_MAX_DEG_PER_SEC,
            ),
          };
          yAutoSettle = false;
          motion.velX = 0;
          motion.velY = 0;
        }
      }

      const previousFrame = lastFrameRef.current;
      lastFrameRef.current = now;
      const dt =
        previousFrame === 0 ? FRAME_MS : clamp(now - previousFrame, 0, MAX_FRAME_DT_MS);
      const step = dt / FRAME_MS;

      if (step > 0) {
        const spin = autoSpinRef.current;
        if (!dragging && spin) {
          const dtSeconds = dt / 1000;
          spin.velocityDegPerSec = Math.min(
            spin.peakSpeedDegPerSec,
            spin.velocityDegPerSec + spin.accelerationDegPerSec2 * dtSeconds,
          );
          const spinDeg = Math.min(spin.remainingDeg, spin.velocityDegPerSec * dtSeconds);
          const delta = spin.direction * spinDeg;
          if (spin.axis === "x") {
            motion.rotX += delta;
          } else {
            motion.rotY += delta;
          }
          spin.remainingDeg -= spinDeg;

          // Let the other axis settle normally while this one turns.
          const restX = nearestEquivalentAngle(motion.rotX, REST_ROT_X);
          const restY = nearestEquivalentAngle(motion.rotY, REST_ROT_Y);
          const rotationDamping = Math.pow(ROTATION_DAMPING, step);
          if (spin.axis === "x") {
            motion.velY += (restY - motion.rotY) * ROTATION_STIFFNESS * step;
            motion.velY *= rotationDamping;
            motion.rotY += motion.velY * step;
          } else {
            motion.velX += (restX - motion.rotX) * ROTATION_STIFFNESS * step;
            motion.velX *= rotationDamping;
            motion.rotX += motion.velX * step;
          }

          if (spin.remainingDeg <= 0.001) {
            // Re-express the final angle as the closest whole-turn equivalent
            // so it stays usable by the spring and pointer limits without a
            // visual jump, then let the spring handle deceleration.
            motion.rotX = wrapAngleNear(motion.rotX, REST_ROT_X);
            motion.rotY = wrapAngleNear(motion.rotY, REST_ROT_Y);
            const carry = Math.min(
              MAX_ANGULAR_VELOCITY,
              spin.velocityDegPerSec / 60,
            );
            if (spin.axis === "x") {
              motion.velX = spin.direction * carry;
            } else {
              // Y auto-spins: let the spring settle from rest without carrying
              // forward momentum that would cause an abrupt direction reversal.
              motion.velY = 0;
              yAutoSettle = true;
            }
            autoSpinRef.current = null;
          }
        } else if (!dragging) {
          const restX = nearestEquivalentAngle(motion.rotX, REST_ROT_X);
          const restY = nearestEquivalentAngle(motion.rotY, REST_ROT_Y);
          motion.velX += (restX - motion.rotX) * ROTATION_STIFFNESS * step;
          motion.velY += (restY - motion.rotY) * ROTATION_STIFFNESS * step;
          const rotationDamping = Math.pow(
            yAutoSettle ? AUTO_SPIN_SETTLE_DAMPING_Y : ROTATION_DAMPING,
            step,
          );
          motion.velX *= rotationDamping;
          motion.velY *= rotationDamping;
          motion.rotX += motion.velX * step;
          motion.rotY += motion.velY * step;

          if (
            yAutoSettle &&
            Math.abs(restY - motion.rotY) < 0.5 &&
            Math.abs(motion.velY) < 0.05
          ) {
            yAutoSettle = false;
          }
        }

        const tiltTargetX = hoverRef.current && !dragging ? tiltTargetRef.current.x : 0;
        const tiltTargetY = hoverRef.current && !dragging ? tiltTargetRef.current.y : 0;
        const tiltDamping = Math.pow(TILT_DAMPING, step);
        motion.tiltVelX =
          (motion.tiltVelX + (tiltTargetX - motion.tiltX) * TILT_STIFFNESS * step) *
          tiltDamping;
        motion.tiltVelY =
          (motion.tiltVelY + (tiltTargetY - motion.tiltY) * TILT_STIFFNESS * step) *
          tiltDamping;
        motion.tiltX += motion.tiltVelX * step;
        motion.tiltY += motion.tiltVelY * step;

        const scaleTarget = hoverRef.current && !dragging ? HOVER_SCALE : 1;
        const scaleDamping = Math.pow(SCALE_DAMPING, step);
        motion.scaleVel =
          (motion.scaleVel + (scaleTarget - motion.scale) * SCALE_STIFFNESS * step) *
          scaleDamping;
        motion.scale += motion.scaleVel * step;
      }

      const bob = dragging
        ? 0
        : Math.sin((now / BREATH_PERIOD_MS) * Math.PI * 2) * BREATH_AMPLITUDE_PX;
      rotor.style.transform =
        `translate3d(0, ${bob.toFixed(2)}px, 0) ` +
        `scale3d(${motion.scale.toFixed(4)}, ${motion.scale.toFixed(4)}, ${motion.scale.toFixed(4)}) ` +
        `rotateX(${(motion.rotX + motion.tiltX).toFixed(2)}deg) ` +
        `rotateY(${(motion.rotY + motion.tiltY).toFixed(2)}deg)`;

      rafId = requestAnimationFrame(tick);
    };

    const handleWindowPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || pointerRef.current) return;
      const anchor = anchorRef.current;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const inside =
        event.clientX >= rect.left - PROXIMITY_PADDING_PX &&
        event.clientX <= rect.right + PROXIMITY_PADDING_PX &&
        event.clientY >= rect.top - PROXIMITY_PADDING_PX &&
        event.clientY <= rect.bottom + PROXIMITY_PADDING_PX;
      const proximity = proximityRef.current;

      if (!inside) {
        proximity.active = false;
        hoverRef.current = false;
        tiltTargetRef.current = { x: 0, y: 0 };
        return;
      }

      const now = performance.now();
      hoverRef.current = true;
      if (!proximity.active) {
        proximity.active = true;
        proximity.lastX = event.clientX;
        proximity.lastY = event.clientY;
        proximity.lastMoveAt = now;
        return;
      }

      const dx = event.clientX - proximity.lastX;
      const dy = event.clientY - proximity.lastY;
      proximity.lastX = event.clientX;
      proximity.lastY = event.clientY;
      if (dx === 0 && dy === 0) return;

      const elapsed = clamp(now - proximity.lastMoveAt, 4, 64);
      proximity.lastMoveAt = now;
      applyPointerRotation(motionRef.current, dx, dy, elapsed);
    };

    window.addEventListener("pointermove", handleWindowPointerMove);
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", handleWindowPointerMove);
      if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
    };
  }, [active, reducedMotion]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    suppressClickRef.current = false;
    hoverRef.current = false;
    tiltTargetRef.current = { x: 0, y: 0 };
    proximityRef.current.active = false;
    autoSpinRef.current = null;
    motionRef.current.velX = 0;
    motionRef.current.velY = 0;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointerRef.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
      lastMoveAt: performance.now(),
      draggedDistance: 0,
      dragging: true,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    const pointer = pointerRef.current;
    if (pointer) {
      if (pointer.pointerId !== event.pointerId) return;

      const now = performance.now();
      const dx = event.clientX - pointer.lastX;
      const dy = event.clientY - pointer.lastY;
      if (dx === 0 && dy === 0) return;

      pointer.lastX = event.clientX;
      pointer.lastY = event.clientY;
      pointer.draggedDistance += Math.hypot(dx, dy);
      pointer.dragging = true;

      const elapsed = clamp(now - pointer.lastMoveAt, 4, 64);
      pointer.lastMoveAt = now;
      applyPointerRotation(motionRef.current, dx, dy, elapsed);
      return;
    }

    if (reducedMotion || event.pointerType !== "mouse") return;

    // Tilt towards the cursor while hovering.
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    hoverRef.current = true;
    tiltTargetRef.current = {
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
    tiltTargetRef.current = { x: 0, y: 0 };
  };

  return (
    <a
      ref={anchorRef}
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
