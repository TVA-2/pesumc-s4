/**
 * SECTION PANEL
 * =============
 * The shared shell of every section. Each panel fills the screen and is stacked
 * on top of the others inside the stage; the master timeline slides panels in
 * and out. The two `data-anim` names are how the timeline finds them:
 *   section-<id>          the whole panel (background + content)
 *   section-content-<id>  just the text, which drifts slightly for depth
 *
 * Every panel also carries a soft, see-through leading edge (set here from the
 * config, drawn by the mask in experience.css) so pages blend into each other.
 *
 * Panels that are not on screen are marked `inert`, so the keyboard and screen
 * readers skip their links.
 */
import type { ReactNode } from "react";
import type { SectionId } from "@/config/experience.config";
import { panelGeometry } from "@/experience/panelGeometry";

type Props = {
  id: SectionId;
  heading: string;
  active: boolean;
  /** Optional full-screen background image. */
  backgroundSrc?: string;
  children: ReactNode;
};

export function SectionPanel({ id, heading, active, backgroundSrc, children }: Props) {
  const headingId = `${id}-heading`;
  // The panel is larger than the screen: a soft edge where it arrives from and
  // spare picture on the far side (see panelGeometry.ts). experience.css reads these.
  const geometry = panelGeometry(id);
  const sizeStyle = {
    ["--feather-x" as string]: `${geometry.featherX}vw`,
    ["--feather-y" as string]: `${geometry.featherY}vh`,
    ["--overscan-x" as string]: `${geometry.overscanX}vw`,
    ["--overscan-y" as string]: `${geometry.overscanY}vh`,
  };
  return (
    <section
      id={id}
      data-anim={`section-${id}`}
      className={`panel panel--${id}`}
      style={sizeStyle}
      aria-labelledby={headingId}
      inert={!active}
    >
      {backgroundSrc ? (
        <div className="panel__background" aria-hidden="true">
          <img src={backgroundSrc} alt="" decoding="async" draggable={false} />
        </div>
      ) : null}
      <div data-anim={`section-content-${id}`} className="panel__content">
        <h2 id={headingId} className="panel__heading">
          {heading}
        </h2>
        {children}
      </div>
    </section>
  );
}
