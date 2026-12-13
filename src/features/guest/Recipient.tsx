"use client";

import { useEffect, useRef, useState } from "react";
import type { Invite } from "@/domain/invitation";
import { makePass } from "@/features/guest/services/pass";
import { GuestPage } from "@/features/guest/components/GuestPage";
import { activateGuest } from "@/features/guest/services/activateGuest";
type GuestProps = { invite: Invite; onClose?: () => void };

export default function Recipient(props: GuestProps) {
  // A second link opened via hash navigation must reset all uncontrolled fields.
  const { photo, music, ...data } = props.invite;
  return (
    <Experience
      key={JSON.stringify(data) + photo.length + "-" + music.length}
      {...props}
    />
  );
}

function Experience({ invite, onClose }: GuestProps) {
  const container = useRef<HTMLDivElement>(null);
  const [pass, setPass] = useState("");
  useEffect(() => {
    let live = true;
    const deactivate = activateGuest(
      container.current!.querySelector("article")!,
    );
    makePass(invite)
      .then((value) => {
        if (live) setPass(value);
      })
      .catch(() => {
        if (live) setPass("error");
      });
    return () => {
      live = false;
      deactivate();
    };
  }, [invite]);
  return (
    <div
      className="ic-viewport"
      ref={container}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose?.();
      }}
    >
      {onClose && (
        <button
          className="ic-close"
          onClick={onClose}
          aria-label="Close preview"
        >
          ×
        </button>
      )}
      <GuestPage i={invite} qr={pass === "error" ? "" : pass} />
      {pass === "error" && (
        <p role="alert">Guest pass unavailable. Please reload to try again.</p>
      )}
    </div>
  );
}
