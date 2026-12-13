import { test } from "node:test";
import assert from "node:assert/strict";
import { contactOptions } from "@/domain/contact";
test("editor and guest use the same contact capabilities", () => {
  assert.deepEqual(
    contactOptions({ phone: "+91 98765 43210", email: "host@example.com" }),
    { phone: "919876543210", canText: true, canEmail: true, invalid: false },
  );
  assert.deepEqual(contactOptions({ phone: "", email: "" }), {
    phone: "",
    canText: false,
    canEmail: false,
    invalid: false,
  });
  assert.equal(contactOptions({ phone: "123", email: "" }).invalid, true);
  assert.equal(contactOptions({ phone: "", email: "invalid" }).invalid, true);
});
