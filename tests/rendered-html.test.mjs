import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

let workerPromise;

async function getWorker() {
  if (!workerPromise) {
    const workerUrl = new URL("../dist/server/index.js", import.meta.url);
    workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
    workerPromise = import(workerUrl.href).then(({ default: worker }) => worker);
  }
  return workerPromise;
}

async function render(pathname) {
  const worker = await getWorker();
  return worker.fetch(
    new Request(`https://review.alriam.example${pathname}`, {
      headers: {
        accept: "text/html",
        host: "review.alriam.example",
        "x-forwarded-host": "review.alriam.example",
        "x-forwarded-proto": "https",
      },
    }),
    {
      ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
    },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the complete Arabic site and sharing metadata", async () => {
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html[^>]+lang="ar"[^>]+dir="rtl"/i);
  assert.match(html, /خبرات تتكامل\./);
  assert.match(html, /مكان يكتمل\./);
  assert.match(html, /سما الريام/);
  assert.match(html, /لانز للبناء والتصاميم الهندسية/);
  assert.match(html, /هود للمطابخ والديكورات/);
  assert.match(html, /أبراج الماس/);
  assert.match(html, /برووم لخدمات التنظيف/);
  assert.match(html, /ليف/);
  assert.match(html, /9647700067663/);
  assert.match(html, /<ol[^>]+class="request-progress"/i);
  assert.match(html, /aria-current="step"/i);
  assert.match(html, /إيقاف الحركة/);
  assert.match(html, /https:\/\/review\.alriam\.example\/og\.png/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton|Your site is taking shape/i);
});

test("server-renders the English route with LTR content and language links", async () => {
  const response = await render("/en");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /lang="en" dir="ltr"/i);
  assert.match(html, /Expertise, connected\./);
  assert.match(html, /Spaces, complete\./);
  assert.match(html, /Start your request/);
  assert.match(html, /Al Riam Group/);
  assert.match(html, /rel="alternate"[^>]+href="https:\/\/review\.alriam\.example"[^>]+hreflang="ar"/i);
  assert.match(html, /rel="alternate"[^>]+href="https:\/\/review\.alriam\.example\/en"[^>]+hreflang="en"/i);
});

test("keeps company media local and service requests central", async () => {
  const [data, styles] = await Promise.all([
    readFile(new URL("../app/site-data.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const requiredMedia = [
    "sama-logo.png", "sama-cover.webp", "lanz-logo.png", "lanz-cover.webp",
    "hood-logo.png", "hood-cover.webp", "abraj-logo.webp", "abraj-cover.webp",
    "broom-logo.png", "broom-cover.webp", "leaf-logo.jpg", "leaf-cover.webp",
  ];

  assert.match(data, /WHATSAPP_NUMBER\s*=\s*"9647700067663"/);
  assert.match(data, /wa\.me\/\$\{WHATSAPP_NUMBER\}/);
  assert.doesNotMatch(data, /باقات دورية للمشاريع|Recurring project plans|عالية الواقعية|High-realism/);
  assert.doesNotMatch(data, /logo:\s*"https?:\/\//);
  assert.doesNotMatch(data, /cover:\s*"https?:\/\//);
  assert.match(styles, /font-family:\s*"Tajawal"/);

  await Promise.all(requiredMedia.map((name) => access(new URL(`../public/companies/${name}`, import.meta.url))));
  await access(new URL("../public/og.png", import.meta.url));
  await access(new URL("../public/brand/favicon.ico", import.meta.url));
  await access(new URL("../public/fonts/tajawal-arabic-700-normal.woff2", import.meta.url));
  await access(new URL("../public/fonts/tajawal-latin-700-normal.woff2", import.meta.url));
});
