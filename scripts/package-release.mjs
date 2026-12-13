import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  lstatSync,
} from "node:fs";
import { zipSync, unzipSync } from "fflate";

// Deliberately allow only release content, including tracked dotfiles.
const files = new Map();
function add(path) {
  const stat = lstatSync(path);
  if (stat.isSymbolicLink()) throw Error("Unexpected symlink: " + path);
  if (stat.isDirectory()) {
    for (const name of readdirSync(path).sort()) {
      if (
        !name.startsWith(".") &&
        !["node_modules", "test-results", "coverage"].includes(name)
      )
        add(path + "/" + name);
    }
  } else if (
    stat.isFile() &&
    /(?:\.(?:tsx?|css|svg|json|mjs|yml|md|txt|jpg)|^LICENSE$|^\.gitignore$)$/.test(
      path,
    )
  ) {
    files.set(path, readFileSync(path));
  }
}
for (const name of [
  "src",
  "tests",
  "scripts",
  "docs",
  "licenses",
  ".github/workflows",
  ".gitignore",
  "package.json",
  "package-lock.json",
  "eslint.config.mjs",
  "next.config.ts",
  "playwright.config.ts",
  "tsconfig.json",
  "LICENSE",
  "README.md",
  "NOTICES.md",
  "CHANGELOG.md",
])
  add(name);
const { version } = JSON.parse(files.get("package.json").toString());
mkdirSync("dist", { recursive: true });
const archive = "dist/InviteCraft-" + version + ".zip";
writeFileSync(archive, zipSync(Object.fromEntries(files), { level: 9 }));
const check = unzipSync(readFileSync(archive));
for (const [name, bytes] of files)
  if (!bytes.equals(check[name])) throw Error("Archive mismatch: " + name);
console.log("Verified " + files.size + " files in " + archive);
