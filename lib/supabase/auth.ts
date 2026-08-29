import { redirect } from "next/navigation";
import { safeAdminReturnPath } from "./return-path";
import { createSupabaseServerClient } from "./server";
export { safeAdminReturnPath } from "./return-path";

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
  // Second factors are opt-in: private.session_meets_mfa_requirement() only
  // demands aal2 once the member has enrolled one, so there is nothing to
  // step up to here. Enrolment lives in the console's settings section.
  if (!member) redirect(`/auth/login?returnTo=${encodeURIComponent(safeAdminReturnPath(returnTo))}`);
  return member;
}
