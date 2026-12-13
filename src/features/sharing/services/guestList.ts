import type { Invite } from "@/domain/invitation";
import Papa from "papaparse";
import { link } from "@/features/sharing/services/links";
export function guestList(raw: string, i: Invite) {
  const rows = Papa.parse<string[]>(raw, {
    delimiter: ",",
    skipEmptyLines: "greedy",
  });
  if (rows.errors.length || !rows.data.length)
    throw Error("Check your CSV formatting.");
  const header = rows.data[0].findIndex((v) =>
    /^(guest|name|guest name)$/i.test(v.trim()),
  );
  const names = rows.data
    .slice(header < 0 ? 0 : 1)
    .map((row) => row[Math.max(0, header)]?.trim());
  if (
    !names.length ||
    names.length > 500 ||
    names.some((n) => !n || n.length > 120)
  )
    throw Error("Choose 1–500 guests with names up to 120 characters.");
  return Papa.unparse(
    names.map((name) => ({ name, url: link({ ...i, guest: name }) })),
    { escapeFormulae: true },
  );
}
