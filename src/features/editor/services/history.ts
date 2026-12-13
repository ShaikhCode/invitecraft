import type { Invite } from "@/domain/invitation";
type History = {
  past: Invite[];
  present: Invite;
  future: Invite[];
  at?: number;
  field?: string;
};
type Action =
  | "undo"
  | "redo"
  | {
      change: (project: Invite) => Invite;
      field?: string;
      at: number;
    };

// Plain text edits share their media strings. Keep at most 24 MB of older
// photo/audio versions, even if a user repeatedly replaces a large recording.
function trimHistory(past: Invite[], next: Invite) {
  let newer = next;
  let size = 0;
  for (let n = past.length - 1; n >= 0; n--) {
    const item = past[n];
    if (item.photo !== newer.photo) size += item.photo.length;
    if (item.music !== newer.music) size += item.music.length;
    if (size > 24_000_000) return past.slice(n + 1);
    newer = item;
  }
  return past;
}

export function edit(history: History, action: Action): History {
  const { past, present, future } = history;
  if (action === "undo") {
    return past.length
      ? {
          past: past.slice(0, -1),
          present: past[past.length - 1],
          future: [present, ...future],
        }
      : history;
  }
  if (action === "redo") {
    return future.length
      ? {
          past: [...past, present],
          present: future[0],
          future: future.slice(1),
        }
      : history;
  }
  const typing =
    action.field &&
    history.field === action.field &&
    action.at - (history.at ?? 0) < 750;
  const next = action.change(present);
  return {
    past: typing ? past : trimHistory([...past.slice(-39), present], next),
    present: next,
    future: [],
    field: action.field,
    at: action.at,
  };
}

export function changeAction(data: Partial<Invite>, field?: string): Action {
  return { change: (prev) => ({ ...prev, ...data }), field, at: Date.now() };
}
