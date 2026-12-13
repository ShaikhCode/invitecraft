import type { StepProps } from "@/features/editor/types";
import { Plus, Trash2 } from "lucide-react";
import { Field } from "@/features/editor/components/Fields";
import type { RefObject } from "react";
export function EventsStep({
  invite: i,
  patch,
  panel,
}: StepProps & { panel: RefObject<HTMLDivElement | null> }) {
  return (
    <>
      <small>
        The first event appears on the card. Guests see the full schedule after
        opening.
      </small>
      {i.events.map((event, n) => {
        function item(k: keyof typeof event, label: string, type = "text") {
          return (
            <Field
              label={label}
              type={type}
              value={event[k]}
              max={k === "venue" ? 250 : 120}
              change={(v) =>
                patch(
                  {
                    events: i.events.map((row, j) =>
                      j === n ? { ...row, [k]: v } : row,
                    ),
                  },
                  n + k,
                )
              }
            />
          );
        }
        return (
          <fieldset key={n}>
            <legend>Event {n + 1}</legend>
            {item("name", "Event name")}
            <div className="ic-row">
              {item("date", "Date", "date")}
              {item("time", "Time", "time")}
            </div>
            {item("venue", "Venue & address")}
            {item("dress", "Dress code")}
            {i.events.length > 1 && (
              <button
                onClick={() =>
                  patch({ events: i.events.filter((_, j) => n !== j) })
                }
              >
                <Trash2 size={15} />
                Remove event
              </button>
            )}
          </fieldset>
        );
      })}
      {i.events.length < 10 && (
        <button
          className="ic-outline"
          onClick={() => {
            patch({
              events: [
                ...i.events,
                { name: "", date: "", time: "", venue: "", dress: "" },
              ],
            });
            requestAnimationFrame(() =>
              panel.current
                ?.querySelector<HTMLInputElement>("fieldset:last-of-type input")
                ?.focus(),
            );
          }}
        >
          <Plus size={17} />
          Add event
        </button>
      )}
    </>
  );
}
