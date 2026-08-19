import "../globals.css";
import PwaClient from "../pwa/PwaClient";
import { rootMetadata, rootViewport } from "../root-metadata";

export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function ArabicRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="manifest" href="/manifest-ar.webmanifest" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="مجموعة الريام" />
      </head>
      <body>
        {children}
        <PwaClient locale="ar" />
      </body>
    </html>
  );
}
