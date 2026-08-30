// Plain data, imported by both the server pages and the client shell. Keeping
// it out of the "use client" module matters: a server component that imports
// from a client module receives a reference proxy, not the array itself.
export type SectionId =
  | "overview" | "companies" | "content" | "media" | "crm"
  | "clients" | "projects" | "team" | "releases" | "settings" | "audit";

export const sections: { id: SectionId; label: string; group?: string }[] = [
  { id: "overview", label: "نظرة عامة" },
  { id: "companies", label: "الشركات", group: "الموقع والمحتوى" },
  { id: "content", label: "المحتوى والرحلة" },
  { id: "media", label: "مكتبة الوسائط" },
  { id: "crm", label: "الطلبات", group: "العملاء والتنفيذ" },
  { id: "clients", label: "العملاء" },
  { id: "projects", label: "المشاريع" },
  { id: "team", label: "الفريق والصلاحيات", group: "النظام" },
  { id: "releases", label: "الإصدارات والنشر" },
  { id: "settings", label: "الإعدادات" },
  { id: "audit", label: "سجل التدقيق" },
];
