/**
 * PERSISTENT SERVER IP
 * ====================
 * Sits on the right edge of the screen from the first environment onwards.
 * Hidden during the opening and the night sky.
 */
import { PERSISTENT_IP } from "@/config/experience.config";
import { CopyableIp } from "./CopyableIp";

export function PersistentServerIp({ visible }: { visible: boolean }) {
  return (
    <div
      className="persistent-ip"
      data-visible={visible}
      style={{ top: `${PERSISTENT_IP.positionY}%`, right: PERSISTENT_IP.edgeOffsetPx }}
    >
      <CopyableIp className="persistent-ip__button" />
    </div>
  );
}
