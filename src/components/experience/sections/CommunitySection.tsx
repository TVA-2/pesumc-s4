/** SECTION 06 - COMMUNITY. Structural placeholder. */
import { COMMUNITY } from "@/content/site.content";
import { SectionPanel } from "../SectionPanel";

export function CommunitySection({ active }: { active: boolean }) {
  return (
    <SectionPanel id="community" heading={COMMUNITY.heading} active={active}>
      <p className="panel__lead">{COMMUNITY.description}</p>
      <ul className="link-row">
        {COMMUNITY.links.map((link) => (
          <li key={link.label}>
            <a href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </SectionPanel>
  );
}
