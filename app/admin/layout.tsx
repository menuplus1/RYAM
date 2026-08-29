import type { Metadata, Viewport } from "next";
import { requireAuthenticatedMember } from "@/lib/supabase/auth";
import AdminShell from "./AdminShell";
import { getDashboard, getNotifications } from "./data";
import { roleLabels } from "./labels";
import "./admin.css";

export const metadata: Metadata = {
  title: "مركز الإدارة | مجموعة الريام",
  description: "لوحة إدارة محتوى وطلبات ومشاريع مجموعة الريام.",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0a1430" };

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // The only gate in front of the console: no active member, no console.
  const member = await requireAuthenticatedMember();
  const [summary, notifications] = await Promise.all([getDashboard(), getNotifications()]);

  return (
    <html lang="ar" dir="rtl">
      <body>
        <AdminShell
          member={{ name: member.displayName, role: roleLabels[member.role] ?? member.role, email: member.email }}
          newLeads={summary.leadsNew}
          notifications={notifications.map((item) => ({
            id: item.id,
            title: item.title_ar,
            path: item.action_path,
            unread: item.status === "unread",
          }))}
        >
          {children}
        </AdminShell>
      </body>
    </html>
  );
}
