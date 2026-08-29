import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { LeadStatus, ProjectStatus, WorkflowStatus } from "./labels";

export * from "./labels";

// Every read here goes through the cookie-bound client, so row level security
// scopes the result to whatever the signed-in member is allowed to see.

export type DashboardSummary = {
  leadsOpen: number;
  leadsNew: number;
  leadsUnassigned: number;
  leadsUnrouted: number;
  projectsActive: number;
  companiesActive: number;
  membersActive: number;
  publishPending: number;
  lastRelease: { id: string; number: number; publishedAt: string; notes: string | null } | null;
};

export async function getDashboard(): Promise<DashboardSummary> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("admin_dashboard_summary");
  const summary = (data ?? {}) as Partial<DashboardSummary>;
  return {
    leadsOpen: summary.leadsOpen ?? 0,
    leadsNew: summary.leadsNew ?? 0,
    leadsUnassigned: summary.leadsUnassigned ?? 0,
    leadsUnrouted: summary.leadsUnrouted ?? 0,
    projectsActive: summary.projectsActive ?? 0,
    companiesActive: summary.companiesActive ?? 0,
    membersActive: summary.membersActive ?? 0,
    publishPending: summary.publishPending ?? 0,
    lastRelease: summary.lastRelease ?? null,
  };
}

const leadColumns = `
  id, reference, status, priority, service_name, details, preferred_contact_time,
  locale, created_at, closed_at, assigned_member_id, company_id,
  contact:contacts ( id, full_name, city, phone, email ),
  company:companies ( id, name_ar, slug ),
  need:request_needs ( id, label_ar ),
  assignee:members!leads_assigned_member_id_fkey ( user_id, display_name )
`;

export type LeadRow = {
  id: string;
  reference: string;
  status: LeadStatus;
  priority: string;
  service_name: string | null;
  details: string;
  preferred_contact_time: string | null;
  locale: string;
  created_at: string;
  closed_at: string | null;
  assigned_member_id: string | null;
  company_id: string | null;
  contact: { id: string; full_name: string; city: string | null; phone: string | null; email: string | null } | null;
  company: { id: string; name_ar: string; slug: string } | null;
  need: { id: string; label_ar: string } | null;
  assignee: { user_id: string; display_name: string } | null;
};

export async function getLeads(limit = 200): Promise<LeadRow[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("leads")
    .select(leadColumns)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as LeadRow[];
}

export async function getLead(id: string) {
  const supabase = await createSupabaseServerClient();
  const [{ data: lead }, { data: history }, { data: activities }] = await Promise.all([
    supabase.from("leads").select(leadColumns).eq("id", id).maybeSingle(),
    supabase.from("lead_status_history").select("id, from_status, to_status, note, changed_at").eq("lead_id", id).order("changed_at", { ascending: false }),
    supabase.from("crm_activities").select("id, activity_type, body, metadata, occurred_at").eq("target_type", "lead").eq("target_id", id).order("occurred_at", { ascending: false }).limit(50),
  ]);
  return {
    lead: (lead ?? null) as unknown as LeadRow | null,
    history: history ?? [],
    activities: activities ?? [],
  };
}

export async function getContacts(limit = 200) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("contacts")
    .select("id, full_name, phone, email, city, preferred_locale, anonymized_at, created_at, leads ( id, reference, status ), projects ( id, reference, status )")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export type ProjectRow = {
  id: string;
  reference: string;
  title: string;
  status: ProjectStatus;
  priority: string;
  planned_start_date: string | null;
  planned_end_date: string | null;
  created_at: string;
  company: { id: string; name_ar: string } | null;
  contact: { id: string; full_name: string } | null;
  manager: { user_id: string; display_name: string } | null;
  tasks: { id: string; status: string }[];
};

export async function getProjects(limit = 200): Promise<ProjectRow[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("projects")
    .select(`
      id, reference, title, status, priority, planned_start_date, planned_end_date, created_at,
      company:companies ( id, name_ar ),
      contact:contacts ( id, full_name ),
      manager:members!projects_manager_member_id_fkey ( user_id, display_name ),
      tasks:project_tasks ( id, status )
    `)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as ProjectRow[];
}

export async function getCompanies() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("companies")
    .select(`
      id, slug, sort_order, name_ar, name_en, legal_name_ar, descriptor_ar, summary_ar,
      stage_ar, logo_path, cover_path, source_url, accent_color, logo_tone, status, workflow_status, updated_at,
      services:company_services ( id, name_ar, name_en, sort_order, is_active ),
      socials:company_social_links ( id, platform, url, is_verified )
    `)
    .order("sort_order");
  return data ?? [];
}

export async function getContent() {
  const supabase = await createSupabaseServerClient();
  const [{ data: items }, { data: steps }, { data: needs }, { data: revisions }] = await Promise.all([
    supabase.from("content_items").select("id, content_key, content_type, draft_payload, workflow_status, updated_at").order("content_key"),
    supabase.from("journey_steps").select("id, slug, sort_order, title_ar, title_en, detail_ar, detail_en, workflow_status, journey_step_companies ( company_id )").order("sort_order"),
    supabase.from("request_needs").select("id, slug, label_ar, label_en, sort_order, is_active, workflow_status, suggested_company_id").order("sort_order"),
    supabase.from("content_revisions").select("id, entity_type, entity_key, version, workflow_status, created_at").order("created_at", { ascending: false }).limit(30),
  ]);
  return { items: items ?? [], steps: steps ?? [], needs: needs ?? [], revisions: revisions ?? [] };
}

export async function getMedia(limit = 200) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("media_assets")
    .select("id, kind, backend, object_path, public_url, mime_type, status, alt_ar, created_at, company:companies ( id, name_ar )")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getTeam() {
  const supabase = await createSupabaseServerClient();
  const [{ data: members }, { data: scopes }, { data: invites }] = await Promise.all([
    supabase.from("members").select("user_id, role, status, display_name, activated_at, last_seen_at").order("created_at"),
    supabase.from("member_company_scopes").select("member_id, company_id"),
    supabase.from("member_invites").select("id, email, role, company_ids, expires_at, accepted_at, revoked_at, created_at").order("created_at", { ascending: false }),
  ]);
  return { members: members ?? [], scopes: scopes ?? [], invites: invites ?? [] };
}

export async function getReleases() {
  const supabase = await createSupabaseServerClient();
  const [{ data: releases }, { data: blockers }] = await Promise.all([
    supabase.from("site_releases").select("id, release_number, notes, published_at, source_release_id").order("published_at", { ascending: false }).limit(30),
    supabase.rpc("publish_blockers"),
  ]);
  return { releases: releases ?? [], blockers: (blockers ?? []) as { entity_type: string; entity_key: string; label: string; workflow_status: WorkflowStatus }[] };
}

export async function getAudit(limit = 120) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("audit_log")
    .select("id, action, entity_type, record_id, changed_fields, occurred_at, company_id")
    .order("occurred_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getNotifications(limit = 20) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("notifications")
    .select("id, title_ar, body_ar, action_path, status, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

/** Members that can receive a lead assignment, for the assign picker. */
export async function getAssignableMembers() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("members")
    .select("user_id, display_name, role, status")
    .eq("status", "active");
  return (data ?? []).filter((member) =>
    ["group_owner", "group_admin", "company_manager", "crm_agent"].includes(member.role));
}
