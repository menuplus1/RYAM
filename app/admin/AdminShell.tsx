"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell, Building2, ClipboardList, FileText, GaugeCircle, Image as ImageIcon, LogOut,
  Menu, Rocket, ScrollText, Settings, Users, UsersRound, X,
} from "lucide-react";
import { useEffect, useState } from "react";

export const sections = [
  { id: "overview", label: "نظرة عامة", icon: GaugeCircle },
  { id: "companies", label: "الشركات", icon: Building2, group: "الموقع والمحتوى" },
  { id: "content", label: "المحتوى والرحلة", icon: FileText },
  { id: "media", label: "مكتبة الوسائط", icon: ImageIcon },
  { id: "crm", label: "الطلبات", icon: ClipboardList, group: "العملاء والتنفيذ" },
  { id: "clients", label: "العملاء", icon: UsersRound },
  { id: "projects", label: "المشاريع", icon: Rocket },
  { id: "team", label: "الفريق والصلاحيات", icon: Users, group: "النظام" },
  { id: "releases", label: "الإصدارات والنشر", icon: Rocket },
  { id: "settings", label: "الإعدادات", icon: Settings },
  { id: "audit", label: "سجل التدقيق", icon: ScrollText },
] as const;

type Notification = { id: string; title: string; path: string | null; unread: boolean };

export default function AdminShell({
  member,
  newLeads,
  notifications,
  children,
}: {
  member: { name: string; role: string; email: string };
  newLeads: number;
  notifications: Notification[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = sections.find((section) => pathname === `/admin/${section.id}`)?.id
    ?? (pathname === "/admin" ? "overview" : "overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const unread = notifications.filter((item) => item.unread).length;

  useEffect(() => { setSidebarOpen(false); setBellOpen(false); }, [pathname]);

  async function signOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    window.location.assign("/auth/login");
  }

  let lastGroup = "";

  return (
    <div className="admin-app">
      <button
        className={`admin-sidebar-scrim${sidebarOpen ? " open" : ""}`}
        type="button"
        aria-label="إغلاق القائمة"
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`admin-sidebar${sidebarOpen ? " open" : ""}`}>
        <div className="admin-brand">
          <img src="/brand/alriam-mark-dark.webp?v=2" alt="" width={42} height={42} />
          <div><strong>مجموعة الريام</strong><span>مركز الإدارة</span></div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="إغلاق القائمة"><X size={20} /></button>
        </div>

        <nav>
          {sections.map((section) => {
            const Icon = section.icon;
            const groupLabel = "group" in section && section.group !== lastGroup ? section.group : null;
            if (groupLabel) lastGroup = groupLabel;
            return (
              <div key={section.id}>
                {groupLabel && <p className="nav-group">{groupLabel}</p>}
                <Link href={`/admin/${section.id}`} className={active === section.id ? "active" : ""}>
                  <Icon size={18} aria-hidden="true" />
                  <span>{section.label}</span>
                  {section.id === "crm" && newLeads > 0 && <i>{newLeads}</i>}
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="admin-sidebar-foot">
          <div className="admin-user">
            <span className="avatar">{member.name.slice(0, 1)}</span>
            <div><strong>{member.name}</strong><small>{member.role}</small></div>
          </div>
          <button type="button" onClick={signOut}><LogOut size={16} aria-hidden="true" /> تسجيل الخروج</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button className="admin-menu-button" type="button" onClick={() => setSidebarOpen(true)} aria-label="فتح القائمة">
            <Menu size={20} />
          </button>
          <div className="admin-topbar-title">
            <strong>{sections.find((section) => section.id === active)?.label}</strong>
          </div>
          <div className="admin-topbar-actions">
            <button type="button" className="admin-bell" onClick={() => setBellOpen((value) => !value)} aria-label="الإشعارات">
              <Bell size={18} />
              {unread > 0 && <i>{unread}</i>}
            </button>
            {bellOpen && (
              <div className="admin-bell-menu">
                {notifications.length === 0 && <p>لا توجد إشعارات.</p>}
                {notifications.map((item) => (
                  item.path
                    ? <Link key={item.id} href={item.path} className={item.unread ? "unread" : ""}>{item.title}</Link>
                    : <span key={item.id} className={item.unread ? "unread" : ""}>{item.title}</span>
                ))}
              </div>
            )}
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
