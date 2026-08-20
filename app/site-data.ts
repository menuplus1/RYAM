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
    index: "06",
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
    heroEyebrow: "مجموعة الريام · ست شركات متخصصة",
    heroTitleA: "خبرات تتكامل.",
    heroTitleB: "مكان يكتمل.",
    heroBody: "من البنية التحتية والإنشاء إلى التصميم الداخلي والتقنية والتنظيف والتنسيق الأخضر، تجمع مجموعة الريام شركات متخصصة ضمن مسار واحد واضح.",
    primaryCta: "ابدأ طلبك",
    secondaryCta: "استكشف خبراتنا",
    promise: "من الأساس إلى التفاصيل",
    journeyEyebrow: "رحلة المكان",
    journeyTitle: "الخبرة المناسبة، في المرحلة المناسبة.",
    journeyBody: "ست مراحل مترابطة بتسلسل واضح من 1 إلى 6، تبدأ بشركة سما الريام — أساس المجموعة — من البنية التحتية إلى اللمسة الأخيرة.",
    companiesEyebrow: "شركات المجموعة",
    companiesTitle: "ست شركات. معيار واحد.",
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
    stepCompany: "راجع الشركة المقترحة",
    stepService: "اختر الخدمة",
    stepDetails: "أضف بيانات التواصل",
    chooseNeed: "اختر ما يصف طلبك",
    chooseCompany: "اختر الشركة الأنسب",
    chooseService: "اختر الخدمة المطلوبة",
    unsureCompany: "دع فريق المجموعة يوجّه الطلب",
    continue: "متابعة",
    back: "رجوع",
    suggested: "الاقتراح الأنسب لطلبك",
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
    heroEyebrow: "Al Riam Group · Six specialist companies",
    heroTitleA: "Expertise, connected.",
    heroTitleB: "Spaces, complete.",
    heroBody: "From infrastructure and construction to interiors, technology, cleaning and green styling, Al Riam Group brings specialist companies together within one clear journey.",
    primaryCta: "Start your request",
    secondaryCta: "Explore our expertise",
    promise: "From foundations to every detail",
    journeyEyebrow: "The journey",
    journeyTitle: "The right expertise, at the right stage.",
    journeyBody: "Six connected stages in one clear 1-to-6 sequence, starting with Sama Al Riam—the group's foundation—from infrastructure to the final touch.",
    companiesEyebrow: "Our companies",
    companiesTitle: "Six companies. One shared standard.",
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
    stepCompany: "Review the suggested company",
    stepService: "Choose a service",
    stepDetails: "Add your contact details",
    chooseNeed: "Choose what best describes your request",
    chooseCompany: "Choose the best-fit company",
    chooseService: "Choose the service you need",
    unsureCompany: "Let the group team route my request",
    continue: "Continue",
    back: "Back",
    suggested: "Best fit for your request",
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
      "مرحبًا فريق مجموعة الريام،",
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
