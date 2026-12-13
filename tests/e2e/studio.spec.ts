import { test, expect } from "@playwright/test";
import { sample } from "@/domain/templates";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.locator(".design").first().click();
  await expect(page.locator(".ic-studio")).toBeVisible();
});

test("edit, undo, redo and restore a personalized multi-event invitation", async ({
  page,
}) => {
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const title = page.getByLabel("Title or names");
  const original = await title.inputValue();
  await title.fill("Anya & Karan");
  await expect(page.getByAltText("Live preview of Anya & Karan")).toBeVisible();
  await btn("Undo").click();
  await expect(title).toHaveValue(original);
  await btn("Redo").click();
  await expect(title).toHaveValue("Anya & Karan");
  await page.getByLabel("Guest interface language").selectOption("Urdu");
  await btn("Events").click();
  await btn("Add event").click();
  await page.getByLabel("Event name").nth(1).fill("ولیمہ");
  await page.getByLabel("Date", { exact: true }).nth(1).fill("2027-11-10");
  await page.getByLabel("Time", { exact: true }).nth(1).fill("19:00");
  await btn("Style").click();
  await page.getByLabel("Opening animation").selectOption("Ticket");
  await page.getByLabel("Show decorations").uncheck();
  await btn("Guests").click();
  await page.getByLabel("Guest name").fill("Ali");
  await page.getByLabel("WhatsApp number").fill("123");
  await btn("Share").click();
  await expect(page.locator(".ic-editor [role=alert]")).toContainText(
    "country code",
  );
  await page.getByLabel("WhatsApp number").fill("+91 98765 43210");
  await expect(page.locator(".ic-status")).toHaveText("Saved on device");
  await page.setViewportSize({ width: 375, height: 740 });
  await page.reload();
  await page.locator(".draft").click();
  await expect(title).toHaveValue("Anya & Karan");
  await expect(page.getByLabel("Guest interface language")).toHaveValue("Urdu");
  await btn("Style").click();
  await expect(page.getByLabel("Opening animation")).toHaveValue("Ticket");
  await expect(page.getByLabel("Show decorations")).not.toBeChecked();
  await btn("Events").click();
  await expect(page.getByLabel("Event name").nth(1)).toHaveValue("ولیمہ");
  await page.getByRole("button", { name: "Remove event" }).last().click();
  await expect(page.getByLabel("Event name")).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("malformed and valid imports, photo validation and removal", async ({
  page,
}) => {
  const upload = page.getByLabel("Import JSON");
  const file = { name: "invite.json", mimeType: "application/json" };
  const title = page.getByLabel("Title or names");
  const oldTitle = await title.inputValue();
  await upload.setInputFiles({ ...file, buffer: Buffer.from('{"events":[]}') });
  await expect(page.locator(".ic-editor [role=alert]")).toContainText(
    "valid InviteCraft",
  );
  await expect(title).toHaveValue(oldTitle);
  await upload.setInputFiles({
    ...file,
    buffer: Buffer.from(JSON.stringify({ ...sample(3), title: "A new title" })),
  });
  await expect(title).toHaveValue("A new title");
  await page.getByRole("button", { name: "Style", exact: true }).click();
  const photo = page.getByLabel("Add photo");
  await photo.setInputFiles({
    name: "test.png",
    mimeType: "image/png",
    buffer: Buffer.from("fake"),
  });
  await expect(page.locator(".ic-editor [role=alert]")).toBeVisible();
  const buffer = await page.locator(".ic-canvas img").screenshot();
  await photo.setInputFiles({
    name: "test.png",
    mimeType: "image/png",
    buffer,
  });
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(photo).toBeAttached();
});

test("accept playable music, reject malformed media, then remove it", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Style", exact: true }).click();
  const upload = page.getByLabel("Add music");
  const file = { name: "clip.wav", mimeType: "audio/wav" };
  await upload.setInputFiles({ ...file, buffer: Buffer.from("invalid") });
  await expect(page.locator(".ic-editor [role=alert]")).toBeVisible();
  // Silent PCM fixture, 0.1 s, 8 kHz mono.
  const buffer = Buffer.alloc(844);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(836, 4);
  buffer.write("WAVEfmt ", 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(8000, 24);
  buffer.writeUInt32LE(8000, 28);
  buffer.writeUInt16LE(1, 32);
  buffer.writeUInt16LE(8, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(800, 40);
  buffer.fill(128, 44);
  await upload.setInputFiles({ ...file, buffer });
  await expect(page.locator(".ic-editor audio")).toHaveAttribute(
    "src",
    /^data:audio\/wav;base64,/,
  );
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await expect(page.locator("dialog")).toContainText("offline HTML");
  const fileReady = page.waitForEvent("download");
  await page.getByRole("button", { name: "HTML", exact: true }).click();
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(await (await fileReady).path(), "utf8");
  expect(html).toContain(buffer.toString("base64"));
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "Remove music" }).click();
  await expect(upload).toBeAttached();
});
