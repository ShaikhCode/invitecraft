import { expect, test } from "@playwright/test";
import { openings } from "@/domain/invitation";
import { sample } from "@/domain/templates";
import { encode } from "@/features/sharing/services/links";

test("all opening scenes at tablet width", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  for (const opening of openings) {
    await page.goto("/#i=" + encode({ ...sample(1), opening, guest: "Anika" }));
    const scene = page.locator('[data-scene="' + opening + '"]');
    await expect(scene.locator("header")).toBeVisible();
    if (opening === "Doors")
      await page.screenshot({ path: "artifacts/screenshots/opening.jpg" });
    await scene.locator("[data-open]").click();
    await expect(scene.locator("header")).toBeHidden();
    await expect(scene.locator("main")).toBeVisible();
    if (opening === "Doors")
      await page.screenshot({ path: "artifacts/screenshots/guest.jpg" });
  }
});

test("personal link, schedule, RSVP validation, WhatsApp draft and guest pass", async ({
  page,
}) => {
  const invite = sample(1);
  invite.guest = '<img src=x onerror="alert(1)">';
  invite.events.push({
    ...invite.events[0],
    name: "Brunch",
    venue: "Café & Garden",
    date: "2027-10-17",
  });
  invite.phone = "+91 90000 00000";
  invite.email = "host@example.org";
  await page.addInitScript(() => {
    window.open = (url) => {
      document.documentElement.dataset.outgoing = String(url);
      return null;
    };
  });
  await page.goto("/#i=" + encode(invite));
  await expect(page.locator(".ic-face p")).toHaveText(invite.guest);
  await expect(page.locator(".ic-face img")).toHaveCount(0);
  await page.getByRole("button", { name: "Open invitation" }).click();
  await expect(page.getByRole("heading", { name: "Brunch" })).toBeVisible();
  const links = page.locator(".ic-event").nth(1).getByRole("link");
  expect(
    new URL((await links.first().getAttribute("href"))!).searchParams.get(
      "destination",
    ),
  ).toBe("Café & Garden");
  const ics = decodeURIComponent((await links.last().getAttribute("href"))!);
  expect(ics).toContain("DTSTART:20271017T180000");
  expect(ics).toContain("LOCATION:Café & Garden");
  await expect(page.getByLabel("Your name")).toHaveValue(invite.guest);
  await page.getByLabel("Your name").fill("Sam & Lee");
  await page.getByLabel("I can’t attend").check();
  await expect(page.locator("fieldset")).toBeHidden();
  const send = page.getByRole("button", { name: /WhatsApp/ });
  const outgoing = async () =>
    new URL((await page.locator("html").getAttribute("data-outgoing"))!);
  await send.click();
  expect((await outgoing()).searchParams.get("text")).toContain(
    "I can’t attend",
  );
  await page.getByLabel("I’ll attend").check();
  await page.getByLabel("Guests including you").fill("2");
  await page.getByRole("checkbox", { name: "Wedding" }).uncheck();
  await page.getByRole("checkbox", { name: "Brunch" }).uncheck();
  expect(
    await page
      .locator("form")
      .evaluate((form) => (form as HTMLFormElement).checkValidity()),
  ).toBe(false);
  await page.getByRole("checkbox", { name: "Brunch" }).check();
  await send.click();
  const url = await outgoing();
  expect(url.origin + url.pathname).toBe("https://wa.me/919000000000");
  expect(url.searchParams.get("text")?.split("\n")).toEqual([
    invite.title,
    "Sam & Lee",
    "I’ll attend",
    "Guests including you: 2",
    "Brunch",
  ]);
  await page.locator(".ic-guest summary").click();
  const image = page.locator(".ic-guest details img");
  await expect(image).toHaveAttribute("src", /^data:image\/png;base64,/);
  await expect
    .poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(200);
  await page.addScriptTag({ path: "node_modules/jsqr/dist/jsQR.js" });
  const decoded = await image.evaluate((el) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 700;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(el as HTMLImageElement, 0, 0, 700, 700);
    const scan = (window as Window & { jsQR?: typeof import("jsqr").default })
      .jsQR!;
    return scan(ctx.getImageData(0, 0, 700, 700).data, 700, 700)?.data;
  });
  expect(decoded).toContain(invite.guest + "\n" + invite.title);
});

test("Urdu recipient view uses RTL at mobile width with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const i = sample(4);
  i.language = "Urdu";
  i.title = "زین اور نور";
  await page.goto("/#i=" + encode(i));
  await page.getByRole("button", { name: "دعوت نامہ کھولیں" }).click();
  await expect(page.locator(".ic-guest")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { name: "تقریبات" })).toBeVisible();
  await expect(page.locator(".ic-guest form")).toHaveCount(0);
  expect(
    await page
      .locator(".ic-viewport")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
});
