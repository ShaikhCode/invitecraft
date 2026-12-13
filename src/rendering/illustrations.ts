/** Original vector stationery. All paths are in a 600 × 900 viewBox. */
const repeat = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join("");

const at = (
  x: number,
  y: number,
  scale: number,
  angle: number,
  contents: string,
) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${contents}</g>`;

const mirror = (art: string) =>
  art + `<g transform="translate(600 0) scale(-1 1)">${art}</g>`;

const star = '<path d="M0 -24Q2 -2 17 0Q2 2 0 24Q-2 2 -17 0Q-2 -2 0 -24"/>';

function sprig(length: number, count: number) {
  return (
    `<path d="M0 0Q-36 ${-length / 2} 0 ${-length}" stroke="#74876c" stroke-width="2" fill="none"/>` +
    repeat(count, (i) => {
      const t = (i + 1) / count;
      return at(
        -72 * t * (1 - t),
        -length * t,
        1.1 - t / 2,
        i === count - 1 ? 12 : i % 2 ? -55 : 56,
        `
        <path fill="${["#657e6e", "#99a98a", "#637c82", "#aab19c"][i % 4]}" opacity=".82"
          d="M0 0C-16 -12 -17 -34 5 -66Q6 -58 12 -44Q23 -21 0 0"/>
        <path fill="#f8f8e9" opacity=".54" d="M0 0Q-3 -40 4 -61Q2 -34 0 0"/>`,
      );
    })
  );
}

function poppy(ink: string) {
  return (
    repeat(2, (layer) =>
      at(
        0,
        0,
        layer ? 0.72 : 1,
        layer * 30,
        repeat(6, (i) =>
          at(
            0,
            0,
            [1, 0.89, 1.06, 0.98, 0.92, 1][i],
            60 * i,
            `
      <path fill="url(#wash)" opacity=".87" d="M0 3C-22 -7 -48 -36 -34 -52Q-34 -65 -22 -67Q-16 -76 -5 -71Q10 -81 19 -67C54 -66 36 -8 0 3"/>
      <path fill="none" stroke="#fff" stroke-width="2" opacity=".4" d="M-18 -59Q-13 -30 0 -4M22 -58Q9 -40 0 -3M3 -65L-1 -14"/>
      <path fill="${ink}" opacity=".2" d="M0 1Q-20 -23 -21 -39L-8 -27L-6 -53L0 -21L19 -41Q9 -10 0 1"/>`,
          ),
        ),
      ),
    ) +
    `<circle r="14" fill="${ink}"/>` +
    repeat(15, (i) =>
      at(
        0,
        0,
        i % 2 ? 1 : 0.76,
        i * 24,
        `<path stroke="${ink}" d="M0 0L0 -22"/><circle cy="-21" r="3" fill="#c5a356"/>`,
      ),
    ) +
    '<circle r="7" fill="#efe2ac"/>'
  );
}

function bouquet(accent: string) {
  const bloom = poppy(accent);
  const fern = sprig(200, 9);
  return (
    at(68, 56, 1.33, 105, fern) +
    at(96, 72, 1.05, 88, fern) +
    at(45, 64, 1.35, 189, fern) +
    at(78, 116, 0.88, 168, fern) +
    at(128, 49, 0.65, 135, fern) +
    at(12, 12, 0.9, 125, fern) +
    at(30, 179, 0.73, 16, bloom) +
    at(192, 38, 0.72, 45, bloom) +
    at(58, 59, 1.17, 27, bloom) +
    at(123, 116, 0.49, 32, bloom) +
    at(23, 280, 0.37, 10, bloom) +
    at(286, 28, 0.33, 13, bloom)
  );
}

function botanical(accent: string) {
  const flowers = bouquet(accent);
  return `<defs><radialGradient id="wash"><stop stop-color="${accent}"/><stop offset=".62" stop-color="#83abe0"/><stop offset=".94" stop-color="#c4dcf5"/><stop offset="1" stop-color="#aac3df"/></radialGradient></defs>
    <path fill="none" stroke="#bd9959" stroke-width="2" d="M42 42H525Q525 75 558 75V858H75Q75 825 42 825Z"/>
    <path fill="none" stroke="#bd9959" d="M50 50H516Q516 84 550 84V850H84Q84 816 50 816Z"/>
    ${flowers}${at(600, 900, 1, 180, flowers)}
    ${at(604, 244, 0.77, -165, sprig(180, 8))}${at(-4, 656, 0.77, 15, sprig(180, 8))}`;
}

function palace(paper: string) {
  const arch =
    "M53 850V302 Q16 260 69 233Q49 174 111 168Q101 120 166 112Q170 78 219 77Q267 65 300 29Q333 65 381 77Q430 78 434 112Q499 120 489 168Q551 174 531 233Q584 260 547 302V850Z";
  const lantern = `<path d="M0 -120V0M-11 8L0 -10L11 8V34L0 42L-11 34Z M-11 8H11M-11 34H11M0 42V55M-4 8V34M4 8V34"/><circle cy="56" r="2"/>`;
  const tower = `<path fill="${paper}" d="M-45 164V45H-51V39H-40Q-59 14 -26 -6Q-9 -14 0 -30Q9 -14 26 -6Q59 14 40 39H51V45H45V164Z"/>
    <path d="M0 -50V-29M-42 33H42M-41 39H41M-45 111H45M-45 116H45M-45 51H45M-23 32Q-35 11 0 -29Q35 11 23 32M0 -29V32"/>
    <circle cy="-37" r="4" fill="currentColor"/>${repeat(3, (i) =>
      at(
        -29 + i * 29,
        58,
        1,
        0,
        '<path d="M-10 48V14Q-14 8 0 0Q14 8 10 14V48ZM-10 38H10M-10 42H10M-6 38V12Q-2 3 0 4Q2 3 6 12V38"/>',
      ),
    )}`;
  return `<defs><pattern id="tile" width="26" height="26" patternUnits="userSpaceOnUse">
    <path stroke="currentColor" opacity=".52" d="M13 0L17 9L26 13L17 17L13 26L9 17L0 13L9 9Z"/></pattern></defs>
    <g fill="none" stroke="currentColor" stroke-width="2">
    <rect x="18" y="18" width="564" height="864" fill="url(#tile)"/>
    <path d="${arch}" fill="${paper}" stroke-width="5"/>
    <path d="${arch}" transform="translate(15 14) scale(.95 .98)"/>
    <path d="${arch}" transform="translate(21 19) scale(.93 .97)" stroke-dasharray="1 6" stroke-linecap="round"/>
    ${mirror(at(130, 234, 1, 0, lantern) + at(169, 183, 0.75, 0, lantern))}
    ${mirror(at(76, 791, 0.91, 0, tower) + at(163, 786, 1.08, 0, tower))}
    ${at(300, 748, 1.49, 0, tower)}
    <rect x="18" y="871" width="564" height="29" stroke="none" fill="${paper}"/>
    <rect x="18" y="871" width="564" height="14" fill="url(#tile)"/></g>
    ${mirror(repeat(4, (i) => at(109 + i * 47, [361, 312, 229, 137][i], 0.32, 0, star)))}`;
}

function coquette() {
  const bow = `<path d="M303 117C218 77 150 10 145 104C144 156 220 127 300 117C170 178 51 193 114 293Q119 259 145 272C36 211 244 154 300 117"/>
    <path d="M300 117C198 126 135 130 164 86Q184 53 300 117M300 117Q180 95 158 114M300 117C213 152 73 171 109 244" stroke-width="2"/>
    <path d="M257 109Q193 89 167 110Q166 126 257 109Z" fill="currentColor" stroke="none"/>`;
  return `<g stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round">
    <path d="M240 86Q57 68 61 161T62 720Q55 835 153 828Q301 823 442 829Q542 835 539 733L539 174Q546 72 361 86" stroke-width="2"/>
    ${mirror(bow)}
    <path d="M283 105Q299 99 315 106L311 131Q300 124 285 131ZM291 108L293 125" />
    ${repeat(10, (i) => `<path d="M${i * 60} 25q30 54 60 0M${i * 60} 875q30 -54 60 0"/>`)}
    ${mirror(repeat(15, (i) => `<path d="M21 ${i * 60}q53 30 0 60"/>`))}</g>
    ${mirror(at(105, 706, 0.62, 11, star) + at(157, 753, 0.32, -8, star) + at(144, 331, 0.46, 5, star))}
    ${at(300, 777, 0.66, 0, '<path d="M0 20C-45 -16 -11 -27 0 -10C11 -27 45 -16 0 20"/>')}`;
}

const confetti = () =>
  repeat(62, (i) =>
    at(
      (i * 113) % 605,
      (i * 197) % 867,
      0.6 + (i % 5) / 10,
      49 * i,
      `<path fill="${["#ba59c8", "#f37938", "#fcc322", "#5ba49c"][i % 4]}" d="M0 0l7 -5l11 19h-9Z"/>`,
    ),
  );

