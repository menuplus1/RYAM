"use client";

import {
  AnimatePresence,
  MotionConfig,
  motion,
  useDragControls,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AtSign,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Home,
  Info,
  Languages,
  MessageCircle,
  Music2,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Waypoints,
  X,
} from "lucide-react";
import { type CSSProperties, type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  addCompanyToDraft,
  buildLeadPayload,
  buildWhatsAppMessage,
  companies,
  type CompanyId,
  type CompanyProfile,
  journey,
  type Locale,
  requestNeeds,
  type RequestDraft,
  toggleCompany,
  toggleCompanyService,
  toggleNeed,
  ui,
} from "./site-data";

const easePremium = [0.22, 1, 0.36, 1] as const;
const motionTokens = {
  reveal: { duration: 0.66, ease: easePremium },
  panel: { type: "spring" as const, stiffness: 360, damping: 40, mass: 0.9 },
  micro: { type: "spring" as const, stiffness: 500, damping: 38, mass: 0.45 },
};

const initialDraft: RequestDraft = {
  needIds: [],
  companyIds: [],
  services: {},
  name: "",
  city: "",
  details: "",
  contactTime: "",
};

const companyTotal = String(companies.length).padStart(2, "0");
const stepNumber = (step: number) => String(step + 1).padStart(2, "0");

type RequestFocusTarget = "heading" | "need" | "company" | "service";

type SavedLead = {
  reference: string;
  whatsappUrl: string;
  message: string;
};

const privacyVersion = "2026-08-19";

