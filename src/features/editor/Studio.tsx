"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  Eye,
  Redo2,
  Share2,
  Undo2,
} from "lucide-react";
import { cardImage } from "@/rendering/card";
import { changeAction } from "@/features/editor/services/history";
import { languages, type Invite } from "@/domain/invitation";
import "@/features/editor/studio.css";

import { Upload } from "@/features/editor/components/Upload";
import { EventsStep } from "@/features/editor/components/EventsStep";
import { StyleStep } from "@/features/editor/components/StyleStep";
import type { Media } from "@/features/editor/types";
import { useDraft } from "@/features/editor/hooks/useDraft";
import { Field, Choice } from "@/features/editor/components/Fields";
import { contactOptions } from "@/domain/contact";
import {
  prepareMusic,
  preparePhoto,
  readProject,
} from "@/features/editor/services/media";

type Props = {
  initial: Invite;
  onHome: () => void;
  onPreview: (invite: Invite) => void;
  onShare: (invite: Invite) => void;
};
const steps = ["Wording", "Events", "Style", "Guests"];
const headings = [
  "Set the tone",
  "Plan the day",
  "Make it yours",
  "Invite your guests",
];

export default function Studio({ initial, onHome, onPreview, onShare }: Props) {
  const { i, past, future, saved, dispatch } = useDraft(initial);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const poster = useMemo(() => cardImage(i), [i]);

  function patch(data: Partial<Invite>, field?: string) {
    setError("");
    dispatch(changeAction(data, field));
  }
  function go(n: number) {
    setStep(n);
    setError("");
    requestAnimationFrame(() => {
      if (panel.current) panel.current.scrollTop = 0;
      heading.current?.focus({ preventScroll: true });
    });
  }

  async function upload(file: File, kind: Media) {
    setBusy(true);
    setError("");
    try {
      if (kind === "project") {
        const project = await readProject(file);
        patch(project);
        go(0);
      } else {
        const data =
          kind === "photo"
            ? await preparePhoto(file)
            : await prepareMusic(file);
        patch({ [kind]: data });
      }
    } catch (err) {
      setError(
        err instanceof Error && !(err instanceof DOMException)
          ? err.message
          : "This file could not be read.",
      );
    } finally {
      setBusy(false);
    }
  }

  function textField(
    k:
      | "title"
      | "occasion"
      | "subtitle"
      | "message"
      | "phone"
      | "email"
      | "guest",
    label: string,
    type = "text",
    placeholder?: string,
  ) {
    return (
      <Field
        label={label}
        value={i[k]}
        change={(v) => patch({ [k]: v }, k)}
        type={type}
        max={k === "message" ? 1500 : 120}
        placeholder={placeholder}
      />
    );
  }
  const { invalid: invalidContact } = contactOptions(i);
  function share() {
    if (!i.title.trim()) {
      go(0);
      setError("Enter a title before sharing.");
    } else if (invalidContact) {
      go(3);
      setError(
        "Check your email or WhatsApp number, including the country code.",
      );
    } else onShare(i);
  }

  return (
    <main className="ic-studio">
      <header>
        <button aria-label="Home" onClick={onHome} disabled={busy}>
          <ChevronLeft size={18} />
          <strong>InviteCraft</strong>
        </button>
        <span className="ic-status" role="status">
          {saved === "error"
            ? "Unsaved"
            : saved === i
              ? "Saved on device"
              : "Saving…"}
        </span>
        <button
          aria-label="Undo"
          disabled={!past.length || busy}
          onClick={() => dispatch("undo")}
        >
          <Undo2 size={18} />
        </button>
        <button
          aria-label="Redo"
          disabled={!future.length || busy}
          onClick={() => dispatch("redo")}
        >
          <Redo2 size={18} />
        </button>
        <button
          className="ic-preview"
          aria-label="Preview"
          onClick={() => onPreview(i)}
        >
          <Eye size={17} />
          <span>Preview</span>
        </button>
        <button className="ic-primary" onClick={share} disabled={busy}>
          <Share2 size={16} />
          Share
        </button>
      </header>
      <div className="ic-canvas">
        <img src={poster} alt={"Live preview of " + i.title} />
      </div>
      <section className="ic-editor" aria-label="Personalize invitation">
        <nav aria-label="Editing steps">
          {steps.map((label, n) => (
            <button
              key={label}
              aria-current={step === n ? "step" : undefined}
              onClick={() => go(n)}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="ic-fields" ref={panel}>
          <h1 tabIndex={-1} ref={heading}>
            {headings[step]}
          </h1>
          {step === 0 && (
            <>
              {textField("occasion", "Occasion")}
              {textField("title", "Title or names")}
              {textField("subtitle", "Subtitle")}
              {textField(
                "message",
                "Personal message",
                "textarea",
                "Write a note to appear below the invitation…",
              )}
              <Choice
                label="Guest interface language"
                value={i.language}
                options={languages}
                change={(language) => patch({ language })}
              />
              <small>
                Write your own wording in any language. Guest controls use your
                selection.
              </small>
              <Upload
                kind="project"
                invite={i}
                patch={patch}
                busy={busy}
                upload={upload}
              />
              <small>
                Opening a project replaces this draft. You can undo the change.
              </small>
            </>
          )}
          {step === 1 && <EventsStep invite={i} patch={patch} panel={panel} />}
          {step === 2 && (
            <StyleStep invite={i} patch={patch} busy={busy} upload={upload} />
          )}
          {step === 3 && (
            <>
              {textField(
                "guest",
                "Guest name",
                "text",
                "Leave blank for a general invitation",
              )}
              <small>For a guest list, use the CSV option in Share.</small>
              {textField("phone", "WhatsApp number", "tel", "+91 98765 43210")}
              {textField("email", "RSVP email", "email", "host@example.com")}
              <small>
                Add a contact to receive replies directly from guests. Leave
                both blank to skip RSVP.
              </small>
              <button className="ic-outline" onClick={() => onPreview(i)}>
                <Eye size={17} />
                Preview as guest
              </button>
            </>
          )}
        </div>
        {saved === "error" && (
          <div role="alert">
            Storage unavailable. Export JSON in Share to keep your edits.
          </div>
        )}
        {error && <div role="alert">{error}</div>}
        {busy && <div role="status">Reading file…</div>}
        <footer>
          {step === 0 ? (
            <span>Step 1 of 4</span>
          ) : (
            <button onClick={() => go(step - 1)}>
              <ArrowLeft size={16} />
              Back
            </button>
          )}
          <button
            disabled={busy}
            className="ic-primary"
            onClick={() => (step === 3 ? share() : go(step + 1))}
          >
            {step === 3 ? (
              <>
                Share & export <Check size={16} />
              </>
            ) : (
              <>
                Next · {steps[step + 1]} <ArrowRight size={16} />
              </>
            )}
          </button>
        </footer>
      </section>
    </main>
  );
}
