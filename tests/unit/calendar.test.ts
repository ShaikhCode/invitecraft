import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarEntry } from "@/features/guest/services/calendar";
test("calendar escapes newlines and folds UTF-8 at 75 bytes", () => {
  const result = calendarEntry(
    "Wedding\nATTENDEE:fake",
    "2027-10-16T18:00",
    "Hall, Park",
    "शुभ".repeat(50),
  );
  assert.ok(!result.includes("\nATTENDEE"));
  assert.ok(
    result.split("\r\n").every((line) => Buffer.byteLength(line) <= 75),
  );
});
