import { notFound } from "next/navigation";
import Link from "next/link";
import { ActionProvider } from "../actions";
import { sections } from "../AdminShell";
import {
  getAssignableMembers, getAudit, getCompanies, getContacts, getContent, getDashboard,
  getLeads, getMedia, getProjects, getReleases, getTeam,
} from "../data";
import { leadStatusLabels } from "../labels";
import LeadsSection from "../sections/LeadsSection";
import { CompaniesEditor, ContentEditor, ProjectsBoard, ReleasesPanel, TeamPanel } from "../sections/Editors";
import AccountPassword from "../sections/AccountPassword";
import { getAuthenticatedMember } from "@/lib/supabase/auth";

export const dynamic = "force-dynamic";

const titles: Record<string, { title: string; subtitle: string }> = {
  overview: { title: "نظرة عامة", subtitle: "حالة المجموعة اليوم: الطلبات والمشاريع والنشر." },
  companies: { title: "الشركات", subtitle: "بيانات كل شركة وخدماتها وحالة نشرها." },
  content: { title: "المحتوى والرحلة", subtitle: "نصوص الموقع ومراحل الرحلة وخيارات نموذج الطلب." },
  media: { title: "مكتبة الوسائط", subtitle: "الشعارات والأغلفة وصور الأعمال." },
  crm: { title: "الطلبات", subtitle: "استقبال الطلبات وإسنادها ومتابعتها حتى التحويل." },
  clients: { title: "العملاء", subtitle: "جهات الاتصال وسجل طلباتها ومشاريعها." },
  projects: { title: "المشاريع", subtitle: "المشاريع المحوّلة ومهامها وحالتها." },
  team: { title: "الفريق والصلاحيات", subtitle: "الأعضاء وأدوارهم ونطاق شركاتهم." },
  releases: { title: "الإصدارات والنشر", subtitle: "نشر الموقع والرجوع إلى إصدار سابق." },
  settings: { title: "الإعدادات", subtitle: "إعدادات المجموعة العامة." },
  audit: { title: "سجل التدقيق", subtitle: "كل تغيير في النظام مع فاعله ووقته." },
};

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!sections.some((item) => item.id === section)) notFound();
  const meta = titles[section];

  return (
    <ActionProvider>
      <div className="admin-section-head">
        <h2>{meta.title}</h2>
        <p>{meta.subtitle}</p>
      </div>
      {await renderSection(section)}
    </ActionProvider>
  );
}

