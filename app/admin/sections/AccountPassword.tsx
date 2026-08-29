"use client";

import { KeyRound, Save } from "lucide-react";
import { useState } from "react";
import { ActionError, useAction } from "../actions";

/** Lets the signed-in member set their own password without the Supabase dashboard. */
export default function AccountPassword({ email }: { email: string }) {
  const { run, pending } = useAction();
  const [done, setDone] = useState(false);
  const [mismatch, setMismatch] = useState(false);

  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div><strong>كلمة مرور الحساب</strong><small dir="ltr">{email}</small></div>
      </div>
      <ActionError />
      <form
        className="settings-form"
        onSubmit={async (event) => {
          event.preventDefault();
          const formElement = event.currentTarget;
          const form = new FormData(formElement);
          const password = String(form.get("password") ?? "");
          if (password !== String(form.get("confirm") ?? "")) {
            setMismatch(true);
            return;
          }
          setMismatch(false);
          if (await run({ action: "account.password", password })) {
            formElement.reset();
            setDone(true);
          }
        }}
      >
        <label>
          <span>كلمة المرور الجديدة</span>
          <input name="password" type="password" autoComplete="new-password" minLength={10} required />
        </label>
        <label>
          <span>تأكيد كلمة المرور</span>
          <input name="confirm" type="password" autoComplete="new-password" minLength={10} required />
        </label>
        {mismatch && <p className="admin-action-error full">كلمتا المرور غير متطابقتين.</p>}
        {done && <p className="full" style={{ color: "var(--green)", fontSize: 12 }}>تم الحفظ. استخدمها في الدخول القادم.</p>}
        <div className="admin-section-actions full">
          <button className="admin-primary" type="submit" disabled={pending}><Save size={16} /> حفظ كلمة المرور</button>
        </div>
      </form>
      <p style={{ color: "var(--muted)", fontSize: 11, margin: "12px 0 0" }}>
        <KeyRound size={12} style={{ verticalAlign: "-2px" }} /> عشرة أحرف على الأقل. لن يطّلع عليها أحد — تُحفظ مشفّرة في نظام المصادقة.
      </p>
    </section>
  );
}
