import assert from "node:assert/strict";
import test from "node:test";
import { safeAdminReturnPath } from "../lib/supabase/return-path.ts";

// /admin was reachable without a session at one point. These lock down the two
// pieces that keep that from coming back: the redirect target cannot be turned
// into an off-site jump, and the console layout must call the guard.

test("the return path can never leave the admin area", () => {
  assert.equal(safeAdminReturnPath("/admin/crm"), "/admin/crm");
  assert.equal(safeAdminReturnPath("/admin/crm?filter=open"), "/admin/crm?filter=open");
  for (const hostile of [
    "https://evil.example/admin",
    "//evil.example/admin",
    "/auth/login",
    "javascript:alert(1)",
    null,
    undefined,
    "",
  ]) {
    assert.equal(safeAdminReturnPath(hostile), "/admin", `rejected: ${hostile}`);
  }
});

test("the admin layout is guarded by an active-member check", async () => {
  const source = await import("node:fs/promises").then((fs) =>
    fs.readFile(new URL("../app/admin/layout.tsx", import.meta.url), "utf8"));
  assert.match(source, /requireAuthenticatedMember\(\)/, "layout must await requireAuthenticatedMember()");
});
