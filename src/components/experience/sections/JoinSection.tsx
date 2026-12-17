/** SECTION 04 - HOW TO JOIN. Structural placeholder. */
import { JOIN } from "@/content/site.content";
import { SectionPanel } from "../SectionPanel";

export function JoinSection({ active }: { active: boolean }) {
  return (
    <SectionPanel id="join" heading={JOIN.heading} active={active}>
      <ol className="join-steps">
        {JOIN.steps.map((step) => (
          <li key={step.number}>
            <span className="join-steps__number">{step.number}</span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </SectionPanel>
  );
}
