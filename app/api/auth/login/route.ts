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

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return response(403, { error: "تعذر إكمال محاولة الدخول." });

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > 8192) {
    return response(413, { error: "طلب الدخول غير صالح." });
  }

  let email = "";
  let password = "";
  let returnTo = "/admin";
  try {
    const body = await request.json() as Record<string, unknown>;
    email = typeof body.email === "string" ? body.email.normalize("NFKC").trim().toLowerCase() : "";
    password = typeof body.password === "string" ? body.password : "";
    returnTo = safeAdminReturnPath(typeof body.returnTo === "string" ? body.returnTo : null);
  } catch {
    return response(400, { error: "طلب الدخول غير صالح." });
  }

  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || password.length < 8 || password.length > 256) {
    return response(400, { error: "تحقق من البريد وكلمة المرور وحاول مجددًا." });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      const rateLimited = error?.status === 429;
      return response(
        rateLimited ? 429 : 401,
        { error: rateLimited ? "محاولات كثيرة. انتظر قليلًا ثم حاول مجددًا." : "تحقق من البريد وكلمة المرور وحاول مجددًا." },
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
      return response(401, { error: "تحقق من البريد وكلمة المرور وحاول مجددًا." });
    }

    const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    const requiresMfa = member.role === "group_owner" || member.role === "group_admin";
    const next = requiresMfa && assurance?.currentLevel !== "aal2"
      ? `/auth/mfa?returnTo=${encodeURIComponent(returnTo)}`
      : returnTo;

    return response(200, { next });
  } catch (error) {
    if (!(error instanceof SupabaseEnvironmentError)) console.error("Login route failed");
    return response(503, { error: "خدمة الدخول غير مهيأة في نسخة المراجعة الحالية." });
  }
}
