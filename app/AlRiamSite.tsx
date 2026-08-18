"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AtSign,
  Check,
  Clipboard,
  Languages,
  MessageCircle,
  Music2,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  companies,
  type CompanyId,
  type CompanyProfile,
  journey,
  type Locale,
  requestNeeds,
  type RequestDraft,
  ui,
} from "./site-data";

const initialDraft: RequestDraft = {
  needId: "",
  companyId: "",
  service: "",
  name: "",
  city: "",
  details: "",
  contactTime: "",
};

function BrandMark({ large = false }: { large?: boolean }) {
  return (
    <img
      className={`brand-mark-image${large ? " brand-mark-large" : ""}`}
      src="/brand/alriam-mark-dark.webp"
      alt=""
      aria-hidden="true"
    />
  );
}

function SocialIcon({ platform }: { platform: CompanyProfile["socials"][number]["platform"] }) {
  const props = { size: 18, strokeWidth: 1.8, "aria-hidden": true } as const;
  if (platform === "instagram") return <AtSign {...props} />;
  if (platform === "facebook") return <span className="social-glyph" aria-hidden="true">f</span>;
  if (platform === "youtube") return <Play {...props} />;
  return <Music2 {...props} />;
}

function companyById(id: CompanyId) {
  return companies.find((company) => company.id === id)!;
}

