import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedMember } from "@/lib/supabase/auth";
import { SupabaseEnvironmentError } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};

function response(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers });
}

/** Database errors carry an operational code; map the known ones to Arabic. */
const errorMessages: Record<string, string> = {
  NOT_AUTHORIZED: "لا تملك صلاحية هذا الإجراء.",
  INVALID_ASSIGNEE: "لا يمكن إسناد الطلب إلى هذا العضو.",
  ASSIGNEE_OUT_OF_SCOPE: "هذا العضو غير مسؤول عن الشركة المرتبطة بالطلب.",
  INVALID_LEAD_TRANSITION: "لا يمكن نقل الطلب إلى هذه الحالة من حالته الحالية.",
  USE_CONVERT_LEAD: "لتحويل الطلب إلى مشروع استخدم زر التحويل.",
  LEAD_NOT_READY_FOR_CONVERSION: "يجب أن يكون الطلب مؤهلًا ومرتبطًا بشركة قبل تحويله.",
  INVALID_PROJECT_MANAGER: "مدير المشروع المختار غير صالح.",
  INVALID_PROJECT_TITLE: "عنوان المشروع غير صالح.",
  INVALID_PROJECT_TRANSITION: "لا يمكن نقل المشروع إلى هذه الحالة من حالته الحالية.",
  UNAPPROVED_CONTENT: "يوجد محتوى غير معتمد يمنع النشر. راجع قائمة ما يمنع النشر.",
  RELEASE_NOT_FOUND: "الإصدار المطلوب غير موجود.",
  USE_LEAD_WORKFLOW_RPC: "تغيير حالة الطلب يتم عبر أزرار سير العمل فقط.",
  USE_PROJECT_WORKFLOW_RPC: "تغيير حالة المشروع يتم عبر أزرار سير العمل فقط.",
};

function friendly(message: string | undefined): string {
  if (!message) return "تعذر تنفيذ الإجراء.";
  for (const [code, text] of Object.entries(errorMessages)) {
    if (message.includes(code)) return text;
  }
  return "تعذر تنفيذ الإجراء. حاول مجددًا.";
}

const asText = (value: unknown, max = 2000) =>
  typeof value === "string" ? value.normalize("NFKC").trim().slice(0, max) : "";
