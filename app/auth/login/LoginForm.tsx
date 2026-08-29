"use client";

import { ArrowLeft, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";

export default function LoginForm({ returnTo = "/admin" }: { returnTo?: string }) {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("email") ?? "").trim().toLowerCase();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "تعذر إرسال الرمز. حاول مجددًا.");
      setEmail(value);
      setStep("code");
      setNotice(`أرسلنا رمزًا مكوّنًا من ٦ أرقام إلى ${value}. تحقق من البريد الوارد ومجلد الرسائل غير المرغوبة.`);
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
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, token, returnTo }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "الرمز غير صحيح.");
      window.location.assign(body.next || "/admin");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "تعذر التحقق من الرمز.");
      setLoading(false);
    }
  }

  if (step === "code") {
    return (
      <form className="auth-form" onSubmit={verifyCode}>
        <div className="auth-form-title">
          <span><ShieldCheck size={17} /> تحقق من بريدك</span>
          <h1>أدخل رمز الدخول</h1>
          <p>{notice}</p>
        </div>
        <label>
          <span>رمز التحقق</span>
          <div>
            <input
              name="token"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              required
              autoFocus
              placeholder="000000"
              style={{ letterSpacing: ".5em", textAlign: "center", fontWeight: 700 }}
            />
          </div>
        </label>
        {message && <p className="auth-message" role="alert">{message}</p>}
        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? <LoaderCircle className="spin" size={19} /> : <>تأكيد الدخول <ArrowLeft size={18} /></>}
        </button>
        <div className="auth-options">
          <button type="button" onClick={() => { setStep("email"); setMessage(""); }}>تغيير البريد</button>
        </div>
        <small className="auth-footnote">الرمز صالح لفترة قصيرة. لا يُمنح الدخول إلا لبريد مصرّح له مسبقًا.</small>
      </form>
    );
  }

  return (
    <form className="auth-form" onSubmit={requestCode}>
      <div className="auth-form-title">
        <span><ShieldCheck size={17} /> دخول محمي</span>
        <h1>مركز إدارة الريام</h1>
        <p>أدخل بريدك المصرّح له، وسيصلك رمز دخول لمرة واحدة — بلا كلمة مرور.</p>
      </div>
      <label>
        <span>البريد الإلكتروني</span>
        <div>
          <Mail size={18} />
          <input name="email" type="email" autoComplete="email" inputMode="email" required autoFocus placeholder="name@alriam.group" />
        </div>
      </label>
      {message && <p className="auth-message" role="alert">{message}</p>}
      <button className="auth-submit" type="submit" disabled={loading}>
        {loading ? <LoaderCircle className="spin" size={19} /> : <>أرسل رمز الدخول <ArrowLeft size={18} /></>}
      </button>
      <small className="auth-footnote">لا يوجد تسجيل عام. تُقيّد صلاحياتك بالشركات المعيّنة لك.</small>
    </form>
  );
}
