// Shared by server pages and client sections; keep free of server-only imports.
export type LeadStatus = "new" | "assigned" | "contacted" | "qualified" | "converted" | "unqualified" | "lost";
export type ProjectStatus = "planned" | "active" | "on_hold" | "completed" | "cancelled";
export type WorkflowStatus = "draft" | "in_review" | "approved" | "published" | "archived";

export const leadStatusLabels: Record<LeadStatus, string> = {
  new: "جديد",
  assigned: "مُسند",
  contacted: "تم التواصل",
  qualified: "مؤهل",
  converted: "تحوّل لمشروع",
  unqualified: "غير مؤهل",
  lost: "مفقود",
};

export const projectStatusLabels: Record<ProjectStatus, string> = {
  planned: "مخطط",
  active: "نشط",
  on_hold: "متوقف مؤقتًا",
  completed: "مكتمل",
  cancelled: "ملغى",
};

export const workflowLabels: Record<WorkflowStatus, string> = {
  draft: "مسودة",
  in_review: "قيد المراجعة",
  approved: "معتمد",
  published: "منشور",
  archived: "مؤرشف",
};

export const roleLabels: Record<string, string> = {
  group_owner: "مالك المجموعة",
  group_admin: "مدير المجموعة",
  company_manager: "مدير شركة",
  content_editor: "محرر محتوى",
  crm_agent: "موظف طلبات",
};

