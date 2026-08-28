import type { Metadata, Viewport } from "next";

export const rootMetadata: Metadata = {
  title: { default: "مجموعة الريام | Al Riam Group", template: "%s | Al Riam Group" },
  description: "خبرات متخصصة في البناء والتصميم والتقنية والخدمات تحت رؤية واحدة.",
  applicationName: "Al Riam Group",
  authors: [{ name: "Al Riam Group" }],
  creator: "Al Riam Group",
  publisher: "Al Riam Group",
  formatDetection: { email: false, address: false, telephone: false },
  icons: {
    icon: [
      { url: "/brand/favicon.svg?v=2", type: "image/svg+xml" },
      { url: "/brand/favicon-32.png?v=2", type: "image/png", sizes: "32x32" },
    ],
    shortcut: "/brand/favicon.ico?v=2",
    apple: [{ url: "/brand/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" }],
  },
};

export const rootViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a1430",
  colorScheme: "dark",
};
