"use client";

import { ArrowLeft, KeyRound, LoaderCircle, Mail, ShieldCheck, User } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";

export default function SetupForm() {
  const [open, setOpen] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    fetch("/api/auth/setup")
      .then((response) => response.json())
      .then((body) => setOpen(Boolean(body.open)))
      .catch(() => setOpen(false));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== String(form.get("confirm") ?? "")) {
      setMessage("كلمتا المرور غير متطابقتين.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password, displayName: form.get("displayName") }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "تعذر إنشاء الحساب.");
      setDone(String(body.email ?? ""));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر إنشاء الحساب.");
    } finally {
      setLoading(false);
    }
  }

  if (open === null) {
    return <div className="auth-form"><p className="auth-footnote">جارٍ التحقق…</p></div>;
  }

  if (done) {
    return (
      <div className="auth-form">
        <div className="auth-form-title">
          <span><ShieldCheck size={17} /> تم</span>
          <h1>الحساب جاهز</h1>
          <p>أنشأنا حساب المالك على <b dir="ltr">{done}</b>. سجّل الدخول بكلمة المرور التي اخترتها.</p>
        </div>
        <a className="auth-submit" href="/auth/login">الذهاب لتسجيل الدخول <ArrowLeft size={18} /></a>
      </div>
    );
  }

  if (!open) {
    return (
      <div className="auth-form">
        <div className="auth-form-title">
          <span><ShieldCheck size={17} /> مغلقة</span>
          <h1>التهيئة تمت مسبقًا</h1>
          <p>يوجد حساب مالك بالفعل، لذلك أُغلقت هذه الصفحة. أضف بقية المستخدمين من قسم «الفريق» داخل لوحة التحكم.</p>
        </div>
        <a className="auth-submit" href="/auth/login">تسجيل الدخول <ArrowLeft size={18} /></a>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <div className="auth-form-title">
        <span><ShieldCheck size={17} /> تهيئة لمرة واحدة</span>
        <h1>حساب المالك</h1>
        <p>اختر البريد وكلمة المرور. لن يُرسل أي بريد، ولن تحتاج لوحة Supabase.</p>
      </div>
      <label><span>الاسم</span><div><User size={18} /><input name="displayName" defaultValue="مالك المجموعة" maxLength={120} /></div></label>
      <label><span>البريد الإلكتروني</span><div><Mail size={18} /><input name="email" type="email" required dir="ltr" placeholder="name@alriam.group" /></div></label>
      <label><span>كلمة المرور</span><div><KeyRound size={18} /><input name="password" type="password" required minLength={10} autoComplete="new-password" /></div></label>
      <label><span>تأكيد كلمة المرور</span><div><KeyRound size={18} /><input name="confirm" type="password" required minLength={10} autoComplete="new-password" /></div></label>
      {message && <p className="auth-message" role="alert">{message}</p>}
      <button className="auth-submit" type="submit" disabled={loading}>
        {loading ? <LoaderCircle className="spin" size={19} /> : <>أنشئ الحساب <ArrowLeft size={18} /></>}
      </button>
      <small className="auth-footnote">عشرة أحرف على الأقل. تُحفظ مشفّرة ولا يطّلع عليها أحد.</small>
    </form>
  );
}
