import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { generateSW } from "workbox-build";

const workspace = process.cwd();
const candidates = [
  process.env.PWA_PUBLIC_DIR,
  ".output/public",
  ".netlify/static",
  "dist/client",
  "dist",
].filter(Boolean);

const relativePublicDir = candidates.find((candidate) =>
  existsSync(resolve(workspace, candidate, "offline.html")),
);

if (!relativePublicDir) {
  throw new Error(
    `Unable to find the built public directory. Checked: ${candidates.join(", ")}`,
  );
}

const publicDir = resolve(workspace, relativePublicDir);
const swDest = resolve(publicDir, "sw.js");

const result = await generateSW({
  cacheId: "alriam-pwa-v2",
  globDirectory: publicDir,
  swDest,
  globPatterns: [
    "**/*.{js,css,woff2,webmanifest}",
    "brand/app-icon-*.png",
    "brand/apple-touch-icon.png",
    "brand/favicon.{ico,svg}",
    "offline.html",
  ],
  globIgnores: [
    "**/*.map",
    "sw.js",
    "workbox-*.js",
    "**/*AdminConsole*.js",
    "**/*LoginForm*.js",
    "**/css/layout.*.css",
    "admin/**",
    "auth/**",
    "api/**",
  ],
  maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: false,
  sourcemap: false,
  navigationPreload: true,
  runtimeCaching: [
    {
      urlPattern: ({ url, request }) =>
        request.method === "GET" &&
        request.mode === "navigate" &&
        url.origin === self.location.origin &&
        (/^\/(?:en\/?|)$/.test(url.pathname)) &&
        !url.searchParams.has("_rsc"),
      handler: "NetworkFirst",
      options: {
        cacheName: "alriam-public-pages-v2",
        networkTimeoutSeconds: 4,
        cacheableResponse: { statuses: [200] },
        expiration: { maxEntries: 8, maxAgeSeconds: 7 * 24 * 60 * 60 },
        precacheFallback: { fallbackURL: "/offline.html" },
      },
    },
    {
      urlPattern: ({ url, request }) =>
        request.method === "GET" &&
        url.origin === self.location.origin &&
        ["script", "style", "worker"].includes(request.destination) &&
        !/^\/(?:admin|auth|api)(?:\/|$)/i.test(url.pathname) &&
        !/(?:AdminConsole|LoginForm)/i.test(url.pathname),
      handler: "CacheFirst",
      options: {
        cacheName: "alriam-static-v2",
        cacheableResponse: { statuses: [200] },
        expiration: { maxEntries: 96, maxAgeSeconds: 365 * 24 * 60 * 60 },
      },
    },
    {
      urlPattern: ({ url, request }) =>
        request.method === "GET" &&
        url.origin === self.location.origin &&
        request.destination === "font",
      handler: "CacheFirst",
      options: {
        cacheName: "alriam-fonts-v2",
        cacheableResponse: { statuses: [200] },
        expiration: { maxEntries: 24, maxAgeSeconds: 365 * 24 * 60 * 60 },
      },
    },
    {
      urlPattern: ({ url, request }) =>
        request.method === "GET" &&
        url.origin === self.location.origin &&
        request.destination === "image" &&
        url.pathname.startsWith("/brand/"),
      handler: "CacheFirst",
      options: {
        cacheName: "alriam-brand-v2",
        cacheableResponse: { statuses: [200] },
        expiration: { maxEntries: 32, maxAgeSeconds: 365 * 24 * 60 * 60 },
      },
    },
    {
      urlPattern: ({ url, request }) =>
        request.method === "GET" &&
        url.origin === self.location.origin &&
        request.destination === "image" &&
        url.pathname.startsWith("/companies/"),
      handler: "StaleWhileRevalidate",
      options: {
        cacheName: "alriam-company-media-v2",
        cacheableResponse: { statuses: [200] },
        expiration: { maxEntries: 48, maxAgeSeconds: 30 * 24 * 60 * 60 },
      },
    },
  ],
  mode: "production",
});

if (!existsSync(swDest)) throw new Error("Workbox did not emit sw.js");

console.log(
  `PWA service worker generated at ${relativePublicDir}/sw.js (${result.count} precached files, ${result.size} bytes).`,
);

if (result.warnings.length) {
  for (const warning of result.warnings) console.warn(warning);
}
