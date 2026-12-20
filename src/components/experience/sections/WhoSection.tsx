/**
 * SECTION 01 - WHO ARE WE?
 * The first environment. Its background rises out of the night sky (see
 * addEnvironmentReveal in buildMasterTimeline.ts).
 */
import { ASSETS } from "@/assets";
import { SERVER, WHO } from "@/content/site.content";
import { CopyableIp } from "../CopyableIp";
import { SectionPanel } from "../SectionPanel";

export function WhoSection({ active }: { active: boolean }) {
  return (
    <SectionPanel
      id="who"
      heading={WHO.heading}
      active={active}
      backgroundSrc={ASSETS.whoEnvironment}
    >
      <p className="panel__lead">{WHO.introduction}</p>

      <dl className="fact-row">
        <div>
          <dt>Server IP</dt>
          <dd>
            <CopyableIp className="fact-row__value" />
          </dd>
        </div>
        <div>
          <dt>Discord</dt>
          <dd>
            <a
              className="fact-row__value"
              href={SERVER.discordUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Join Discord
            </a>
          </dd>
        </div>
        <div>
          <dt>Modpack</dt>
          <dd>
            <a
              className="fact-row__value"
              data-focus-target="modpack-download"
              href={SERVER.modpackUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Download Modpack
            </a>
          </dd>
        </div>
      </dl>
    </SectionPanel>
  );
}
