/**
 * SECTION 01 - WHO ARE WE?
 * The first environment. Its background rises out of the night sky (see
 * addEnvironmentReveal in buildMasterTimeline.ts).
 *
 * The layout is controlled by WHO_LAYOUT in experience.config.ts (injected as
 * CSS custom properties below) so positions can be nudged without editing JSX.
 */
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { ASSETS } from "@/assets";
import { WHO_LAYOUT } from "@/config/experience.config";
import { SERVER, WHO } from "@/content/site.content";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { CopyableIp } from "../CopyableIp";
import { MinecraftCube } from "../MinecraftCube";
import { ModContentsPopover } from "../ModContentsPopover";
import { SectionPanel } from "../SectionPanel";

type Props = {
  active: boolean;
  /** Optional controlled popover state (used by the navigation menu). */
  openModContents?: boolean;
  onOpenModContentsChange?: (open: boolean) => void;
  reducedMotion?: boolean;
};

const WHO_LAYOUT_STYLE = {
  "--who-desktop-pad-top": `${WHO_LAYOUT.desktop.contentPaddingTop}px`,
  "--who-desktop-pad-bottom": `${WHO_LAYOUT.desktop.contentPaddingBottom}px`,
  "--who-desktop-copy-x": `${WHO_LAYOUT.desktop.copyOffsetX}px`,
  "--who-desktop-copy-y": `${WHO_LAYOUT.desktop.copyOffsetY}px`,
  "--who-desktop-actions-x": `${WHO_LAYOUT.desktop.actionsOffsetX}px`,
  "--who-desktop-actions-y": `${WHO_LAYOUT.desktop.actionsOffsetY}px`,
  "--who-desktop-cubes-x": `${WHO_LAYOUT.desktop.cubesOffsetX}px`,
  "--who-desktop-cubes-y": `${WHO_LAYOUT.desktop.cubesOffsetY}px`,
  "--who-desktop-cube-size": `${WHO_LAYOUT.desktop.cubeSizePx}px`,
  "--who-desktop-cube-gap": `${WHO_LAYOUT.desktop.cubeGapPx}px`,
  "--who-mobile-pad-top": `${WHO_LAYOUT.mobile.contentPaddingTop}px`,
  "--who-mobile-pad-bottom": `${WHO_LAYOUT.mobile.contentPaddingBottom}px`,
  "--who-mobile-copy-x": `${WHO_LAYOUT.mobile.copyOffsetX}px`,
  "--who-mobile-copy-y": `${WHO_LAYOUT.mobile.copyOffsetY}px`,
  "--who-mobile-actions-x": `${WHO_LAYOUT.mobile.actionsOffsetX}px`,
  "--who-mobile-actions-y": `${WHO_LAYOUT.mobile.actionsOffsetY}px`,
  "--who-mobile-cubes-x": `${WHO_LAYOUT.mobile.cubesOffsetX}px`,
  "--who-mobile-cubes-y": `${WHO_LAYOUT.mobile.cubesOffsetY}px`,
  "--who-mobile-cube-size": `${WHO_LAYOUT.mobile.cubeSizePx}px`,
  "--who-mobile-cube-gap": `${WHO_LAYOUT.mobile.cubeGapPx}px`,
} as CSSProperties;

export function WhoSection({
  active,
  openModContents,
  onOpenModContentsChange,
  reducedMotion,
}: Props) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const motionReduced = reducedMotion ?? prefersReducedMotion;
  const [internalOpen, setInternalOpen] = useState(false);
  const controlled = openModContents !== undefined;
  const modContentsOpen = active && (controlled ? openModContents : internalOpen);

  const setModContentsOpen = useCallback(
    (open: boolean) => {
      if (!controlled) setInternalOpen(open);
      onOpenModContentsChange?.(open);
    },
    [controlled, onOpenModContentsChange],
  );

  // Leaving the Who section always closes the overlay.
  useEffect(() => {
    if (active) return;
    if (!controlled) setInternalOpen(false);
    onOpenModContentsChange?.(false);
  }, [active, controlled, onOpenModContentsChange]);

  const closeModContents = useCallback(() => {
    setModContentsOpen(false);
  }, [setModContentsOpen]);

  return (
    <SectionPanel
      id="who"
      heading={WHO.heading}
      hideHeading
      active={active}
      backgroundSrc={ASSETS.whoEnvironment}
      contentClassName="who-panel__content"
      contentStyle={WHO_LAYOUT_STYLE}
      overlay={<ModContentsPopover open={modContentsOpen} onClose={closeModContents} />}
    >
      <div className="who-layout">
        <div className="who-copy">
          <p className="panel__lead">{WHO.introduction}</p>
          <dl className="who-server">
            <dt>Server IP</dt>
            <dd>
              <CopyableIp className="who-server__value" />
            </dd>
          </dl>
        </div>

        <div className="who-actions">
          <a
            className="pixel-button pixel-button--primary"
            data-focus-target="modpack-download"
            href={SERVER.modpackUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Download Modpack
          </a>
          <button
            type="button"
            className="pixel-button"
            aria-haspopup="dialog"
            aria-expanded={modContentsOpen}
            onClick={() => setModContentsOpen(true)}
          >
            View Mod Contents
          </button>
        </div>

        <nav className="who-cubes" aria-label="Community links">
          <MinecraftCube
            href={SERVER.discordUrl}
            label="Open PESU Minecraft on Discord (opens in a new tab)"
            caption="Discord"
            faces={ASSETS.cube}
            active={active}
            reducedMotion={motionReduced}
          />
          <MinecraftCube
            href={SERVER.youtubeUrl}
            label="Open PESU Minecraft on YouTube (opens in a new tab)"
            caption="YouTube"
            faces={ASSETS.cube}
            active={active}
            reducedMotion={motionReduced}
          />
          <MinecraftCube
            href={SERVER.instagramUrl}
            label="Open PESU Minecraft on Instagram (opens in a new tab)"
            caption="Instagram"
            faces={ASSETS.cube}
            active={active}
            reducedMotion={motionReduced}
          />
        </nav>
      </div>
    </SectionPanel>
  );
}
