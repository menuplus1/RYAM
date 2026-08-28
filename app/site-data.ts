export type Locale = "ar" | "en";
export type LocalizedText = Record<Locale, string>;
export type CompanyId = "sama" | "lanz" | "hood" | "abraj" | "broom" | "leaf";

export type SocialLink = {
  platform: "instagram" | "facebook" | "tiktok" | "youtube";
  url: string;
};

export type CompanyProfile = {
  id: CompanyId;
  name: LocalizedText;
  legalName: LocalizedText;
  descriptor: LocalizedText;
  summary: LocalizedText;
  services: Record<Locale, string[]>;
  stage: LocalizedText;
  logo: string;
  cover: string;
  gallery?: string[];
  imageAlt: LocalizedText;
  source: string;
  socials: SocialLink[];
  accent: string;
  logoTone: "light" | "dark";
};

export const WHATSAPP_NUMBER = "9647700067663";

export const companies: CompanyProfile[] = [
  {
    id: "sama",
    name: { ar: "سما الريام", en: "Sama Al Riam" },
    legalName: { ar: "شركة سما الريام", en: "Sama Al Riam Company" },
    descriptor: { ar: "مقاولات وبنية تحتية", en: "Contracting & infrastructure" },
    summary: {
      ar: "خبرات متكاملة في الأعمال المدنية والكهربائية والميكانيكية، من التصميم وإدارة المشروع إلى التنفيذ والتسليم.",
      en: "Integrated civil, electrical and mechanical expertise—from project design and management through execution and delivery.",
    },
    services: {
      ar: ["الأعمال المدنية والإنشائية", "الأعمال الكهربائية", "المشاريع الميكانيكية", "البنية التحتية", "إدارة وتنفيذ المشاريع"],
      en: ["Civil & construction works", "Electrical works", "Mechanical projects", "Infrastructure", "Project management & delivery"],
    },
    stage: { ar: "نبني الأساس", en: "We build the foundation" },
    logo: "/companies/sama-logo.png",
    cover: "/companies/sama-cover.webp",
    imageAlt: { ar: "أعمال إنشائية من مشاريع سما الريام", en: "Construction work by Sama Al Riam" },
    source: "https://ar.samaalriam.com/home",
    socials: [],
    accent: "#c7a46b",
    logoTone: "dark",
  },
  {
    id: "lanz",
    name: { ar: "لانز", en: "Lanz" },
    legalName: { ar: "لانز للبناء والتصاميم الهندسية", en: "Lanz Construction & Engineering Designs" },
    descriptor: { ar: "بناء وتصاميم هندسية", en: "Construction & engineering design" },
    summary: {
      ar: "حلول هندسية تجمع التخطيط والتصميم والبناء والترميم والإشراف، لتتحول الفكرة إلى مساحة دقيقة قابلة للحياة.",
      en: "Engineering solutions spanning planning, design, construction, restoration and supervision—turning an idea into a precise, livable space.",
    },
    services: {
      ar: ["البناء والتنفيذ", "التصميم الداخلي والخارجي", "إعادة التأهيل والترميم", "الاستشارات الهندسية", "الإشراف ودراسات الجدوى"],
      en: ["Construction & execution", "Interior & exterior design", "Rehabilitation & restoration", "Engineering consultancy", "Supervision & feasibility studies"],
    },
    stage: { ar: "نصمم وننفّذ", en: "We design and deliver" },
    logo: "/companies/lanz-logo.png",
    cover: "/companies/lanz-cover.webp",
    gallery: ["/companies/lanz-work-1.webp", "/companies/lanz-work-2.webp", "/companies/lanz-work-3.webp"],
    imageAlt: { ar: "تصميم معماري من أعمال لانز", en: "Architectural design by Lanz" },
    source: "https://lanz-construction.com/",
    socials: [
      { platform: "facebook", url: "https://www.facebook.com/Lanz4Construction" },
      { platform: "instagram", url: "https://www.instagram.com/lanz4construction/" },
      { platform: "tiktok", url: "https://www.tiktok.com/@lanz.modern.house" },
    ],
    accent: "#aa7656",
    logoTone: "dark",
  },
  {
    id: "hood",
    name: { ar: "هود", en: "Hood" },
    legalName: { ar: "هود للمطابخ والديكورات", en: "Hood Kitchens & Decorations" },
    descriptor: { ar: "مطابخ وأثاث وديكور", en: "Kitchens, furniture & interiors" },
    summary: {
      ar: "تصميم وتصنيع أثاث داخلي وديكورات مخصصة تجمع العملية بجودة المواد وأناقة التفاصيل للمنازل والأعمال.",
      en: "Custom interior furniture and décor combining function, quality materials and refined detail for homes and businesses.",
    },
    services: {
      ar: ["تصميم المطابخ الحديثة", "غرف النوم والملابس", "الأثاث المخصص", "ديكور المنازل", "ديكور المحلات والمساحات التجارية"],
      en: ["Modern kitchen design", "Bedrooms & wardrobes", "Custom furniture", "Home interiors", "Retail & commercial interiors"],
    },
    stage: { ar: "نصوغ الداخل", en: "We shape the interior" },
    logo: "/companies/hood-logo.png",
    cover: "/companies/hood-cover.webp",
    gallery: ["/companies/hood-work-1.webp"],
    imageAlt: { ar: "مطبخ حديث من تصميم هود", en: "Modern kitchen designed by Hood" },
    source: "https://hood-iq.com/",
    socials: [
      { platform: "facebook", url: "https://www.facebook.com/hoodforkitchens.iq" },
      { platform: "instagram", url: "https://www.instagram.com/hoodforkitchens.iq/" },
      { platform: "tiktok", url: "https://www.tiktok.com/@hood.kitchens" },
      { platform: "youtube", url: "https://www.youtube.com/@%D9%87%D9%88%D8%AF%D9%84%D9%84%D9%85%D8%B7%D8%A7%D8%A8%D8%AE%D9%88%D8%A7%D9%84%D8%AF%D9%8A%D9%83%D9%88%D8%B1%D8%A7%D8%AA" },
    ],
    accent: "#e76d2f",
    logoTone: "light",
  },
  {
    id: "abraj",
    name: { ar: "أبراج الماس", en: "Abraj Almas" },
    legalName: { ar: "شركة أبراج الماس", en: "Abraj Almas" },
    descriptor: { ar: "شبكات وتقنية وأنظمة حماية", en: "Networks, technology & security" },
    summary: {
      ar: "بنية رقمية متكاملة تشمل الشبكات والمراقبة والجهد المنخفض والبرمجيات والدعم، من الاستشارة حتى التشغيل.",
      en: "End-to-end digital infrastructure across networks, surveillance, low-voltage systems, software and support—from consulting to operation.",
    },
    services: {
      ar: ["الشبكات والألياف الضوئية", "المراقبة وأنظمة الحماية", "أنظمة الجهد المنخفض", "برامج إدارة المؤسسات", "الدعم والبيئات الذكية"],
      en: ["Networks & fiber optics", "Surveillance & security", "Low-voltage systems", "Enterprise software", "Support & smart environments"],
    },
    stage: { ar: "نربط ونؤمّن", en: "We connect and secure" },
    logo: "/companies/abraj-logo.webp",
    cover: "/companies/abraj-cover.webp",
    gallery: ["/companies/abraj-work-1.webp"],
    imageAlt: { ar: "حلول الشبكات والبنية الرقمية من أبراج الماس", en: "Network and digital infrastructure solutions by Abraj Almas" },
    source: "https://abrajalmas.com/",
    socials: [],
    accent: "#2a80b9",
    logoTone: "dark",
  },
  {
    id: "broom",
    name: { ar: "برووم", en: "Broom" },
    legalName: { ar: "برووم لخدمات التنظيف", en: "Broom Cleaning Services" },
    descriptor: { ar: "تنظيف احترافي عميق", en: "Professional deep cleaning" },
    summary: {
      ar: "تنظيف متخصص يعيد المكان إلى جاهزيته بعد البناء والتشطيب، مع حلول للمكاتب والأثاث والواجهات في بغداد.",
      en: "Specialist cleaning that restores spaces after construction and finishing, with office, furniture and façade services across Baghdad.",
    },
    services: {
      ar: ["تنظيف ما بعد البناء", "الشركات والمكاتب", "الأثاث والسجاد", "الواجهات والزجاج"],
      en: ["Post-construction cleaning", "Companies & offices", "Furniture & carpets", "Façades & glass"],
    },
    stage: { ar: "نُجهّز للتسليم", en: "We prepare for handover" },
    logo: "/companies/broom-logo.png",
    cover: "/companies/broom-cover.webp",
    imageAlt: { ar: "خدمة تنظيف عميق من برووم", en: "Deep cleaning service by Broom" },
    source: "https://broom-iq.com/",
    socials: [],
    accent: "#36a7a1",
    logoTone: "light",
  },
  {
    id: "leaf",
    name: { ar: "ليف", en: "Leaf" },
    legalName: { ar: "ليف", en: "Leaf" },
    descriptor: { ar: "تنسيق ومساحات خضراء", en: "Green styling & spaces" },
    summary: {
      ar: "نباتات اصطناعية ومحنطة، مع حلول لتأثيث وتنسيق المساحات الخضراء بلمسة طبيعية تدوم.",
      en: "Artificial and preserved plants, with furnishing and styling solutions that bring a lasting natural touch to green spaces.",
    },
    services: {
      ar: ["نباتات اصطناعية", "نباتات محنطة", "تأثيث المساحات الخضراء", "تنسيق Landscape"],
      en: ["Artificial plants", "Preserved plants", "Green-space furnishing", "Landscape styling"],
    },
    stage: { ar: "نضيف الحياة", en: "We bring life in" },
    logo: "/companies/leaf-logo.png",
    cover: "/companies/leaf-cover.webp",
    gallery: ["/companies/leaf-work-1.webp"],
    imageAlt: { ar: "نباتات وتنسيق مساحة خضراء من ليف", en: "Plants and green-space styling by Leaf" },
    source: "https://www.instagram.com/leaf.iraq/",
    socials: [
      { platform: "instagram", url: "https://www.instagram.com/leaf.iraq/" },
      { platform: "facebook", url: "https://www.facebook.com/leaf.iraq" },
      { platform: "tiktok", url: "https://www.tiktok.com/@leaf.iraq25" },
    ],
    accent: "#6b9a5a",
    logoTone: "light",
  },
];

