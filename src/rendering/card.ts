import type { Invite } from "@/domain/invitation";
import fonts from "@/rendering/assets/artFonts.json";
import { illustration } from "@/rendering/illustrations";

type Face = keyof typeof fonts;
type Palette = [
  paper: string,
  ink: string,
  face: Face,
  size: number,
  center: number,
];
const styles: Palette[] = [
  ["#fffdf3", "#214572", "Script", 122, 439],
  ["#073f34", "#f6d494", "Serif", 101, 414],
  ["#ffd9df", "#ad1536", "Script", 118, 472],
  ["#f8f5eb", "#201e1a", "Display", 99, 493],
  ["#eee6fc", "#594174", "Display", 94, 483],
  ["#14152b", "#fff6d6", "Poster", 124, 452],
  ["#ffe6bc", "#b1291a", "Poster", 120, 471],
  ["#161c23", "#eac68c", "Display", 98, 450],
  ["#143ad7", "#ffffff", "Sans", 104, 451],
  ["#ecf0da", "#37593c", "Script", 109, 445],
  ["#fff7ed", "#434e95", "Sans", 106, 457],
  ["#ffebc5", "#11515b", "Serif", 92, 483],
];
export function defaultInkFor(theme: number) {
  return styles[theme][1];
}
const escapeXML = (s: string) =>
  s
    .replace(
      /[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,
      "",
    )
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function lines(title: string) {
  const couple = title.split(/\s*&\s*/);
  if (couple.length === 2 && couple.every(Boolean))
    return [couple[0], "&", couple[1]];
  const words = title.trim().split(/\s+/);
  if (words.length < 2 || title.length < 8) return [title];
  const point = words.slice(0, -1).reduce((best, _, k) => {
    const distance = (index: number) =>
      Math.abs(words.slice(0, index).join(" ").length - title.length / 2);
    return distance(k + 1) < distance(best) ? k + 1 : best;
  }, 1);
  return [words.slice(0, point).join(" "), words.slice(point).join(" ")];
}

function when(i: Invite) {
  const { date, time } = i.events[0];
  const lang = {
    English: "en-GB",
    Hindi: "hi-IN",
    Marathi: "mr-IN",
    Urdu: "ur-PK",
  }[i.language];
  const local = new Date(date + "T00:00:00Z");
  const day = Number.isNaN(+local)
    ? date
    : local.toLocaleDateString(lang, {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      });
  const hour = Number(time.slice(0, 2));
  const clock = /^\d\d:\d\d$/.test(time)
    ? i.language === "Urdu"
      ? "\u2066" + time + "\u2069"
      : (hour % 12 || 12) + time.slice(2) + (hour >= 12 ? " PM" : " AM")
    : time;
  return [day, clock].filter(Boolean).join("  ·  ");
}

function estimate(text: string, face: Face) {
  const ratio = {
    Script: 0.93,
    Serif: 1,
    Display: 1.06,
    Sans: 1.05,
    Poster: 0.79,
  }[face];
  return (
    Array.from(text).reduce(
      (sum, c) =>
        sum +
        (/[ilIft .,:’!]/.test(c)
          ? 0.33
          : /[MWmw&]/.test(c)
            ? 0.94
            : /[A-Z]/.test(c)
              ? 0.73
              : /[^\u0000-\u00ff]/u.test(c)
                ? 0.91
                : 0.54),
      0,
    ) * ratio
  );
}

/** Pure SVG for data URLs, standalone HTML and high-resolution raster exports. */
export function art(i: Invite): string {
  const [paper, defaultInk, defaultFace, maxSize, center] = styles[i.theme];
  const ink = /^#[0-9a-f]{6}$/i.test(i.color) ? i.color : defaultInk;
  const face = i.font === "Default" ? defaultFace : i.font;
  const modern = [5, 6, 8, 10].includes(i.theme);
  const body: Face = modern ? "Sans" : "Serif";
  const fontCSS = [...new Set([face, body])]
    .map(
      (name) =>
        `@font-face{font-family:${name}Face;src:url(data:font/woff2;base64,${fonts[name]}) format("woff2")}`,
    )
    .join("");
  const rtl = i.language === "Urdu";
  const left = i.theme === 8 && !rtl;
  const width = i.theme === 1 ? 404 : 440;
  function text(
    value: string,
    y: number,
    size: number,
    family: Face = body,
    tracking = 0,
    span = width,
  ) {
    if (!value) return "";
    const string =
      tracking && i.language === "English" ? value.toUpperCase() : value;
    const space = /[^\u0000-\u00ff’·]/u.test(string)
      ? 0
      : Math.min(tracking, span / Math.max(1, string.length) / 5);
    const px = Math.min(
      size,
      (span - string.length * space) / Math.max(1, estimate(string, family)),
    );
    return `<text x="${left ? 65 : 300}" y="${y}" font-size="${px}" letter-spacing="${space}" font-family="${family}Face,${modern ? "sans-serif" : "serif"}">${escapeXML(string)}</text>`;
  }
  const factor =
    (i.layout === "Compact" ? 0.87 : i.layout === "Spacious" ? 1.06 : 1) *
    (i.photo ? 0.79 : 1) *
    (i.guest ? 0.92 : 1);
  const title = lines(face === "Poster" ? i.title.toUpperCase() : i.title);
  const y = (offset: number) => {
    // Keep the short one-line fallback close to its supporting copy.
    const shift =
      title.length === 1 && Math.abs(offset) > 120
        ? Math.sign(offset) * -32
        : 0;
    return (
      center +
      (offset + shift) * factor +
      (i.photo ? 58 : 0) -
      (i.guest ? 16 : 0)
    );
  };
  const cap =
    Math.min(maxSize, face === "Script" ? 130 : face === "Poster" ? 133 : 105) *
    factor;
  const positions =
    title.length === 3
      ? [-43, 12, 112]
      : title.length === 2
        ? [-17, 106]
        : [35];
  const lettering = title
    .map((part, j) => {
      const baseline = y(positions[j]);
      if (part === "&") return text(part, baseline, 52 * factor, body);
      // Preserve room for lower swashes and tall combining marks.
      const tall = /[\u0600-\u06ff\u0900-\u097f]/u.test(part);
      const swash =
        face === "Script" &&
        /[gjpqyJY]/.test(part) &&
        (j > 0 || title.length === 3);
      const limit = tall ? 86 : swash ? 104 : 145;
      return text(part, baseline, Math.min(cap, limit * factor), face);
    })
    .join("");
  const photo =
    i.photo &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(i.photo)
      ? `<defs><clipPath id="portrait"><circle cx="300" cy="${center - 167}" r="61"/></clipPath></defs>
      <image href="${i.photo}" x="239" y="${center - 228}" width="122" height="122" preserveAspectRatio="xMidYMid slice" clip-path="url(#portrait)"/>
      <circle fill="none" stroke="currentColor" stroke-width="2" cx="300" cy="${center - 167}" r="65"/>`
      : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="840" viewBox="0 0 600 840" color="${ink}" fill="${ink}">
    <style>${fontCSS}</style><rect width="600" height="840" fill="${paper}"/>
    <g transform="scale(1 .9333333)">
    ${i.decorations ? illustration(i.theme, paper, ink) : ""}
    ${photo}
    <g text-anchor="${left ? "start" : "middle"}" direction="${rtl ? "rtl" : "ltr"}">
      ${text(i.subtitle, y(-151), 23 * factor, body, 3, [260, 242, 254][i.theme] ?? 390)}
      ${lettering}
      ${text(i.occasion, y(160), 22 * factor, body, 5, 338)}
      ${text(when(i), y(204), 29 * factor, body, 0, 385)}
      ${text(i.events[0].venue, y(239), 25 * factor, body, 0, 335)}
      ${text(i.guest, y(274), 23 * factor, body, 0, 280)}
    </g></g></svg>`;
}

export function cardImage(invite: Invite) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(art(invite));
}
