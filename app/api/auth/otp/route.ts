import { NextRequest, NextResponse } from "next/server";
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

/** Emails a one-time code. The reply never says whether the address exists. */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return response(403, { error: "تعذر إكمال الطلب." });

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > 4096) {
    return response(413, { error: "طلب غير صالح." });
  }

  let email = "";
  try {
    const body = await request.json() as Record<string, unknown>;
    email = typeof body.email === "string" ? body.email.normalize("NFKC").trim().toLowerCase() : "";
  } catch {
    return response(400, { error: "طلب غير صالح." });
  }

  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return response(400, { error: "أدخل بريدًا إلكترونيًا صحيحًا." });
  }

  try {
    const supabase = await createSupabaseServerClient();
    // Sign-up is what turns the first invited owner into a real user; anyone
    // without a members row still sees nothing once they are in.
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });

    if (error?.status === 429) {
      return response(429, { error: "طُلب رمز قبل قليل. انتظر دقيقة ثم أعد المحاولة." }, { "Retry-After": "60" });
    }
    if (error) console.error("OTP request failed", { status: error.status });

    // Same answer either way, so the form cannot be used to probe for accounts.
    return response(200, { sent: true });
  } catch (error) {
    if (!(error instanceof SupabaseEnvironmentError)) console.error("OTP route failed");
    return response(503, { error: "خدمة الدخول غير مهيأة في هذه النسخة." });
  }
}
