/** SECTION 02 - SERVER FEATURES. Structural placeholder: large titles, small supporting text. */
import { FEATURES } from "@/content/site.content";
import { SectionPanel } from "../SectionPanel";

export function FeaturesSection({ active }: { active: boolean }) {
  return (
    <SectionPanel id="features" heading={FEATURES.heading} active={active}>
      <ul className="feature-list">
        {FEATURES.items.map((feature) => (
          <li key={feature.title}>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </li>
        ))}
      </ul>
    </SectionPanel>
  );
}