function BrandMark({ large = false, onLight = false }: { large?: boolean; onLight?: boolean }) {
  return (
    <img
      className={`brand-mark-image${large ? " brand-mark-large" : ""}`}
      src={onLight ? "/brand/alriam-mark.webp?v=2" : "/brand/alriam-mark-dark.webp?v=2"}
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

/** Real work beats a stock cover whenever the company has sent photos. */
function showcaseImage(company: CompanyProfile): string {
  return company.gallery?.[0] ?? company.cover;
}

/** The three hero panes: companies with real work first, in site order. */
const heroCompanies = [
  ...companies.filter((company) => company.gallery?.length),
  ...companies.filter((company) => !company.gallery?.length),
].slice(0, 3);

export default function AlRiamSite({ locale }: { locale: Locale }) {
  const copy = ui[locale];
  const isArabic = locale === "ar";
  const reducedMotion = useReducedMotion();
  const [activeCompany, setActiveCompany] = useState<CompanyProfile | null>(null);
  const [draft, setDraft] = useState<RequestDraft>(initialDraft);
  const [formStep, setFormStep] = useState(0);
  const [formError, setFormError] = useState("");
  const [copied, setCopied] = useState(false);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedLead, setSavedLead] = useState<SavedLead | null>(null);
  const [savedSignature, setSavedSignature] = useState("");
  const [railPaused, setRailPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("top");

  const sheetDragControls = useDragControls();
  const pageContentRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const detailsSheetRef = useRef<HTMLElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const journeyRef = useRef<HTMLElement>(null);
  const requestStepHeadingRef = useRef<HTMLHeadingElement>(null);
  const pendingRequestFocusRef = useRef<RequestFocusTarget | null>(null);
  const firstNeedRef = useRef<HTMLButtonElement>(null);
  const firstCompanyRef = useRef<HTMLButtonElement>(null);
  const firstServiceRef = useRef<HTMLButtonElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const cityInputRef = useRef<HTMLInputElement>(null);
  const detailsInputRef = useRef<HTMLTextAreaElement>(null);

  const submissionSignature = useMemo(
    () => JSON.stringify({ locale, ...draft, consent, privacyVersion }),
    [consent, draft, locale],
  );

  const { scrollY, scrollYProgress } = useScroll();
  const smoothPageProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.35 });
  const heroCopyY = useTransform(scrollY, [0, 760], [0, -26]);
  const heroVisualY = useTransform(scrollY, [0, 760], [0, -44]);
  const { scrollYProgress: journeyScrollProgress } = useScroll({
    target: journeyRef,
    offset: ["start 78%", "end 38%"],
  });
  const smoothJourneyProgress = useSpring(journeyScrollProgress, { stiffness: 105, damping: 28, mass: 0.45 });

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 72;
    setIsScrolled((current) => (current === next ? current : next));
  });

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const sections = ["top", "journey", "companies", "about", "request"]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: "-28% 0px -58%", threshold: [0, .08, .2, .45] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    let baseline = Math.max(window.innerHeight, viewport.height);
    let orientationTimer = 0;
    const updateKeyboardState = () => {
      if (window.innerWidth > 767) {
        setIsKeyboardOpen(false);
        baseline = Math.max(window.innerHeight, viewport.height);
        return;
      }
      const keyboardOffset = baseline - viewport.height;
      const keyboardVisible = keyboardOffset > Math.max(140, baseline * .18);
      setIsKeyboardOpen(keyboardVisible);
      if (!keyboardVisible) baseline = Math.max(baseline, window.innerHeight, viewport.height);
    };
    const resetBaseline = () => {
      window.clearTimeout(orientationTimer);
      orientationTimer = window.setTimeout(() => {
        baseline = Math.max(window.innerHeight, viewport.height);
        updateKeyboardState();
      }, 180);
    };

    updateKeyboardState();
    viewport.addEventListener("resize", updateKeyboardState);
    window.addEventListener("orientationchange", resetBaseline);
    return () => {
      window.clearTimeout(orientationTimer);
      viewport.removeEventListener("resize", updateKeyboardState);
      window.removeEventListener("orientationchange", resetBaseline);
    };
  }, []);

  useEffect(() => {
    if (!activeCompany) return;
    const previousOverflow = document.body.style.overflow;
    const pageContent = pageContentRef.current;
    document.body.style.overflow = "hidden";
    pageContent?.setAttribute("inert", "");
    pageContent?.setAttribute("aria-hidden", "true");
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveCompany(null);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        detailsSheetRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.getClientRects().length > 0);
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
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      pageContent?.removeAttribute("inert");
      pageContent?.removeAttribute("aria-hidden");
      window.removeEventListener("keydown", onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [activeCompany]);

  const selectedCompanies = useMemo(
    () => companies.filter((company) => draft.companyIds.includes(company.id)),
    [draft.companyIds],
  );
  const isUnsureOnly = draft.companyIds.includes("unsure");
  const suggestedCompanies = useMemo(() => {
    const ids = draft.needIds
      .map((needId) => requestNeeds.find((item) => item.id === needId)?.companyId)
      .filter((id): id is CompanyId => Boolean(id) && id !== "unsure");
    return [...new Set(ids)].map(companyById);
  }, [draft.needIds]);
  const stepLabels = [copy.stepNeed, copy.stepCompany, copy.stepService, copy.stepDetails];

  const focusRequestTarget = (target: RequestFocusTarget) => {
    const targetElement = target === "heading"
      ? requestStepHeadingRef.current
      : target === "need"
        ? firstNeedRef.current
        : target === "company"
          ? firstCompanyRef.current
          : firstServiceRef.current;
    targetElement?.focus({ preventScroll: true });
  };

  const goToRequestStep = (nextStep: number, focusTarget: RequestFocusTarget = "heading") => {
    const safeStep = Math.max(0, Math.min(nextStep, 3));
    pendingRequestFocusRef.current = focusTarget;
    if (safeStep === formStep) {
      window.requestAnimationFrame(() => {
        focusRequestTarget(focusTarget);
        pendingRequestFocusRef.current = null;
      });
      return;
    }
    setFormStep(safeStep);
  };

  const handleRequestStepExitComplete = () => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      const target = pendingRequestFocusRef.current;
      const heading = requestStepHeadingRef.current;
      if (!target || !heading || heading.textContent !== stepLabels[formStep]) return;
      focusRequestTarget(target);
      pendingRequestFocusRef.current = null;
    }));
  };

  const switchLanguage = () => {
    const target = isArabic ? "/en" : "/";
    window.location.assign(`${target}${window.location.hash}`);
  };

  const openCompany = (company: CompanyProfile, trigger: HTMLElement) => {
    lastTriggerRef.current = trigger;
    setActiveCompany(company);
  };

  const scrollToRequest = () => {
    window.setTimeout(
      () => document.querySelector("#request")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" }),
      80,
    );
  };

  const prefillCompanyRequest = (companyId: CompanyId) => {
    setDraft((current) => addCompanyToDraft(current, companyId));
    goToRequestStep(2);
    setFormError("");
    lastTriggerRef.current = null;
    setActiveCompany(null);
    scrollToRequest();
  };

  const chooseNeed = (needId: string) => {
    setDraft((current) => toggleNeed(current, needId));
    setFormError("");
  };

  const chooseCompany = (companyId: CompanyId | "unsure") => {
    setDraft((current) => toggleCompany(current, companyId));
    setFormError("");
  };

  const toggleService = (companyId: CompanyId, service: string) => {
    setDraft((current) => toggleCompanyService(current, companyId, service));
    setFormError("");
  };

  const missingServices = selectedCompanies.some((company) => !(draft.services[company.id]?.length));

  const advanceRequest = () => {
    if (formStep === 0 && !draft.needIds.length) {
      setFormError(copy.chooseNeed);
      firstNeedRef.current?.focus();
      return;
    }
    if (formStep === 1 && !draft.companyIds.length) {
      setFormError(copy.chooseCompany);
      firstCompanyRef.current?.focus();
      return;
    }
    if (formStep === 2 && missingServices) {
      setFormError(copy.chooseService);
      firstServiceRef.current?.focus();
      return;
    }
    setFormError("");
    goToRequestStep(formStep + 1);
  };

  const retreatRequest = () => {
    setFormError("");
    goToRequestStep(formStep - 1);
  };

  const isDraftValid = Boolean(
    draft.needIds.length
      && draft.companyIds.length
      && !missingServices
      && draft.name.trim()
      && draft.city.trim()
      && draft.details.trim()
      && consent,
  );

  const validateDraft = () => {
    if (isDraftValid) {
      setFormError("");
      return true;
    }

    if (!draft.needIds.length) {
      goToRequestStep(0, "need");
      setFormError(copy.chooseNeed);
      return false;
    }
    if (!draft.companyIds.length) {
      goToRequestStep(1, "company");
      setFormError(copy.chooseCompany);
      return false;
    }
    if (missingServices) {
      goToRequestStep(2, "service");
      setFormError(copy.chooseService);
      return false;
    }

    if (!draft.name.trim() || !draft.city.trim() || !draft.details.trim()) {
      setFormError(copy.required);
      const invalidTarget = !draft.name.trim()
        ? nameInputRef.current
        : !draft.city.trim()
          ? cityInputRef.current
          : detailsInputRef.current;
      window.requestAnimationFrame(() => invalidTarget?.focus());
      return false;
    }

    if (!consent) {
      setFormError(isArabic
        ? "يلزم الموافقة على حفظ بيانات الطلب قبل المتابعة إلى واتساب."
        : "Please consent to saving this request before continuing to WhatsApp.");
      return false;
    }

    setFormError(copy.required);
    const invalidTarget = !draft.name.trim()
      ? nameInputRef.current
      : !draft.city.trim()
        ? cityInputRef.current
        : detailsInputRef.current;
    window.requestAnimationFrame(() => invalidTarget?.focus());
    return false;
  };

  const submitRequest = async (event: FormEvent) => {
    event.preventDefault();
    if (formStep < 3) {
      advanceRequest();
      return;
    }
    if (!validateDraft()) return;

    if (savedLead && savedSignature === submissionSignature) {
      window.location.assign(savedLead.whatsappUrl);
      return;
    }

    const payload = buildLeadPayload(locale, draft);

    setSubmitting(true);
    setFormError("");
    try {
      const response = await fetch("/api/public/leads", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          locale,
          needSlug: payload.needSlug,
          companySlug: payload.companySlug,
          service: payload.service,
          name: draft.name,
          city: draft.city,
          details: payload.details,
          contactTime: draft.contactTime,
          consent: true,
          privacyVersion,
          website: "",
        }),
      });
      const body = await response.json().catch(() => null) as (SavedLead & { message?: string }) | { message?: string } | null;
      if (!response.ok || !body || !("reference" in body) || !("whatsappUrl" in body)) {
        throw new Error(body?.message || (isArabic
          ? "تعذر حفظ الطلب الآن. لم يُفتح واتساب ولم تُرسل بياناتك؛ حاول مجددًا أو انسخ الرسالة."
          : "We could not save the request. WhatsApp was not opened and nothing was sent; retry or copy the message."));
      }

      const result = body as SavedLead;
      setSavedLead(result);
      setSavedSignature(submissionSignature);
      window.location.assign(result.whatsappUrl);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : (isArabic
        ? "تعذر حفظ الطلب. حاول مجددًا أو انسخ الرسالة."
        : "The request could not be saved. Retry or copy the message."));
    } finally {
      setSubmitting(false);
    }
  };

  const copyRequest = async () => {
    if (!validateDraft()) return;
    const message = savedLead && savedSignature === submissionSignature
      ? savedLead.message
      : buildWhatsAppMessage(locale, draft);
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

  const arrow = isArabic
    ? <ArrowLeft size={18} aria-hidden="true" />
    : <ArrowRight size={18} aria-hidden="true" />;
  const nextArrow = isArabic
    ? <ChevronLeft size={18} aria-hidden="true" />
    : <ChevronRight size={18} aria-hidden="true" />;
  const backArrow = isArabic
    ? <ChevronRight size={18} aria-hidden="true" />
    : <ChevronLeft size={18} aria-hidden="true" />;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`site-shell locale-${locale}`} dir={isArabic ? "rtl" : "ltr"} lang={locale}>
        <div ref={pageContentRef} className="page-content">
        <motion.div
          className="page-progress"
          style={{
            scaleX: reducedMotion ? 1 : smoothPageProgress,
            transformOrigin: isArabic ? "right center" : "left center",
          }}
          aria-hidden="true"
        />
        <a className="skip-link" href="#content">{isArabic ? "تخطَّ إلى المحتوى" : "Skip to content"}</a>

        <motion.header
          className={`site-header${isScrolled ? " header-scrolled" : ""}`}
          initial={reducedMotion ? false : { opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .48, ease: easePremium }}
        >
          <a className="brand-lockup" href="#top" aria-label={isArabic ? "مجموعة الريام — الرئيسية" : "Al Riam Group — home"}>
            <img className="brand-lockup-mark" src="/brand/alriam-mark-dark.webp?v=2" alt="" aria-hidden="true" />
            <span className="brand-lockup-text">
              <strong>{isArabic ? "مجموعة الريام" : "AL RIAM GROUP"}</strong>
              <small>{isArabic ? "AL RIAM GROUP" : "مجموعة الريام"}</small>
            </span>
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
            <a className="header-cta" href="#request"><span>{copy.nav.request}</span>{arrow}</a>
          </div>
        </motion.header>

        <main id="content" tabIndex={-1}>
          <section className="hero section-wrap" id="top">
            <motion.div className="hero-copy" style={reducedMotion || isMobile ? undefined : { y: heroCopyY }}>
              <motion.p className="eyebrow" initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...motionTokens.reveal, delay: .08 }}>
                <span />{copy.heroEyebrow}
              </motion.p>
              <h1>
                <span className="hero-line-mask"><motion.span initial={reducedMotion ? false : { y: "110%" }} animate={{ y: "0%" }} transition={{ ...motionTokens.reveal, delay: .12 }}>{copy.heroTitleA}</motion.span></span>
                <span className="hero-line-mask accent-line"><motion.span initial={reducedMotion ? false : { y: "110%" }} animate={{ y: "0%" }} transition={{ ...motionTokens.reveal, delay: .2 }}>{copy.heroTitleB}</motion.span></span>
              </h1>
              <motion.p className="hero-lede" initial={reducedMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...motionTokens.reveal, delay: .28 }}>{copy.heroBody}</motion.p>
              <motion.div className="hero-actions" initial={reducedMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...motionTokens.reveal, delay: .34 }}>
                <a className="primary-button" href="#request"><span>{copy.primaryCta}</span>{arrow}</a>
                <a className="text-link" href="#companies">{copy.secondaryCta}<ArrowDown size={17} aria-hidden="true" /></a>
              </motion.div>
              <motion.div className="hero-proof" initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .7, delay: .42 }}>
                <span><strong>{isArabic ? "شركات متخصصة" : "Specialist companies"}</strong></span>
                <span><strong>{isArabic ? "مراحل مترابطة" : "Connected stages"}</strong></span>
                <span><strong>{isArabic ? "نقطة تواصل واحدة" : "One point of contact"}</strong></span>
              </motion.div>
            </motion.div>

            <motion.div className="hero-art hero-gallery" style={reducedMotion || isMobile ? undefined : { y: heroVisualY }} aria-label={isArabic ? "نماذج من خبرات شركات مجموعة الريام" : "A selection of Al Riam Group expertise"}>
              <div className="hero-gallery-frame">
                <motion.figure className="hero-shot hero-shot-a" initial={reducedMotion ? false : { clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} transition={{ duration: .78, delay: .12, ease: easePremium }}>
                  <img src={showcaseImage(heroCompanies[0])} alt="" aria-hidden="true" />
                  <figcaption>{heroCompanies[0].name[locale]}<small>{heroCompanies[0].descriptor[locale]}</small></figcaption>
                </motion.figure>
                <motion.figure className="hero-shot hero-shot-b" initial={reducedMotion ? false : { clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} transition={{ duration: .72, delay: .22, ease: easePremium }}>
                  <img src={showcaseImage(heroCompanies[1])} alt="" aria-hidden="true" />
                  <figcaption>{heroCompanies[1].name[locale]}<small>{heroCompanies[1].descriptor[locale]}</small></figcaption>
                </motion.figure>
                <motion.figure className="hero-shot hero-shot-c" initial={reducedMotion ? false : { clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={{ duration: .72, delay: .3, ease: easePremium }}>
                  <img src={showcaseImage(heroCompanies[2])} alt="" aria-hidden="true" />
                  <figcaption>{heroCompanies[2].name[locale]}<small>{heroCompanies[2].descriptor[locale]}</small></figcaption>
                </motion.figure>
                <motion.div className="hero-gallery-seal" initial={reducedMotion ? false : { opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...motionTokens.panel, delay: .4 }}><BrandMark /><span>{copy.promise}</span></motion.div>
                <div className="hero-gallery-count"><strong>{isArabic ? "منظومة" : "One system"}</strong><small>{isArabic ? "خبرات مترابطة" : "Connected disciplines"}</small></div>
              </div>
            </motion.div>

            <a className="hero-scroll" href="#statement" aria-label={isArabic ? "تابع لاكتشاف المجموعة" : "Continue to discover the group"}><span />{isArabic ? "تابع الرحلة" : "Continue"}</a>
          </section>

          <section className={`expertise-rail${railPaused ? " rail-paused" : ""}`} aria-label={isArabic ? "شركات مجموعة الريام" : "Al Riam Group companies"}>
            <button
              className="rail-control"
              type="button"
              aria-pressed={railPaused}
              onClick={() => setRailPaused((current) => !current)}
            >
              {railPaused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
              <span>{railPaused ? (isArabic ? "تشغيل الحركة" : "Play motion") : (isArabic ? "إيقاف الحركة" : "Pause motion")}</span>
            </button>
            <div className="rail-track">
              {[0, 1].map((group) => (
                <div className="rail-group" aria-hidden={group === 1} key={group}>
                  {companies.map((company) => (
                    <button
                      className="rail-card"
                      type="button"
                      tabIndex={group === 1 ? -1 : undefined}
                      aria-haspopup="dialog"
                      onClick={(event) => openCompany(company, event.currentTarget)}
                      key={`${group}-${company.id}`}
                    >
                      <span className={`rail-logo company-logo-${company.logoTone}`}><img src={company.logo} alt="" aria-hidden="true" loading="lazy" /></span>
                      <span className="rail-card-text">
                        <strong>{company.legalName[locale]}</strong>
                        <small>{company.descriptor[locale]}</small>
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section className="institutional-intro section-wrap" id="statement">
            <motion.div className="intro-statement" initial={reducedMotion ? false : { opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .35 }} transition={motionTokens.reveal}>
              <p className="section-index">01 — {isArabic ? "منظومة الريام" : "The Al Riam ecosystem"}</p>
              <h2>{isArabic ? "تخصصات مختلفة تعمل كمنظومة واحدة، من أول قرار إلى آخر تفصيل." : "Different disciplines working as one system—from the first decision to the final detail."}</h2>
            </motion.div>
            <div className="intro-facts">
              {[
                [isArabic ? "شركات" : "Companies", isArabic ? "متخصصة في مجالها" : "Specialists in every field"],
                [isArabic ? "مراحل" : "Stages", isArabic ? "بتسلسل مترابط" : "One connected sequence"],
                [isArabic ? "واحد" : "One", isArabic ? "مسار طلب واضح" : "Clear request journey"],
              ].map(([number, label], index) => (
                <motion.div key={label} initial={reducedMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...motionTokens.reveal, delay: index * .07 }}>
                  <strong>{number}</strong><span>{label}</span>
                </motion.div>
              ))}
            </div>
          </section>

          <section className="journey-section" id="journey" ref={journeyRef}>
            <div className="section-wrap">
              <div className="section-heading split-heading">
                <div><p className="eyebrow"><span />{copy.journeyEyebrow}</p><h2>{copy.journeyTitle}</h2></div>
                <p>{copy.journeyBody}</p>
              </div>
              <div className="journey-track" tabIndex={isMobile ? undefined : 0} role={isMobile ? undefined : "region"} aria-label={isMobile ? undefined : (isArabic ? "مراحل رحلة المشروع — اسحب أفقياً للاستكشاف" : "Project journey stages — scroll horizontally to explore")}>
                <div className="journey-line" aria-hidden="true"><motion.span style={isMobile ? { scaleY: reducedMotion ? 1 : smoothJourneyProgress, transformOrigin: "center top" } : { scaleX: reducedMotion ? 1 : smoothJourneyProgress, transformOrigin: isArabic ? "right center" : "left center" }} /></div>
                {journey.map((step, index) => (
                  <motion.article className="journey-step" key={step.number} initial={reducedMotion ? false : { opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .55 }} transition={{ ...motionTokens.reveal, delay: index * .055 }}>
                    <div className="journey-node"><span>{step.number}</span></div>
                    <p className="journey-companies">{step.companyIds.map((id) => companyById(id).name[locale]).join(" · ")}</p>
                    <h3>{step.title[locale]}</h3>
                    <p>{step.detail[locale]}</p>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          <section className="companies-section" id="companies">
            <div className="section-wrap">
              <div className="section-heading split-heading companies-heading">
                <div><p className="eyebrow"><span />{copy.companiesEyebrow}</p><h2>{copy.companiesTitle}</h2></div>
                <p>{copy.companiesBody}</p>
              </div>

              <div className="company-chapters">
                {companies.map((company, index) => (
                  <motion.article
                    className={`company-chapter${index % 2 ? " is-reversed" : ""}`}
                    style={{ "--company-accent": company.accent } as CSSProperties}
                    key={company.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 34 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: .16 }}
                    transition={motionTokens.reveal}
                  >
                    <motion.div className="chapter-media" whileHover={reducedMotion ? undefined : { y: -5 }} transition={motionTokens.micro}>
                      <img src={showcaseImage(company)} alt={company.imageAlt[locale]} loading={index < 2 ? "eager" : "lazy"} />
                      <span className="chapter-media-overlay" />
                      <span className={`chapter-logo company-logo-${company.logoTone}`}><img src={company.logo} alt={`${company.legalName[locale]} logo`} loading="lazy" /></span>
                      <span className="chapter-stage">{company.stage[locale]}</span>
                    </motion.div>
                    {company.gallery && company.gallery.length > 1 && (
                      <div className="chapter-thumbs">
                        {company.gallery.slice(1, 4).map((src) => (
                          <button
                            type="button"
                            key={src}
                            aria-label={`${company.legalName[locale]} — ${copy.workGallery}`}
                            onClick={(event) => openCompany(company, event.currentTarget)}
                          >
                            <img src={src} alt="" aria-hidden="true" loading="lazy" />
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="chapter-copy">
                      <p className="chapter-index"><span>{stepNumber(index)}</span> / {companyTotal}</p>
                      <p className="chapter-descriptor">{company.descriptor[locale]}</p>
                      <h3>{company.legalName[locale]}</h3>
                      <p className="chapter-summary">{company.summary[locale]}</p>
                      <ul>{company.services[locale].slice(0, 3).map((service) => <li key={service}><span />{service}</li>)}</ul>
                      <div className="chapter-actions">
                        <motion.button type="button" className="chapter-primary" onClick={(event) => openCompany(company, event.currentTarget)} aria-haspopup="dialog" whileTap={reducedMotion ? undefined : { scale: .985 }} transition={motionTokens.micro}>{copy.explore}{arrow}</motion.button>
                        <button type="button" className="chapter-request" onClick={() => prefillCompanyRequest(company.id)}>{copy.requestCompany}</button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          <section className="about-section" id="about">
            <div className="section-wrap about-layout">
              <motion.div className="about-copy" initial={reducedMotion ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .35 }} transition={motionTokens.reveal}>
                <p className="eyebrow"><span />{copy.aboutEyebrow}</p>
                <h2>{copy.aboutTitle}</h2>
                <p>{copy.aboutBody}</p>
              </motion.div>
              <div className="about-signature" aria-hidden="true"><BrandMark large /><small>{copy.promise}</small></div>
              <div className="values-grid">
                {copy.values.map((value, index) => (
                  <motion.article key={value.title} initial={reducedMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ ...motionTokens.reveal, delay: index * .07 }}>
                    <span>{index === 0 ? <Sparkles size={19} aria-hidden="true" /> : index === 1 ? <MessageCircle size={19} aria-hidden="true" /> : <ShieldCheck size={19} aria-hidden="true" />}</span>
                    <div><h3>{value.title}</h3><p>{value.body}</p></div>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          <section className="request-section" id="request">
            <div className="section-wrap request-layout">
              <div className="request-intro">
                <p className="eyebrow"><span />{copy.requestEyebrow}</p>
                <h2>{copy.requestTitle}</h2>
                <p>{copy.requestBody}</p>
                <div className="request-number" dir="ltr"><MessageCircle size={20} aria-hidden="true" /><span><small>{copy.whatsappLabel}</small>+964 770 006 7663</span></div>
                <p className="privacy-note"><ShieldCheck size={15} aria-hidden="true" />{copy.privacy}</p>
              </div>

              <form className="request-form" onSubmit={submitRequest} noValidate aria-busy={submitting}>
                <ol className="request-progress" aria-label={isArabic ? "تقدم طلب الخدمة" : "Service request progress"}>
                  {stepLabels.map((label, index) => <li aria-current={index === formStep ? "step" : undefined} className={index === formStep ? "is-current" : index < formStep ? "is-complete" : ""} key={label}><i>{index < formStep ? <Check size={13} aria-hidden="true" /> : index + 1}</i><em>{label}</em></li>)}
                </ol>

                <AnimatePresence mode="wait" initial={false} onExitComplete={handleRequestStepExitComplete}>
                  <motion.div key={formStep} className="request-step-panel" initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }} transition={{ duration: reducedMotion ? .01 : .28, ease: easePremium }}>
                    <div className="request-step-heading"><span>{stepNumber(formStep)}</span><div><p>{isArabic ? "طلب خدمة منظّم" : "Structured service request"}</p><h3 ref={requestStepHeadingRef} tabIndex={-1}>{stepLabels[formStep]}</h3></div></div>

                    {formStep === 0 && (
                      <fieldset><legend className="sr-only">{copy.chooseNeed}</legend><div className="choice-grid need-choice-grid">
                        {requestNeeds.map((need, index) => <button ref={index === 0 ? firstNeedRef : undefined} type="button" className={draft.needIds.includes(need.id) ? "is-selected" : ""} aria-pressed={draft.needIds.includes(need.id)} onClick={() => chooseNeed(need.id)} key={need.id}><span>{stepNumber(index)}</span><strong>{need.label[locale]}</strong><Check size={17} aria-hidden="true" /></button>)}
                      </div></fieldset>
                    )}

                    {formStep === 1 && (
                      <fieldset><legend className="sr-only">{copy.chooseCompany}</legend>
                        {suggestedCompanies.length > 0 && <div className="suggested-company"><span>{copy.suggested}</span>{suggestedCompanies.map((company) => <div key={company.id}><img src={company.logo} alt="" aria-hidden="true" /><strong>{company.legalName[locale]}</strong><small>{company.descriptor[locale]}</small></div>)}</div>}
                        <div className="company-choice-grid">
                          <button ref={firstCompanyRef} type="button" className={isUnsureOnly ? "is-selected" : ""} aria-pressed={isUnsureOnly} onClick={() => chooseCompany("unsure")}><span><BrandMark /></span><strong>{copy.unsureCompany}</strong><Check size={16} aria-hidden="true" /></button>
                          {companies.map((company) => <button type="button" className={draft.companyIds.includes(company.id) ? "is-selected" : ""} aria-pressed={draft.companyIds.includes(company.id)} onClick={() => chooseCompany(company.id)} key={company.id}><span><img src={company.logo} alt="" aria-hidden="true" /></span><strong>{company.name[locale]}</strong><Check size={16} aria-hidden="true" /></button>)}
                        </div>
                      </fieldset>
                    )}

                    {formStep === 2 && (
                      <fieldset><legend className="sr-only">{copy.chooseService}</legend>
                        {selectedCompanies.length ? selectedCompanies.map((company, companyIndex) => (
                          <div className="service-company-group" key={company.id}>
                            <div className="service-company-line"><span><img src={company.logo} alt="" aria-hidden="true" /></span><strong>{company.legalName[locale]}</strong></div>
                            <div className="service-choice-grid">{company.services[locale].map((service, index) => {
                              const picked = draft.services[company.id]?.includes(service) ?? false;
                              return <button ref={companyIndex === 0 && index === 0 ? firstServiceRef : undefined} type="button" className={picked ? "is-selected" : ""} aria-pressed={picked} onClick={() => toggleService(company.id, service)} key={service}><span>{stepNumber(index)}</span><strong>{service}</strong><Check size={16} aria-hidden="true" /></button>;
                            })}</div>
                          </div>
                        )) : <div className="routing-note"><BrandMark large onLight /><h4>{copy.unsureCompany}</h4><p>{copy.routingNote}</p></div>}
                      </fieldset>
                    )}

                    {formStep === 3 && (
                      <fieldset className="details-fields"><legend className="sr-only">{copy.stepDetails}</legend>
                        <div className="form-pair">
                          <label>{copy.name}<input ref={nameInputRef} value={draft.name} onChange={(event) => { setDraft((current) => ({ ...current, name: event.target.value })); setFormError(""); }} placeholder={copy.namePlaceholder} autoComplete="name" required aria-invalid={Boolean(formError && !draft.name.trim())} aria-describedby={formError ? "request-error" : undefined} /></label>
                          <label>{copy.city}<input ref={cityInputRef} value={draft.city} onChange={(event) => { setDraft((current) => ({ ...current, city: event.target.value })); setFormError(""); }} placeholder={copy.cityPlaceholder} autoComplete="address-level2" required aria-invalid={Boolean(formError && !draft.city.trim())} aria-describedby={formError ? "request-error" : undefined} /></label>
                        </div>
                        <label>{copy.details}<textarea ref={detailsInputRef} value={draft.details} onChange={(event) => { setDraft((current) => ({ ...current, details: event.target.value })); setFormError(""); }} placeholder={copy.detailsPlaceholder} rows={4} required aria-invalid={Boolean(formError && !draft.details.trim())} aria-describedby={formError ? "request-error" : undefined} /></label>
                        <label>{copy.contactTime}<input value={draft.contactTime} onChange={(event) => setDraft((current) => ({ ...current, contactTime: event.target.value }))} placeholder={copy.contactPlaceholder} /></label>
                        <label className="request-consent">
                          <input
                            type="checkbox"
                            checked={consent}
                            onChange={(event) => { setConsent(event.target.checked); setFormError(""); }}
                            aria-describedby="request-privacy-detail"
                            required
                          />
                          <span id="request-privacy-detail">{isArabic
                            ? "أوافق على حفظ تفاصيل هذا الطلب لخدمته ومتابعته، وتجهيل بياناتي بعد 24 شهرًا من إغلاقه."
                            : "I consent to saving this request for service and follow-up, with my personal data anonymized 24 months after closure."}</span>
                        </label>
                        {savedLead && savedSignature === submissionSignature && (
                          <p className="request-reference" role="status"><Check size={17} aria-hidden="true" />
                            {isArabic ? "تم حفظ الطلب بالرقم" : "Request saved as"} <b dir="ltr">{savedLead.reference}</b>
                          </p>
                        )}
                      </fieldset>
                    )}
                  </motion.div>
                </AnimatePresence>

                <AnimatePresence>{formError && <motion.p className="form-error" id="request-error" role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{formError}</motion.p>}</AnimatePresence>

                <div className="request-navigation">
                  {formStep > 0 && <button className="step-back" type="button" onClick={retreatRequest}>{backArrow}{copy.back}</button>}
                  {formStep < 3 ? <button className="step-next" type="button" onClick={advanceRequest}>{copy.continue}{nextArrow}</button> : <div className="final-actions"><button className="whatsapp-button" type="submit" disabled={submitting}><MessageCircle size={19} aria-hidden="true" />{submitting ? (isArabic ? "جارٍ حفظ الطلب…" : "Saving request…") : copy.prepareWhatsApp}</button><button className="copy-button" type="button" onClick={copyRequest} disabled={submitting} aria-live="polite"><AnimatePresence mode="wait" initial={false}>{copied ? <motion.span key="done" initial={{ opacity: 0, scale: .8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}><Check size={18} aria-hidden="true" /></motion.span> : <motion.span key="copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Clipboard size={18} aria-hidden="true" /></motion.span>}</AnimatePresence>{copied ? copy.copied : copy.copyMessage}</button></div>}
                </div>
              </form>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="section-wrap footer-main"><div className="footer-brand"><span className="brand-lockup"><img className="brand-lockup-mark" src="/brand/alriam-mark-dark.webp?v=2" alt="" aria-hidden="true" /><span className="brand-lockup-text"><strong>{isArabic ? "مجموعة الريام" : "AL RIAM GROUP"}</strong><small>{isArabic ? "AL RIAM GROUP" : "مجموعة الريام"}</small></span></span><small>{copy.footerLine}</small></div><a className="footer-whatsapp" href="#request"><MessageCircle size={18} aria-hidden="true" />+964 770 006 7663</a></div>
          <div className="section-wrap footer-bottom"><span>© {new Date().getFullYear()} {copy.allRights}</span><span>{copy.promise}</span></div>
        </footer>

        <nav className={`mobile-dock${isKeyboardOpen ? " is-keyboard-open" : ""}`} aria-label={isArabic ? "تنقل التطبيق" : "App navigation"} aria-hidden={isKeyboardOpen || undefined} inert={isKeyboardOpen || undefined}>
          <a href="#top" aria-current={activeSection === "top" ? "location" : undefined}><Home size={19} aria-hidden="true" /><span>{isArabic ? "الرئيسية" : "Home"}</span></a>
          <a href="#journey" aria-current={activeSection === "journey" ? "location" : undefined}><Waypoints size={19} aria-hidden="true" /><span>{isArabic ? "المراحل" : "Journey"}</span></a>
          <a className="dock-request" href="#request" aria-current={activeSection === "request" ? "location" : undefined}><span className="dock-request-icon"><MessageCircle size={22} aria-hidden="true" /></span><span>{copy.nav.request}</span></a>
          <a href="#companies" aria-current={activeSection === "companies" ? "location" : undefined}><Building2 size={19} aria-hidden="true" /><span>{isArabic ? "الشركات" : "Companies"}</span></a>
          <a href="#about" aria-current={activeSection === "about" ? "location" : undefined}><Info size={19} aria-hidden="true" /><span>{isArabic ? "الريام" : "Al Riam"}</span></a>
        </nav>
        </div>

        <AnimatePresence>
          {activeCompany && (
            <motion.div className="details-overlay" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? .01 : .2 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveCompany(null); }}>
              <motion.section
                ref={detailsSheetRef}
                className="details-sheet"
                role="dialog"
                aria-modal="true"
                aria-labelledby="company-dialog-title"
                initial={reducedMotion ? { opacity: 0 } : isMobile ? { y: "100%" } : { x: isArabic ? "-100%" : "100%" }}
                animate={reducedMotion ? { opacity: 1 } : { x: 0, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : isMobile ? { y: "100%" } : { x: isArabic ? "-100%" : "100%" }}
                transition={motionTokens.panel}
                drag={isMobile && !reducedMotion ? "y" : false}
                dragControls={sheetDragControls}
                dragListener={false}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: .22 }}
                dragMomentum={false}
                onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 700) setActiveCompany(null); }}
              >
                {isMobile && (
                  <button
                    className="sheet-handle"
                    type="button"
                    aria-label={isArabic ? "اسحب أو اضغط لإغلاق لوحة الشركة" : "Drag or press to close company details"}
                    onPointerDown={(event) => sheetDragControls.start(event)}
                    onClick={() => setActiveCompany(null)}
                  />
                )}
                <button ref={closeButtonRef} className="sheet-close" type="button" onClick={() => setActiveCompany(null)} aria-label={copy.close}><X size={20} aria-hidden="true" /></button>
                <div className="sheet-hero" style={{ "--company-accent": activeCompany.accent } as CSSProperties}>
                  <img className="sheet-cover" src={activeCompany.cover} alt={activeCompany.imageAlt[locale]} />
                  <div className="sheet-cover-shade" />
                  <span className={`sheet-logo company-logo-${activeCompany.logoTone}`}><img src={activeCompany.logo} alt={`${activeCompany.legalName[locale]} logo`} /></span>
                  <span className="sheet-index">{stepNumber(companies.indexOf(activeCompany))} / {companyTotal}</span>
                </div>
                <div className="sheet-content">
                  <p className="company-stage">{activeCompany.stage[locale]}</p>
                  <h2 id="company-dialog-title">{activeCompany.legalName[locale]}</h2>
                  <p className="sheet-summary">{activeCompany.summary[locale]}</p>
                  {activeCompany.gallery?.length ? <>
                    <h3>{copy.workGallery}</h3>
                    <div className="sheet-gallery">{activeCompany.gallery.map((src) => <img src={src} alt={activeCompany.imageAlt[locale]} loading="lazy" key={src} />)}</div>
                  </> : null}
                  <h3>{copy.services}</h3>
                  <ul>{activeCompany.services[locale].map((service) => <li key={service}><Check size={16} aria-hidden="true" />{service}</li>)}</ul>
                  <button className="sheet-request" type="button" onClick={() => prefillCompanyRequest(activeCompany.id)}><MessageCircle size={18} aria-hidden="true" />{copy.requestCompany}</button>
                  <div className="sheet-links">
                    {activeCompany.socials.length > 0 && <div><span>{copy.officialAccounts}</span><nav aria-label={copy.officialAccounts}>{activeCompany.socials.map((social) => <a href={social.url} target="_blank" rel="noreferrer" key={`${activeCompany.id}-${social.platform}`} aria-label={`${activeCompany.name[locale]} ${social.platform}`}><SocialIcon platform={social.platform} /></a>)}</nav></div>}
                    <a className="source-link" href={activeCompany.source} target="_blank" rel="noreferrer">{copy.source}<ArrowUpRight size={16} aria-hidden="true" /></a>
                  </div>
                </div>
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
