import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./server";

export const memberRoles = [
  "group_owner",
  "group_admin",
  "company_manager",
  "content_editor",
  "crm_agent",
] as const;

export type MemberRole = (typeof memberRoles)[number];

export type AuthenticatedMember = {
  userId: string;
  email: string;
  displayName: string;
  role: MemberRole;
  companyIds: string[];
  mfaVerified: boolean;
};

export function safeAdminReturnPath(value: string | null | undefined): string {
  if (!value?.startsWith("/admin") || value.startsWith("//")) return "/admin";
  try {
    const url = new URL(value, "https://app.local");
    if (url.origin !== "https://app.local") return "/admin";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/admin";
  }
}

export async function getAuthenticatedMember(): Promise<AuthenticatedMember | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user || !user.email) return null;

  const [{ data: member, error: memberError }, { data: scopes }, { data: aal }] = await Promise.all([
    supabase.from("members").select("user_id, role, status, display_name").eq("user_id", user.id).maybeSingle(),
    supabase.from("member_company_scopes").select("company_id").eq("member_id", user.id),
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
  ]);

  if (memberError || !member || member.status !== "active") return null;

  return {
    userId: user.id,
    email: user.email,
    displayName: member.display_name || user.email,
    role: member.role as MemberRole,
    companyIds: (scopes ?? []).map((scope) => scope.company_id),
    mfaVerified: aal?.currentLevel === "aal2",
  };
}

export async function requireAuthenticatedMember(returnTo = "/admin"): Promise<AuthenticatedMember> {
  const member = await getAuthenticatedMember();
  if (!member) redirect(`/auth/login?returnTo=${encodeURIComponent(safeAdminReturnPath(returnTo))}`);

  if ((member.role === "group_owner" || member.role === "group_admin") && !member.mfaVerified) {
    redirect(`/auth/mfa?returnTo=${encodeURIComponent(safeAdminReturnPath(returnTo))}`);
  }

  return member;
}
