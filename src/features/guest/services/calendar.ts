const escapeValue = (s: string) =>
  s.replace(/[\\;,]/g, "\\$&").replace(/\r\n?|\n/g, "\\n");

// RFC 5545 limits each physical line to 75 octets, including continuation space.
function fold(line: string) {
  const encoder = new TextEncoder();
  let result = "",
    length = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (length + size > 75) {
      result += "\r\n ";
      length = 1;
    }
    result += char;
    length += size;
  }
  return result;
}

/** Floating local time preserves the printed clock time without assuming a zone. */
export function calendarEntry(
  title: string,
  time: string,
  venue: string,
  notes: string,
) {
  const start = time.slice(0, 16).replace(/[-:]/g, "") + "00";
  const stamp =
    new Date().toISOString().slice(0, 19).replace(/[-:]/g, "") + "Z";
  let hash = 2166136261;
  for (const byte of new TextEncoder().encode(
    JSON.stringify([title, time, venue]),
  )) {
    hash = Math.imul(hash ^ byte, 16777619);
  }
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//InviteCraft//Calendar//EN",
    "BEGIN:VEVENT",
    "UID:" + (hash >>> 0) + "-" + start + "@invitecraft.local",
    "DTSTAMP:" + stamp,
    "DTSTART:" + start,
    "SUMMARY:" + escapeValue(title),
    "LOCATION:" + escapeValue(venue),
    "DESCRIPTION:" + escapeValue(notes),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
