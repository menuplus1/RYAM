import type { Metadata, Viewport } from "next";
import "./auth.css";

export const metadata: Metadata = {
  title: "دخول الإدارة | مجموعة الريام",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0a1430" };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}

