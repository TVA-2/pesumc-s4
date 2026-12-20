/** SECTION 05 - CREATORS. Structural placeholder. */
import { CREATORS } from "@/content/site.content";
import { SectionPanel } from "../SectionPanel";

export function CreatorsSection({ active }: { active: boolean }) {
  return (
    <SectionPanel id="creators" heading={CREATORS.heading} active={active}>
      <p className="panel__lead">{CREATORS.tagline}</p>
      <ul className="creator-grid">
        {CREATORS.people.map((person) => (
          <li key={person.name}>
            <img
              src={person.avatar}
              alt=""
              loading="lazy"
              decoding="async"
              width={72}
              height={72}
            />
            <div>
              <h3>{person.name}</h3>
              <p>{person.role}</p>
              <p>@{person.discord}</p>
            </div>
          </li>
        ))}
      </ul>
    </SectionPanel>
  );
}
