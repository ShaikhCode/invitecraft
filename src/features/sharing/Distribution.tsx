import { useState } from "react";
import type { Invite } from "@/domain/invitation";

import { link } from "@/features/sharing/services/links";
import { printCard } from "@/features/sharing/services/printCard";
import { download } from "@/features/sharing/services/download";
import { guestList } from "@/features/sharing/services/guestList";
import { Copy, Share2, Download } from "lucide-react";
import "@/features/sharing/distribution.css";
export default function Distribution({ invite: i }: { invite: Invite }) {
  const [status, set] = useState(""),
    [busy, wait] = useState(false);
  let url = "",
    reason = "";
  try {
    url = link(i);
  } catch (e) {
    reason = (e as Error).message;
  }
  async function run(fn: () => Promise<unknown> | void, done = "") {
    wait(true);
    set("Preparing…");
    try {
      await fn();
      set(done);
    } catch (e) {
      set(
        e instanceof Error
          ? e.name === "AbortError"
            ? "Cancelled"
            : e.message
          : "Unable to complete export.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="distribution">
      <h2>Share your invite</h2>
      <fieldset disabled={busy}>
        {url ? (
          <>
            <p>
              Anyone with this link can read the event and contact details.
              Edits require a new link.
              {["localhost", "127.0.0.1", "[::1]"].includes(
                location.hostname,
              ) &&
                " This local link only works on this machine. Deploy the app or send HTML to other devices."}
            </p>
            <input
              readOnly
              aria-label="Guest link"
              value={url}
              onFocus={(e) => e.target.select()}
            />
            <div>
              <button
                onClick={() =>
                  run(() => {
                    if (!navigator.clipboard)
                      throw Error("Select and copy the link above.");
                    return navigator.clipboard.writeText(url);
                  }, "Link copied")
                }
              >
                <Copy /> Copy link
              </button>
              {typeof navigator.share === "function" && (
                <button
                  onClick={() =>
                    run(() => navigator.share({ title: i.title, url }))
                  }
                >
                  <Share2 /> Share
                </button>
              )}
            </div>
            <label>
              Personalize links from CSV
              <input
                type="file"
                accept=".csv"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file)
                    run(async () => {
                      if (file.size > 100000)
                        throw Error("CSV exceeds 100 KB.");
                      download(
                        "\uFEFF" + guestList(await file.text(), i),
                        "csv",
                      );
                    }, "Guest CSV download requested");
                }}
              />
            </label>
            <small>
              Use a name column or one name per row. Up to 500 guests.
            </small>
          </>
        ) : (
          <p>{reason}</p>
        )}
        <h3>Download</h3>
        <div>
          {["PNG", "PDF", "HTML", "JSON"].map((ext) => (
            <button
              key={ext}
              onClick={() =>
                run(async () => {
                  if (ext === "HTML")
                    download(
                      await (
                        await import("@/features/guest/services/offline")
                      ).offline(i),
                      "html",
                    );
                  else if (ext === "JSON") download(JSON.stringify(i), "json");
                  else await printCard(i, ext === "PDF");
                }, ext + " download requested")
              }
            >
              <Download />
              {ext}
            </button>
          ))}
        </div>
        <small>
          PNG and 5 × 7″ PDF include the card only. HTML includes the full
          interactive invitation and media. JSON saves an editable project.
        </small>
      </fieldset>
      <strong role="status">{status}</strong>
    </div>
  );
}
