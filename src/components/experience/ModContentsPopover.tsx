/**
 * MOD CONTENTS POPOVER
 * ====================
 * In-page overlay opened by the "View Mod Contents" button or the navigation
 * menu. The list is placeholder data taken from the current pesumc.top site
 * (see MOD_CONTENTS in site.content.ts).
 */
import { useEffect, useId, useRef } from "react";
import { MOD_CONTENTS } from "@/content/site.content";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function ModContentsPopover({ open, onClose }: Props) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusClose = () => closeButtonRef.current?.focus();
    const frame =
      typeof requestAnimationFrame === "function"
        ? requestAnimationFrame(focusClose)
        : window.setTimeout(focusClose, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => !element.hasAttribute("hidden"));
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const current = document.activeElement;
      if (event.shiftKey) {
        if (current === first || current === panel || !panel.contains(current)) {
          event.preventDefault();
          last.focus();
        }
      } else if (current === last || current === panel || !panel.contains(current)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(frame);
      else window.clearTimeout(frame);
      document.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused?.isConnected && !previouslyFocused.closest("[inert]")) {
        previouslyFocused.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="mod-popover"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current();
      }}
      onWheel={(event) => event.stopPropagation()}
      data-lenis-prevent
    >
      <div
        ref={panelRef}
        className="mod-popover__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-focus-target="mod-contents"
      >
        <header className="mod-popover__header">
          <div>
            <p className="mod-popover__eyebrow">PESU Minecraft</p>
            <h2 id={titleId} className="mod-popover__title">
              Mod Contents
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="mod-popover__close"
            onClick={() => onCloseRef.current()}
          >
            Close
          </button>
        </header>

        <p className="mod-popover__note">
          Placeholder list from the current pesumc.top site. Replace these entries with the Season 4
          modpack contents when they are ready.
        </p>

        <div className="mod-popover__body">
          {MOD_CONTENTS.map((category) => (
            <section key={category.title} className="mod-popover__category">
              <h3>{category.title}</h3>
              <ul>
                {category.items.map((item) => (
                  <li key={`${category.title}-${item.name}`} className="mod-popover__item">
                    {item.href ? (
                      <a href={item.href} target="_blank" rel="noopener noreferrer">
                        {item.name}
                      </a>
                    ) : (
                      <span className="mod-popover__item-name">{item.name}</span>
                    )}
                    {item.description ? (
                      <p className="mod-popover__item-description">{item.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
