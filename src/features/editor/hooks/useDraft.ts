import type { Invite } from "@/domain/invitation";
import { useEffect, useReducer, useState } from "react";
import { saveDraft } from "@/features/editor/services/draft";
import { edit } from "@/features/editor/services/history";
export function useDraft(initial: Invite) {
  const [history, dispatch] = useReducer(edit, {
    past: [],
    present: initial,
    future: [],
  });
  const { present: i, past, future } = history;
  const [saved, setSaved] = useState<Invite | "error" | null>(null);
  useEffect(() => {
    let active = true;
    saveDraft(i).then(
      () => {
        if (active) setSaved(i);
      },
      () => {
        if (active) setSaved("error");
      },
    );
    return () => {
      active = false;
    };
  }, [i]);

  return { i, past, future, saved, dispatch };
}
