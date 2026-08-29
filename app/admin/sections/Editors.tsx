"use client";

import { Check, Plus, RotateCcw, Rocket, Save } from "lucide-react";
import { useState } from "react";
import { ActionError, useAction } from "../actions";
import { projectStatusLabels, roleLabels, workflowLabels, type ProjectStatus, type WorkflowStatus } from "../labels";

const nextProjectStatuses: Record<ProjectStatus, ProjectStatus[]> = {
  planned: ["active", "cancelled"],
  active: ["on_hold", "completed", "cancelled"],
  on_hold: ["active", "cancelled"],
  completed: [],
  cancelled: [],
};

type Company = {
  id: string;
  name_ar: string;
  legal_name_ar: string;
  descriptor_ar: string;
  summary_ar: string;
  stage_ar: string;
  source_url: string | null;
  logo_path: string;
  workflow_status: WorkflowStatus;
  services: { id: string; name_ar: string; is_active: boolean }[];
  socials: { id: string; platform: string; url: string; is_verified: boolean }[];
};

export function CompaniesEditor({ companies }: { companies: Company[] }) {
  const { run, pending } = useAction();
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div className="admin-stack">
      <ActionError />
      {companies.map((company) => {
        const open = editing === company.id;
        return (
          <section className="admin-panel" key={company.id}>
            <div className="admin-panel-head">
              <div className="company-head">
                <img src={company.logo_path} alt="" width={54} height={38} />
                <div>
                  <strong>{company.legal_name_ar}</strong>
                  <small>{company.descriptor_ar}</small>
                </div>
              </div>
              <div className="admin-section-actions">
                <span className={`admin-badge ${company.workflow_status === "published" ? "green" : company.workflow_status === "approved" ? "blue" : "gray"}`}>
                  {workflowLabels[company.workflow_status]}
                </span>
                <button className="admin-secondary" type="button" onClick={() => setEditing(open ? null : company.id)}>
                  {open ? "إغلاق" : "تحرير"}
                </button>
              </div>
            </div>

            {!open ? (
              <>
                <p className="company-summary">{company.summary_ar}</p>
                <ul className="chip-list">
                  {company.services.filter((service) => service.is_active).map((service) => (
                    <li key={service.id}>{service.name_ar}</li>
                  ))}
                </ul>
              </>
            ) : (
              <form
                className="settings-form"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  const saved = await run({
                    action: "company.save",
                    companyId: company.id,
                    nameAr: form.get("nameAr"),
                    legalNameAr: form.get("legalNameAr"),
                    descriptorAr: form.get("descriptorAr"),
                    summaryAr: form.get("summaryAr"),
                    stageAr: form.get("stageAr"),
                    sourceUrl: form.get("sourceUrl"),
                    workflowStatus: form.get("workflowStatus"),
                  });
                  if (saved) setEditing(null);
                }}
              >
                <label><span>الاسم المختصر</span><input name="nameAr" defaultValue={company.name_ar} required /></label>
                <label><span>الاسم الرسمي</span><input name="legalNameAr" defaultValue={company.legal_name_ar} required /></label>
                <label><span>التخصص</span><input name="descriptorAr" defaultValue={company.descriptor_ar} required /></label>
                <label><span>المرحلة</span><input name="stageAr" defaultValue={company.stage_ar} required /></label>
                <label className="full"><span>النبذة</span><textarea name="summaryAr" defaultValue={company.summary_ar} rows={4} required /></label>
                <label className="full"><span>الموقع الرسمي</span><input name="sourceUrl" defaultValue={company.source_url ?? ""} dir="ltr" /></label>
                <label>
                  <span>حالة النشر</span>
                  <select name="workflowStatus" defaultValue={company.workflow_status}>
                    {(["draft", "in_review", "approved"] as WorkflowStatus[]).map((status) => (
                      <option key={status} value={status}>{workflowLabels[status]}</option>
                    ))}
                  </select>
                </label>
                <div className="admin-section-actions full">
                  <button className="admin-primary" type="submit" disabled={pending}><Save size={16} /> حفظ</button>
                </div>
              </form>
            )}
          </section>
        );
      })}
    </div>
  );
}

