"use client";

import { Check, MessageCircle, Search, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ActionError, useAction } from "../actions";
import { leadStatusLabels, type LeadRow, type LeadStatus } from "../labels";

const badgeTone: Record<LeadStatus, string> = {
  new: "blue",
  assigned: "violet",
  contacted: "copper",
  qualified: "green",
  converted: "green",
  unqualified: "gray",
  lost: "gray",
};

/** Only these moves are legal from each status (mirrors transition_lead). */
const nextStatuses: Record<LeadStatus, LeadStatus[]> = {
  new: ["assigned", "unqualified", "lost"],
  assigned: ["contacted", "unqualified", "lost"],
  contacted: ["qualified", "unqualified", "lost"],
  qualified: ["contacted", "lost"],
  converted: [],
  unqualified: [],
  lost: [],
};

type Member = { user_id: string; display_name: string; role: string };
type Company = { id: string; name_ar: string };

export default function LeadsSection({
  leads,
  members,
  companies,
}: {
  leads: LeadRow[];
  members: Member[];
  companies: Company[];
}) {
  const { run, pending } = useAction();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "open" | "unassigned" | "unrouted">("all");
  const [openLead, setOpenLead] = useState<LeadRow | null>(null);
  const [note, setNote] = useState("");

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (filter === "open" && !["new", "assigned", "contacted", "qualified"].includes(lead.status)) return false;
      if (filter === "unassigned" && lead.assigned_member_id) return false;
      if (filter === "unrouted" && lead.company_id) return false;
      if (!text) return true;
      return [lead.reference, lead.contact?.full_name, lead.company?.name_ar, lead.service_name, lead.contact?.city]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(text));
    });
  }, [leads, query, filter]);

  const counts = useMemo(() => {
    const map = new Map<LeadStatus, number>();
    for (const lead of leads) map.set(lead.status, (map.get(lead.status) ?? 0) + 1);
    return map;
  }, [leads]);

  const active = openLead ? leads.find((lead) => lead.id === openLead.id) ?? openLead : null;

  return (
    <div className="admin-stack">
      <ActionError />

      <div className="pipeline-summary">
        {(Object.keys(leadStatusLabels) as LeadStatus[]).map((status) => (
          <div key={status}>
            <strong>{counts.get(status) ?? 0}</strong>
            <span>{leadStatusLabels[status]}</span>
          </div>
        ))}
      </div>

      <section className="admin-panel no-pad">
        <div className="crm-toolbar">
          <div className="admin-search">
            <Search size={16} aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث برقم الطلب أو الاسم أو الشركة" />
          </div>
          <div className="admin-section-actions">
            {([["all", "الكل"], ["open", "المفتوحة"], ["unassigned", "بلا إسناد"], ["unrouted", "بلا شركة"]] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`admin-filter${filter === value ? " active" : ""}`}
                onClick={() => setFilter(value)}
              >{label}</button>
            ))}
          </div>
        </div>

        <div className="crm-table-wrap">
          <table className="crm-table">
            <thead>
              <tr><th>الطلب</th><th>العميل</th><th>الشركة</th><th>الخدمة</th><th>الحالة</th><th>المسؤول</th><th>التاريخ</th></tr>
            </thead>
            <tbody>
              {filtered.map((lead) => (
                <tr key={lead.id} tabIndex={0} onClick={() => setOpenLead(lead)} onKeyDown={(event) => { if (event.key === "Enter") setOpenLead(lead); }}>
                  <td dir="ltr">{lead.reference}</td>
                  <td>{lead.contact?.full_name ?? "—"}<small>{lead.contact?.city ?? ""}</small></td>
                  <td>{lead.company?.name_ar ?? <span className="admin-badge gray">بحاجة توجيه</span>}</td>
                  <td>{lead.service_name ?? "—"}</td>
                  <td><span className={`admin-badge ${badgeTone[lead.status]}`}>{leadStatusLabels[lead.status]}</span></td>
                  <td>{lead.assignee?.display_name ?? "غير مسند"}</td>
                  <td>{new Date(lead.created_at).toLocaleDateString("ar-IQ")}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: "center", padding: "34px 0" }}>لا توجد طلبات مطابقة.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {active && (
        <div className="lead-drawer-layer">
          <button className="drawer-scrim" type="button" aria-label="إغلاق" onClick={() => setOpenLead(null)} />
          <aside className="lead-drawer open" role="dialog" aria-modal="true" aria-label={`تفاصيل ${active.reference}`}>
            <header>
              <div>
                <p dir="ltr">{active.reference}</p>
                <h3>{active.contact?.full_name ?? "—"}</h3>
                <small>{active.contact?.city ?? ""} · {active.company?.name_ar ?? "بلا شركة"}</small>
              </div>
              <button type="button" onClick={() => setOpenLead(null)} aria-label="إغلاق"><X size={18} /></button>
            </header>

            <div className="drawer-status">
              <span className={`admin-badge ${badgeTone[active.status]}`}>{leadStatusLabels[active.status]}</span>
              {active.need && <span className="admin-badge gray">{active.need.label_ar}</span>}
            </div>

            <p className="drawer-details">{active.details}</p>
            {active.preferred_contact_time && <p className="drawer-details"><b>وقت التواصل المفضل:</b> {active.preferred_contact_time}</p>}

            {!active.company_id && (
              <label className="drawer-field">
                <span>وجّه الطلب إلى شركة</span>
                <select
                  defaultValue=""
                  disabled={pending}
                  onChange={(event) => event.target.value && run({ action: "lead.route", leadId: active.id, companyId: event.target.value })}
                >
                  <option value="" disabled>اختر الشركة</option>
                  {companies.map((company) => <option key={company.id} value={company.id}>{company.name_ar}</option>)}
                </select>
              </label>
            )}

            <label className="drawer-field">
              <span>إسناد إلى</span>
              <select
                value={active.assigned_member_id ?? ""}
                disabled={pending}
                onChange={(event) => event.target.value && run({ action: "lead.assign", leadId: active.id, memberId: event.target.value })}
              >
                <option value="" disabled>اختر العضو</option>
                {members.map((member) => <option key={member.user_id} value={member.user_id}>{member.display_name}</option>)}
              </select>
            </label>

            {nextStatuses[active.status].length > 0 && (
              <div className="drawer-actions">
                {nextStatuses[active.status].map((status) => (
                  <button key={status} type="button" disabled={pending} onClick={() => run({ action: "lead.transition", leadId: active.id, status })}>
                    {leadStatusLabels[status]}
                  </button>
                ))}
              </div>
            )}

            {active.status === "qualified" && active.company_id && (
              <button
                className="admin-primary"
                type="button"
                disabled={pending}
                onClick={() => run({ action: "lead.convert", leadId: active.id })}
              ><Check size={16} /> حوّل إلى مشروع</button>
            )}

            <div className="drawer-note">
              <label>
                <span>سجّل نشاطًا</span>
                <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} placeholder="ملخّص المكالمة أو الرسالة…" />
              </label>
              <button
                className="admin-secondary"
                type="button"
                disabled={pending || !note.trim()}
                onClick={async () => { if (await run({ action: "lead.note", leadId: active.id, body: note, kind: "call" })) setNote(""); }}
              ><MessageCircle size={16} /> إضافة</button>
            </div>

            {active.contact && (
              <Link className="text-action" href="/admin/clients"><UserPlus size={15} /> ملف العميل وطلباته</Link>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
