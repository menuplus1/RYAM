import "../globals.css";
import { rootMetadata, rootViewport } from "../root-metadata";

export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function ArabicRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
