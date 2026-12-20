/**
 * COPYABLE SERVER IP
 * ==================
 * The IP address as clickable text. Clicking the text itself copies only the
 * numeric IP; there is no separate copy button. Used inside "Who are we?" and
 * by the persistent IP on the right edge.
 */
import { PERSISTENT_IP } from "@/config/experience.config";
import { SERVER } from "@/content/site.content";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { cn } from "@/lib/utils";

export function CopyableIp({ className }: { className?: string }) {
  const { copied, copy } = useCopyToClipboard(PERSISTENT_IP.copiedMessageMs);

  return (
    <button
      type="button"
      className={cn("copyable-ip", className)}
      onClick={() => void copy(SERVER.ip)}
      aria-label={`Copy server IP ${SERVER.ip}`}
    >
      <span aria-live="polite">{copied ? "Copied" : `IP ${SERVER.ip}`}</span>
    </button>
  );
}