// One stage per company, in the same order and numbering as the companies list:
// Sama Al Riam is stage 01 because it is the foundation of the group.
export const journey: Array<{ number: string; title: LocalizedText; detail: LocalizedText; companyIds: CompanyId[] }> = [
  { number: "01", title: { ar: "نؤسّس ونبني", en: "Build the foundation" }, detail: { ar: "أساس المجموعة — المشاريع والبنية التحتية", en: "The group's foundation — projects & infrastructure" }, companyIds: ["sama"] },
  { number: "02", title: { ar: "نخطط ونصمم", en: "Plan & design" }, detail: { ar: "البناء والتصاميم الهندسية", en: "Construction & engineering design" }, companyIds: ["lanz"] },
  { number: "03", title: { ar: "نصوغ الداخل", en: "Shape the interior" }, detail: { ar: "المطابخ والأثاث والديكور", en: "Kitchens, furniture & interiors" }, companyIds: ["hood"] },
  { number: "04", title: { ar: "نربط ونؤمّن", en: "Connect & secure" }, detail: { ar: "التقنية والبنية الرقمية", en: "Technology & digital infrastructure" }, companyIds: ["abraj"] },
  { number: "05", title: { ar: "ننظف ونجهّز", en: "Clean & prepare" }, detail: { ar: "الجاهزية قبل التسليم", en: "Readiness before handover" }, companyIds: ["broom"] },
  { number: "06", title: { ar: "نضيف الحياة", en: "Bring spaces to life" }, detail: { ar: "المساحات الخضراء واللمسة الأخيرة", en: "Greenery & final touches" }, companyIds: ["leaf"] },
];

