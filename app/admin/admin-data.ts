import { companies } from "../site-data";

export const adminCompanies = companies.map((company, index) => ({
  id: company.id,
  name: company.legalName.ar,
  descriptor: company.descriptor.ar,
  logo: company.logo,
  cover: company.cover,
  services: company.services.ar.length,
  status: "منشورة" as const,
  order: index + 1,
}));

export type DemoLead = {
  id: string;
  reference: string;
  client: string;
  city: string;
  company: string;
  service: string;
  status: "جديد" | "مسند" | "تم التواصل" | "مؤهل" | "مفقود";
  assignee: string;
  age: string;
  details: string;
};

export const demoLeads: DemoLead[] = [
  {
    id: "lead-1",
    reference: "RYM-2026-000018",
    client: "أحمد الخفاجي",
    city: "بغداد — المنصور",
    company: "لانز",
    service: "تصميم وتنفيذ",
    status: "جديد",
    assignee: "غير مسند",
    age: "منذ 12 دقيقة",
    details: "تصميم وتنفيذ منزل سكني مع الإشراف الكامل على مراحل المشروع.",
  },
  {
    id: "lead-2",
    reference: "RYM-2026-000017",
    client: "سارة العاني",
    city: "بغداد — الكرادة",
    company: "هود",
    service: "مطبخ حديث",
    status: "مسند",
    assignee: "نور حسين",
    age: "منذ 48 دقيقة",
    details: "مطبخ جديد لمساحة مفتوحة مع خزائن كاملة ووحدة جزيرة.",
  },
  {
    id: "lead-3",
    reference: "RYM-2026-000016",
    client: "شركة المدار",
    city: "بغداد — الجادرية",
    company: "أبراج الماس",
    service: "شبكات وكاميرات",
    status: "تم التواصل",
    assignee: "علي فاضل",
    age: "اليوم، 09:30",
    details: "تجهيز مقر إداري بشبكة داخلية ونظام كاميرات ومراقبة دخول.",
  },
  {
    id: "lead-4",
    reference: "RYM-2026-000015",
    client: "مصطفى كريم",
    city: "بغداد — زيونة",
    company: "برووم",
    service: "تنظيف ما بعد البناء",
    status: "مؤهل",
    assignee: "مريم قاسم",
    age: "أمس",
    details: "تنظيف فيلا بعد التشطيب مع الزجاج والواجهات والأرضيات.",
  },
];

export const demoProjects = [
  { reference: "PRJ-2026-000006", title: "مقر شركة المدار", company: "أبراج الماس", progress: 68, status: "نشط", due: "12 أيلول" },
  { reference: "PRJ-2026-000005", title: "فيلا المنصور", company: "لانز", progress: 42, status: "نشط", due: "28 تشرين الأول" },
  { reference: "PRJ-2026-000004", title: "مطابخ مجمع الرافدين", company: "هود", progress: 86, status: "بانتظار التسليم", due: "30 آب" },
];

export const demoTeam = [
  { name: "بهاء الريام", email: "owner@alriam.group", role: "مالك المجموعة", scope: "كل الشركات", status: "نشط" },
  { name: "نور حسين", email: "noor@example.com", role: "مدير شركة", scope: "هود", status: "نشط" },
  { name: "علي فاضل", email: "ali@example.com", role: "موظف CRM", scope: "أبراج الماس", status: "نشط" },
  { name: "مريم قاسم", email: "mariam@example.com", role: "موظف CRM", scope: "برووم", status: "دعوة معلقة" },
];

export const releaseHistory = [
  { version: "الإصدار 12", title: "تحديث خدمات لانز وهود", author: "مدير المجموعة", date: "18 آب 2026، 18:42", current: true },
  { version: "الإصدار 11", title: "تحسين صور الشركات", author: "محرر المحتوى", date: "16 آب 2026، 11:20", current: false },
  { version: "الإصدار 10", title: "إطلاق الهوية ثنائية اللغة", author: "مالك المجموعة", date: "12 آب 2026، 16:05", current: false },
];

