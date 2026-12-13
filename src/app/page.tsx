"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { Gallery } from "@/features/gallery/Gallery";
import { Modal } from "@/components/Modal";
import { useGuestLink } from "@/features/sharing/useGuestLink";
import type { Invite } from "@/domain/invitation";
import { sample } from "@/domain/templates";

import { loadDraft } from "@/features/editor/services/draft";

const loading = () => <p role="status">Opening invitation…</p>;
const Studio = dynamic(() => import("@/features/editor/Studio"), { loading });
const Recipient = dynamic(() => import("@/features/guest/Recipient"), {
  loading,
});
const Share = dynamic(() => import("@/features/sharing/Distribution"), {
  loading,
});
export default function Page() {
  const [initial, start] = useState<Invite | null>(null),
    [preview, show] = useState<Invite | null>(null),
    [share, send] = useState<Invite | null>(null);
  const [filter, select] = useState("All templates"),
    [help, explain] = useState(false),
    [error, warn] = useState("");
  const [replacement, replace] = useState<Invite | null>(null);
  const guest = useGuestLink(warn);
  function edit(i: Invite) {
    replace(null);
    start(i);
    window.scrollTo(0, 0);
  }
  async function create(id?: number) {
    try {
      const draft = await loadDraft();
      if (id === undefined) {
        if (draft) edit(draft);
        else
          warn(
            "No draft on this device yet. Choose a template to start or import a saved JSON project in the editor.",
          );
      } else if (draft) replace(sample(id));
      else edit(sample(id));
    } catch {
      if (id === undefined)
        warn(
          "Unable to read your saved draft. Check browser storage permissions.",
        );
      else replace(sample(id));
    }
  }
  if (guest) return <Recipient invite={guest} />;
  return (
    <>
      <div inert={!!preview}>
        {initial ? (
          <Studio
            initial={initial}
            onHome={() => start(null)}
            onPreview={show}
            onShare={send}
          />
        ) : (
          <Gallery
            create={create}
            show={show}
            explain={explain}
            filter={filter}
            select={select}
          />
        )}
      </div>
      {preview && (
        <div className="preview-layer">
          <Recipient invite={preview} onClose={() => show(null)} />
        </div>
      )}
      {share && (
        <Modal close={() => send(null)}>
          <Share invite={share} />
        </Modal>
      )}
      {help && (
        <Modal close={() => explain(false)}>
          <h2>How it works</h2>
          <h3>1. Pick a design</h3>
          <p>
            Press play to try the guest experience. Select the card to open your
            editor.
          </p>
          <h3>2. Make it yours</h3>
          <p>
            Add events, choose an opening and enter your RSVP contact. One draft
            saves on this device.
          </p>
          <h3>3. Invite your guests</h3>
          <p>
            Send a link or download an offline invitation with media. Guests
            send their replies directly to you.
          </p>
          <a className="cta" onClick={() => explain(false)} href="#templates">
            Browse templates
          </a>
        </Modal>
      )}
      {replacement && (
        <Modal close={() => replace(null)}>
          <h2>Start a new draft?</h2>
          <p>
            This replaces your local draft. To keep it, open My draft and export
            it as JSON first.
          </p>
          <button className="cta" onClick={() => edit(replacement)}>
            Replace draft
          </button>
        </Modal>
      )}
      {error && (
        <Modal close={() => warn("")}>
          <p role="alert">{error}</p>
        </Modal>
      )}
    </>
  );
}