export const requestNeeds: Array<{ id: string; companyId: CompanyId | "unsure"; label: LocalizedText }> = [
  { id: "major-projects", companyId: "sama", label: { ar: "مشروع كبير أو بنية تحتية", en: "Major project or infrastructure" } },
  { id: "build-design", companyId: "lanz", label: { ar: "بناء أو تصميم أو ترميم", en: "Construction, design or restoration" } },
  { id: "interiors", companyId: "hood", label: { ar: "مطبخ أو أثاث أو ديكور", en: "Kitchen, furniture or interiors" } },
  { id: "technology", companyId: "abraj", label: { ar: "شبكات أو كاميرات أو تقنية", en: "Networks, cameras or technology" } },
  { id: "cleaning", companyId: "broom", label: { ar: "تنظيف عميق أو بعد البناء", en: "Deep or post-construction cleaning" } },
  { id: "greenery", companyId: "leaf", label: { ar: "نباتات أو تنسيق أخضر", en: "Plants or green styling" } },
  { id: "unsure", companyId: "unsure", label: { ar: "غير متأكد — وجّهوني", en: "Not sure — guide me" } },
];

export const ui = {
  ar: {
    nav: { journey: "كيف نتكامل", companies: "شركات المجموعة", about: "عن الريام", request: "اطلب خدمة" },
    heroEyebrow: "مجموعة الريام · شركات متخصصة",
    heroTitleA: "خبرات تتكامل.",
    heroTitleB: "مكان يكتمل.",
    heroBody: "من البنية التحتية والإنشاء إلى التصميم الداخلي والتقنية والتنظيف والتنسيق الأخضر، تجمع مجموعة الريام شركات متخصصة ضمن مسار واحد واضح.",
    primaryCta: "ابدأ طلبك",
    secondaryCta: "استكشف خبراتنا",
    promise: "من الأساس إلى التفاصيل",
    journeyEyebrow: "رحلة المكان",
    journeyTitle: "الخبرة المناسبة، في المرحلة المناسبة.",
    journeyBody: "مراحل مترابطة بتسلسل واضح، تبدأ بشركة سما الريام — أساس المجموعة — من البنية التحتية إلى اللمسة الأخيرة.",
    companiesEyebrow: "شركات المجموعة",
    companiesTitle: "شركات متخصصة. معيار واحد.",
    companiesBody: "لكل شركة هويتها وتخصصها؛ وتجمعها رؤية مشتركة للجودة ووضوح التنفيذ.",
    explore: "عرض التفاصيل",
    requestCompany: "اطلب خدمة من هذه الشركة",
    services: "الخدمات الرئيسية",
    officialAccounts: "الحسابات الرسمية",
    source: "الموقع الرسمي",
    close: "إغلاق",
    aboutEyebrow: "عن مجموعة الريام",
    aboutTitle: "ننظر إلى المكان كوحدة متكاملة.",
    aboutBody: "مجموعة أعمال عراقية متعددة التخصصات تجمع الإنشاء والهندسة والتصميم والتقنية والخدمات، لتمنح العميل نقطة بداية واحدة ومسارًا أوضح حتى اكتمال التفاصيل.",
    values: [
      { title: "تخصص في مكانه", body: "نوجّه كل احتياج إلى الشركة الأقرب لطبيعته." },
      { title: "نقطة بداية واحدة", body: "طلب منظم عبر واتساب المجموعة يصل إلى الجهة المناسبة." },
      { title: "وضوح موثوق", body: "خدمات وحسابات رسمية معروضة بوضوح، من دون ادعاءات غير موثقة." },
    ],
    requestEyebrow: "طلب خدمة",
    requestTitle: "ابدأ باحتياجك. نوجّه طلبك إلى التخصص المناسب.",
    requestBody: "اختر نوع الخدمة وأضف التفاصيل الأساسية. سنجهّز لك رسالة واتساب مرتبة لتراجعها وترسلها بنفسك إلى فريق المجموعة.",
    stepNeed: "حدّد احتياجك",
    stepCompany: "حدّد الشركات",
    stepService: "اختر الخدمات",
    stepDetails: "أضف بيانات التواصل",
    chooseNeed: "اختر كل ما يصف طلبك",
    chooseCompany: "اختر شركة واحدة على الأقل، أو دع الفريق يوجّه الطلب",
    chooseService: "اختر خدمة واحدة على الأقل لكل شركة",
    unsureCompany: "دع فريق المجموعة يوجّه الطلب",
    continue: "متابعة",
    back: "رجوع",
    suggested: "الاقتراحات الأنسب لطلبك",
    workGallery: "من أعمال الشركة",
    routingNote: "سيراجع فريق المجموعة طلبك ويوجّهه إلى الشركة والخدمة الأنسب.",
    name: "الاسم",
    city: "المدينة أو المنطقة",
    details: "اشرح احتياجك باختصار",
    contactTime: "وقت التواصل المفضل (اختياري)",
    namePlaceholder: "كيف نخاطبك؟",
    cityPlaceholder: "مثال: بغداد — المنصور",
    detailsPlaceholder: "المساحة، نوع المشروع، وما النتيجة التي تريدها...",
    contactPlaceholder: "مثال: بعد الساعة 4 مساءً",
    prepareWhatsApp: "متابعة الطلب على واتساب",
    copyMessage: "نسخ نص الطلب",
    copied: "تم نسخ الرسالة",
    required: "حدّد احتياجك، ثم أدخل الاسم والمدينة ووصفًا موجزًا للطلب.",
    footerLine: "خبرات متخصصة تحت رؤية واحدة.",
    privacy: "لا تُخزَّن بياناتك على الموقع، ولن يُرسل شيء قبل تأكيدك في واتساب.",
    allRights: "جميع الحقوق محفوظة لمجموعة الريام",
    whatsappLabel: "واتساب المجموعة",
  },
  en: {
    nav: { journey: "How we connect", companies: "Our companies", about: "About Al Riam", request: "Request a service" },
    heroEyebrow: "Al Riam Group · Specialist companies",
    heroTitleA: "Expertise, connected.",
    heroTitleB: "Spaces, complete.",
    heroBody: "From infrastructure and construction to interiors, technology, cleaning and green styling, Al Riam Group brings specialist companies together within one clear journey.",
    primaryCta: "Start your request",
    secondaryCta: "Explore our expertise",
    promise: "From foundations to every detail",
    journeyEyebrow: "The journey",
    journeyTitle: "The right expertise, at the right stage.",
    journeyBody: "Connected stages in one clear sequence, starting with Sama Al Riam—the group's foundation—from infrastructure to the final touch.",
    companiesEyebrow: "Our companies",
    companiesTitle: "Specialist companies. One shared standard.",
    companiesBody: "Each company brings a distinct identity and specialism, united by a shared approach to quality, clarity and organised delivery.",
    explore: "View details",
    requestCompany: "Request a service from this company",
    services: "Core services",
    officialAccounts: "Official accounts",
    source: "Official website",
    close: "Close",
    aboutEyebrow: "About Al Riam Group",
    aboutTitle: "We see every space as one connected whole.",
    aboutBody: "An Iraqi multidisciplinary business group bringing construction, engineering, interiors, technology and specialist services together—giving clients one clear starting point and a more coherent path to completion.",
    values: [
      { title: "Specialism, well placed", body: "Each need is directed to the company best matched to it." },
      { title: "One clear starting point", body: "A structured request through the group’s central WhatsApp." },
      { title: "Clarity you can trust", body: "Verified services and official accounts, presented without unsupported claims." },
    ],
    requestEyebrow: "Request a service",
    requestTitle: "Start with your need. We’ll guide it to the right team.",
    requestBody: "Choose the service type and add the essentials. We’ll prepare a structured WhatsApp message for you to review and send to the group team.",
    stepNeed: "Define your need",
    stepCompany: "Choose the companies",
    stepService: "Choose the services",
    stepDetails: "Add your contact details",
    chooseNeed: "Choose everything that describes your request",
    chooseCompany: "Select at least one company, or let the team route it",
    chooseService: "Choose at least one service for each selected company",
    unsureCompany: "Let the group team route my request",
    continue: "Continue",
    back: "Back",
    suggested: "Best fits for your request",
    workGallery: "Company work",
    routingNote: "The group team will review your request and route it to the most suitable company and service.",
    name: "Name",
    city: "City or area",
    details: "Briefly describe your request",
    contactTime: "Preferred contact time (optional)",
    namePlaceholder: "How should we address you?",
    cityPlaceholder: "Example: Baghdad — Mansour",
    detailsPlaceholder: "Space, project type and the result you need...",
    contactPlaceholder: "Example: after 4 PM",
    prepareWhatsApp: "Continue on WhatsApp",
    copyMessage: "Copy request text",
    copied: "Message copied",
    required: "Choose a need, then add your name, city and request details.",
    footerLine: "Specialist expertise under one vision.",
    privacy: "Your details are not stored on this site, and nothing is sent until you confirm in WhatsApp.",
    allRights: "All rights reserved to Al Riam Group",
    whatsappLabel: "Group WhatsApp",
  },
} as const;

