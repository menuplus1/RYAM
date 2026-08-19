import Image from "next/image";
import Link from "next/link";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <Link href="/" className="auth-logo"><Image src="/brand/alriam-lockup-light.png" alt="مجموعة الريام" width={240} height={78} priority /></Link>
        <div className="auth-brand-copy"><span>من الأساس إلى التفاصيل</span><h2>قرار واحد.<br />صورة كاملة للعمل.</h2><p>المحتوى والطلبات والمشاريع والفريق ضمن مركز مؤسسي واحد، بصلاحيات واضحة وسجل لا يضيع.</p></div>
        <div className="auth-trust"><i /><span>بيئة إدارة خاصة · اتصال مشفر</span></div>
      </section>
      <section className="auth-form-panel"><LoginForm /><Link href="/" className="back-to-site">العودة إلى موقع المجموعة</Link></section>
    </main>
  );
}

