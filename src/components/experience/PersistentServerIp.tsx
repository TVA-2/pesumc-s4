/**
 * PERSISTENT SERVER IP
 * ====================
 * Sits in the bottom-right corner of the screen from the first environment onwards.
 * Hidden during the opening and the night sky.
 */
import { PERSISTENT_IP } from "@/config/experience.config";
import { CopyableIp } from "./CopyableIp";

export function PersistentServerIp({ visible }: { visible: boolean }) {
  return (
    <div
      className="persistent-ip"
      data-visible={visible}
      style={{ bottom: PERSISTENT_IP.bottomOffsetPx, right: PERSISTENT_IP.edgeOffsetPx }}
    >
      <CopyableIp className="persistent-ip__button" />
    </div>
  );
}
