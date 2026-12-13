import type { Invite } from "@/domain/invitation";
import { makePass } from "@/features/guest/services/pass";
import { GuestPage } from "@/features/guest/components/GuestPage";
import { activateGuest } from "@/features/guest/services/activateGuest";
import { guestCopy } from "@/features/guest/guestCopy";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
export async function offline(i: Invite): Promise<string> {
  const qr = await makePass(i);
  const el = document.createElement("div");
  const mount = createRoot(el);
  let page = "";
  try {
    flushSync(() => mount.render(<GuestPage i={i} qr={qr} />));
    page = el.innerHTML;
  } finally {
    mount.unmount();
  }
  const styles: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;
    for (const rule of Array.from(sheet.cssRules)) {
      if (
        rule.cssText.includes("ic-guest") ||
        rule.cssText.includes("ic-viewport")
      )
        styles.push(rule.cssText);
    }
  }
  if (!styles.length)
    throw Error("Invitation styles unavailable. Reload and try again.");
  return (
    '<!doctype html><html lang="' +
    guestCopy[i.language].lang +
    '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    "<title>Invitation</title><style>body{margin:0}" +
    styles.join("\n") +
    '</style></head><body><div class="ic-viewport">' +
    page +
    "</div><script>(" +
    activateGuest.toString() +
    ')(document.querySelector("article"))</script></body></html>'
  );
}