async function renderSection(section: string) {
  switch (section) {
    case "overview": {
      const [summary, leads, releases] = await Promise.all([getDashboard(), getLeads(6), getReleases()]);
      return (
        <div className="admin-stack">
          <div className="admin-metrics">
            <Metric label="طلبات مفتوحة" value={summary.leadsOpen} tone="blue" />
            <Metric label="بانتظار الإسناد" value={summary.leadsUnassigned} tone="copper" />
            <Metric label="مشاريع نشطة" value={summary.projectsActive} tone="violet" />
            <Metric label="شركات منشورة" value={summary.companiesActive} tone="green" />
          </div>

          {(summary.leadsUnrouted > 0 || releases.blockers.length > 0) && (
            <section className="admin-panel">
              <div className="admin-panel-head"><h3>ما يحتاج قرارًا</h3></div>
              <ul className="decision-list">
                {summary.leadsUnrouted > 0 && (
                  <li><span className="decision-icon" />
                    <div><strong>{summary.leadsUnrouted} طلب بلا شركة</strong><small>وجّهها من قسم الطلبات ليراها فريق الشركة.</small></div>
                    <Link className="text-action" href="/admin/crm">فتح</Link>
                  </li>
                )}
                {releases.blockers.length > 0 && (
                  <li><span className="decision-icon" />
                    <div><strong>{releases.blockers.length} عنصر يمنع النشر</strong><small>اعتمد المحتوى قبل نشر الموقع.</small></div>
                    <Link className="text-action" href="/admin/releases">فتح</Link>
                  </li>
                )}
              </ul>
            </section>
          )}

          <section className="admin-panel no-pad">
            <div className="admin-panel-head" style={{ padding: "20px 22px 0" }}>
              <h3>أحدث الطلبات</h3>
              <Link className="text-action" href="/admin/crm">عرض الكل</Link>
            </div>
            <ul className="lead-list">
              {leads.length === 0 && <li className="lead-row"><div className="lead-main"><strong>لا توجد طلبات بعد</strong><small>سيظهر هنا أول طلب يصل من الموقع.</small></div></li>}
              {leads.map((lead) => (
                <li className="lead-row" key={lead.id}>
                  <div className="lead-main">
                    <strong>{lead.contact?.full_name ?? "—"}</strong>
                    <small>{lead.company?.name_ar ?? "بحاجة توجيه"} · {lead.service_name ?? "—"}</small>
                  </div>
                  <span className="admin-badge blue">{leadStatusLabels[lead.status]}</span>
                  <span className="lead-age">{new Date(lead.created_at).toLocaleDateString("ar-IQ")}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      );
    }

    case "crm": {
      const [leads, members, companies] = await Promise.all([getLeads(), getAssignableMembers(), getCompanies()]);
      return <LeadsSection leads={leads} members={members} companies={companies.map((company) => ({ id: company.id, name_ar: company.name_ar }))} />;
    }

    case "companies": {
      const companies = await getCompanies();
      return <CompaniesEditor companies={companies as never} />;
    }

    case "content": {
      const content = await getContent();
      return <ContentEditor items={content.items as never} steps={content.steps as never} needs={content.needs as never} />;
    }

    case "projects": {
      const projects = await getProjects();
      return <ProjectsBoard projects={projects as never} />;
    }

    case "clients": {
      const contacts = await getContacts();
      return (
        <section className="admin-panel no-pad">
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead><tr><th>العميل</th><th>المدينة</th><th>الطلبات</th><th>المشاريع</th><th>أول تواصل</th></tr></thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td>{contact.full_name}{contact.anonymized_at && <small>مُجهَّل</small>}</td>
                    <td>{contact.city ?? "—"}</td>
                    <td>{(contact.leads ?? []).length}</td>
                    <td>{(contact.projects ?? []).length}</td>
                    <td>{new Date(contact.created_at).toLocaleDateString("ar-IQ")}</td>
                  </tr>
                ))}
                {contacts.length === 0 && <tr><td colSpan={5} style={{ textAlign: "center", padding: "34px 0" }}>لا يوجد عملاء بعد.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    case "media": {
      const media = await getMedia();
      return (
        <div className="media-grid">
          {media.map((asset) => (
            <figure key={asset.id} className="media-card">
              {asset.public_url && <img src={asset.public_url} alt={asset.alt_ar ?? ""} loading="lazy" />}
              <figcaption>
                <strong>{asset.alt_ar ?? asset.object_path}</strong>
                <small>{asset.company?.name_ar ?? "المجموعة"} · {asset.kind}</small>
              </figcaption>
            </figure>
          ))}
          {media.length === 0 && <div className="empty-product"><h3>لا توجد وسائط</h3><p>ستظهر هنا صور الشركات وأعمالها.</p></div>}
        </div>
      );
    }

    case "team": {
      const [team, companies] = await Promise.all([getTeam(), getCompanies()]);
      return (
        <TeamPanel
          members={team.members as never}
          scopes={team.scopes as never}
          invites={team.invites as never}
          companies={companies.map((company) => ({ id: company.id, name_ar: company.name_ar }))}
        />
      );
    }

    case "releases": {
      const { releases, blockers } = await getReleases();
      return <ReleasesPanel releases={releases as never} blockers={blockers} />;
    }

    case "settings": {
      const [content, member] = await Promise.all([getContent(), getAuthenticatedMember()]);
      const settings = content.items.filter((item) => item.content_type === "site_settings" || item.content_key === "request.form");
      return (
        <div className="admin-stack">
          <AccountPassword email={member?.email ?? ""} />
          <ContentEditor items={settings as never} steps={[]} needs={[]} />
        </div>
      );
    }

    case "audit": {
      const entries = await getAudit();
      return (
        <section className="admin-panel no-pad">
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead><tr><th>الإجراء</th><th>العنصر</th><th>الحقول</th><th>الوقت</th></tr></thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.action}</td>
                    <td dir="ltr">{entry.entity_type}</td>
                    <td>{(entry.changed_fields ?? []).slice(0, 4).join("، ") || "—"}</td>
                    <td>{new Date(entry.occurred_at).toLocaleString("ar-IQ")}</td>
                  </tr>
                ))}
                {entries.length === 0 && <tr><td colSpan={4} style={{ textAlign: "center", padding: "34px 0" }}>لا توجد سجلات.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      );
    }

    default:
      return null;
  }
}

function Metric({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={`admin-metric tone-${tone}`}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

