"use client";

import { ArrowLeft, Eye, EyeOff, KeyRound, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";

type Mode = "password" | "recover-email" | "recover-code";

export default function LoginForm({ returnTo = "/admin" }: { returnTo?: string }) {
  const [mode, setMode] = useState<Mode>("password");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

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

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("email") ?? "").trim().toLowerCase();
    setLoading(true);
    setMessage("");
    try {
      await post("/api/auth/otp", { email: value }, "تعذر إرسال الرمز.");
      setEmail(value);
      setMode("recover-code");
      setNotice(`أرسلنا رمزًا مكوّنًا من ٦ أرقام إلى ${value}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر إرسال الرمز.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = String(new FormData(event.currentTarget).get("token") ?? "").replace(/\D/g, "");
    setLoading(true);
    setMessage("");
    try {
      const body = await post("/api/auth/verify", { email, token, returnTo: "/admin/settings" }, "الرمز غير صحيح.");
      window.location.assign(String(body.next ?? "/admin/settings"));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر التحقق من الرمز.");
      setLoading(false);
    }
  }

  if (mode === "recover-email") {
    return (
      <form className="auth-form" onSubmit={requestCode}>
        <div className="auth-form-title">
          <span><ShieldCheck size={17} /> استعادة الدخول</span>
          <h1>نسيت كلمة المرور</h1>
          <p>أدخل بريدك ليصلك رمز دخول لمرة واحدة، ثم عيّن كلمة مرور جديدة من الإعدادات.</p>
        </div>
        <label>
          <span>البريد الإلكتروني</span>
          <div><Mail size={18} /><input name="email" type="email" required autoFocus placeholder="name@alriam.group" /></div>
        </label>
        {message && <p className="auth-message" role="alert">{message}</p>}
        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? <LoaderCircle className="spin" size={19} /> : <>أرسل الرمز <ArrowLeft size={18} /></>}
        </button>
        <div className="auth-options"><button type="button" onClick={() => { setMode("password"); setMessage(""); }}>العودة لتسجيل الدخول</button></div>
      </form>
    );
  }

  if (mode === "recover-code") {
    return (
      <form className="auth-form" onSubmit={verifyCode}>
        <div className="auth-form-title">
          <span><ShieldCheck size={17} /> تحقق من بريدك</span>
          <h1>أدخل الرمز</h1>
          <p>{notice}</p>
        </div>
        <label>
          <span>رمز التحقق</span>
          <div>
            <input
              name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*"
              maxLength={6} required autoFocus placeholder="000000"
              style={{ letterSpacing: ".5em", textAlign: "center", fontWeight: 700 }}
            />
          </div>
        </label>
        {message && <p className="auth-message" role="alert">{message}</p>}
        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? <LoaderCircle className="spin" size={19} /> : <>تأكيد <ArrowLeft size={18} /></>}
        </button>
        <div className="auth-options"><button type="button" onClick={() => { setMode("password"); setMessage(""); }}>العودة لتسجيل الدخول</button></div>
      </form>
    );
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
      <div className="auth-options">
        <span />
        <button type="button" onClick={() => { setMode("recover-email"); setMessage(""); }}>نسيت كلمة المرور؟</button>
      </div>
      {message && <p className="auth-message" role="alert">{message}</p>}
      <button className="auth-submit" type="submit" disabled={loading}>
        {loading ? <LoaderCircle className="spin" size={19} /> : <>دخول آمن <ArrowLeft size={18} /></>}
      </button>
      <small className="auth-footnote">لا يوجد تسجيل عام. تُقيّد صلاحياتك بالشركات المعيّنة لك.</small>
    </form>
  );
}