export default function AlRiamSite({ locale }: { locale: Locale }) {
  const copy = ui[locale];
  const isArabic = locale === "ar";
  const reducedMotion = useReducedMotion();
  const [activeCompany, setActiveCompany] = useState<CompanyProfile | null>(null);
  const [draft, setDraft] = useState<RequestDraft>(initialDraft);
  const [formError, setFormError] = useState("");
  const [copied, setCopied] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const detailsSheetRef = useRef<HTMLElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const needSelectRef = useRef<HTMLSelectElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const cityInputRef = useRef<HTMLInputElement>(null);
  const detailsInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 720px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!activeCompany) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => closeButtonRef.current?.focus(), 30);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveCompany(null);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        detailsSheetRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;
      if (event.shiftKey && (activeElement === first || !detailsSheetRef.current?.contains(activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [activeCompany]);

  const selectedCompany = useMemo(
    () => companies.find((company) => company.id === draft.companyId),
    [draft.companyId],
  );

  const serviceOptions = selectedCompany?.services[locale] ?? [];

  const switchLanguage = () => {
    const target = isArabic ? "/en" : "/";
    window.location.assign(`${target}${window.location.hash}`);
  };

  const openCompany = (company: CompanyProfile, trigger: HTMLElement) => {
    lastTriggerRef.current = trigger;
    setActiveCompany(company);
  };

  const prefillCompanyRequest = (companyId: CompanyId) => {
    const company = companyById(companyId);
    const matchingNeed = requestNeeds.find((need) => need.companyId === companyId);
    setDraft((current) => ({
      ...current,
      needId: matchingNeed?.id ?? current.needId,
      companyId,
      service: company.services[locale][0],
    }));
    setActiveCompany(null);
    window.setTimeout(() => document.querySelector("#request")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" }), 80);
  };

  const chooseNeed = (needId: string) => {
    const need = requestNeeds.find((item) => item.id === needId);
    const nextCompanyId = need?.companyId ?? "";
    const company = nextCompanyId !== "" && nextCompanyId !== "unsure" ? companyById(nextCompanyId) : null;
    setDraft((current) => ({
      ...current,
      needId,
      companyId: nextCompanyId,
      service: company?.services[locale][0] ?? "",
    }));
    setFormError("");
  };

  const chooseCompany = (companyId: RequestDraft["companyId"]) => {
    const company = companyId !== "" && companyId !== "unsure" ? companyById(companyId) : null;
    const matchingNeed = requestNeeds.find((need) => need.companyId === companyId);
    setDraft((current) => ({
      ...current,
      companyId,
      needId: matchingNeed?.id ?? current.needId,
      service: company?.services[locale][0] ?? "",
    }));
  };

  const isDraftValid = Boolean(draft.needId && draft.name.trim() && draft.city.trim() && draft.details.trim());

  const validateDraft = () => {
    if (!isDraftValid) {
      setFormError(copy.required);
      const invalidTarget = !draft.needId
        ? needSelectRef.current
        : !draft.name.trim()
          ? nameInputRef.current
          : !draft.city.trim()
            ? cityInputRef.current
            : detailsInputRef.current;
      window.requestAnimationFrame(() => invalidTarget?.focus());
      return false;
    }
    setFormError("");
    return true;
  };

  const submitRequest = (event: FormEvent) => {
    event.preventDefault();
    if (!validateDraft()) return;
    window.open(buildWhatsAppUrl(locale, draft), "_blank", "noopener,noreferrer");
  };

  const copyRequest = async () => {
    if (!validateDraft()) return;
    const message = buildWhatsAppMessage(locale, draft);
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = message;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      textArea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const arrow = isArabic ? <ArrowLeft size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />;

  return (
    <div className={`site-shell locale-${locale}`} dir={isArabic ? "rtl" : "ltr"} lang={locale}>
      <a className="skip-link" href="#content">{isArabic ? "تخطَّ إلى المحتوى" : "Skip to content"}</a>

      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label={isArabic ? "مجموعة الريام — الرئيسية" : "Al Riam Group — home"}>
          <img className="brand-lockup-image" src="/brand/alriam-lockup-dark.webp" alt={isArabic ? "مجموعة الريام — Al Riam Group" : "Al Riam Group — مجموعة الريام"} />
        </a>
        <nav aria-label={isArabic ? "التنقل الرئيسي" : "Primary navigation"}>
          <a href="#journey">{copy.nav.journey}</a>
          <a href="#companies">{copy.nav.companies}</a>
          <a href="#about">{copy.nav.about}</a>
        </nav>
        <div className="header-actions">
          <button className="language-button" type="button" onClick={switchLanguage} aria-label={isArabic ? "عرض الموقع بالإنجليزية" : "View the site in Arabic"}>
            <Languages size={17} aria-hidden="true" />
            <span>{isArabic ? "EN" : "عربي"}</span>
          </button>
          <a className="header-cta" href="#request">{copy.nav.request}</a>
        </div>
      </header>

      <main id="content" tabIndex={-1}>
        <section className="hero section-wrap" id="top">
          <motion.div
            className="hero-copy"
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.55 }}
          >
            <p className="eyebrow"><span />{copy.heroEyebrow}</p>
            <h1><span>{copy.heroTitleA}</span><span className="accent-line">{copy.heroTitleB}</span></h1>
            <p className="hero-lede">{copy.heroBody}</p>
            <div className="hero-actions">
              <a className="primary-button" href="#request"><MessageCircle size={18} aria-hidden="true" />{copy.primaryCta}</a>
              <a className="text-link" href="#companies">{copy.secondaryCta}{arrow}</a>
            </div>
            <div className="hero-proof">
              <span><strong>06</strong>{isArabic ? "شركات متخصصة" : "Specialist companies"}</span>
              <span><strong>01</strong>{isArabic ? "نقطة تواصل" : "Point of contact"}</span>
              <span><strong>IQ</strong>{isArabic ? "خبرة محلية" : "Local expertise"}</span>
            </div>
          </motion.div>

          <motion.div
            className="hero-art"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", bounce: 0, duration: 0.65, delay: 0.08 }}
            aria-label={isArabic ? "رمز مجموعة الريام" : "Al Riam Group mark"}
          >
            <div className="mark-stage">
              <span className="stage-label">AL RIAM / 2026</span>
              <div className="mark-orbit" aria-hidden="true">
                {companies.map((company) => <span key={company.id} style={{ "--orbit-accent": company.accent } as CSSProperties} />)}
              </div>
              <BrandMark large />
              <span className="stage-caption">FOUNDATIONS → DETAILS</span>
              <p>{copy.promise}</p>
            </div>
          </motion.div>
        </section>

        <section className="journey-section section-wrap" id="journey">
          <div className="section-heading split-heading">
            <div>
              <p className="eyebrow"><span />{copy.journeyEyebrow}</p>
              <h2>{copy.journeyTitle}</h2>
            </div>
            <p>{copy.journeyBody}</p>
          </div>
          <div className="journey-track">
            {journey.map((step, index) => (
              <motion.article
                className="journey-step"
                key={step.number}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ type: "spring", bounce: 0, duration: 0.42, delay: index * 0.04 }}
              >
                <span className="journey-number">{step.number}</span>
                <div className="journey-node" aria-hidden="true"><span /></div>
                <h3>{step.title[locale]}</h3>
                <p>{step.detail[locale]}</p>
                <small>{step.companyIds.map((id) => companyById(id).name[locale]).join(" · ")}</small>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="companies-section" id="companies">
          <div className="section-wrap">
            <div className="section-heading split-heading">
              <div>
                <p className="eyebrow"><span />{copy.companiesEyebrow}</p>
                <h2>{copy.companiesTitle}</h2>
              </div>
              <p>{copy.companiesBody}</p>
            </div>

            <div className="company-grid">
              {companies.map((company, index) => (
                <motion.button
                  type="button"
                  className="company-card"
                  style={{ "--company-accent": company.accent } as CSSProperties}
                  key={company.id}
                  onClick={(event) => openCompany(company, event.currentTarget)}
                  aria-haspopup="dialog"
                  aria-label={`${copy.explore}: ${company.legalName[locale]}`}
                  whileHover={reducedMotion ? undefined : { y: -5 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                  transition={{ type: "spring", bounce: 0, duration: 0.36 }}
                >
                  <span className="company-image">
                    <img src={company.cover} alt={company.imageAlt[locale]} loading={index < 2 ? "eager" : "lazy"} />
                    <span className="company-image-shade" />
                    <span className={`company-logo company-logo-${company.logoTone}`}>
                      <img src={company.logo} alt={`${company.legalName[locale]} logo`} loading="lazy" />
                    </span>
                    <span className="company-index">{company.index}</span>
                  </span>
                  <span className="company-card-body">
                    <span className="company-stage">{company.stage[locale]}</span>
                    <strong>{company.legalName[locale]}</strong>
                    <span>{company.summary[locale]}</span>
                    <span className="company-card-footer"><span>{company.descriptor[locale]}</span>{arrow}</span>
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </section>

        <section className="about-section section-wrap" id="about">
          <div className="about-copy">
            <p className="eyebrow"><span />{copy.aboutEyebrow}</p>
            <h2>{copy.aboutTitle}</h2>
            <p>{copy.aboutBody}</p>
          </div>
          <div className="values-grid">
            {copy.values.map((value, index) => (
              <article key={value.title}>
                <span>{index === 0 ? <Sparkles size={20} /> : index === 1 ? <MessageCircle size={20} /> : <ShieldCheck size={20} />}</span>
                <h3>{value.title}</h3>
                <p>{value.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="request-section" id="request">
          <div className="section-wrap request-layout">
            <div className="request-intro">
              <p className="eyebrow"><span />{copy.requestEyebrow}</p>
              <h2>{copy.requestTitle}</h2>
              <p>{copy.requestBody}</p>
              <div className="request-number" dir="ltr">
                <MessageCircle size={20} aria-hidden="true" />
                <span><small>{copy.whatsappLabel}</small>+964 770 006 7663</span>
              </div>
              <p className="privacy-note"><ShieldCheck size={15} aria-hidden="true" />{copy.privacy}</p>
            </div>

            <form className="request-form" onSubmit={submitRequest} noValidate>
              <fieldset>
                <legend>{copy.stepNeed}</legend>
                <label htmlFor="need">{copy.chooseNeed}</label>
                <select
                  ref={needSelectRef}
                  id="need"
                  value={draft.needId}
                  onChange={(event) => chooseNeed(event.target.value)}
                  required
                  aria-invalid={Boolean(formError && !draft.needId)}
                  aria-describedby={formError ? "request-error" : undefined}
                >
                  <option value="" disabled>{copy.chooseNeed}</option>
                  {requestNeeds.map((need) => <option value={need.id} key={need.id}>{need.label[locale]}</option>)}
                </select>
              </fieldset>

              <div className="form-pair">
                <fieldset>
                  <legend>{copy.stepCompany}</legend>
                  <label htmlFor="company">{copy.chooseCompany}</label>
                  <select id="company" value={draft.companyId} onChange={(event) => chooseCompany(event.target.value as RequestDraft["companyId"])}>
                    <option value="" disabled>{copy.chooseCompany}</option>
                    <option value="unsure">{copy.unsureCompany}</option>
                    {companies.map((company) => <option value={company.id} key={company.id}>{company.legalName[locale]}</option>)}
                  </select>
                </fieldset>
                <fieldset>
                  <legend>{copy.stepService}</legend>
                  <label htmlFor="service">{copy.chooseService}</label>
                  <select
                    id="service"
                    value={draft.service}
                    onChange={(event) => setDraft((current) => ({ ...current, service: event.target.value }))}
                    disabled={!selectedCompany}
                  >
                    <option value="">{selectedCompany ? copy.chooseService : copy.unsureCompany}</option>
                    {serviceOptions.map((service) => <option value={service} key={service}>{service}</option>)}
                  </select>
                </fieldset>
              </div>

              <fieldset>
                <legend>{copy.stepDetails}</legend>
                <div className="form-pair">
                  <label>{copy.name}<input ref={nameInputRef} value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} placeholder={copy.namePlaceholder} autoComplete="name" required aria-invalid={Boolean(formError && !draft.name.trim())} aria-describedby={formError ? "request-error" : undefined} /></label>
                  <label>{copy.city}<input ref={cityInputRef} value={draft.city} onChange={(event) => setDraft((current) => ({ ...current, city: event.target.value }))} placeholder={copy.cityPlaceholder} autoComplete="address-level2" required aria-invalid={Boolean(formError && !draft.city.trim())} aria-describedby={formError ? "request-error" : undefined} /></label>
                </div>
                <label>{copy.details}<textarea ref={detailsInputRef} value={draft.details} onChange={(event) => setDraft((current) => ({ ...current, details: event.target.value }))} placeholder={copy.detailsPlaceholder} rows={4} required aria-invalid={Boolean(formError && !draft.details.trim())} aria-describedby={formError ? "request-error" : undefined} /></label>
                <label>{copy.contactTime}<input value={draft.contactTime} onChange={(event) => setDraft((current) => ({ ...current, contactTime: event.target.value }))} placeholder={copy.contactPlaceholder} /></label>
              </fieldset>

              {formError && <p className="form-error" id="request-error" role="alert">{formError}</p>}
              <div className="form-actions">
                <button className="whatsapp-button" type="submit"><MessageCircle size={19} aria-hidden="true" />{copy.prepareWhatsApp}</button>
                <button className="copy-button" type="button" onClick={copyRequest} aria-live="polite">{copied ? <Check size={18} aria-hidden="true" /> : <Clipboard size={18} aria-hidden="true" />}{copied ? copy.copied : copy.copyMessage}</button>
              </div>
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="section-wrap footer-main">
          <div className="footer-brand"><img className="brand-lockup-image" src="/brand/alriam-lockup-dark.webp" alt={isArabic ? "مجموعة الريام" : "Al Riam Group"} /><small>{copy.footerLine}</small></div>
          <a className="footer-whatsapp" href="#request"><MessageCircle size={18} aria-hidden="true" />+964 770 006 7663</a>
        </div>
        <div className="section-wrap footer-bottom"><span>© {new Date().getFullYear()} {copy.allRights}</span><span>{copy.promise}</span></div>
      </footer>

      <a className="mobile-request" href="#request"><MessageCircle size={18} aria-hidden="true" />{copy.nav.request}</a>

      <AnimatePresence>
        {activeCompany && (
          <motion.div
            className="details-overlay"
            role="presentation"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveCompany(null); }}
          >
            <motion.section
              ref={detailsSheetRef}
              className="details-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby="company-dialog-title"
              initial={reducedMotion ? { opacity: 0 } : isMobile ? { y: "100%" } : { x: isArabic ? "100%" : "-100%" }}
              animate={reducedMotion ? { opacity: 1 } : { x: 0, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : isMobile ? { y: "100%" } : { x: isArabic ? "100%" : "-100%" }}
              transition={{ type: "spring", bounce: isMobile ? 0.12 : 0, duration: isMobile ? 0.42 : 0.38 }}
              drag={isMobile && !reducedMotion ? "y" : false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.25 }}
              onDragEnd={(_, info) => { if (info.offset.y > 110 || info.velocity.y > 650) setActiveCompany(null); }}
            >
              <div className="sheet-handle" aria-hidden="true" />
              <button ref={closeButtonRef} className="sheet-close" type="button" onClick={() => setActiveCompany(null)} aria-label={copy.close}><X size={20} /></button>
              <div className="sheet-hero" style={{ "--company-accent": activeCompany.accent } as CSSProperties}>
                <img className="sheet-cover" src={activeCompany.cover} alt={activeCompany.imageAlt[locale]} />
                <div className="sheet-cover-shade" />
                <span className={`sheet-logo company-logo-${activeCompany.logoTone}`}><img src={activeCompany.logo} alt={`${activeCompany.legalName[locale]} logo`} /></span>
                <span className="sheet-index">{activeCompany.index}</span>
              </div>
              <div className="sheet-content">
                <p className="company-stage">{activeCompany.stage[locale]}</p>
                <h2 id="company-dialog-title">{activeCompany.legalName[locale]}</h2>
                <p className="sheet-summary">{activeCompany.summary[locale]}</p>
                <h3>{copy.services}</h3>
                <ul>{activeCompany.services[locale].map((service) => <li key={service}><Check size={16} aria-hidden="true" />{service}</li>)}</ul>
                <button className="sheet-request" type="button" onClick={() => prefillCompanyRequest(activeCompany.id)}><MessageCircle size={18} />{copy.requestCompany}</button>
                <div className="sheet-links">
                  {activeCompany.socials.length > 0 && (
                    <div><span>{copy.officialAccounts}</span><nav aria-label={copy.officialAccounts}>{activeCompany.socials.map((social) => <a href={social.url} target="_blank" rel="noreferrer" key={`${activeCompany.id}-${social.platform}`} aria-label={`${activeCompany.name[locale]} ${social.platform}`}><SocialIcon platform={social.platform} /></a>)}</nav></div>
                  )}
                  <a className="source-link" href={activeCompany.source} target="_blank" rel="noreferrer">{copy.source}<ArrowUpRight size={16} aria-hidden="true" /></a>
                </div>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
