export type Locale = "ar" | "en";
export type LocalizedText = Record<Locale, string>;
export type CompanyId = "sama" | "lanz" | "hood" | "abraj" | "broom" | "leaf";

export type SocialLink = {
  platform: "instagram" | "facebook" | "tiktok" | "youtube";
  url: string;
};

export type CompanyProfile = {
  id: CompanyId;
  index: string;
  name: LocalizedText;
  legalName: LocalizedText;
  descriptor: LocalizedText;
  summary: LocalizedText;
  services: Record<Locale, string[]>;
  stage: LocalizedText;
  logo: string;
  cover: string;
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
    index: "01",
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
    index: "02",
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
    index: "03",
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
    index: "04",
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
    imageAlt: { ar: "حلول الشبكات والبنية الرقمية من أبراج الماس", en: "Network and digital infrastructure solutions by Abraj Almas" },
    source: "https://abrajalmas.com/",
    socials: [],
    accent: "#2a80b9",
    logoTone: "dark",
  },
  {
    id: "broom",
    index: "05",
    name: { ar: "برووم", en: "Broom" },
    legalName: { ar: "برووم لخدمات التنظيف", en: "Broom Cleaning Services" },
    descriptor: { ar: "تنظيف احترافي عميق", en: "Professional deep cleaning" },
    summary: {
      ar: "تنظيف متخصص يعيد المكان إلى جاهزيته بعد البناء والتشطيب، مع حلول للمكاتب والأثاث والواجهات في بغداد.",
      en: "Specialist cleaning that restores spaces after construction and finishing, with office, furniture and façade services across Baghdad.",
    },
    services: {
      ar: ["تنظيف ما بعد البناء", "الشركات والمكاتب", "الأثاث والسجاد", "الواجهات والزجاج", "باقات دورية للمشاريع"],
      en: ["Post-construction cleaning", "Companies & offices", "Furniture & carpets", "Façades & glass", "Recurring project plans"],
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
    index: "06",
    name: { ar: "ليف", en: "Leaf" },
    legalName: { ar: "ليف", en: "Leaf" },
    descriptor: { ar: "تنسيق ومساحات خضراء", en: "Green styling & spaces" },
    summary: {
      ar: "نباتات اصطناعية ومحنطة عالية الواقعية مع حلول لتأثيث وتنسيق المساحات الخضراء بلمسة طبيعية تدوم.",
      en: "High-realism artificial and preserved plants with green-space styling solutions that bring a lasting natural touch.",
    },
    services: {
      ar: ["نباتات اصطناعية", "نباتات محنطة", "تأثيث المساحات الخضراء", "تنسيق Landscape", "حلول للمنازل والمشاريع"],
      en: ["Artificial plants", "Preserved plants", "Green-space furnishing", "Landscape styling", "Solutions for homes & projects"],
    },
    stage: { ar: "نضيف الحياة", en: "We bring life in" },
    logo: "/companies/leaf-logo.jpg",
    cover: "/companies/leaf-cover.webp",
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

export const journey: Array<{ number: string; title: LocalizedText; detail: LocalizedText; companyIds: CompanyId[] }> = [
  { number: "01", title: { ar: "نبني", en: "Build" }, detail: { ar: "المشاريع والبنية التحتية", en: "Projects & infrastructure" }, companyIds: ["sama"] },
  { number: "02", title: { ar: "نصمم", en: "Design" }, detail: { ar: "الهندسة والداخل", en: "Engineering & interiors" }, companyIds: ["lanz", "hood"] },
  { number: "03", title: { ar: "نجهّز ونؤمّن", en: "Connect & secure" }, detail: { ar: "التقنية والبنية الرقمية", en: "Technology & digital infrastructure" }, companyIds: ["abraj"] },
  { number: "04", title: { ar: "ننظّف", en: "Clean" }, detail: { ar: "الجاهزية والتسليم", en: "Readiness & handover" }, companyIds: ["broom"] },
  { number: "05", title: { ar: "نضيف الحياة", en: "Bring life" }, detail: { ar: "الخضرة واللمسة الأخيرة", en: "Greenery & final touch" }, companyIds: ["leaf"] },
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
    nav: { journey: "رحلة المكان", companies: "شركاتنا", about: "عن المجموعة", request: "ابدأ طلبك" },
    heroEyebrow: "ست شركات. رؤية واحدة.",
    heroTitleA: "مجموعة واحدة",
    heroTitleB: "تُكمل المكان.",
    heroBody: "من البنية التحتية والبناء، إلى التصميم والتقنية والنظافة واللمسة الخضراء—نجمع خبرات متخصصة تحت معيار واحد.",
    primaryCta: "ابدأ طلب خدمة",
    secondaryCta: "اكتشف المجموعة",
    promise: "من الأساس إلى التفاصيل",
    journeyEyebrow: "منظومة متكاملة",
    journeyTitle: "كل مرحلة، لها خبرتها.",
    journeyBody: "بدل أن تبحث عن جهات متفرقة، تجمع الريام تخصصات متكاملة تصنع المكان وتحافظ على جودته.",
    companiesEyebrow: "شركات المجموعة",
    companiesTitle: "ست خبرات. حضور واحد.",
    companiesBody: "كل شركة تحتفظ بهويتها وخبرتها؛ وتلتقي مع البقية في معيار مشترك من الجودة والتنفيذ المنظّم.",
    explore: "استكشف الشركة",
    requestCompany: "اطلب هذه الخدمة",
    services: "الخدمات الرئيسية",
    officialAccounts: "الحسابات الرسمية",
    source: "المصدر الرسمي",
    close: "إغلاق",
    aboutEyebrow: "مجموعة الريام",
    aboutTitle: "نرى المكان كمنظومة، لا كأجزاء متفرقة.",
    aboutBody: "مجموعة أعمال عراقية متعددة التخصصات تجمع الخبرة الهندسية والحرفية والتقنية والخدمية لتمنح العميل مسارًا أوضح من الفكرة إلى التفاصيل الأخيرة.",
    values: [
      { title: "اختصاص حقيقي", body: "كل حاجة تصل إلى الفريق الذي يفهمها وينفذها." },
      { title: "تنسيق أوضح", body: "نقطة بداية واحدة وطلب منظم عبر واتساب المجموعة." },
      { title: "جودة قابلة للثقة", body: "مصادر رسمية ومحتوى واضح من دون وعود غير موثقة." },
    ],
    requestEyebrow: "طلب واتساب منظّم",
    requestTitle: "أخبرنا بما تحتاجه. نرتّب الباقي.",
    requestBody: "أجب عن خطوات قصيرة وسنجهّز رسالة واضحة لفريق مجموعة الريام. لن تُرسل أي بيانات قبل أن تفتح واتساب وتؤكد الإرسال.",
    stepNeed: "1. ما الذي تحتاجه؟",
    stepCompany: "2. الشركة المقترحة",
    stepService: "3. الخدمة",
    stepDetails: "4. تفاصيل التواصل",
    chooseNeed: "اختر نوع احتياجك",
    chooseCompany: "اختر الشركة",
    chooseService: "اختر الخدمة",
    unsureCompany: "فريق المجموعة يحدد الجهة المناسبة",
    name: "الاسم",
    city: "المدينة أو المنطقة",
    details: "اشرح احتياجك باختصار",
    contactTime: "وقت التواصل المفضل (اختياري)",
    namePlaceholder: "كيف نخاطبك؟",
    cityPlaceholder: "مثال: بغداد — المنصور",
    detailsPlaceholder: "المساحة، نوع المشروع، وما النتيجة التي تريدها...",
    contactPlaceholder: "مثال: بعد الساعة 4 مساءً",
    prepareWhatsApp: "جهّز طلبي على واتساب",
    copyMessage: "نسخ الرسالة",
    copied: "تم نسخ الرسالة",
    required: "اختر نوع الاحتياج، ثم أكمل الاسم والمدينة ووصف الطلب.",
    footerLine: "خبرات متخصصة تحت رؤية واحدة.",
    privacy: "لا نخزن بيانات الطلب في الموقع.",
    allRights: "جميع الحقوق محفوظة لمجموعة الريام",
    whatsappLabel: "واتساب المجموعة",
  },
  en: {
    nav: { journey: "The journey", companies: "Companies", about: "About", request: "Start a request" },
    heroEyebrow: "Six companies. One vision.",
    heroTitleA: "One group.",
    heroTitleB: "Every part of the place.",
    heroBody: "From infrastructure and construction to interiors, technology, cleaning and greenery—we bring specialist expertise together under one standard.",
    primaryCta: "Start a service request",
    secondaryCta: "Discover the group",
    promise: "From foundations to every detail",
    journeyEyebrow: "An integrated ecosystem",
    journeyTitle: "The right expertise at every stage.",
    journeyBody: "Instead of managing disconnected providers, Al Riam brings complementary specialists together to create and care for every space.",
    companiesEyebrow: "Group companies",
    companiesTitle: "Six disciplines. One presence.",
    companiesBody: "Each company keeps its identity and expertise while sharing a common standard for quality and organised delivery.",
    explore: "Explore company",
    requestCompany: "Request this service",
    services: "Core services",
    officialAccounts: "Official accounts",
    source: "Official source",
    close: "Close",
    aboutEyebrow: "Al Riam Group",
    aboutTitle: "We see a space as a system—not separate parts.",
    aboutBody: "A multidisciplinary Iraqi business group bringing engineering, craft, technology and services together for a clearer journey from the first idea to the final detail.",
    values: [
      { title: "Real specialisation", body: "Every need reaches the team equipped to understand and deliver it." },
      { title: "Clearer coordination", body: "One starting point and a structured request through the group’s WhatsApp." },
      { title: "Credible quality", body: "Official sources and clear content without unsupported promises." },
    ],
    requestEyebrow: "Structured WhatsApp request",
    requestTitle: "Tell us what you need. We’ll organise the rest.",
    requestBody: "Answer a few short questions and we will prepare a clear message for the Al Riam team. Nothing is sent until you open WhatsApp and confirm.",
    stepNeed: "1. What do you need?",
    stepCompany: "2. Suggested company",
    stepService: "3. Service",
    stepDetails: "4. Contact details",
    chooseNeed: "Choose your need",
    chooseCompany: "Choose a company",
    chooseService: "Choose a service",
    unsureCompany: "Let the group team route my request",
    name: "Name",
    city: "City or area",
    details: "Briefly describe your request",
    contactTime: "Preferred contact time (optional)",
    namePlaceholder: "How should we address you?",
    cityPlaceholder: "Example: Baghdad — Mansour",
    detailsPlaceholder: "Space, project type and the result you need...",
    contactPlaceholder: "Example: after 4 PM",
    prepareWhatsApp: "Prepare my WhatsApp request",
    copyMessage: "Copy message",
    copied: "Message copied",
    required: "Choose a need, then add your name, city and request details.",
    footerLine: "Specialist expertise under one vision.",
    privacy: "We do not store request data on this site.",
    allRights: "All rights reserved to Al Riam Group",
    whatsappLabel: "Group WhatsApp",
  },
} as const;

export type RequestDraft = {
  needId: string;
  companyId: CompanyId | "unsure" | "";
  service: string;
  name: string;
  city: string;
  details: string;
  contactTime: string;
};

export function buildWhatsAppMessage(locale: Locale, draft: RequestDraft): string {
  const company = companies.find((item) => item.id === draft.companyId);
  const need = requestNeeds.find((item) => item.id === draft.needId);
  const companyName = company ? company.legalName[locale] : locale === "ar" ? "توجيه من فريق المجموعة" : "Route by the group team";
  const empty = locale === "ar" ? "غير محدد" : "Not specified";

  if (locale === "ar") {
    return [
      "مرحبًا مجموعة الريام،",
      "أرغب في طلب خدمة، وهذه التفاصيل:",
      "",
      `الاسم: ${draft.name}`,
      `المدينة/المنطقة: ${draft.city}`,
      `نوع الاحتياج: ${need?.label.ar ?? empty}`,
      `الشركة: ${companyName}`,
      `الخدمة: ${draft.service || empty}`,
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
    `Need: ${need?.label.en ?? empty}`,
    `Company: ${companyName}`,
    `Service: ${draft.service || empty}`,
    `Request details: ${draft.details}`,
    `Preferred contact time: ${draft.contactTime || empty}`,
    "",
    "Please contact me to arrange the next step. Thank you.",
  ].join("\n");
}

export function buildWhatsAppUrl(locale: Locale, draft: RequestDraft): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage(locale, draft))}`;
}
