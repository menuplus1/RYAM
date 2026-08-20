// Generates every brand asset (marks, lockups, favicons, PWA icons, OG image)
// from the striped leaping-gazelle mark. Run: node scripts/generate-brand.mjs
import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import sharp from "sharp";

const GOLD = "#E4B274";
const NAVY = "#1B2B8F";
const NAVY_DEEP = "#121F6E";
const IVORY = "#F4F1EB";

// Stripe rows traced from the reference logo (viewBox 0 0 1280 1170).
const H = 22;
const rows = [
  { y: 243, h: 14, segs: [[660, 872], [898, 962]] },
  { y: 284, h: 14, segs: [[648, 905], [922, 972]] },
  { y: 322, segs: [[556, 946]] },
  { y: 364, segs: [[504, 1004]] },
  { y: 406, segs: [[452, 1034]] },
  { y: 448, segs: [[415, 1056]] },
  { y: 490, segs: [[380, 1070]] },
  { y: 532, segs: [[352, 1077]] },
  { y: 574, segs: [[330, 1075], [1112, 1218]] },
  { y: 616, segs: [[312, 1062], [1097, 1204]] },
  { y: 658, segs: [[296, 1045], [1082, 1190]] },
  { y: 700, segs: [[281, 1019], [1067, 1176]] },
  { y: 742, segs: [[267, 705], [762, 986], [1052, 1161]] },
  { y: 784, segs: [[253, 440], [498, 648], [810, 1030], [1037, 1147]] },
  { y: 826, segs: [[240, 400], [470, 600], [908, 1130]] },
  { y: 868, segs: [[227, 360], [445, 552], [1042, 1108]] },
  { y: 910, segs: [[213, 322], [424, 500]] },
  { y: 952, segs: [[200, 284], [406, 448]] },
  { y: 994, segs: [[186, 248]] },
  { y: 1036, segs: [[172, 214]] },
];

// Slope of a segment end, from the nearest overlapping segment above/below,
// so stripe ends follow the silhouette diagonals like the reference art.
function edgeSlope(rowIndex, seg, side) {
  const here = rows[rowIndex];
  const value = side === "l" ? seg[0] : seg[1];
  for (const neighbor of [rows[rowIndex + 1], rows[rowIndex - 1]]) {
    if (!neighbor) continue;
    const match = neighbor.segs.find(([l, r]) => Math.min(r, seg[1]) - Math.max(l, seg[0]) > (seg[1] - seg[0]) * 0.3);
    if (match) {
      const other = side === "l" ? match[0] : match[1];
      const slope = (other - value) / (neighbor.y - here.y);
      return Math.max(-1.2, Math.min(1.2, slope));
    }
  }
  return -0.5;
}

function stripePaths(fill) {
  const paths = [];
  rows.forEach((row, i) => {
    const h = row.h ?? H;
    for (const seg of row.segs) {
      const sl = edgeSlope(i, seg, "l") * h;
      const sr = edgeSlope(i, seg, "r") * h;
      paths.push(`M${seg[0]} ${row.y}L${seg[1]} ${row.y}L${seg[1] + sr} ${row.y + h}L${seg[0] + sl} ${row.y + h}Z`);
    }
  });
  return `<path fill="${fill}" d="${paths.join("")}"/>`;
}

// Mark bounds: x 172..1218, y 237..1058 -> w 1046, h 821 (center 695, 647.5)
const MARK = { w: 1046, h: 821, cx: 695, cy: 647.5 };

function markSvg(fill, size = 640) {
  const scale = (size * 0.94) / MARK.w;
  const tx = size / 2 - MARK.cx * scale;
  const ty = size / 2 - MARK.cy * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="Al Riam Group">
  <g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${scale.toFixed(4)})">${stripePaths(fill)}</g>
</svg>`;
}

function squareIconSvg(size, markRatio, { rounded = 0 } = {}) {
  const scale = (size * markRatio) / MARK.w;
  const tx = size / 2 - MARK.cx * scale;
  const ty = size / 2 - MARK.cy * scale;
  const rect = rounded
    ? `<rect width="${size}" height="${size}" rx="${rounded}" fill="${NAVY}"/>`
    : `<rect width="${size}" height="${size}" fill="${NAVY}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  ${rect}
  <g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${scale.toFixed(4)})">${stripePaths(GOLD)}</g>
