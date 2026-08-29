import { NextRequest, NextResponse } from "next/server";
import { safeAdminReturnPath } from "@/lib/supabase/auth";
import { SupabaseEnvironmentError } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
};

function response(status: number, body: Record<string, unknown>, extraHeaders?: HeadersInit) {
  return NextResponse.json(body, { status, headers: { ...headers, ...extraHeaders } });
}

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

/** Exchanges the emailed code for a session, then gates on active membership. */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return response(403, { error: "تعذر إكمال الطلب." });

  let email = "";
  let token = "";
  let returnTo = "/admin";
  try {
    const body = await request.json() as Record<string, unknown>;
    email = typeof body.email === "string" ? body.email.normalize("NFKC").trim().toLowerCase() : "";
    token = typeof body.token === "string" ? body.token.replace(/\D/g, "") : "";
    returnTo = safeAdminReturnPath(typeof body.returnTo === "string" ? body.returnTo : null);
  } catch {
    return response(400, { error: "طلب غير صالح." });
  }

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || token.length !== 6) {
    return response(400, { error: "أدخل الرمز المكوّن من ٦ أرقام." });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.verifyOtp({ email, token, type: "email" });

    if (error || !data.user) {
      const rateLimited = error?.status === 429;
      return response(
        rateLimited ? 429 : 401,
        { error: rateLimited ? "محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا." : "الرمز غير صحيح أو انتهت صلاحيته." },
        rateLimited ? { "Retry-After": "60" } : undefined,
      );
    }

    const { data: member, error: memberError } = await supabase
      .from("members")
      .select("role, status")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (memberError || !member || member.status !== "active") {
      await supabase.auth.signOut({ scope: "local" });
      return response(403, { error: "هذا البريد غير مصرّح له بالدخول إلى مركز الإدارة." });
    }

    await supabase.from("members").update({ last_seen_at: new Date().toISOString() }).eq("user_id", data.user.id);

    return response(200, { next: returnTo });
  } catch (error) {
    if (!(error instanceof SupabaseEnvironmentError)) console.error("Verify route failed");
    return response(503, { error: "خدمة الدخول غير مهيأة في هذه النسخة." });
  }
}