type ContentItem = {
  id: string;
  content_key: string;
  content_type: string;
  draft_payload: Record<string, unknown>;
  workflow_status: WorkflowStatus;
};

export function ContentEditor({
  items,
  steps,
  needs,
}: {
  items: ContentItem[];
  steps: { id: string; slug: string; sort_order: number; title_ar: string; detail_ar: string; workflow_status: WorkflowStatus }[];
  needs: { id: string; slug: string; label_ar: string; sort_order: number; is_active: boolean; workflow_status: WorkflowStatus }[];
}) {
  const { run, pending } = useAction();
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <div className="admin-stack">
      <ActionError />

      <section className="admin-panel">
        <div className="admin-panel-head"><h3>مراحل الرحلة</h3></div>
        <ol className="step-list">
          {steps.map((step) => (
            <li key={step.id}>
              <b>{String(step.sort_order).padStart(2, "0")}</b>
              <div><strong>{step.title_ar}</strong><small>{step.detail_ar}</small></div>
              <span className={`admin-badge ${step.workflow_status === "published" ? "green" : "gray"}`}>{workflowLabels[step.workflow_status]}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-head"><h3>خيارات نموذج الطلب</h3></div>
        <ul className="chip-list">
          {needs.map((need) => <li key={need.id}>{need.label_ar}{!need.is_active && " (معطّل)"}</li>)}
        </ul>
      </section>

      {items.map((item) => {
        const open = editing === item.id;
        return (
          <section className="admin-panel" key={item.id}>
            <div className="admin-panel-head">
              <div><strong dir="ltr">{item.content_key}</strong><small>{item.content_type}</small></div>
              <div className="admin-section-actions">
                <span className={`admin-badge ${item.workflow_status === "published" ? "green" : item.workflow_status === "approved" ? "blue" : "gray"}`}>
                  {workflowLabels[item.workflow_status]}
                </span>
                <button className="admin-secondary" type="button" onClick={() => setEditing(open ? null : item.id)}>
                  {open ? "إغلاق" : "تحرير"}
                </button>
              </div>
            </div>

            {open && (
              <form
                onSubmit={async (event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  const saved = await run({
                    action: "content.save",
                    contentId: item.id,
                    payload: form.get("payload"),
                    workflowStatus: form.get("workflowStatus"),
                  });
                  if (saved) setEditing(null);
                }}
              >
                <textarea
                  className="json-editor"
                  name="payload"
                  dir="ltr"
                  rows={16}
                  defaultValue={JSON.stringify(item.draft_payload, null, 2)}
                />
                <div className="admin-section-actions">
                  <select name="workflowStatus" defaultValue={item.workflow_status}>
                    {(["draft", "in_review", "approved"] as WorkflowStatus[]).map((status) => (
                      <option key={status} value={status}>{workflowLabels[status]}</option>
                    ))}
                  </select>
                  <button className="admin-primary" type="submit" disabled={pending}><Save size={16} /> حفظ</button>
                </div>
              </form>
            )}
          </section>
        );
      })}
    </div>
  );
}

type Project = {
  id: string;
  reference: string;
  title: string;
  status: ProjectStatus;
  company: { name_ar: string } | null;
  contact: { full_name: string } | null;
  manager: { display_name: string } | null;
  tasks: { id: string; status: string }[];
};

export function ProjectsBoard({ projects }: { projects: Project[] }) {
  const { run, pending } = useAction();
  const [taskFor, setTaskFor] = useState<string | null>(null);

  return (
    <div className="admin-stack">
      <ActionError />
      {projects.length === 0 && (
        <div className="empty-product"><h3>لا توجد مشاريع بعد</h3><p>يظهر المشروع هنا فور تحويل طلب مؤهل إلى مشروع من قسم الطلبات.</p></div>
      )}
      {projects.map((project) => {
        const done = project.tasks.filter((task) => task.status === "done").length;
        const progress = project.tasks.length ? Math.round((done / project.tasks.length) * 100) : 0;
        return (
          <section className="admin-panel" key={project.id}>
            <div className="admin-panel-head">
              <div>
                <strong>{project.title}</strong>
                <small dir="ltr">{project.reference} · {project.company?.name_ar ?? ""}</small>
              </div>
              <span className={`admin-badge ${project.status === "completed" ? "green" : project.status === "active" ? "blue" : "gray"}`}>
                {projectStatusLabels[project.status]}
              </span>
            </div>

            <div className="project-progress large"><span style={{ width: `${progress}%` }} /></div>
            <div className="project-stats">
              <span>العميل: {project.contact?.full_name ?? "—"}</span>
              <span>المدير: {project.manager?.display_name ?? "—"}</span>
              <span>المهام: {done}/{project.tasks.length}</span>
            </div>

            <div className="admin-section-actions">
              {nextProjectStatuses[project.status].map((status) => (
                <button key={status} className="admin-filter" type="button" disabled={pending}
                  onClick={() => run({ action: "project.transition", projectId: project.id, status })}>
                  {projectStatusLabels[status]}
                </button>
              ))}
              <button className="admin-secondary" type="button" onClick={() => setTaskFor(taskFor === project.id ? null : project.id)}>
                <Plus size={15} /> مهمة
              </button>
            </div>

            {taskFor === project.id && (
              <form
                className="inline-form"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const form = new FormData(event.currentTarget);
                  if (await run({ action: "project.task.create", projectId: project.id, title: form.get("title") })) {
                    setTaskFor(null);
                  }
                }}
              >
                <input name="title" required placeholder="عنوان المهمة" />
                <button className="admin-primary" type="submit" disabled={pending}>إضافة</button>
              </form>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function ReleasesPanel({
  releases,
  blockers,
}: {
  releases: { id: string; release_number: number; notes: string | null; published_at: string }[];
  blockers: { entity_type: string; entity_key: string; label: string; workflow_status: WorkflowStatus }[];
}) {
  const { run, pending } = useAction();

  return (
    <div className="admin-stack">
      <ActionError />

      <section className="admin-panel publish-card">
        <div>
          <h3>نشر الموقع</h3>
          <p>ينشئ النشر لقطة كاملة من المحتوى المعتمد، ويمكن الرجوع إلى أي إصدار سابق.</p>
        </div>
        {blockers.length > 0 ? (
          <div className="security-note">
            <strong>يوجد محتوى غير معتمد يمنع النشر:</strong>
            <ul>{blockers.map((item) => <li key={`${item.entity_type}-${item.entity_key}`}>{item.label} — {workflowLabels[item.workflow_status]}</li>)}</ul>
          </div>
        ) : (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              await run({ action: "site.publish", notes: form.get("notes") });
            }}
            className="inline-form"
          >
            <input name="notes" placeholder="ملاحظة الإصدار (اختياري)" />
            <button className="admin-primary" type="submit" disabled={pending}><Rocket size={16} /> انشر الآن</button>
          </form>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel-head"><h3>سجل الإصدارات</h3></div>
        <ul className="release-list">
          {releases.map((release, index) => (
            <li key={release.id}>
              <span className="release-node" />
              <div>
                <strong>الإصدار {release.release_number}</strong>
                <small>{new Date(release.published_at).toLocaleString("ar-IQ")}{release.notes ? ` · ${release.notes}` : ""}</small>
              </div>
              {index === 0 ? <span className="admin-badge green">الحالي</span> : (
                <button className="text-action" type="button" disabled={pending}
                  onClick={() => run({ action: "site.rollback", releaseId: release.id })}>
                  <RotateCcw size={15} /> استعادة
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function TeamPanel({
  members,
  scopes,
  invites,
  companies,
}: {
  members: { user_id: string; role: string; status: string; display_name: string; last_seen_at: string | null }[];
  scopes: { member_id: string; company_id: string }[];
  invites: { id: string; email: string; role: string; expires_at: string; accepted_at: string | null; revoked_at: string | null }[];
  companies: { id: string; name_ar: string }[];
}) {
  const { run, pending } = useAction();
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const companyName = (id: string) => companies.find((company) => company.id === id)?.name_ar ?? id;

  return (
    <div className="admin-stack">
      <ActionError />

      <section className="admin-panel no-pad">
        <div className="admin-panel-head" style={{ padding: "20px 22px 0" }}><h3>الأعضاء</h3></div>
        <div className="crm-table-wrap">
          <table className="team-table">
            <thead><tr><th>العضو</th><th>الدور</th><th>النطاق</th><th>الحالة</th><th>آخر ظهور</th><th></th></tr></thead>
            <tbody>
              {members.map((member) => {
                const memberScopes = scopes.filter((scope) => scope.member_id === member.user_id);
                return (
                  <tr key={member.user_id}>
                    <td>{member.display_name}</td>
                    <td>{roleLabels[member.role] ?? member.role}</td>
                    <td>{memberScopes.length ? memberScopes.map((scope) => companyName(scope.company_id)).join("، ") : "كل الشركات"}</td>
                    <td><span className={`admin-badge ${member.status === "active" ? "green" : "gray"}`}>{member.status === "active" ? "نشط" : member.status}</span></td>
                    <td>{member.last_seen_at ? new Date(member.last_seen_at).toLocaleDateString("ar-IQ") : "—"}</td>
                    <td>
                      <button className="text-action" type="button" disabled={pending}
                        onClick={() => {
                          const value = window.prompt(`كلمة مرور جديدة لـ ${member.display_name} (10 أحرف فأكثر)`);
                          if (value) run({ action: "team.reset_password", userId: member.user_id, password: value });
                        }}>تغيير كلمة المرور</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-head"><h3>إضافة مستخدم</h3></div>
        <form
          className="settings-form"
          onSubmit={async (event) => {
            event.preventDefault();
            const formElement = event.currentTarget;
            const form = new FormData(formElement);
            const password = String(form.get("password") ?? "");
            if (password !== String(form.get("confirm") ?? "")) { setPasswordMismatch(true); return; }
            setPasswordMismatch(false);
            const companyIds = form.getAll("companyIds").map(String);
            if (await run({
              action: "team.create",
              email: form.get("email"),
              password,
              displayName: form.get("displayName"),
              role: form.get("role"),
              companyIds,
            })) formElement.reset();
          }}
        >
          <label><span>الاسم</span><input name="displayName" required maxLength={120} /></label>
          <label><span>البريد الإلكتروني</span><input name="email" type="email" required dir="ltr" /></label>
          <label><span>كلمة المرور</span><input name="password" type="password" required minLength={10} autoComplete="new-password" /></label>
          <label><span>تأكيد كلمة المرور</span><input name="confirm" type="password" required minLength={10} autoComplete="new-password" /></label>
          <label>
            <span>الدور</span>
            <select name="role" defaultValue="crm_agent">
              {Object.entries(roleLabels).filter(([key]) => key !== "group_owner").map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </label>
          <fieldset className="full">
            <legend>الشركات (مطلوبة لغير مديري المجموعة)</legend>
            <div className="chip-checks">
              {companies.map((company) => (
                <label key={company.id}><input type="checkbox" name="companyIds" value={company.id} /> {company.name_ar}</label>
              ))}
            </div>
          </fieldset>
          {passwordMismatch && <p className="admin-action-error full">كلمتا المرور غير متطابقتين.</p>}
          <div className="admin-section-actions full">
            <button className="admin-primary" type="submit" disabled={pending}><Check size={16} /> أنشئ الحساب</button>
          </div>
        </form>
        <p style={{ color: "var(--muted)", fontSize: 11, margin: "12px 0 0" }}>
          يُنشأ الحساب فورًا بلا رسالة بريد. سلّم المستخدم بريده وكلمة مروره مباشرة.
        </p>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-head"><h3>الدعوات</h3></div>
        <ul className="release-list">
          {invites.length === 0 && <li><div><small>لا توجد دعوات.</small></div></li>}
          {invites.map((invite) => {
            const state = invite.accepted_at ? "مقبولة" : invite.revoked_at ? "ملغاة" : new Date(invite.expires_at) < new Date() ? "منتهية" : "معلقة";
            return (
              <li key={invite.id}>
                <span className="release-node" />
                <div><strong dir="ltr">{invite.email}</strong><small>{roleLabels[invite.role] ?? invite.role} · {state}</small></div>
                {state === "معلقة" && (
                  <button className="text-action" type="button" disabled={pending}
                    onClick={() => run({ action: "team.revoke", inviteId: invite.id })}>إلغاء</button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
