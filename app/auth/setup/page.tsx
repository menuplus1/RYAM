import Image from "next/image";
import Link from "next/link";
import SetupForm from "./SetupForm";
import "../auth.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "تهيئة مركز الإدارة | مجموعة الريام",
  robots: { index: false, follow: false },
};

export default function SetupPage() {
  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <Link href="/" className="auth-logo" aria-label="مجموعة الريام">
          <Image src="/brand/alriam-mark-dark.png?v=2" alt="" width={56} height={48} priority />
          <span className="auth-logo-text"><strong>مجموعة الريام</strong><small>AL RIAM GROUP</small></span>
        </Link>
        <div className="auth-brand-copy">
          <span>خطوة واحدة</span>
          <h2>أنشئ حساب<br />المالك.</h2>
          <p>هذه الصفحة تعمل مرة واحدة فقط، وتُغلق تلقائيًا فور إنشاء أول حساب. بعدها تُضيف بقية المستخدمين من داخل لوحة التحكم.</p>
        </div>
        <div className="auth-trust"><i /><span>اتصال مشفر · لا يُرسل بريد</span></div>
      </section>
      <section className="auth-form-panel">
        <SetupForm />
        <Link href="/" className="back-to-site">العودة إلى موقع المجموعة</Link>
      </section>
    </main>
  );
}
