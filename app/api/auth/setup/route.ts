import { NextRequest, NextResponse } from "next/server";
import { SupabaseEnvironmentError } from "@/lib/supabase/env";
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

/**
 * Creates the very first owner account. It works only while the members table
 * is empty, so the door closes by itself the moment the first account exists —
 * there is no token to leak and no second chance to abuse.
 */
export async function GET() {
  try {
    const supabase = createSupabaseServiceClient();
    const { count } = await supabase.from("members").select("user_id", { count: "exact", head: true });
    return response(200, { open: (count ?? 0) === 0 });
  } catch (error) {
    if (!(error instanceof SupabaseEnvironmentError)) console.error("Setup probe failed");
    return response(503, { open: false, error: "الخدمة غير مهيأة." });
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return response(403, { error: "تعذر إكمال الطلب." });
  }

  let email = "";
  let password = "";
  let displayName = "";
  try {
    const body = await request.json() as Record<string, unknown>;
    email = typeof body.email === "string" ? body.email.normalize("NFKC").trim().toLowerCase() : "";
    password = typeof body.password === "string" ? body.password : "";
    displayName = typeof body.displayName === "string" ? body.displayName.trim().slice(0, 120) : "";
  } catch {
    return response(400, { error: "طلب غير صالح." });
  }

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) {
    return response(400, { error: "أدخل بريدًا إلكترونيًا صحيحًا." });
  }
  if (password.length < 10 || password.length > 256) {
    return response(400, { error: "اختر كلمة مرور من 10 أحرف على الأقل." });
  }

  try {
    const supabase = createSupabaseServiceClient();

    const { count } = await supabase.from("members").select("user_id", { count: "exact", head: true });
    if ((count ?? 0) > 0) {
      return response(409, { error: "تم إنشاء حساب المالك مسبقًا. استخدم صفحة الدخول." });
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: displayName || "مالك المجموعة" },
    });
    if (error || !data.user) {
      const taken = error?.message?.toLowerCase().includes("already");
      return response(taken ? 409 : 400, {
        error: taken ? "هذا البريد مسجّل مسبقًا." : "تعذر إنشاء الحساب.",
      });
    }

    const { error: memberError } = await supabase.from("members").insert({
      user_id: data.user.id,
      role: "group_owner",
      status: "active",
      display_name: displayName || "مالك المجموعة",
      activated_at: new Date().toISOString(),
    });
    if (memberError) {
      await supabase.auth.admin.deleteUser(data.user.id);
      return response(400, { error: "تعذر منح الصلاحيات. حاول مجددًا." });
    }

    return response(201, { ok: true, email });
  } catch (error) {
    if (!(error instanceof SupabaseEnvironmentError)) console.error("Setup failed");
    return response(503, { error: "الخدمة غير مهيأة في هذه النسخة." });
  }
}
