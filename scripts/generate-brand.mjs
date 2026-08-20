// Derives every brand asset (marks, lockups, favicons, PWA icons, OG image)
// from the official logo file logo1.jpg at the repo root.
// Run: node scripts/generate-brand.mjs
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const SOURCE = "logo1.jpg";
const IVORY = "#F4F1EB";

const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const px = (x, y) => {
  const i = (y * width + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const avg = (list) => list.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map((v) => Math.round(v / list.length));

// Brand background: sampled from the central top band (the source photo has a
// slight corner vignette, so corners read darker than the true background).
const bgSamples = [];
for (let y = Math.round(height * 0.06); y < height * 0.11; y += 2)
  for (let x = Math.round(width * 0.32); x < width * 0.68; x += 2) bgSamples.push(px(x, y));
const bg = avg(bgSamples);

// Edge shade for extending the artwork into a square icon seamlessly.
const edgeSamples = [];
for (let x = 0; x < width; x += 3) edgeSamples.push(px(x, 0), px(x, height - 1));
const edge = avg(edgeSamples);

// Gold: brightest half of clearly-not-background pixels (drops edge fringes).
const goldish = [];
for (let y = 0; y < height; y += 2) for (let x = 0; x < width; x += 2) {
  const p = px(x, y);
  if (dist(p, bg) > 150) goldish.push(p);
}
goldish.sort((a, b) => (b[0] + b[1] + b[2]) - (a[0] + a[1] + a[2]));
const gold = avg(goldish.slice(0, Math.ceil(goldish.length / 2)));

const hex = (rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
const mix = (rgb, target, t) => rgb.map((v, i) => Math.round(v + (target[i] - v) * t));
const NAVY = hex(bg);
const GOLD = hex(gold);
console.log(`sampled  navy ${NAVY}  gold ${GOLD}`);
console.log(`derived  deep ${hex(mix(bg, [0, 0, 0], 0.35))}  soft ${hex(mix(bg, [255, 255, 255], 0.14))}  gold-light ${hex(mix(gold, [255, 255, 255], 0.35))}`);

// Flat-color mark keyed on closeness to the gold ink (robust against the
// background vignette), flattening JPEG noise into one exact brand color.
const range = dist(gold, bg);
function flatMark(fillHex) {
  const fill = [parseInt(fillHex.slice(1, 3), 16), parseInt(fillHex.slice(3, 5), 16), parseInt(fillHex.slice(5, 7), 16)];
  const out = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const d = dist([data[i * 4], data[i * 4 + 1], data[i * 4 + 2]], gold);
    const a = 1 - Math.max(0, Math.min(1, (d - range * 0.4) / (range * 0.3)));
    out[i * 4] = fill[0];
    out[i * 4 + 1] = fill[1];
    out[i * 4 + 2] = fill[2];
    out[i * 4 + 3] = Math.round(a * 255);
  }
  return sharp(out, { raw: { width, height, channels: 4 } }).trim({ threshold: 8 });
}

async function markSquare(fillHex, size) {
  const buffer = await flatMark(fillHex).png().toBuffer();
  return sharp(buffer).resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
}

const markGold = await markSquare(GOLD, 640);
const markNavy = await markSquare(NAVY, 640);
const markIvory = await markSquare("#F4F1EB", 640);
const markMeta = await sharp(markGold).metadata();
const trimmed = await flatMark(GOLD).png().toBuffer();
const trimmedMeta = await sharp(trimmed).metadata();
const ratio = trimmedMeta.width / trimmedMeta.height;

const out = "public/brand";
const b64 = (buf) => `data:image/png;base64,${buf.toString("base64")}`;

// Marks (png + webp + svg wrapper embedding the real artwork)
const markSvg = (buf) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" role="img" aria-label="Al Riam Group"><image width="640" height="640" href="${b64(buf)}"/></svg>`;
await sharp(markGold).toFile(`${out}/alriam-mark-dark.png`);
await sharp(markGold).webp({ quality: 94 }).toFile(`${out}/alriam-mark-dark.webp`);
await sharp(markNavy).toFile(`${out}/alriam-mark.png`);
await sharp(markNavy).webp({ quality: 94 }).toFile(`${out}/alriam-mark.webp`);
await sharp(markIvory).toFile(`${out}/alriam-mark-mono.png`);
await sharp(markIvory).webp({ quality: 94 }).toFile(`${out}/alriam-mark-mono.webp`);
writeFileSync(`${out}/alriam-mark.svg`, markSvg(markNavy));
writeFileSync(`${out}/alriam-mark-dark.svg`, markSvg(markGold));
writeFileSync(`${out}/alriam-mark-mono.svg`, markSvg(markIvory));

// Square app icons: the original artwork extended to a square on its own background.
const square = await sharp(SOURCE).resize(1024, 1024, { fit: "contain", background: { r: edge[0], g: edge[1], b: edge[2] } }).png().toBuffer();
await sharp(square).resize(512).toFile(`${out}/app-icon-512.png`);
await sharp(square).resize(192).toFile(`${out}/app-icon-192.png`);
await sharp(square).resize(180).toFile(`${out}/apple-touch-icon.png`);
const maskable = await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: bg[0], g: bg[1], b: bg[2], alpha: 1 } } })
  .composite([{ input: await sharp(SOURCE).resize(660, 660, { fit: "contain", background: { r: bg[0], g: bg[1], b: bg[2] } }).toBuffer(), gravity: "centre" }])
  .png().toBuffer();
