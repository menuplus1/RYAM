"use client";

import {
  Activity,
  Archive,
  ArrowLeft,
  Bell,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  CircleGauge,
  Clock3,
  FileClock,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircleMore,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { adminCompanies, demoLeads, demoProjects, demoTeam, releaseHistory, type DemoLead } from "./admin-data";

type SectionId =
  | "overview"
  | "companies"
  | "content"
  | "media"
  | "crm"
  | "clients"
  | "projects"
  | "team"
  | "releases"
  | "settings"
  | "audit";

const sections: Array<{ id: SectionId; label: string; icon: typeof LayoutDashboard; group?: string }> = [
  { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
  { id: "companies", label: "الشركات", icon: Building2, group: "الموقع والمحتوى" },
  { id: "content", label: "المحتوى والرحلة", icon: FileText },
  { id: "media", label: "مكتبة الوسائط", icon: ImageIcon },
  { id: "crm", label: "الطلبات", icon: MessageCircleMore, group: "العملاء والتنفيذ" },
  { id: "clients", label: "العملاء", icon: Users },
  { id: "projects", label: "المشاريع", icon: FolderKanban },
  { id: "team", label: "الفريق والصلاحيات", icon: ShieldCheck, group: "النظام" },
  { id: "releases", label: "الإصدارات والنشر", icon: FileClock },
  { id: "settings", label: "الإعدادات", icon: Settings },
  { id: "audit", label: "سجل التدقيق", icon: Activity },
];

const sectionTitles: Record<SectionId, { title: string; subtitle: string }> = {
  overview: { title: "صباح الخير، فريق الريام", subtitle: "هذه صورة العمل اليوم عبر شركات المجموعة." },
  companies: { title: "شركات المجموعة", subtitle: "إدارة الهويات والخدمات والترتيب ومسارات التوجيه." },
  content: { title: "المحتوى والرحلة", subtitle: "حرّر النسختين العربية والإنجليزية ثم أرسل التغييرات للاعتماد." },
  media: { title: "مكتبة الوسائط", subtitle: "أصول منشورة ومسودات خاصة محفوظة بنسخ غير قابلة للاستبدال." },
  crm: { title: "طلبات العملاء", subtitle: "توجيه كل فرصة من الوصول حتى التحويل إلى مشروع." },
  clients: { title: "دليل العملاء", subtitle: "سجل موحد للتواصل والطلبات والمشاريع المرتبطة." },
  projects: { title: "المشاريع", subtitle: "المتابعة اليومية والمهام والمواعيد عبر شركات المجموعة." },
  team: { title: "الفريق والصلاحيات", subtitle: "دخول بالدعوة ونطاقات واضحة لكل موظف وشركة." },
  releases: { title: "الإصدارات والنشر", subtitle: "اعتماد ذري، سجل كامل، ورجوع آمن إلى أي إصدار." },
  settings: { title: "إعدادات المجموعة", subtitle: "الهوية ورقم التواصل واللغات وسياسات البيانات." },
  audit: { title: "سجل التدقيق", subtitle: "أثر غير قابل للتعديل لكل قرار حساس داخل النظام." },
};

const statusTone: Record<DemoLead["status"], string> = {
  جديد: "blue",
  مسند: "copper",
  "تم التواصل": "violet",
  مؤهل: "green",
  مفقود: "gray",
};

function Metric({ icon: Icon, value, label, meta, tone }: { icon: typeof Bell; value: string; label: string; meta: string; tone: string }) {
  return (
    <article className={`admin-metric tone-${tone}`}>
      <div className="admin-metric-icon"><Icon size={20} /></div>
      <div><strong>{value}</strong><span>{label}</span></div>
      <small>{meta}</small>
    </article>
  );
}

function Overview({ onNavigate }: { onNavigate: (section: SectionId) => void }) {
  return (
    <div className="admin-stack">
      <section className="admin-readiness">
        <div className="admin-readiness-mark"><Sparkles size={20} /></div>
        <div><strong>نسخة المراجعة جاهزة للربط</strong><p>المحتوى والـCRM معزولان حتى إضافة بيئة Supabase الآمنة.</p></div>
        <button type="button" onClick={() => onNavigate("settings")}>راجع الإعدادات <ArrowLeft size={16} /></button>
      </section>

      <section className="admin-metrics" aria-label="مؤشرات اليوم">
        <Metric icon={MessageCircleMore} value="14" label="طلبًا مفتوحًا" meta="4 تحتاج إلى توجيه" tone="blue" />
        <Metric icon={FolderKanban} value="6" label="مشاريع نشطة" meta="مهمتان متأخرتان" tone="copper" />
        <Metric icon={FileClock} value="3" label="مسودات للمراجعة" meta="أقدمها منذ يومين" tone="violet" />
        <Metric icon={CheckCircle2} value="92%" label="التزام المتابعة" meta="خلال آخر 30 يومًا" tone="green" />
      </section>

      <div className="admin-overview-grid">
        <section className="admin-panel admin-panel-wide">
          <div className="admin-panel-head"><div><span className="admin-kicker">مسار الفرص</span><h2>أحدث الطلبات</h2></div><button type="button" className="text-action" onClick={() => onNavigate("crm")}>عرض الكل <ArrowLeft size={15} /></button></div>
          <div className="lead-list">
            {demoLeads.slice(0, 4).map((lead) => (
              <button className="lead-row" type="button" key={lead.id} onClick={() => onNavigate("crm")}>
                <span className={`status-dot ${statusTone[lead.status]}`} />
                <span className="lead-main"><strong>{lead.client}</strong><small>{lead.reference} · {lead.company}</small></span>
                <span className={`admin-badge ${statusTone[lead.status]}`}>{lead.status}</span>
                <span className="lead-age">{lead.age}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head"><div><span className="admin-kicker">اليوم</span><h2>ما يحتاج قرارًا</h2></div></div>
          <div className="decision-list">
            <button type="button" onClick={() => onNavigate("crm")}><span className="decision-icon blue"><MessageCircleMore size={18} /></span><span><strong>4 طلبات بلا تعيين</strong><small>وجّهها إلى الشركة والموظف</small></span><ArrowLeft size={17} /></button>
            <button type="button" onClick={() => onNavigate("content")}><span className="decision-icon copper"><FileText size={18} /></span><span><strong>تعديلان بانتظار الاعتماد</strong><small>لانز · رحلة المكان</small></span><ArrowLeft size={17} /></button>
            <button type="button" onClick={() => onNavigate("projects")}><span className="decision-icon violet"><Clock3 size={18} /></span><span><strong>مهمتان متأخرتان</strong><small>مشروع مقر المدار</small></span><ArrowLeft size={17} /></button>
          </div>
        </section>
      </div>

      <section className="admin-panel">
        <div className="admin-panel-head"><div><span className="admin-kicker">تنفيذ المجموعة</span><h2>المشاريع النشطة</h2></div><button type="button" className="text-action" onClick={() => onNavigate("projects")}>لوحة المشاريع <ArrowLeft size={15} /></button></div>
        <div className="project-strip">
          {demoProjects.map((project) => (
            <article key={project.reference}>
              <div><span>{project.company}</span><small>{project.reference}</small></div>
              <h3>{project.title}</h3>
              <div className="project-progress"><i style={{ width: `${project.progress}%` }} /></div>
              <footer><strong>{project.progress}%</strong><span>التسليم {project.due}</span></footer>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function CompaniesView({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="admin-stack">
      <section className="admin-section-actions">
        <div className="admin-search"><Search size={18} /><input aria-label="ابحث عن شركة" placeholder="ابحث باسم الشركة أو الخدمة" /></div>
        <button className="admin-primary" type="button" onClick={onCreate}><Plus size={18} /> إضافة شركة</button>
      </section>
      <section className="company-admin-grid">
        {adminCompanies.map((company) => (
          <article className="company-admin-card" key={company.id}>
            <div className="company-admin-cover"><Image src={company.cover} alt="" fill sizes="(max-width: 720px) 100vw, 33vw" /><span>{String(company.order).padStart(2, "0")}</span></div>
            <div className="company-admin-body">
              <div className="company-admin-logo"><Image src={company.logo} alt={`شعار ${company.name}`} width={88} height={42} /></div>
              <span className="admin-badge green">{company.status}</span>
              <h2>{company.name}</h2><p>{company.descriptor}</p>
              <footer><span>{company.services} خدمات</span><button type="button" aria-label={`خيارات ${company.name}`}><MoreHorizontal size={20} /></button></footer>
            </div>
          </article>
        ))}
        <button className="company-add-card" type="button" onClick={onCreate}><span><Plus size={23} /></span><strong>أضف شركة جديدة</strong><small>هوية وخدمات ومسار توجيه مستقل</small></button>
      </section>
    </div>
  );
}

function CrmView({ onOpenLead }: { onOpenLead: (lead: DemoLead) => void }) {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => demoLeads.filter((lead) => [lead.client, lead.reference, lead.company, lead.service].join(" ").includes(query)), [query]);
  return (
    <div className="admin-stack">
      <section className="pipeline-summary" aria-label="ملخص المراحل">
        {[['جديد', 4], ['مسند', 5], ['تم التواصل', 3], ['مؤهل', 2], ['تم التحويل', 6]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
      </section>
      <section className="admin-panel no-pad">
        <div className="crm-toolbar"><div className="admin-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="ابحث في الطلبات" placeholder="المرجع، العميل، الشركة أو الخدمة" /></div><button type="button" className="admin-filter">كل الشركات <ChevronDown size={16} /></button><button type="button" className="admin-filter">كل الحالات <ChevronDown size={16} /></button></div>
        <div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>الطلب</th><th>العميل</th><th>الشركة والخدمة</th><th>الحالة</th><th>المسؤول</th><th>آخر تحديث</th></tr></thead><tbody>{visible.map((lead) => <tr key={lead.id} onClick={() => onOpenLead(lead)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") onOpenLead(lead); }}><td><strong>{lead.reference}</strong></td><td><strong>{lead.client}</strong><small>{lead.city}</small></td><td><strong>{lead.company}</strong><small>{lead.service}</small></td><td><span className={`admin-badge ${statusTone[lead.status]}`}>{lead.status}</span></td><td>{lead.assignee}</td><td>{lead.age}</td></tr>)}</tbody></table></div>
      </section>
    </div>
  );
}

function ProjectsView() {
  return <div className="admin-stack"><section className="admin-section-actions"><div className="segmented"><button className="active">الكل</button><button>مخططة</button><button>نشطة</button><button>معلقة</button><button>مكتملة</button></div><button className="admin-primary"><Plus size={18} /> مشروع جديد</button></section><section className="projects-board">{demoProjects.map((project, index) => <article key={project.reference}><header><span className={`project-symbol project-${index + 1}`}><BriefcaseBusiness size={19} /></span><span className="admin-badge green">{project.status}</span><button aria-label="خيارات المشروع"><MoreHorizontal size={20} /></button></header><small>{project.reference} · {project.company}</small><h2>{project.title}</h2><div className="project-progress large"><i style={{ width: `${project.progress}%` }} /></div><div className="project-stats"><span><strong>{project.progress}%</strong> إنجاز</span><span><strong>{index + 2}</strong> مهام مفتوحة</span></div><footer><span>موعد التسليم</span><strong>{project.due}</strong></footer></article>)}</section></div>;
}

function ContentView() {
  return <div className="admin-stack"><section className="workflow-strip"><div className="done"><span>1</span><strong>مسودة</strong><small>التحرير محفوظ داخليًا</small></div><i /><div className="current"><span>2</span><strong>مراجعة</strong><small>يتحقق المدير من المحتوى</small></div><i /><div><span>3</span><strong>اعتماد</strong><small>جاهز لدخول الإصدار</small></div><i /><div><span>4</span><strong>نشر</strong><small>تحديث ذري للموقع</small></div></section><section className="content-list admin-panel no-pad"><div className="content-row"><div className="content-icon"><Building2 /></div><div><strong>ملف شركة لانز</strong><small>العنوان، النبذة وخدمتان · العربية والإنجليزية</small></div><span className="admin-badge copper">بانتظار المراجعة</span><button>فتح المسودة <ArrowLeft size={16} /></button></div><div className="content-row"><div className="content-icon"><FileText /></div><div><strong>رحلة المكان</strong><small>تعديل وصف مرحلة «نخطط ونصمم»</small></div><span className="admin-badge blue">مسودة</span><button>متابعة التحرير <ArrowLeft size={16} /></button></div><div className="content-row"><div className="content-icon"><Sparkles /></div><div><strong>القيم والتعريف</strong><small>منشور ضمن الإصدار الحالي</small></div><span className="admin-badge green">منشور</span><button>إنشاء نسخة <ArrowLeft size={16} /></button></div></section></div>;
}

function TeamView() {
  return <div className="admin-stack"><section className="admin-section-actions"><div className="admin-search"><Search size={18} /><input placeholder="ابحث في الفريق" /></div><button className="admin-primary"><Plus size={18} /> دعوة موظف</button></section><section className="admin-panel no-pad"><div className="team-table">{demoTeam.map((member) => <div key={member.email}><span className="avatar">{member.name.slice(0, 1)}</span><span><strong>{member.name}</strong><small>{member.email}</small></span><span><strong>{member.role}</strong><small>{member.scope}</small></span><span className={`admin-badge ${member.status === "نشط" ? "green" : "copper"}`}>{member.status}</span><button aria-label={`خيارات ${member.name}`}><MoreHorizontal size={20} /></button></div>)}</div></section><section className="role-grid"><article><ShieldCheck /><strong>فصل الصلاحيات</strong><p>كل موظف يرى ما تسمح به وظيفته والشركات المعيّنة له فقط.</p></article><article><FileClock /><strong>سجل لا يُمحى</strong><p>كل تغيير حساس يحمل اسم المنفذ والتوقيت والقيم السابقة.</p></article><article><Users /><strong>الدخول بالدعوة</strong><p>لا يوجد تسجيل عام، ويمكن تعليق العضوية وسحب الجلسات فورًا.</p></article></section></div>;
}

function ReleasesView() {
  return <div className="admin-stack"><section className="publish-card"><div><span className="admin-kicker">الإصدار الحالي</span><h2>الإصدار 12</h2><p>كل مكونات الموقع متزامنة مع آخر نشر معتمد.</p></div><span className="publish-state"><CheckCircle2 /> مستقر ومنشور</span><button className="admin-primary">إنشاء إصدار جديد</button></section><section className="admin-panel"><div className="admin-panel-head"><div><span className="admin-kicker">التاريخ</span><h2>سجل الإصدارات</h2></div></div><div className="release-list">{releaseHistory.map((release) => <article key={release.version} className={release.current ? "current" : ""}><span className="release-node" /><div><strong>{release.version} · {release.title}</strong><small>{release.author} · {release.date}</small></div>{release.current ? <span className="admin-badge green">الحالي</span> : <button>معاينة</button>}</article>)}</div></section></div>;
}

function SettingsView() {
  return <div className="admin-settings-grid"><section className="admin-panel settings-form"><div className="admin-panel-head"><div><span className="admin-kicker">التواصل المركزي</span><h2>طلبات الخدمة</h2></div></div><label>رقم واتساب المجموعة<input value="+964 770 006 7663" readOnly /></label><label>بادئة الرقم المرجعي<input value="RYM" readOnly /></label><div className="setting-toggle"><span><strong>حفظ الطلب قبل واتساب</strong><small>لا يفتح واتساب قبل نجاح إنشاء الرقم المرجعي.</small></span><input type="checkbox" checked readOnly /></div><button className="admin-primary">حفظ الإعدادات</button></section><section className="admin-panel settings-form"><div className="admin-panel-head"><div><span className="admin-kicker">الخصوصية</span><h2>الاحتفاظ بالبيانات</h2></div></div><label>مدة الاحتفاظ بالفرص المغلقة<select defaultValue="24"><option value="24">24 شهرًا</option></select></label><div className="setting-toggle"><span><strong>التجهيل التلقائي</strong><small>إزالة بيانات العميل والإبقاء على الإحصاءات فقط.</small></span><input type="checkbox" checked readOnly /></div><div className="security-note"><ShieldCheck /><p>الإدارة وواجهات CRM لا تُخزّن داخل PWA أو شبكة Netlify.</p></div></section></div>;
}

function GenericView({ section }: { section: SectionId }) {
  if (section === "content") return <ContentView />;
  if (section === "projects") return <ProjectsView />;
  if (section === "team") return <TeamView />;
  if (section === "releases") return <ReleasesView />;
  if (section === "settings") return <SettingsView />;
  const copy: Record<string, { icon: typeof Archive; title: string; body: string }> = {
    media: { icon: ImageIcon, title: "مكتبة الوسائط الآمنة", body: "الشعارات والأغلفة المنشورة تحفظ بمسارات ثابتة، بينما تبقى المسودات ومرفقات CRM خاصة." },
    clients: { icon: Users, title: "سجل العميل الموحد", body: "تظهر بيانات التواصل بعد إضافتها من محادثة واتساب، وترتبط بكل الطلبات والمشاريع السابقة." },
    audit: { icon: Activity, title: "كل قرار قابل للمراجعة", body: "يعرض السجل التغييرات الحساسة والقيم قبل وبعد، ولا يسمح التطبيق بتعديله أو حذفه." },
  };
  const item = copy[section] ?? copy.audit;
  const Icon = item.icon;
  return <section className="empty-product"><span><Icon size={28} /></span><h2>{item.title}</h2><p>{item.body}</p><div className="empty-product-lines"><i /><i /><i /></div></section>;
}

function CompanyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => { const dialog = dialogRef.current; if (!dialog) return; if (open && !dialog.open) dialog.showModal(); if (!open && dialog.open) dialog.close(); }, [open]);
  return <dialog ref={dialogRef} className="admin-dialog" onClose={onClose}><form method="dialog"><header><div><span className="admin-kicker">شركة جديدة</span><h2>الملف التعريفي</h2></div><button aria-label="إغلاق" onClick={onClose}><X /></button></header><div className="dialog-tabs"><button className="active" type="button">العربية</button><button type="button">English</button></div><div className="dialog-fields"><label>اسم الشركة<input placeholder="مثال: شركة الريام الجديدة" /></label><label>وصف التخصص<input placeholder="مثال: حلول الطاقة" /></label><label className="full">نبذة مختصرة<textarea rows={4} placeholder="تعريف دقيق يظهر في بطاقة الشركة ولوحة التفاصيل" /></label><label>ترتيب الظهور<input type="number" defaultValue={7} /></label><label>مرحلة الرحلة<select defaultValue="foundation"><option value="foundation">نؤسس ونبني</option><option>نخطط ونصمم</option><option>نربط ونؤمّن</option><option>ننظف ونجهز</option><option>نضيف الحياة</option></select></label></div><section className="dialog-upload"><ImageIcon /><div><strong>الشعار والغلاف</strong><small>SVG أو PNG للشعار، وWebP/JPEG للغلاف</small></div><button type="button">اختيار الملفات</button></section><footer><button type="button" className="admin-secondary" onClick={onClose}>إلغاء</button><button className="admin-primary" value="save">حفظ كمسودة</button></footer></form></dialog>;
}

function LeadDrawer({ lead, onClose }: { lead: DemoLead | null; onClose: () => void }) {
  return <div className={`lead-drawer-layer ${lead ? "open" : ""}`} aria-hidden={!lead}><button className="drawer-scrim" aria-label="إغلاق تفاصيل الطلب" onClick={onClose} /><aside className="lead-drawer" role="dialog" aria-modal="true" aria-label="تفاصيل الطلب"><header><div><span className="admin-kicker">{lead?.reference}</span><h2>{lead?.client}</h2></div><button onClick={onClose} aria-label="إغلاق"><X /></button></header>{lead && <><div className="drawer-status"><span className={`admin-badge ${statusTone[lead.status]}`}>{lead.status}</span><span>{lead.age}</span></div><section><h3>تفاصيل الاحتياج</h3><p>{lead.details}</p><dl><div><dt>الشركة</dt><dd>{lead.company}</dd></div><div><dt>الخدمة</dt><dd>{lead.service}</dd></div><div><dt>المدينة</dt><dd>{lead.city}</dd></div><div><dt>المسؤول</dt><dd>{lead.assignee}</dd></div></dl></section><section><h3>الخطوة التالية</h3><div className="drawer-actions"><button className="admin-primary">تعيين الطلب</button><button className="admin-secondary">تسجيل تواصل</button></div></section><section><h3>سجل النشاط</h3><div className="activity-line"><span /><div><strong>وصل الطلب من الموقع</strong><small>{lead.age}</small></div></div></section></>}</aside></div>;
}

export default function AdminConsole({ initialSection = "overview", demo = true }: { initialSection?: string; demo?: boolean }) {
  const safeInitial = sections.some((section) => section.id === initialSection) ? initialSection as SectionId : "overview";
  const [active, setActive] = useState<SectionId>(safeInitial);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createCompany, setCreateCompany] = useState(false);
  const [selectedLead, setSelectedLead] = useState<DemoLead | null>(null);
  const title = sectionTitles[active];

  const navigate = (section: SectionId) => {
    setActive(section);
    setSidebarOpen(false);
    const path = section === "overview" ? "/admin" : `/admin/${section}`;
    window.history.replaceState({}, "", path);
  };

  return (
    <div className="admin-app" dir="rtl">
      <button className={`admin-sidebar-scrim ${sidebarOpen ? "open" : ""}`} aria-label="إغلاق القائمة" onClick={() => setSidebarOpen(false)} />
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-brand"><Image src="/brand/alriam-mark.png" alt="مجموعة الريام" width={42} height={42} /><div><strong>مجموعة الريام</strong><span>مركز الإدارة</span></div><button className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="إغلاق القائمة"><X size={20} /></button></div>
        <nav aria-label="أقسام لوحة الإدارة">{sections.map((section, index) => { const Icon = section.icon; const showGroup = section.group && (index === 0 || sections[index - 1]?.group !== section.group); return <div key={section.id}>{showGroup && <span className="nav-group">{section.group}</span>}<Link href={section.id === "overview" ? "/admin" : `/admin/${section.id}`} className={active === section.id ? "active" : ""} onClick={(event) => { event.preventDefault(); navigate(section.id); }}><Icon size={19} /><span>{section.label}</span>{section.id === "crm" && <i>4</i>}</Link></div>; })}</nav>
        <div className="admin-sidebar-foot"><div className="admin-user"><span className="avatar">ب</span><span><strong>بهاء الريام</strong><small>مالك المجموعة</small></span><button aria-label="تسجيل الخروج"><LogOut size={18} /></button></div><span className="review-pill"><CircleGauge size={15} /> بيئة مراجعة</span></div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar"><button className="sidebar-trigger" onClick={() => setSidebarOpen(true)} aria-label="فتح القائمة"><Menu /></button><div className="admin-page-title"><span className="admin-kicker">{active === "overview" ? "مركز العمل" : "مجموعة الريام"}</span><h1>{title.title}</h1><p>{title.subtitle}</p></div><div className="admin-top-actions">{demo && <span className="demo-chip">بيانات توضيحية</span>}<button aria-label="البحث"><Search /></button><button aria-label="التنبيهات" className="notification-button"><Bell /><i /></button><span className="avatar large">ب</span></div></header>
        <div className="admin-content">
          {active === "overview" && <Overview onNavigate={navigate} />}
          {active === "companies" && <CompaniesView onCreate={() => setCreateCompany(true)} />}
          {active === "crm" && <CrmView onOpenLead={setSelectedLead} />}
          {!(["overview", "companies", "crm"] as SectionId[]).includes(active) && <GenericView section={active} />}
        </div>
      </main>
      <CompanyDialog open={createCompany} onClose={() => setCreateCompany(false)} />
      <LeadDrawer lead={selectedLead} onClose={() => setSelectedLead(null)} />
    </div>
  );
}

