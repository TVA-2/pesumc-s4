/**
 * SECTION 03 - WORLD SHOWCASE. Structural placeholder.
 * The strip is built from the WORLD.images list in the content file, so
 * screenshots can be added or removed there without touching this component.
 */
import { WORLD } from "@/content/site.content";
import { SectionPanel } from "../SectionPanel";

export function WorldSection({ active }: { active: boolean }) {
  return (
    <SectionPanel id="world" heading={WORLD.heading} active={active}>
      <ul className="world-strip">
        {WORLD.images.map((image) => (
          <li key={image.caption}>
            <figure>
              <img src={image.src} alt={image.caption} loading="lazy" decoding="async" />
              <figcaption>{image.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </SectionPanel>
  );
}
