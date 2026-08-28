// Imports company artwork into public/companies/.
//   node scripts/import-media.mjs photo <source> <name>   -> <name>.webp (gallery/cover photo)
//   node scripts/import-media.mjs logo  <source> <name>   -> <name>.png  (backdrop keyed out)
import sharp from "sharp";

const [kind, source, name] = process.argv.slice(2);
if (!kind || !source || !name) {
  console.error("usage: import-media.mjs <photo|logo> <source> <name>");
  process.exit(1);
}
const out = `public/companies/${name}`;

if (kind === "photo") {
  const info = await sharp(source).rotate().resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 82 }).toFile(`${out}.webp`);
  console.log(`${out}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)}KB`);
} else if (kind === "logo") {
  // Lift the logo off its solid backdrop so the site's own chip colour shows through.
  const { data, info } = await sharp(source).rotate().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = (x, y) => { const i = (y * info.width + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  const corner = [];
  const s = 20;
  for (const [cx, cy] of [[0, 0], [info.width - s, 0], [0, info.height - s], [info.width - s, info.height - s]])
    for (let y = cy; y < cy + s; y++) for (let x = cx; x < cx + s; x++) corner.push(at(x, y));
  const bg = corner.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0]).map((v) => Math.round(v / corner.length));
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  const rgba = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < info.width * info.height; i++) {
    const p = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
    const alpha = Math.max(0, Math.min(1, (dist(p, bg) - 26) / 46));
    rgba[i * 4] = p[0]; rgba[i * 4 + 1] = p[1]; rgba[i * 4 + 2] = p[2];
    rgba[i * 4 + 3] = Math.round(alpha * 255);
  }
  const written = await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 12 }).resize(512, 512, { fit: "inside" }).png().toFile(`${out}.png`);
  console.log(`${out}.png  ${written.width}x${written.height}  keyed backdrop rgb(${bg})`);
} else {
  console.error(`unknown kind: ${kind}`);
  process.exit(1);
}
