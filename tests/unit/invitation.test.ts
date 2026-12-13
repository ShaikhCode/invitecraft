import { test } from "node:test";
import assert from "node:assert/strict";
import { schema } from "@/domain/invitation";
import { sample, themes } from "@/domain/templates";
import { decode, encode } from "@/features/sharing/services/links";
test("all samples and multilingual messages survive link compression", () => {
  themes.forEach((_, index) => {
    const project = { ...sample(index), message: "نکاح विवाह अभिवादन 🌸" };
    assert.deepEqual(decode(encode(project)), project);
  });
});
test("reject unsupported media, malformed Unicode, invalid dates and oversized links", () => {
  const i = sample(0);
  for (const change of [
    { events: [] },
    { events: [{ ...i.events[0], date: "2026-02-30" }] },
    { photo: "data:image/svg+xml;base64,ABCD" },
    { title: "\ud800" },
    { theme: 12 },
    { color: "url(javascript:test)" },
  ]) {
    assert.equal(schema.safeParse({ ...i, ...change }).success, false);
  }
  assert.throws(() => decode("a".repeat(5401)));
  assert.throws(() => decode("corrupt"));
  assert.throws(() => encode({ ...i, photo: "data:image/png;base64,AA==" }));
});
