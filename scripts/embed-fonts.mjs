// Regenerate embedded invitation fonts after changing Fontsource versions.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
const fonts = {
  Script: "great-vibes",
  Serif: "cormorant-garamond",
  Display: "bodoni-moda",
  Sans: "dm-sans",
  Poster: "anton",
};
mkdirSync("licenses", { recursive: true });
const assets = {};
for (const [name, family] of Object.entries(fonts)) {
  const dir = "node_modules/@fontsource/" + family;
  const weight = name === "Serif" ? 600 : 400;
  assets[name] = readFileSync(
    dir + "/files/" + family + "-latin-" + weight + "-normal.woff2",
    "base64",
  );
  copyFileSync(dir + "/LICENSE", "licenses/" + family + ".txt");
}
writeFileSync(
  "src/rendering/assets/artFonts.json",
  JSON.stringify(assets, null, 2) + "\n",
);
