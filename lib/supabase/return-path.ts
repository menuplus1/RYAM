/** Keeps post-login redirects inside the admin area — no off-site jumps. */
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
