/**
 * NAVIGATION MENU
 * ===============
 * A command-block button fixed to the left edge. Clicking it unfolds a short
 * vertical list of links that jump straight to a section.
 *
 * HOW THE UNFOLD WORKS
 * --------------------
 * The list is hinged on its left edge (`transform-origin: left`) and starts
 * rotated around the Y axis, edge-on to the viewer. The animation swings it
 * to 0 degrees (flat). The wrapper has `perspective`, so the swing is drawn
 * in 3D. The links then fade in one after another (`stagger`).
 *
 * The animation is built once and simply played forwards (open) or backwards
 * (close).
 */
import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { NAVIGATION, type SectionId } from "@/config/experience.config";
import { NAVIGATION_LINKS } from "@/content/site.content";
import { ASSETS } from "@/assets";

type Props = {
  /** The section currently on screen, or null during the opening. */
  activeSection: SectionId | null;
  onNavigate: (section: SectionId, focus?: string, openPopover?: string) => void;
  reducedMotion: boolean;
};

export function NavigationMenu({ activeSection, onNavigate, reducedMotion }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const animationRef = useRef<gsap.core.Timeline | null>(null);
  const menuId = useId();

  // Build the unfold animation once.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ paused: true });
      timeline.fromTo(
        list,
        { rotateY: reducedMotion ? 0 : NAVIGATION.unfoldAngleDegrees, autoAlpha: 0 },
        { rotateY: 0, autoAlpha: 1, duration: NAVIGATION.unfoldSeconds, ease: "power3.out" },
      );
      timeline.fromTo(
        list.children,
        { autoAlpha: 0, x: reducedMotion ? 0 : -14 },
        {
          autoAlpha: 1,
          x: 0,
          duration: 0.3,
          ease: "power2.out",
          stagger: NAVIGATION.itemStaggerSeconds,
        },
        NAVIGATION.unfoldSeconds * 0.35,
      );
      animationRef.current = timeline;
    }, list);
    return () => {
      animationRef.current = null;
      context.revert();
    };
  }, [reducedMotion]);

  // Play forwards to open, backwards (a little faster) to close.
  useEffect(() => {
    const timeline = animationRef.current;
    if (!timeline) return;
    if (open) timeline.timeScale(1).play();
    else timeline.timeScale(1.6).reverse();
  }, [open]);

  // Close with Escape or by clicking anywhere outside the menu.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <nav ref={rootRef} className="site-nav" aria-label="Site sections">
      <button
        type="button"
        className="site-nav__trigger"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setOpen((value) => !value)}
        style={{ width: NAVIGATION.iconSizePx, height: NAVIGATION.iconSizePx }}
      >
        <img src={ASSETS.navigationIcon} alt="" draggable={false} />
      </button>

      <div className="site-nav__camera">
        <ul id={menuId} ref={listRef} className="site-nav__list">
          {NAVIGATION_LINKS.map((link) => (
            <li key={link.label}>
              <button
                type="button"
                className="site-nav__link"
                aria-current={!link.focus && link.section === activeSection ? "true" : undefined}
                onClick={() => {
                  setOpen(false); // close after a selection
                  onNavigate(link.section, link.focus, link.openPopover);
                }}
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
