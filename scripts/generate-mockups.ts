/**
 * Generates clean, dark wireframe-style website mockups for the 4 SAMPLE projects.
 * No stock photos, no real brands, no emoji: just shapes in the site palette.
 *
 *   npx tsx scripts/generate-mockups.ts
 *
 * Output: public/mockups/<slug>-cover.webp, <slug>-1.webp, <slug>-2.webp (1600×1000)
 */
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const W = 1600;
const H = 1000;
const OUT = "public/mockups";

const C = {
  frame: "#141415",
  bar: "#1c1c1e",
  page: "#0a0a0a",
  card: "#171717",
  tile: "#262626",
  line: "#2e2e30",
  text: "#e5e5e5",
  muted: "#5c5c60",
  faint: "#3a3a3d",
  gold: "#fdc003",
};

// ── Tiny SVG helpers ─────────────────────────────────────────────────────
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const circle = (cx: number, cy: number, r: number, fill: string, extra = "") =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
/** A "line of text" placeholder. */
const textLine = (x: number, y: number, w: number, h = 10, fill = C.muted) => rect(x, y, w, h, fill, h / 2);
/** Several text lines with a ragged last line. */
const paragraph = (x: number, y: number, w: number, lines: number, gap = 22, h = 9) =>
  Array.from({ length: lines }, (_, i) => textLine(x, y + i * gap, i === lines - 1 ? w * 0.6 : w, h)).join("");