export type RequestDraft = {
  needIds: string[];
  companyIds: (CompanyId | "unsure")[];
  services: Partial<Record<CompanyId, string[]>>;
  name: string;
  city: string;
  details: string;
  contactTime: string;
};

export function selectedCompaniesOf(draft: RequestDraft): CompanyProfile[] {
  return companies.filter((company) => draft.companyIds.includes(company.id));
}

function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function withoutCompany(draft: RequestDraft, companyId: CompanyId): RequestDraft {
  const services = { ...draft.services };
  delete services[companyId];
  return { ...draft, companyIds: draft.companyIds.filter((id) => id !== companyId), services };
}

/** Toggle a need. "Not sure" is exclusive; other needs carry their company along. */
export function toggleNeed(draft: RequestDraft, needId: string): RequestDraft {
  const need = requestNeeds.find((item) => item.id === needId);
  if (need?.companyId === "unsure") {
    return draft.needIds.includes(needId)
      ? { ...draft, needIds: [], companyIds: [], services: {} }
      : { ...draft, needIds: [needId], companyIds: ["unsure"], services: {} };
  }

  const needIds = toggleValue(draft.needIds.filter((id) => id !== "unsure"), needId);
  let next: RequestDraft = { ...draft, needIds, companyIds: draft.companyIds.filter((id) => id !== "unsure") };
  const companyId = need?.companyId;
  if (!companyId || companyId === "unsure") return next;

  if (needIds.includes(needId)) {
    if (!next.companyIds.includes(companyId)) next = { ...next, companyIds: [...next.companyIds, companyId] };
    return next;
  }
  // Keep the company while another selected need still points at it.
  const stillNeeded = needIds.some((id) => requestNeeds.find((item) => item.id === id)?.companyId === companyId);
  return stillNeeded ? next : withoutCompany(next, companyId);
}