await sharp(maskable).resize(512).toFile(`${out}/app-icon-maskable-512.png`);

// Favicons: rounded navy square with the mark, real artwork embedded.
const faviconMark = await sharp(markGold).resize(416).png().toBuffer();
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="${NAVY}"/><image x="48" y="48" width="416" height="416" href="${b64(faviconMark)}"/></svg>`;
writeFileSync(`${out}/favicon.svg`, faviconSvg);
writeFileSync(`public/favicon.svg`, faviconSvg);
for (const size of [512, 192, 32]) {
  await sharp(Buffer.from(faviconSvg), { density: 300 }).resize(size).png().toFile(`${out}/favicon-${size}.png`);
}
await sharp(Buffer.from(faviconSvg), { density: 300 }).resize(32).png().toFile(`${out}/favicon.ico`);

// Lockups: real mark + bilingual wordmark.
const lockupMarkH = 460;
const lockupMarkW = Math.round(lockupMarkH * ratio);
function lockupSvg(markBuf, arabicFill, latinFill) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1640 520" role="img" aria-labelledby="t">
  <title id="t">مجموعة الريام — Al Riam Group</title>
  <image x="26" y="${(520 - lockupMarkH) / 2}" width="${lockupMarkW}" height="${lockupMarkH}" href="${b64(markBuf)}"/>
  <g text-anchor="middle">
    <text x="1150" y="252" font-family="Tahoma, Arial, sans-serif" font-size="132" font-weight="700" direction="rtl" fill="${arabicFill}">مجموعة الريام</text>
    <text x="1150" y="372" font-family="Arial, Tahoma, sans-serif" font-size="58" font-weight="700" letter-spacing="16" fill="${latinFill}">AL RIAM GROUP</text>
  </g>
</svg>`;
}
const markGoldTrim = await sharp(trimmed).resize(lockupMarkW * 2).png().toBuffer();
const markNavyTrim = await sharp(await flatMark(NAVY).png().toBuffer()).resize(lockupMarkW * 2).png().toBuffer();
const markIvoryTrim = await sharp(await flatMark(IVORY).png().toBuffer()).resize(lockupMarkW * 2).png().toBuffer();
const lockups = [
  ["dark", lockupSvg(markGoldTrim, IVORY, GOLD)],
  ["light", lockupSvg(markNavyTrim, hex(mix(bg, [0, 0, 0], 0.35)), "#A97B3B")],
  ["mono", lockupSvg(markIvoryTrim, IVORY, IVORY)],
];
for (const [name, svg] of lockups) {
  writeFileSync(`${out}/alriam-lockup-${name}.svg`, svg);
  await sharp(Buffer.from(svg), { density: 220 }).resize(1640).png().toFile(`${out}/alriam-lockup-${name}.png`);
  await sharp(Buffer.from(svg), { density: 220 }).resize(1640).webp({ quality: 94 }).toFile(`${out}/alriam-lockup-${name}.webp`);
}

// Social sharing image.
const ogMark = await sharp(trimmed).resize(Math.round(340 * ratio), 340, { fit: "inside" }).png().toBuffer();
const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${NAVY}"/>
  <image x="${(1200 - Math.round(340 * ratio)) / 2}" y="55" width="${Math.round(340 * ratio)}" height="340" href="${b64(ogMark)}"/>
  <g text-anchor="middle">
    <text x="600" y="500" font-family="Tahoma, Arial, sans-serif" font-size="72" font-weight="700" direction="rtl" fill="${IVORY}">مجموعة الريام</text>
    <text x="600" y="566" font-family="Arial, Tahoma, sans-serif" font-size="34" font-weight="700" letter-spacing="12" fill="${GOLD}">AL RIAM GROUP</text>
  </g>
</svg>`;
await sharp(Buffer.from(ogSvg), { density: 220 }).resize(1200).png().toFile("public/og.png");

console.log(`brand assets generated from ${SOURCE} (mark ${markMeta.width}x${markMeta.height}, ratio ${ratio.toFixed(2)})`);
