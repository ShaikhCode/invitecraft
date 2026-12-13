import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { decode } from "@/features/sharing/services/links";
import { pathToFileURL } from "node:url";
test("desktop and mobile gallery through studio", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.screenshot({
      path: "artifacts/screenshots/home-" + width + ".jpg",
      quality: 88,
    });
    await page.getByRole("button", { name: "Birthday", exact: true }).click();
    await expect(page.locator(".design")).toHaveCount(2);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.locator(".design").first().click();
  await expect(page.locator(".ic-canvas img")).toBeVisible();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await page.waitForTimeout(350);
    await page.screenshot({
      path: "artifacts/screenshots/editor-" + width + ".jpg",
      quality: 88,
    });
  }
});
test("CSV, JSON, print dimensions, offline HTML with embedded guest QR", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.locator(".design").nth(1).click();
  await page.getByRole("button", { name: "Guests", exact: true }).click();
  await page.getByLabel("Guest name").fill("Sara");
  await page.getByRole("button", { name: "Share", exact: true }).click();
  const dialog = page.locator("dialog");
  const csv = page.waitForEvent("download");
  await dialog.locator("[type=file]").setInputFiles({
    name: "names.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("name\nJaya\nRita"),
  });
  const rows = await readFile(await (await csv).path(), "utf8");
  expect(decode(rows.split("#i=")[2]).guest).toBe("Rita");
  for (const name of ["JSON", "PNG", "PDF", "HTML"]) {
    const download = page.waitForEvent("download", { timeout: 8000 });
    await dialog.getByRole("button", { name, exact: true }).click();
    const file = await download;
    const bytes = await readFile(await file.path());
    if (name === "JSON")
      expect(JSON.parse(bytes.toString()).guest).toBe("Sara");
    if (name === "PNG")
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([
        1500, 2100,
      ]);
    if (name === "PDF")
      expect(bytes.toString("latin1")).toMatch(/MediaBox .*360.*504/);
    if (name === "HTML") {
      const path = info.outputPath("guest.html");
      await file.saveAs(path);
      await page.context().setOffline(true);
      await page.goto(pathToFileURL(path).href);
      await page.locator("[data-open]").click();
      await expect(page.locator("[data-details]")).toBeVisible();
      await expect(page.locator("details img")).toHaveAttribute(
        "src",
        /^data:image\/png/,
      );
    }
  }
});