/** Toggle a company. "Not sure" and named companies are mutually exclusive. */
export function toggleCompany(draft: RequestDraft, companyId: CompanyId | "unsure"): RequestDraft {
  if (companyId === "unsure") {
    return draft.companyIds.includes("unsure")
      ? { ...draft, companyIds: [] }
      : { ...draft, companyIds: ["unsure"], services: {} };
  }
  if (draft.companyIds.includes(companyId)) return withoutCompany(draft, companyId);
  return { ...draft, companyIds: [...draft.companyIds.filter((id) => id !== "unsure"), companyId] };
}

export function toggleCompanyService(draft: RequestDraft, companyId: CompanyId, service: string): RequestDraft {
  return {
    ...draft,
    services: { ...draft.services, [companyId]: toggleValue(draft.services[companyId] ?? [], service) },
  };
}

/** Add a company (and its need) without clearing what the visitor already chose. */
export function addCompanyToDraft(draft: RequestDraft, companyId: CompanyId): RequestDraft {
  const need = requestNeeds.find((item) => item.companyId === companyId);
  const needIds = draft.needIds.filter((id) => id !== "unsure");
  return {
    ...draft,
    needIds: need && !needIds.includes(need.id) ? [...needIds, need.id] : needIds,
    companyIds: draft.companyIds.includes(companyId)
      ? draft.companyIds
      : [...draft.companyIds.filter((id) => id !== "unsure"), companyId],
  };
}

