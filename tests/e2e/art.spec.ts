import { expect, test } from "@playwright/test";
import { art } from "@/rendering/card";
import { sample, themes } from "@/domain/templates";

test("every gallery design decodes at print-card aspect ratio", async ({
  page,
}) => {
  await page.goto("/");
  const gallery = page.locator(".design img");
  await expect(gallery).toHaveCount(themes.length);
  const widths = await gallery.evaluateAll(async (images) =>
    Promise.all(
      images.map(async (item) => {
        const image = item as HTMLImageElement;
        image.loading = "eager";
        await image.decode();
        return [image.naturalWidth, image.naturalHeight];
      }),
    ),
  );
  for (const dimensions of widths) expect(dimensions).toEqual([600, 840]);
});

test("hostile guest copy remains plain text in multilingual SVG", async ({
  page,
}) => {
  const guest = '</text><script>alert("x")</script> & علی';
  const svg = art({
    ...sample(1),
    language: "Urdu",
    title: "نور اور علی",
    guest,
  });
  const result = await page.evaluate((markup) => {
    const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
    return {
      errors: doc.querySelectorAll("parsererror,script,foreignObject").length,
      guest: doc.querySelector('[direction="rtl"] text:last-child')
        ?.textContent,
    };
  }, svg);
  expect(result).toEqual({ errors: 0, guest });
});
