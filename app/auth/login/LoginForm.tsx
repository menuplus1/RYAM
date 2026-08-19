"use client";

import { ArrowLeft, Eye, EyeOff, KeyRound, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "تعذر تسجيل الدخول. تحقق من البيانات وحاول مجددًا.");
      window.location.assign(body.next || "/admin");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر تسجيل الدخول.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <div className="auth-form-title"><span><ShieldCheck size={17} /> دخول محمي</span><h1>مركز إدارة الريام</h1><p>استخدم البريد الذي وصلته دعوة رسمية من مالك المجموعة.</p></div>
      <label><span>البريد الإلكتروني</span><div><Mail size={18} /><input name="email" type="email" autoComplete="username" inputMode="email" required placeholder="name@alriam.group" /></div></label>
      <label><span>كلمة المرور</span><div><KeyRound size={18} /><input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required minLength={8} placeholder="••••••••••••" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
      <div className="auth-options"><label><input type="checkbox" name="remember" /> تذكر هذا الجهاز</label><button type="button" onClick={() => setMessage("سيصل رابط الاستعادة إلى البريد بعد ربط SMTP المؤسسي.")}>نسيت كلمة المرور؟</button></div>
      {message && <p className="auth-message" role="status">{message}</p>}
      <button className="auth-submit" type="submit" disabled={loading}>{loading ? <LoaderCircle className="spin" size={19} /> : <>دخول آمن <ArrowLeft size={18} /></>}</button>
      <small className="auth-footnote">لا يوجد تسجيل عام. تُراجع كل محاولة دخول وتُقيّد صلاحياتك بالشركات المعيّنة.</small>
    </form>
  );
}

