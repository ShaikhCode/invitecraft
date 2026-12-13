import type { Invite } from "@/domain/invitation";
import { useState, useEffect } from "react";
import { decode } from "@/features/sharing/services/links";
export function useGuestLink(warn: (message: string) => void) {
  const [guest, open] = useState<Invite | null>(null);
  useEffect(() => {
    function read() {
      try {
        open(
          location.hash.startsWith("#i=")
            ? decode(location.hash.slice(3))
            : null,
        );
      } catch {
        open(null);
        warn("Incomplete invitation. Please ask the host for a fresh link.");
      }
    }
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [warn]);
  return guest;
}
