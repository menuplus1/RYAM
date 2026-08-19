import { NextRequest, NextResponse } from "next/server";
import { safeAdminReturnPath } from "@/lib/supabase/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const returnTo = safeAdminReturnPath(url.searchParams.get("returnTo"));

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(returnTo, url.origin), { status: 303 });
  }

  return NextResponse.redirect(new URL("/auth/login?error=invalid_callback", url.origin), { status: 303 });
}