</svg>`;
}

function lockupSvg({ markFill, arabicFill, latinFill }) {
  const scale = 470 / MARK.h;
  const tx = 30 - (MARK.cx - MARK.w / 2) * scale;
  const ty = 25 - 237 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1640 520" role="img" aria-labelledby="t">
  <title id="t">مجموعة الريام — Al Riam Group</title>
  <g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${scale.toFixed(4)})">${stripePaths(markFill)}</g>
  <g text-anchor="middle">
    <text x="1165" y="252" font-family="Tahoma, Arial, sans-serif" font-size="132" font-weight="700" direction="rtl" fill="${arabicFill}">مجموعة الريام</text>
    <text x="1165" y="372" font-family="Arial, Tahoma, sans-serif" font-size="58" font-weight="700" letter-spacing="16" fill="${latinFill}">AL RIAM GROUP</text>
  </g>
</svg>`;
}

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${NAVY}"/>
  <rect width="1200" height="630" fill="url(#g)"/>
  <defs><radialGradient id="g" cx="0.5" cy="0.32" r="0.9">
    <stop offset="0" stop-color="#2A3BA5" stop-opacity="0.55"/><stop offset="1" stop-color="${NAVY_DEEP}" stop-opacity="0.9"/>
  </radialGradient></defs>
  <g transform="translate(${(600 - MARK.cx * 0.42).toFixed(1)} ${(60 - 237 * 0.42).toFixed(1)}) scale(0.42)">${stripePaths(GOLD)}</g>
  <g text-anchor="middle">
    <text x="600" y="510" font-family="Tahoma, Arial, sans-serif" font-size="72" font-weight="700" direction="rtl" fill="${IVORY}">مجموعة الريام</text>
    <text x="600" y="572" font-family="Arial, Tahoma, sans-serif" font-size="34" font-weight="700" letter-spacing="12" fill="${GOLD}">AL RIAM GROUP</text>
  </g>
</svg>`;

const out = "public/brand";
mkdirSync(out, { recursive: true });

const png = (svg, file, width) => sharp(Buffer.from(svg), { density: 300 }).resize(width).png().toFile(file);
const webp = (svg, file, width) => sharp(Buffer.from(svg), { density: 300 }).resize(width).webp({ quality: 92 }).toFile(file);

// Vector sources
writeFileSync(`${out}/alriam-mark.svg`, markSvg(NAVY));
writeFileSync(`${out}/alriam-mark-dark.svg`, markSvg(GOLD));
writeFileSync(`${out}/alriam-mark-mono.svg`, markSvg(IVORY));
writeFileSync(`${out}/favicon.svg`, squareIconSvg(512, 0.8, { rounded: 96 }));
writeFileSync(`public/favicon.svg`, squareIconSvg(512, 0.8, { rounded: 96 }));
writeFileSync(`${out}/alriam-lockup-dark.svg`, lockupSvg({ markFill: GOLD, arabicFill: IVORY, latinFill: GOLD }));
writeFileSync(`${out}/alriam-lockup-light.svg`, lockupSvg({ markFill: NAVY, arabicFill: NAVY_DEEP, latinFill: "#A97B3B" }));
writeFileSync(`${out}/alriam-lockup-mono.svg`, lockupSvg({ markFill: IVORY, arabicFill: IVORY, latinFill: IVORY }));

// Raster renders
await Promise.all([
  png(markSvg(NAVY), `${out}/alriam-mark.png`, 640),
  webp(markSvg(NAVY), `${out}/alriam-mark.webp`, 640),
  png(markSvg(GOLD), `${out}/alriam-mark-dark.png`, 640),
  webp(markSvg(GOLD), `${out}/alriam-mark-dark.webp`, 640),
  png(markSvg(IVORY), `${out}/alriam-mark-mono.png`, 640),
  webp(markSvg(IVORY), `${out}/alriam-mark-mono.webp`, 640),
  png(lockupSvg({ markFill: GOLD, arabicFill: IVORY, latinFill: GOLD }), `${out}/alriam-lockup-dark.png`, 1640),
  webp(lockupSvg({ markFill: GOLD, arabicFill: IVORY, latinFill: GOLD }), `${out}/alriam-lockup-dark.webp`, 1640),
  png(lockupSvg({ markFill: NAVY, arabicFill: NAVY_DEEP, latinFill: "#A97B3B" }), `${out}/alriam-lockup-light.png`, 1640),
  webp(lockupSvg({ markFill: NAVY, arabicFill: NAVY_DEEP, latinFill: "#A97B3B" }), `${out}/alriam-lockup-light.webp`, 1640),
  png(lockupSvg({ markFill: IVORY, arabicFill: IVORY, latinFill: IVORY }), `${out}/alriam-lockup-mono.png`, 1640),
  webp(lockupSvg({ markFill: IVORY, arabicFill: IVORY, latinFill: IVORY }), `${out}/alriam-lockup-mono.webp`, 1640),
  png(squareIconSvg(512, 0.78), `${out}/app-icon-512.png`, 512),
  png(squareIconSvg(512, 0.78), `${out}/app-icon-192.png`, 192),
  png(squareIconSvg(512, 0.58), `${out}/app-icon-maskable-512.png`, 512),
  png(squareIconSvg(512, 0.78), `${out}/apple-touch-icon.png`, 180),
  png(squareIconSvg(512, 0.8, { rounded: 96 }), `${out}/favicon-512.png`, 512),
  png(squareIconSvg(512, 0.8, { rounded: 96 }), `${out}/favicon-192.png`, 192),
  png(squareIconSvg(512, 0.84, { rounded: 64 }), `${out}/favicon-32.png`, 32),
  png(ogSvg, `public/og.png`, 1200),
]);

// Legacy .ico consumers: modern browsers content-sniff PNG bytes inside .ico.
copyFileSync(`${out}/favicon-32.png`, `${out}/favicon.ico`);

console.log("brand assets generated");