/** Lines naming every selected company with the services picked from it. */
export function companyServiceLines(locale: Locale, draft: RequestDraft): string[] {
  const separator = locale === "ar" ? "، " : ", ";
  const chosen = selectedCompaniesOf(draft);
  if (!chosen.length) {
    return [locale === "ar" ? "الشركة: توجيه من فريق المجموعة" : "Company: Route by the group team"];
  }
  return chosen.map((company) => {
    const picked = draft.services[company.id] ?? [];
    const services = picked.length ? picked.join(separator) : (locale === "ar" ? "غير محدد" : "Not specified");
    return locale === "ar"
      ? `${company.legalName.ar} — الخدمات: ${services}`
      : `${company.legalName.en} — Services: ${services}`;
  });
}

// The lead API stores one need + one company + one service string
// (app/api/public/leads/route.ts). Send the primary pairing and carry every
// other selection inside details so no choice is lost.
const SERVICE_LIMIT = 160;
const DETAILS_LIMIT = 2000;

function clampText(text: string, limit: number): string {
  return text.length <= limit ? text : `${text.slice(0, limit - 1)}…`;
}

export function buildLeadPayload(locale: Locale, draft: RequestDraft) {
  const separator = locale === "ar" ? "، " : ", ";
  const needSlug = draft.needIds[0] ?? "";
  const needCompany = requestNeeds.find((need) => need.id === needSlug)?.companyId;
  const chosen = selectedCompaniesOf(draft);
  const companySlug = needCompany && needCompany !== "unsure" && draft.companyIds.includes(needCompany)
    ? needCompany
    : chosen[0]?.id ?? null;
  const service = companySlug
    ? clampText((draft.services[companySlug] ?? []).join(separator), SERVICE_LIMIT)
    : "";

  const isMulti = draft.needIds.length > 1
    || draft.companyIds.length > 1
    || (companySlug ? (draft.services[companySlug]?.length ?? 0) > 1 : false);

  let details = draft.details;
  if (isMulti) {
    const needLabels = draft.needIds
      .map((id) => requestNeeds.find((item) => item.id === id)?.label[locale])
      .filter(Boolean)
      .join(separator);
    const block = [
      locale === "ar" ? "الطلب يشمل أكثر من اختيار:" : "This request covers multiple selections:",
      `- ${locale === "ar" ? "الاحتياجات" : "Needs"}: ${needLabels}`,
      ...companyServiceLines(locale, draft).map((line) => `- ${line}`),
      "—",
      "",
    ].join("\n");
    details = block + clampText(draft.details, Math.max(0, DETAILS_LIMIT - block.length));
  }

  return { needSlug, companySlug, service, details };
}

