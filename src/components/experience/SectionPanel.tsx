/**
 * SECTION PANEL
 * =============
 * The shared shell of every section. Each section is rendered as two sibling
 * layers so text can never be covered by another section's background:
 *   section-background-<id>  the full-screen background, below all text
 *   section-<id>             the text layer, above every background
 *   section-content-<id>     the inner text block
 *
 * Panels that are not on screen are marked `inert`, so the keyboard and screen
 * readers skip their links.
 */
import type { CSSProperties, ReactNode } from "react";
import type { SectionId } from "@/config/experience.config";

type Props = {
  id: SectionId;
  heading: string;
  active: boolean;
  /** Optional full-screen background image. */
  backgroundSrc?: string;
  /** Keep the section heading for assistive technology but hide it visually. */
  hideHeading?: boolean;
  /** Extra class names for the inner content wrapper. */
  contentClassName?: string;
  /** Inline styles (often CSS custom properties) for the content wrapper. */
  contentStyle?: CSSProperties;
  /** Optional fixed overlay rendered outside the sliding text layer. */
  overlay?: ReactNode;
  children: ReactNode;
};

export function SectionPanel({
  id,
  heading,
  active,
  backgroundSrc,
  hideHeading = false,
  contentClassName,
  contentStyle,
  overlay,
  children,
}: Props) {
  const headingId = `${id}-heading`;
  return (
    <>
      <div
        data-anim={`section-background-${id}`}
        className={`panel-background panel-background--${id}`}
        aria-hidden="true"
      >
        {backgroundSrc ? (
          <img src={backgroundSrc} alt="" decoding="async" draggable={false} />
        ) : null}
      </div>
      <section
        id={id}
        data-anim={`section-${id}`}
        className={`panel panel--${id}`}
        aria-labelledby={headingId}
        inert={!active}
      >
        <div
          data-anim={`section-content-${id}`}
          className={contentClassName ? `panel__content ${contentClassName}` : "panel__content"}
          style={contentStyle}
        >
          <h2 id={headingId} className={hideHeading ? "sr-only" : "panel__heading"}>
            {heading}
          </h2>
          {children}
        </div>
      </section>
      {active ? overlay : null}
    </>
  );
}
