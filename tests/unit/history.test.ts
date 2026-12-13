import { test } from "node:test";
import assert from "node:assert/strict";
import { sample } from "@/domain/templates";
import { edit, changeAction } from "@/features/editor/services/history";
test("undo and new edit discard redo", () => {
  const i = sample(1);
  const changed = edit(
    { past: [], present: i, future: [] },
    changeAction({ title: "New" }),
  );
  const old = edit(changed, "undo");
  assert.deepEqual(old.present, i);
  assert.equal(edit(old, "redo").present.title, "New");
  assert.equal(edit(old, changeAction({ guest: "Alex" })).future.length, 0);
});