export function buildWhatsAppMessage(locale: Locale, draft: RequestDraft): string {
  const separator = locale === "ar" ? "، " : ", ";
  const empty = locale === "ar" ? "غير محدد" : "Not specified";
  const needLabels = draft.needIds
    .map((id) => requestNeeds.find((item) => item.id === id)?.label[locale])
    .filter(Boolean)
    .join(separator);
  const companyLines = companyServiceLines(locale, draft);

  if (locale === "ar") {
    return [
      "مرحبًا فريق مجموعة الريام،",
      "أرغب في طلب خدمة، وهذه التفاصيل:",
      "",
      `الاسم: ${draft.name}`,
      `المدينة/المنطقة: ${draft.city}`,
      `الاحتياجات: ${needLabels || empty}`,
      ...companyLines,
      `تفاصيل الطلب: ${draft.details}`,
      `وقت التواصل المفضل: ${draft.contactTime || empty}`,
      "",
      "أرجو التواصل معي لترتيب الخطوة التالية. شكرًا.",
    ].join("\n");
  }

  return [
    "Hello Al Riam Group,",
    "I would like to request a service. Here are the details:",
    "",
    `Name: ${draft.name}`,
    `City/area: ${draft.city}`,
    `Needs: ${needLabels || empty}`,
    ...companyLines,
    `Request details: ${draft.details}`,
    `Preferred contact time: ${draft.contactTime || empty}`,
    "",
    "Please contact me to arrange the next step. Thank you.",
  ].join("\n");
}

export function buildWhatsAppUrl(locale: Locale, draft: RequestDraft): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage(locale, draft))}`;
}
