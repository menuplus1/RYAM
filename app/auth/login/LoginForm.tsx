"use client";

import { ArrowLeft, Eye, EyeOff, KeyRound, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";

export default function LoginForm({ returnTo = "/admin" }: { returnTo?: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function post(url: string, payload: Record<string, unknown>, fallback: string) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || fallback);
    return body as Record<string, unknown>;
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setMessage("");
    try {
      const body = await post("/api/auth/login", {
        email: form.get("email"),
        password: form.get("password"),
        returnTo,
      }, "تعذر تسجيل الدخول.");
      window.location.assign(String(body.next ?? "/admin"));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر تسجيل الدخول.");
      setLoading(false);
    }
  }




  return (
    <form className="auth-form" onSubmit={signIn}>
      <div className="auth-form-title">
        <span><ShieldCheck size={17} /> دخول محمي</span>
        <h1>مركز إدارة الريام</h1>
        <p>سجّل الدخول ببريدك وكلمة المرور الخاصة بحسابك.</p>
      </div>
      <label>
        <span>البريد الإلكتروني</span>
        <div><Mail size={18} /><input name="email" type="email" autoComplete="username" inputMode="email" required placeholder="name@alriam.group" /></div>
      </label>
      <label>
        <span>كلمة المرور</span>
        <div>
          <KeyRound size={18} />
          <input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required minLength={8} placeholder="••••••••••••" />
          <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}>
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </label>
      {message && <p className="auth-message" role="alert">{message}</p>}
      <button className="auth-submit" type="submit" disabled={loading}>
        {loading ? <LoaderCircle className="spin" size={19} /> : <>دخول آمن <ArrowLeft size={18} /></>}
      </button>
      <small className="auth-footnote">لا يوجد تسجيل عام. تُقيّد صلاحياتك بالشركات المعيّنة لك.</small>
    </form>
  );
}