const asId = (value: unknown) =>
  typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value) ? value : "";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return response(403, { error: "تعذر إكمال الطلب." });
  }

  let member;
  try {
    member = await getAuthenticatedMember();
  } catch (error) {
    if (!(error instanceof SupabaseEnvironmentError)) console.error("Admin action auth failed");
    return response(503, { error: "الخدمة غير مهيأة في هذه النسخة." });
  }
  if (!member) return response(401, { error: "انتهت الجلسة. سجّل الدخول مجددًا." });

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return response(400, { error: "طلب غير صالح." });
  }

  const action = asText(body.action, 64);
  const supabase = await createSupabaseServerClient();

  try {
    switch (action) {
      case "lead.assign": {
        const { error } = await supabase.rpc("assign_lead", {
          p_lead_id: asId(body.leadId),
          p_member_id: asId(body.memberId),
        });
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "lead.transition": {
        const { error } = await supabase.rpc("transition_lead", {
          p_lead_id: asId(body.leadId),
          p_to_status: asText(body.status, 24),
          p_note: asText(body.note, 1000) || null,
        });
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "lead.convert": {
        const { data, error } = await supabase.rpc("convert_lead_to_project", {
          p_lead_id: asId(body.leadId),
          p_title: asText(body.title, 180) || null,
          p_manager_member_id: asId(body.managerId) || null,
        });
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true, project: data });
      }

      case "lead.note": {
        const leadId = asId(body.leadId);
        const { data: lead } = await supabase.from("leads").select("company_id").eq("id", leadId).maybeSingle();
        const { error } = await supabase.from("crm_activities").insert({
          target_type: "lead",
          target_id: leadId,
          company_id: lead?.company_id ?? null,
          activity_type: asText(body.kind, 24) || "note",
          body: asText(body.body, 5000),
        });
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "lead.route": {
        // Group admins pick the company for "not sure" leads so scoped members can see them.
        const { error } = await supabase
          .from("leads")
          .update({ company_id: asId(body.companyId) })
          .eq("id", asId(body.leadId));
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "project.transition": {
        const { error } = await supabase.rpc("transition_project", {
          p_project_id: asId(body.projectId),
          p_to_status: asText(body.status, 24),
          p_note: asText(body.note, 1000) || null,
        });
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "project.task.create": {
        const { error } = await supabase.from("project_tasks").insert({
          project_id: asId(body.projectId),
          title: asText(body.title, 180),
          description: asText(body.description, 2000) || null,
        });
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "project.task.toggle": {
        const done = body.done === true;
        const { error } = await supabase
          .from("project_tasks")
          .update({ status: done ? "done" : "todo", completed_at: done ? new Date().toISOString() : null })
          .eq("id", asId(body.taskId));
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "company.save": {
        const { error } = await supabase
          .from("companies")
          .update({
            name_ar: asText(body.nameAr, 120),
            legal_name_ar: asText(body.legalNameAr, 160),
            descriptor_ar: asText(body.descriptorAr, 160),
            summary_ar: asText(body.summaryAr, 1200),
            stage_ar: asText(body.stageAr, 120),
            source_url: asText(body.sourceUrl, 300) || null,
            workflow_status: asText(body.workflowStatus, 24) || "draft",
            updated_by: member.userId,
          })
          .eq("id", asId(body.companyId));
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "content.save": {
        let payload: unknown;
        try {
          payload = typeof body.payload === "string" ? JSON.parse(body.payload) : body.payload;
        } catch {
          return response(400, { error: "صيغة المحتوى غير صالحة (JSON)." });
        }
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
          return response(400, { error: "يجب أن يكون المحتوى كائن JSON." });
        }
        const { error } = await supabase
          .from("content_items")
          .update({
            draft_payload: payload,
            workflow_status: asText(body.workflowStatus, 24) || "draft",
            updated_by: member.userId,
          })
          .eq("id", asId(body.contentId));
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "workflow.approve": {
        const table = asText(body.table, 32);
        if (!["companies", "content_items", "journey_steps", "request_needs"].includes(table)) {
          return response(400, { error: "عنصر غير معروف." });
        }
        const { error } = await supabase.from(table).update({ workflow_status: "approved" }).eq("id", asId(body.id));
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "site.publish": {
        const { error } = await supabase.rpc("publish_site", { p_notes: asText(body.notes, 500) || null });
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "site.rollback": {
        const { error } = await supabase.rpc("rollback_site", {
          p_source_release_id: asId(body.releaseId),
          p_notes: asText(body.notes, 500) || null,
        });
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "team.create": {
        // Accounts are made here with a password, not emailed invitations.
        if (member.role !== "group_owner" && member.role !== "group_admin") {
          return response(403, { error: "لا تملك صلاحية إضافة مستخدمين." });
        }
        const email = asText(body.email, 254).toLowerCase();
        const password = typeof body.password === "string" ? body.password : "";
        const role = asText(body.role, 24);
        const displayName = asText(body.displayName, 120) || email.split("@")[0];
        const companyIds = Array.isArray(body.companyIds) ? body.companyIds.map(asId).filter(Boolean) : [];

        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return response(400, { error: "بريد غير صالح." });
        if (password.length < 10 || password.length > 256) {
          return response(400, { error: "كلمة المرور عشرة أحرف على الأقل." });
        }
        if (!["group_admin", "company_manager", "content_editor", "crm_agent"].includes(role)) {
          return response(400, { error: "الدور غير صالح." });
        }
        if (role !== "group_admin" && companyIds.length === 0) {
          return response(400, { error: "اختر الشركات التي يعمل عليها هذا المستخدم." });
        }

        const service = createSupabaseServiceClient();
        const { data: created, error: createError } = await service.auth.admin.createUser({
          email, password, email_confirm: true, user_metadata: { full_name: displayName },
        });
        if (createError || !created.user) {
          const taken = createError?.message?.toLowerCase().includes("already");
          return response(taken ? 409 : 400, { error: taken ? "هذا البريد مسجّل مسبقًا." : "تعذر إنشاء الحساب." });
        }

        const { error: memberError } = await service.from("members").insert({
          user_id: created.user.id, role, status: "active", display_name: displayName,
          invited_by: member.userId, activated_at: new Date().toISOString(),
        });
        if (memberError) {
          await service.auth.admin.deleteUser(created.user.id);
          return response(400, { error: "تعذر منح الصلاحيات." });
        }
        if (companyIds.length) {
          await service.from("member_company_scopes").insert(
            companyIds.map((companyId) => ({ member_id: created.user.id, company_id: companyId, created_by: member.userId })));
        }
        return response(201, { ok: true });
      }

      case "team.reset_password": {
        if (member.role !== "group_owner" && member.role !== "group_admin") {
          return response(403, { error: "لا تملك صلاحية تغيير كلمات المرور." });
        }
        const password = typeof body.password === "string" ? body.password : "";
        if (password.length < 10 || password.length > 256) {
          return response(400, { error: "كلمة المرور عشرة أحرف على الأقل." });
        }
        const targetId = asId(body.userId);
        const service = createSupabaseServiceClient();
        const { data: target } = await service.from("members").select("role").eq("user_id", targetId).maybeSingle();
        if (target?.role === "group_owner" && member.role !== "group_owner") {
          return response(403, { error: "لا يمكن تغيير كلمة مرور المالك." });
        }
        const { error } = await service.auth.admin.updateUserById(targetId, { password });
        if (error) return response(400, { error: "تعذر تحديث كلمة المرور." });
        return response(200, { ok: true });
      }

      case "team.set_status": {
        if (member.role !== "group_owner" && member.role !== "group_admin") {
          return response(403, { error: "لا تملك صلاحية تعديل الأعضاء." });
        }
        const status = asText(body.status, 16);
        if (!["active", "suspended"].includes(status)) return response(400, { error: "حالة غير صالحة." });
        const targetId = asId(body.userId);
        if (targetId === member.userId) return response(400, { error: "لا يمكنك تعطيل حسابك." });
        const service = createSupabaseServiceClient();
        const { data: target } = await service.from("members").select("role").eq("user_id", targetId).maybeSingle();
        if (target?.role === "group_owner") return response(403, { error: "لا يمكن تعطيل حساب المالك." });
        const { error } = await service.from("members").update({ status }).eq("user_id", targetId);
        if (error) return response(400, { error: "تعذر تحديث الحالة." });
        return response(200, { ok: true });
      }

      case "team.invite": {
        const email = asText(body.email, 254).toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return response(400, { error: "بريد غير صالح." });
        const companyIds = Array.isArray(body.companyIds) ? body.companyIds.map(asId).filter(Boolean) : [];
        const { error } = await supabase.from("member_invites").insert({
          email,
          role: asText(body.role, 24),
          company_ids: companyIds,
          invited_by: member.userId,
        });
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "team.revoke": {
        const { error } = await supabase
          .from("member_invites")
          .update({ revoked_at: new Date().toISOString() })
          .eq("id", asId(body.inviteId));
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      case "account.password": {
        // The member types this in their own browser; it is never logged or stored here.
        const password = typeof body.password === "string" ? body.password : "";
        if (password.length < 10 || password.length > 256) {
          return response(400, { error: "اختر كلمة مرور من 10 أحرف على الأقل." });
        }
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          return response(400, { error: error.message.includes("weak") ? "كلمة المرور ضعيفة. اخترها أطول وأكثر تنوعًا." : "تعذر تحديث كلمة المرور." });
        }
        return response(200, { ok: true });
      }

      case "notification.read": {
        const { error } = await supabase
          .from("notifications")
          .update({ status: "read", read_at: new Date().toISOString() })
          .eq("id", asId(body.notificationId));
        if (error) return response(400, { error: friendly(error.message) });
        return response(200, { ok: true });
      }

      default:
        return response(400, { error: "إجراء غير معروف." });
    }
  } catch (error) {
    if (!(error instanceof SupabaseEnvironmentError)) console.error("Admin action failed", { action });
    return response(503, { error: "تعذر تنفيذ الإجراء الآن." });
  }
}