export function illustration(
  theme: number,
  paper: string,
  ink: string,
): string {
  switch (theme) {
    case 0:
      return botanical(ink);
    case 1:
      return palace(paper);
    case 2:
      return coquette();
    case 3:
      return `<path d="M42 42H558M42 858H558" stroke="currentColor" stroke-width="4"/>
      <g transform="translate(300 167) rotate(-14)" fill="none" stroke="currentColor" stroke-width="6">
      <circle cx="-34" r="64"/><circle cx="34" r="64"/><path d="M-48 -62L-60 -82L-52 -91H-16L-8 -82L-20 -62ZM-60 -82H-8M-34 -64L-45 -82L-34 -91L-23 -82Z" stroke-width="3"/></g>
      ${at(441, 101, 0.81, 0, star)}${at(164, 223, 0.51, 0, star)}`;
    case 4:
      return `<g fill="none" stroke="currentColor">
      ${repeat(6, (i) => `<ellipse cx="300" cy="450" rx="${267 + i * 4}" ry="432" transform="rotate(${i * 3 - 8} 300 450)"/>`)}
      </g><path d="M337 98A68 68 0 1 0 371 192A61 61 0 0 1 337 98"/>
      ${at(340, 152, 0.88, 0, star)}${mirror(repeat(7, (i) => at(21 + i * 31, 80 + ((i * 53) % 148), 0.4, i * 2, star)))}
      ${at(300, 790, 1, 0, star)}`;
    case 5:
      return `<path d="M0 0H600V191L0 92Z" fill="#ff6246"/>
      ${repeat(50, (i) => `<rect x="${i * 12}" width="7" y="${61 - Math.round(Math.sin(i * 0.82) * 30)}" height="${80 + Math.round(Math.sin(i * 0.82) * 54)}"/>`)}
      <path d="M0 731H600" stroke="currentColor" stroke-width="3" stroke-dasharray="12 10"/>
      ${repeat(80, (i) => `<rect x="${62 + i * 6}" width="${1 + (i % 5)}" y="784" height="74"/>`)}`;
    case 6:
      return `<defs><pattern id="disco" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="15" height="15" fill="#cf4018"/><rect width="7" height="7" fill="#ffbf40"/></pattern></defs>
      ${repeat(4, (i) => `<path d="M-80 ${80 - i * 42}Q260 ${200 - i * 42} 680 ${80 - i * 42}M-80 ${820 + i * 42}Q260 ${700 + i * 42} 680 ${820 + i * 42}" stroke="${["#ff774c", "#f5b13c", "#f691bc", "#ca362d"][i]}" stroke-width="45" fill="none"/>`)}
      <circle cx="300" cy="133" r="95" fill="url(#disco)"/>${mirror(at(156, 171, 1.3, 14, star) + at(91, 229, 0.6, -7, star))}`;
    case 7:
      return `<g fill="none" stroke="currentColor" stroke-width="2">
      ${mirror(repeat(7, (i) => `<path d="M${31 + 9 * i} 452V${31 + 12 * i}H${75 + 26 * i}L300 ${200 - 13 * i}M${31 + 9 * i} 452V${869 - 12 * i}H${75 + 26 * i}L300 ${700 + 13 * i}"/>`))}
      </g>${at(300, 67, 1.2, 0, star)}${at(300, 833, 1.2, 0, star)}`;
    case 8:
      return `<g fill="none" stroke="#9ad5ff" stroke-width="3">
      ${repeat(24, (i) => `<ellipse cx="${55 + 13 * i}" cy="${11 + i * 4}" rx="288" ry="89" transform="rotate(-19 180 56)"/><ellipse cx="${527 - 11 * i}" cy="${864 - i * 4}" rx="260" ry="98" transform="rotate(-19 420 844)"/>`)}</g>`;
    case 9:
      return `<g stroke="#b09b5f" fill="none" stroke-width="2"><rect x="43" y="45" width="514" height="808" rx="257"/><rect x="54" y="55" width="492" height="788" rx="246"/></g>
      ${mirror(at(28, 410, 1.23, 21, sprig(273, 11)) + at(76, 178, 0.86, 53, sprig(202, 9)) + at(118, 874, 1.4, -21, sprig(209, 10)) + at(125, 833, 0.8, -41, sprig(200, 8)))}`;
    case 10:
      return `${confetti()}<rect x="50" y="197" width="500" height="560" rx="96" fill="${paper}"/>
      ${mirror(
        repeat(3, (i) =>
          at(
            48 + 76 * i,
            81 + (i % 2) * 51,
            1,
            16 * i - 27,
            `<path d="M0 72Q18 108 0 151" fill="none" stroke="#6979a1" stroke-width="2"/>
      <ellipse rx="53" ry="72" fill="${["#f49aaa", "#f8c54b", "#88cedb"][i]}"/><ellipse cx="-24" cy="-29" rx="9" ry="16" fill="white" opacity=".73"/>`,
          ),
        ),
      )}`;
    default:
      return `<circle cx="300" cy="175" r="119" fill="#ef8759"/>
      ${repeat(7, (i) => `<rect y="${183 + i * 15}" width="600" height="${i * 2 + 2}" fill="${paper}"/>`)}
      ${repeat(5, (i) => `<path fill="${["#9cd1c1", "#63baba", "#419199", "#186e84", "#154d6b"][i]}" d="M0 ${760 + i * 33}q121 -42 300 0t300 0v160H0Z"/>`)}`;
  }
}