/** Image placeholder: tile with soft light and a mountain/sun glyph. */
const imageBlock = (x: number, y: number, w: number, h: number, r = 14, id = "g") => {
  const glyph = Math.min(w, h) * 0.18;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return `
    <defs><radialGradient id="${id}" cx="35%" cy="30%" r="85%">
      <stop offset="0" stop-color="#3a3a3d"/><stop offset="1" stop-color="#161618"/>
    </radialGradient></defs>
    ${rect(x, y, w, h, `url(#${id})`, r, `stroke="${C.line}" stroke-width="1.5"`)}
    <g opacity=".55" fill="none" stroke="#8a8a90" stroke-width="3" stroke-linejoin="round">
      <circle cx="${cx - glyph * 0.6}" cy="${cy - glyph * 0.45}" r="${glyph * 0.18}"/>
      <path d="M${cx - glyph} ${cy + glyph * 0.6} L${cx - glyph * 0.25} ${cy - glyph * 0.1} L${cx + glyph * 0.2} ${cy + glyph * 0.3} L${cx + glyph * 0.5} ${cy} L${cx + glyph} ${cy + glyph * 0.6} Z"/>
    </g>`;
};
const button = (x: number, y: number, w: number, kind: "gold" | "white" | "ghost") =>
  kind === "gold"
    ? rect(x, y, w, 44, C.gold, 8)
    : kind === "white"
      ? rect(x, y, w, 44, "#f5f5f5", 8)
      : rect(x, y, w, 44, "none", 8, `stroke="#6b6b70" stroke-width="1.5"`);

/** Browser chrome around a page body. Body area: x 40..1560, y 104..960 */
function browser(domain: string, body: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#101011"/><stop offset="1" stop-color="#050505"/>
      </linearGradient>
      <clipPath id="page"><rect x="40" y="104" width="1520" height="856" rx="0"/></clipPath>
    </defs>
    ${rect(0, 0, W, H, "url(#bg)")}
    ${rect(40, 40, 1520, 920, C.frame, 18, `stroke="${C.line}" stroke-width="2"`)}
    ${rect(40, 40, 1520, 64, C.bar, 18)}
    ${rect(40, 86, 1520, 18, C.bar)}
    ${circle(78, 72, 7, "#4a4a4e")}${circle(102, 72, 7, "#4a4a4e")}${circle(126, 72, 7, "#4a4a4e")}
    ${rect(560, 56, 480, 32, "#111112", 16)}
    ${textLine(600, 67, Math.min(300, domain.length * 11), 10, C.faint)}
    ${rect(40, 104, 1520, 856, C.page)}
    <g clip-path="url(#page)">${body}</g>
    ${rect(40, 40, 1520, 920, "none", 18, `stroke="${C.line}" stroke-width="2"`)}
  </svg>`;
}

/** Standard site nav at the top of the page body. */
function nav(logoW = 120, links = 4, cta: "gold" | "white" = "gold") {
  const linkXs = Array.from({ length: links }, (_, i) => 640 + i * 110);
  return `
    ${rect(40, 104, 1520, 72, C.page)}
    ${rect(88, 128, 24, 24, C.gold, 6)}
    ${textLine(124, 134, logoW, 12, C.text)}
    ${linkXs.map((x) => textLine(x, 136, 64, 9)).join("")}
    ${button(1380, 118, 132, cta)}
    ${rect(40, 175, 1520, 1, C.line)}`;
}

// ── Sample 1: café (business) ────────────────────────────────────────────
const cafe = {
  slug: "harbor-street-cafe",
  domain: "harborstreet.example",
  pages: [
    // cover: hero + hours card
    () =>
      nav() +
      `${textLine(88, 260, 520, 38, C.text)}${textLine(88, 314, 420, 38, C.gold)}
       ${paragraph(88, 390, 500, 3, 24, 11)}
       ${button(88, 490, 150, "white")}${button(254, 490, 150, "ghost")}
       ${imageBlock(760, 220, 752, 440, 18, "c1")}
       ${rect(88, 600, 560, 300, C.card, 16, `stroke="${C.line}"`)}
       ${textLine(120, 636, 160, 12, C.text)}
       ${[0, 1, 2, 3, 4].map((i) => textLine(120, 680 + i * 40, 120) + textLine(440, 680 + i * 40, 170, 10, i === 0 ? C.gold : C.muted)).join("")}
       ${[0, 1, 2].map((i) => imageBlock(760 + i * 256, 700, 240, 200, 14, `c1t${i}`)).join("")}`,
    // menu grid
    () =>
      nav() +
      `${textLine(88, 230, 260, 28, C.text)}${paragraph(88, 280, 520, 2, 22)}
       ${["All", "Coffee", "Bakery", "Lunch"].map((_, i) => rect(88 + i * 120, 350, 104, 36, i === 0 ? "#f5f5f5" : C.tile, 18)).join("")}
       ${[0, 1, 2, 3, 4, 5].map((i) => {
         const x = 88 + (i % 3) * 482;
         const y = 420 + Math.floor(i / 3) * 270;
         return `${rect(x, y, 458, 246, C.card, 16, `stroke="${C.line}"`)}${imageBlock(x + 16, y + 16, 140, 214, 12, `c2${i}`)}
                 ${textLine(x + 176, y + 34, 160, 13, C.text)}${paragraph(x + 176, y + 72, 240, 3, 20)}${textLine(x + 176, y + 190, 70, 14, C.gold)}`;
       }).join("")}`,
    // mobile views side by side
    () =>
      `${rect(40, 104, 1520, 856, "#0d0d0e")}
       ${[0, 1, 2].map((i) => {
         const x = 210 + i * 420;
         return `${rect(x, 150, 340, 780, C.page, 36, `stroke="${C.line}" stroke-width="2"`)}
           ${rect(x + 130, 166, 80, 10, C.tile, 5)}
           ${rect(x + 24, 200, 18, 18, C.gold, 5)}${textLine(x + 52, 204, 90, 10, C.text)}${rect(x + 290, 202, 26, 14, C.tile, 4)}
           ${i === 0 ? `${textLine(x + 24, 260, 260, 22, C.text)}${textLine(x + 24, 294, 200, 22, C.gold)}${paragraph(x + 24, 340, 280, 3, 20)}${button(x + 24, 420, 292, "white")}${imageBlock(x + 24, 490, 292, 400, 18, `c3${i}`)}` : ""}
           ${i === 1 ? [0, 1, 2, 3].map((j) => `${rect(x + 24, 250 + j * 165, 292, 150, C.card, 14, `stroke="${C.line}"`)}${imageBlock(x + 36, 262 + j * 165, 110, 126, 10, `c3m${j}`)}${textLine(x + 162, 280 + j * 165, 120, 11, C.text)}${paragraph(x + 162, 310 + j * 165, 130, 2, 18, 8)}${textLine(x + 162, 360 + j * 165, 50, 11, C.gold)}`).join("") : ""}
           ${i === 2 ? `${imageBlock(x + 24, 250, 292, 260, 18, "c3map")}${rect(x + 24, 530, 292, 230, C.card, 14, `stroke="${C.line}"`)}${[0, 1, 2, 3].map((j) => textLine(x + 44, 560 + j * 44, 90) + textLine(x + 200, 560 + j * 44, 96, 9, j === 0 ? C.gold : C.muted)).join("")}${button(x + 24, 790, 292, "gold")}` : ""}`;
       }).join("")}`,
  ],
};

// ── Sample 2: photographer (portfolio) ───────────────────────────────────
const masonry = (top: number, idPrefix: string, cols = 4) => {
  const heights = [[320, 220, 280], [220, 360, 240], [300, 260, 260], [240, 300, 280]];
  const colW = (1424 - (cols - 1) * 16) / cols;
  return Array.from({ length: cols }, (_, c) => {
    let y = top;
    return heights[c % 4]
      .map((h, r) => {
        const block = imageBlock(88 + c * (colW + 16), y, colW, h, 10, `${idPrefix}${c}${r}`);
        y += h + 16;
        return block;
      })
      .join("");
  }).join("");
};
const photo = {
  slug: "fieldnote-photography",
  domain: "fieldnote.example",
  pages: [
    () =>
      nav(150, 3, "white") +
      `${imageBlock(40, 176, 1520, 520, 0, "p1hero")}
       ${rect(40, 176, 1520, 520, "url(#fade)")}
       <defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="#0a0a0a" stop-opacity="0"/><stop offset="1" stop-color="#0a0a0a" stop-opacity=".95"/></linearGradient></defs>
       ${textLine(88, 560, 560, 40, C.text)}${textLine(88, 616, 300, 12)}
       ${button(1290, 600, 222, "gold")}
       ${[0, 1, 2, 3].map((i) => imageBlock(88 + i * 362, 730, 346, 220, 10, `p1r${i}`)).join("")}`,
    () =>
      nav(150, 3, "white") +
      `${textLine(88, 220, 240, 26, C.text)}
       ${["All", "Portraits", "Weddings", "Travel"].map((_, i) => rect(1100 + i * 104, 214, 92, 34, i === 0 ? "#f5f5f5" : C.tile, 17)).join("")}
       ${masonry(280, "p2")}`,
    () =>
      nav(150, 3, "white") +
      `${imageBlock(88, 220, 760, 700, 14, "p3")}
       ${textLine(900, 240, 340, 28, C.text)}${paragraph(900, 300, 560, 3, 24, 10)}
       ${[0, 1, 2, 3].map((i) => `${textLine(900, 410 + i * 96, 120, 9)}${rect(900, 430 + i * 96, 612, 48, C.page, 8, `stroke="${C.line}" stroke-width="1.5"`)}`).join("")}
       ${button(900, 830, 220, "gold")}`,
  ],
};

// ── Sample 3: club event hub (web app) ───────────────────────────────────
const appShell = (content: string) =>
  `${rect(40, 104, 260, 856, "#0e0e0f")}${rect(300, 104, 1, 856, C.line)}
   ${rect(72, 136, 24, 24, C.gold, 6)}${textLine(108, 142, 110, 12, C.text)}
   ${["Dashboard", "Events", "Members", "Results", "Settings"].map((_, i) => `${rect(64, 200 + i * 52, 212, 40, i === 1 ? C.tile : "none", 8)}${rect(80, 214 + i * 52, 12, 12, i === 1 ? C.gold : C.faint, 3)}${textLine(104, 216 + i * 52, 100, 9, i === 1 ? C.text : C.muted)}`).join("")}
   ${rect(301, 104, 1259, 72, C.page)}${rect(301, 175, 1259, 1, C.line)}
   ${rect(340, 122, 360, 36, C.card, 8, `stroke="${C.line}"`)}${circle(1512, 140, 18, C.tile)}
   ${content}`;
const app = {
  slug: "club-event-hub",
  domain: "club-hub.example",
  pages: [
    () =>
      appShell(
        `${textLine(340, 214, 220, 24, C.text)}${button(1360, 206, 160, "gold")}
         ${[0, 1, 2].map((i) => `${rect(340 + i * 400, 270, 380, 120, C.card, 14, `stroke="${C.line}"`)}${textLine(364 + i * 400, 296, 120, 9)}${textLine(364 + i * 400, 330, 90, 26, i === 0 ? C.gold : C.text)}`).join("")}
         ${rect(340, 420, 780, 500, C.card, 14, `stroke="${C.line}"`)}
         ${Array.from({ length: 35 }, (_, i) => {
           const x = 364 + (i % 7) * 106;
           const y = 470 + Math.floor(i / 7) * 86;
           const hot = [9, 16, 17, 24].includes(i);
           return `${rect(x, y, 96, 76, hot ? "#2a2410" : C.tile, 8, hot ? `stroke="${C.gold}" stroke-opacity=".5"` : "")}${textLine(x + 10, y + 10, 18, 8, hot ? C.gold : C.faint)}`;
         }).join("")}
         ${rect(1140, 420, 380, 500, C.card, 14, `stroke="${C.line}"`)}${textLine(1164, 446, 140, 12, C.text)}
         ${[0, 1, 2, 3, 4].map((i) => `${rect(1164, 486 + i * 84, 332, 70, C.page, 10, `stroke="${C.line}"`)}${textLine(1180, 502 + i * 84, 160, 10, C.text)}${textLine(1180, 526 + i * 84, 110, 8)}${rect(1420, 508 + i * 84, 60, 24, i < 2 ? "rgba(74,222,128,.15)" : "rgba(253,192,3,.15)", 12)}`).join("")}`,
      ),
    () =>
      appShell(
        `${textLine(340, 214, 260, 24, C.text)}
         ${rect(340, 270, 1180, 56, C.tile, 10)}${[0, 1, 2, 3, 4].map((i) => textLine(364 + i * 230, 292, 90, 9, C.faint)).join("")}
         ${Array.from({ length: 9 }, (_, i) => `${rect(340, 334 + i * 66, 1180, 58, i % 2 ? C.page : "#0f0f10", 8)}${circle(376, 363 + i * 66, 14, C.tile)}${textLine(404, 358 + i * 66, 150, 10, C.text)}${textLine(594, 358 + i * 66, 120, 9)}${textLine(824, 358 + i * 66, 90, 9)}${rect(1054, 351 + i * 66, 70, 24, i % 3 ? "rgba(74,222,128,.15)" : "rgba(253,192,3,.15)", 12)}${textLine(1284, 358 + i * 66, 60, 9)}`).join("")}`,
      ),
    () =>
      appShell(
        `${textLine(340, 214, 300, 24, C.text)}
         ${rect(340, 270, 740, 650, C.card, 14, `stroke="${C.line}"`)}
         ${[0, 1, 2, 3, 4].map((i) => `${textLine(372, 304 + i * 104, 140, 9)}${rect(372, 324 + i * 104, 676, 50, C.page, 8, `stroke="${C.line}" stroke-width="1.5"`)}`).join("")}
         ${button(372, 846, 200, "gold")}${button(588, 846, 140, "ghost")}
         ${rect(1110, 270, 410, 650, C.card, 14, `stroke="${C.line}"`)}${imageBlock(1134, 294, 362, 220, 12, "a3")}
         ${textLine(1134, 540, 200, 14, C.text)}${paragraph(1134, 578, 340, 4, 22)}
         ${rect(1134, 700, 362, 10, C.tile, 5)}${rect(1134, 700, 250, 10, C.gold, 5)}${textLine(1134, 728, 120, 9)}`,
      ),
  ],
};

// ── Sample 4: product launch (landing page) ──────────────────────────────
const lampGlyph = (cx: number, cy: number, s: number, id: string) => `
  <defs><radialGradient id="${id}" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fdc003" stop-opacity=".35"/><stop offset="1" stop-color="#fdc003" stop-opacity="0"/></radialGradient></defs>
  ${circle(cx, cy, s * 1.6, `url(#${id})`)}
  ${circle(cx, cy, s, "none", `stroke="#d4d4d8" stroke-width="${s * 0.08}"`)}
  ${circle(cx, cy, s * 0.72, "#18181b", `stroke="#3f3f46" stroke-width="2"`)}
  ${circle(cx, cy, s * 0.3, "#fde68a", `opacity=".9"`)}
  ${rect(cx - s * 0.05, cy + s, s * 0.1, s * 0.9, "#a1a1aa", 3)}
  ${rect(cx - s * 0.6, cy + s * 1.9, s * 1.2, s * 0.14, "#d4d4d8", 6)}`;
const lamp = {
  slug: "orbit-lamp-launch",
  domain: "orbit-lamp.example",
  pages: [
    () =>
      nav(110, 3) +
      `${rect(40, 176, 1520, 784, "#000")}
       ${lampGlyph(1100, 470, 160, "l1")}
       ${textLine(88, 330, 520, 44, C.text)}${textLine(88, 392, 380, 44, C.gold)}
       ${paragraph(88, 480, 460, 3, 24, 11)}
       ${rect(88, 580, 300, 48, C.card, 8, `stroke="${C.line}"`)}${button(400, 582, 150, "gold")}
       ${textLine(88, 650, 220, 8, C.faint)}`,
    () =>
      nav(110, 3) +
      `${textLine(560, 230, 480, 30, C.text)}${paragraph(600, 286, 400, 2, 22)}
       ${[0, 1, 2].map((i) => `${rect(88 + i * 482, 380, 458, 540, C.card, 16, `stroke="${C.line}"`)}${lampGlyph(88 + i * 482 + 229, 560, 70 + i * 10, `l2${i}`)}${textLine(112 + i * 482, 800, 180, 14, C.text)}${paragraph(112 + i * 482, 836, 380, 2, 22)}`).join("")}`,
    () =>
      nav(110, 3) +
      `${imageBlock(88, 220, 680, 700, 16, "l3")}${lampGlyph(428, 520, 120, "l3g")}
       ${textLine(830, 240, 300, 28, C.text)}
       ${Array.from({ length: 7 }, (_, i) => `${rect(830, 300 + i * 70, 682, 1, C.line)}${textLine(830, 326 + i * 70, 140, 10)}${textLine(1300, 326 + i * 70, 180, 10, C.text)}`).join("")}
       ${button(830, 820, 200, "gold")}${button(1046, 820, 160, "ghost")}`,
  ],
};

async function main() {
  mkdirSync(OUT, { recursive: true });
  const all = [cafe, photo, app, lamp];
  for (const project of all) {
    const names = ["cover", "1", "2"];
    for (let i = 0; i < project.pages.length; i++) {
      const svg = browser(project.domain, project.pages[i]());
      const file = `${OUT}/${project.slug}-${names[i]}.webp`;
      await sharp(Buffer.from(svg)).webp({ quality: 82, effort: 6 }).toFile(file);
      console.log("wrote", file);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
