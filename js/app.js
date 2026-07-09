/* ===================================================================
   NEXAURA TECH — Site script
   ---------------------------------------------------------------
   HOW THIS FILE IS ORGANIZED
   1. CONFIG            — backend base URL + endpoints
   2. CONTENT DATA       — static copy (nav, hero, why-us, forms…)
                            that has no backend table yet, plus the
                            DEFAULT_* fallbacks used for stats,
                            services, about, verse, contact info and
                            socials until the backend responds.
   3. ICONS              — inline SVG icon library
   4. TEMPLATES           — turn data into HTML strings
   5. RENDER              — first paint, using the defaults above
   6. DYNAMIC CONTENT      — fetches the live data from the backend
                            and swaps it into the page in place
   7. BEHAVIOUR            — nav, forms, careers, modal, chat
   8. ANIMATIONS           — scroll reveal, counters, tilt, spotlight,
                            marquee, scroll progress

   BACKEND CONNECTION
   not confirm yet but i am adding from local

   =================================================================== */

(function () {
  "use strict";

  /* ================= 1. CONFIG ================= */

  const CONFIG = {
    API_BASE: "https://nexaura-server.onrender.com",
    HEALTH_ENDPOINT: "/api/health",   // GET -> { status: "ok" },
    HEALTH_CHECK_TIMEOUT_MS: 4000,    //
    HEALTH_CHECK_INTERVAL_MS: 15000,  //
    ENDPOINTS: {
      stats: "/api/stats",
      services: "/api/services",
      about: "/api/about",
      verse: "/api/verse",
      siteInfo: "/api/site-info",
      socialLinks: "/api/social-links",
      enquiry: "/api/enquiries",              // POST { name, email, phone, service, message }
      hireDeveloper: "/api/hire-requests",    // POST { name, company, email, phone, role, engagement, details }
      jobs: "/api/careers/jobs",              // GET  -> [{ id, title, department, location, type, description }]
      applyJob: "/api/careers/apply"          // POST  multipart/form-data (supports resume file)
    }
  };

  /* ================= 2. CONTENT DATA ================= */

  const NAV_LINKS = [
    { href: "#why", label: "Why Us" },
    { href: "#services", label: "Services" },
    { href: "#hire", label: "Hire a Developer" },
    { href: "#careers", label: "Careers" },
    { href: "#about", label: "About" },
    { href: "#contact", label: "Contact" }
  ];

  const HERO = {
    eyebrow: "Secure Software & Web Solutions",
    titleLine1: "Secure. Smart.",
    titleEmphasis: "Scalable.",
    titleLine2: "Software built for growth.",
    lede: "Nexaura Tech designs and builds mobile apps, web apps, digital marketing campaigns and ERP systems that help your business run smarter — and safer.",
    primaryCta: { label: "Get a Free Callback", href: "#contact" },
    secondaryCta: { label: "Explore Our Services", href: "#services" },
    trust: ["Security-first builds", "Custom, not templated", "Direct dev access"]
  };

  // ---- Fallback content, used until the backend responds  ----
  const DEFAULT_STATS = [
    { value: 120, suffix: "+", label: "Projects Delivered" },
    { value: 45, suffix: "+", label: "Happy Clients" },
    { value: 8, suffix: "+", label: "Team Specialists" },
    { value: 24, suffix: "/7", label: "Support Availability" }
  ];

  const WHY_CARDS = [
    { icon: "shield", title: "Security built in, not bolted on", text: "Every build starts with security in mind — not patched in after something's gone wrong." },
    { icon: "layers", title: "One team, every layer", text: "Mobile, web, marketing and ERP from one team that already understands your project." },
    { icon: "chat", title: "Direct access to your team", text: "You talk to the people actually writing the code — not an account manager relaying messages." },
    { icon: "tag", title: "Clear pricing & timelines", text: "Agreed upfront, before we start — not renegotiated once the project's underway." },
    { icon: "sliders", title: "Custom-built, not recycled", text: "Everything is built around how your business actually works — no reused templates." },
    { icon: "target", title: "Support after launch", text: "We stick around after the build — real support, not radio silence once you've paid." }
  ];

  const DEFAULT_SERVICES = [
    { icon: "mobile", title: "Mobile App Development", text: "Fast, secure Android & iOS apps built around your users — from a first MVP to a full production app." },
    { icon: "code", title: "Web App Development", text: "Responsive, high-performance websites and web platforms that hold up under real traffic." },
    { icon: "trending", title: "Digital Marketing", text: "SEO, social media and paid campaigns that bring real customers, not just traffic." },
    { icon: "database", title: "ERP Software", text: "Custom ERP systems that connect inventory, sales, HR and finance into one place." }
  ];

  const TRUST_ITEMS = [
    { icon: "shieldOutline", label: "100% Custom-Built Solutions" },
    { icon: "lock", label: "Security-First Engineering" },
    { icon: "chat", label: "Direct Access to Your Team" },
    { icon: "targetSimple", label: "Support That Doesn't End at Launch" }
  ];

  const TECH_MARQUEE = ["React", "Node.js", "Flutter", "React Native", "PostgreSQL", "AWS", "Figma", "Next.js", "TypeScript", "Docker", "MongoDB", "GraphQL"];

  const HIRE_POINTS = [
    "Pre-vetted developers across mobile, web, ERP and QA",
    "Start in days, not months of interviewing",
    "Scale the team up or down as the project changes",
    "Direct communication — no relay through account managers"
  ];

  const HIRE_FORM_ROWS = [
    [{ id: "hire-name", name: "name", label: "Full Name", type: "text", required: true, autocomplete: "name" },
      { id: "hire-company", name: "company", label: "Company", type: "text", autocomplete: "organization" }],
    [{ id: "hire-email", name: "email", label: "Email Address", type: "email", required: true, autocomplete: "email" },
      { id: "hire-phone", name: "phone", label: "Phone Number", type: "tel", required: true, autocomplete: "tel" }],
    [{ id: "hire-role", name: "role", label: "Developer Type", type: "select", required: true,
      options: ["Mobile Developer", "Web / Frontend Developer", "Backend Developer", "Full-Stack Developer", "ERP Developer", "QA / Tester", "Not Sure Yet"] },
      { id: "hire-engagement", name: "engagement", label: "Engagement", type: "select", required: true,
        options: ["Full-Time", "Part-Time", "Project-Based"] }],
    [{ id: "hire-details", name: "details", label: "Project Details", type: "textarea", full: true, placeholder: "What are you building, and what should this developer already know?" }]
  ];

  const CALLBACK_FORM_ROWS = [
    [{ id: "name", name: "name", label: "Full Name", type: "text", required: true, autocomplete: "name", full: true }],
    [{ id: "phone", name: "phone", label: "Phone Number", type: "tel", required: true, autocomplete: "tel" },
      { id: "email", name: "email", label: "Email Address", type: "email", required: true, autocomplete: "email" }],
    [{ id: "service", name: "service", label: "Service Interested In", type: "select", required: true, full: true,
      options: ["Mobile App", "Web App", "Digital Marketing", "ERP Software", "Not Sure Yet"] }],
    [{ id: "message", name: "message", label: "Message (optional)", type: "textarea", full: true, placeholder: "A little about your project…" }]
  ];

  const APPLY_FORM_ROWS = [
    [{ id: "apply-name", name: "name", label: "Full Name", type: "text", required: true, autocomplete: "name" },
      { id: "apply-email", name: "email", label: "Email Address", type: "email", required: true, autocomplete: "email" }],
    [{ id: "apply-phone", name: "phone", label: "Phone Number", type: "tel", required: true, autocomplete: "tel" },
      { id: "apply-experience", name: "experience", label: "Experience", type: "select",
        options: ["Fresher", "1–2 years", "3–5 years", "5+ years"] }],
    [{ id: "apply-portfolio", name: "portfolio", label: "Portfolio URL", type: "url", placeholder: "https://" },
      { id: "apply-linkedin", name: "linkedin", label: "LinkedIn URL", type: "url", placeholder: "https://linkedin.com/in/..." }],
    [{ id: "apply-resume", name: "resume", label: "Resume (PDF or Word)", type: "file", accept: ".pdf,.doc,.docx", full: true }],
    [{ id: "apply-message", name: "message", label: "Why you?", type: "textarea", full: true, placeholder: "A couple of lines about why you're a fit…" }]
  ];

  const DEFAULT_ABOUT = {
    heading: "We build software, and we stick around after we build it.",
    paragraphs: [
      "I'm Mohit Kumar, and I started Nexaura Tech because I'd seen the same story play out too many times — a business pays someone to build an app or a website, it looks fine on launch day, and six months later there's a bug nobody can fix or a developer who's stopped replying.",
      "We work across four areas — mobile apps, web apps, digital marketing and ERP software — because a client shouldn't have to explain the same project to three different vendors. Security isn't an add-on here; it gets planned in from the start of every build.",
      "Small team, direct communication, clear pricing upfront. If you're tired of vendors who disappear the moment the invoice clears, that's exactly who we built this company for."
    ],
    quote: "I run the whole Nexaura Verse group myself — Nexaura Tech, Nexaura Academy and Nexaura Commerce are all under one name because I wanted them held to the same standard: secure, no shortcuts, and no vanishing once the work's done.",
    name: "Mohit Kumar",
    role: "Founder & CEO, Nexaura Tech",
    initials: "MK"
  };

  const DEFAULT_VERSE_CARDS = [
    { tag: "Nexaura Academy", tagClass: "academy", title: "Learn to build what we build.", text: "Courses in web development, app development, data structures & algorithms and more — for beginners and working professionals. Learn. Build. Lead.", link: "Visit Nexaura Academy →", href: "#" },
    { tag: "Coming Soon", tagClass: "commerce", title: "Nexaura Commerce", text: "Fast, tech-driven commerce, inspired by platforms like Zepto — built on the same standards as everything else we do.", link: "Get notified →", href: "#" }
  ];

  // Contact info rows: icon is a frontend-only detail (backend has no
  // icon column), the label/value text comes from /api/site-info.
  // so these are icons dict
  const DEFAULT_CONTACT_INFO = [
    { icon: "phone", label: "Call or WhatsApp", value: "+91 00000 00000" },
    { icon: "mail", label: "Email", value: "hello@nexauratech.com" },
    { icon: "pin", label: "Office", value: "Your city, India" },
    { icon: "clock", label: "Hours", value: "Mon–Sat, 10am–7pm IST" }
  ];
  const DEFAULT_WHATSAPP_NUMBER = "910000000000";
  const DEFAULT_MAP_EMBED_URL = "";

  const FOOTER_COLUMNS = [
    { title: "Quick Links", links: [{ label: "Why Us", href: "#why" }, { label: "Services", href: "#services" }, { label: "Hire a Developer", href: "#hire" }, { label: "About", href: "#about" }, { label: "Contact", href: "#contact" }] },
    { title: "Services", links: [{ label: "Mobile Apps", href: "#services" }, { label: "Web Apps", href: "#services" }, { label: "Digital Marketing", href: "#services" }, { label: "ERP Software", href: "#services" }] },
    { title: "Company", links: [{ label: "Careers", href: "#careers" }, { id: "footer-phone", label: "+91 00000 00000" }, { id: "footer-email", label: "hello@nexauratech.com" }, { label: "Part of Nexaura Verse →", href: "#verse" }] }
  ];

  // icon key defaults to the platform name (linkedin/instagram/x), which
  // is exactly what the backend's `platform` column stores.
  const DEFAULT_SOCIAL_LINKS = [
    { key: "linkedin", href: "#", label: "LinkedIn" },
    { key: "instagram", href: "#", label: "Instagram" },
    { key: "x", href: "#", label: "X" }
  ];

  const CHAT_OPTIONS = [
    { action: "quote", label: "Get a Free Quote" },
    { action: "services", label: "Explore Our Services" },
    { action: "human", label: "Talk to a Human" },
    { action: "whatsapp", label: "Chat on WhatsApp" }
  ];

  // ---- Mutable state — starts as the defaults above, then gets
  // overwritten section-by-section as the backend responds. ----
  const state = {
    stats: DEFAULT_STATS,
    services: DEFAULT_SERVICES,
    about: DEFAULT_ABOUT,
    verseCards: DEFAULT_VERSE_CARDS,
    contactInfo: DEFAULT_CONTACT_INFO,
    whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
    mapEmbedUrl: DEFAULT_MAP_EMBED_URL,
    socialLinks: DEFAULT_SOCIAL_LINKS,
    // null = "haven't checked yet" (forms stay disabled until we know).
    // true/false = last known result of pinging CONFIG.HEALTH_ENDPOINT.
    backendOnline: null
  };

  function whatsappLink() {
    const digits = String(state.whatsappNumber || "").replace(/\D/g, "") || DEFAULT_WHATSAPP_NUMBER;
    return `https://wa.me/${digits}?text=Hi%20Nexaura%20Tech%2C%20I%27d%20like%20to%20know%20more%20about%20your%20services.`;
  }

  /* ================= 3. ICONS ================= */
  // Inner <path>/<circle>/... markup only — wrapped by icon() below.
  const ICONS = {
    check: '<circle cx="12" cy="12" r="10"/><polyline points="8 12 11 15 16 9"/>',
    shield: '<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
    shieldOutline: '<path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/>',
    layers: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    tag: '<path d="M20.59 13.41 11 3.83A2 2 0 0 0 9.6 3.2L3.2 9.6A2 2 0 0 0 3.83 11l9.58 9.59a2 2 0 0 0 2.82 0l4.36-4.36a2 2 0 0 0 0-2.82z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="4.9" y1="4.9" x2="9.2" y2="9.2"/><line x1="14.8" y1="14.8" x2="19.1" y2="19.1"/><line x1="14.8" y1="9.2" x2="19.1" y2="4.9"/><line x1="4.9" y1="19.1" x2="9.2" y2="14.8"/>',
    targetSimple: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    trending: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
    arrow: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.4 2.1L8.1 9.6a16 16 0 0 0 6 6l1.1-1.1a2 2 0 0 1 2.1-.4c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    x: '<line x1="4" y1="4" x2="20" y2="20"/><line x1="20" y1="4" x2="4" y2="20"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    warning: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>'
  };

  function icon(key, cls) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${cls ? ` class="${cls}"` : ""}>${ICONS[key] || ""}</svg>`;
  }

  /* ================= helpers ================= */

  const qs = (sel, ctx) => (ctx || document).querySelector(sel);
  const qsa = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  function renderField(f) {
    const req = f.required ? "required" : "";
    const wrapClass = f.full ? "field field-full" : "field";
    if (f.type === "select") {
      return `<div class="${wrapClass}"><label for="${f.id}">${f.label}</label>
        <select id="${f.id}" name="${f.name}" ${req}>
          <option value="" selected disabled>Choose one…</option>
          ${f.options.map((o) => `<option>${esc(o)}</option>`).join("")}
        </select></div>`;
    }
    if (f.type === "textarea") {
      return `<div class="${wrapClass}"><label for="${f.id}">${f.label}</label>
        <textarea id="${f.id}" name="${f.name}" placeholder="${esc(f.placeholder || "")}"></textarea></div>`;
    }
    if (f.type === "file") {
      return `<div class="${wrapClass}"><label for="${f.id}">${f.label}</label>
        <input id="${f.id}" name="${f.name}" type="file" accept="${f.accept || ""}"></div>`;
    }
    return `<div class="${wrapClass}"><label for="${f.id}">${f.label}</label>
      <input id="${f.id}" name="${f.name}" type="${f.type}" ${req} autocomplete="${f.autocomplete || "off"}" placeholder="${esc(f.placeholder || "")}"></div>`;
  }

  function renderRows(rows) {
    return rows.map((row) =>
      row.length === 1 && row[0].full !== false
        ? renderField(row[0])
        : `<div class="field-row">${row.map(renderField).join("")}</div>`
    ).join("");
  }

  /* ---- Section-inner templates, reused for both first paint and
     later refreshes once the backend responds ---- */

  function statsGridHTML(items) {
    return items.map((s) => `
      <div class="stat-item reveal">
        <div class="stat-number" data-count="${s.value}" data-suffix="${esc(s.suffix)}">0${esc(s.suffix)}</div>
        <div class="stat-label">${esc(s.label)}</div>
      </div>`).join("");
  }

  function servicesGridHTML(items) {
    return items.map((s, i) => `
      <div class="service-card reveal tilt-card" style="--d:${i * 80}ms">
        <div class="service-icon">${icon(s.icon)}</div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
        <a class="service-link" href="#contact">Get a callback ${icon("arrow")}</a>
      </div>`).join("");
  }

  function verseGridHTML(items) {
    return items.map((v) => `
      <div class="verse-card reveal tilt-card">
        <span class="verse-tag ${esc(v.tagClass)}">${esc(v.tag)}</span>
        <h3>${esc(v.title)}</h3>
        <p>${esc(v.text)}</p>
        <a href="${esc(v.href)}">${esc(v.link)}</a>
      </div>`).join("");
  }

  function contactInfoListHTML(items) {
    return items.map((c) => `
      <div class="info-item"><div class="ic">${icon(c.icon)}</div><div><strong>${esc(c.label)}</strong><span>${esc(c.value)}</span></div></div>`).join("");
  }

  function socialRowHTML(items) {
    return items.map((s) => `<a href="${esc(s.href)}" aria-label="${esc(s.label)}">${icon(s.key)}</a>`).join("");
  }

  function mapEmbedHTML(url) {
    return url
      ? `<iframe src="${esc(url)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="width:100%;height:100%;border:0;border-radius:inherit;"></iframe>`
      : `Google Map embed goes here`;
  }

  /* ================= 4. TEMPLATES (full sections) ================= */

  function tHeader() {
    return `
    <header class="site-header">
      <div class="container nav">
        <a class="brand" href="#top"><img src="icon.svg" alt="" width="36" height="36">Nexaura Tech</a>
        <nav id="nav-links" class="nav-links" aria-label="Primary">
          ${NAV_LINKS.map((l) => `<a href="${l.href}">${l.label}</a>`).join("")}
        </nav>
        <div class="nav-actions">
          <a class="btn btn-outline header-cta" href="#contact">Get a Callback</a>
          <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Toggle menu"><span></span></button>
        </div>
      </div>
    </header>`;
  }

  function tHero() {
    return `
    <section class="hero" id="top">
      <div class="hero-glow" aria-hidden="true"></div>
      <span class="hero-blob blob-a" aria-hidden="true"></span>
      <span class="hero-blob blob-b" aria-hidden="true"></span>
      <div class="container hero-grid">
        <div class="reveal">
          <p class="eyebrow">${HERO.eyebrow}</p>
          <h1>${HERO.titleLine1} <span class="grad-text">${HERO.titleEmphasis}</span><br>${HERO.titleLine2}</h1>
          <p class="lede">${HERO.lede}</p>
          <div class="hero-actions">
            <a class="btn btn-primary btn-glow" href="${HERO.primaryCta.href}">${HERO.primaryCta.label}</a>
            <a class="btn btn-outline" href="${HERO.secondaryCta.href}">${HERO.secondaryCta.label}</a>
          </div>
          <ul class="hero-trust">
            ${HERO.trust.map((t) => `<li>${icon("check")}${t}</li>`).join("")}
          </ul>
        </div>
        <div class="hero-art reveal" aria-hidden="true">
          <div class="mock-window float-slow">
            <div class="bar"><span></span><span></span><span></span></div>
            <div class="body">
              <div class="side"><i></i><i></i><i></i><i></i></div>
              <div class="main">
                <b style="--h:40%"></b><b style="--h:70%"></b><b style="--h:55%"></b><b style="--h:90%"></b><b style="--h:35%"></b>
              </div>
            </div>
          </div>
          <div class="mock-phone float-slower">
            <div class="screen">
              <div class="row"></div>
              <div class="row short"></div>
              <div class="row"></div>
              <div class="chip"></div>
            </div>
          </div>
          <div class="mock-badge pulse-ring">${icon("lock")}</div>
        </div>
      </div>
    </section>`;
  }

  function tStats() {
    return `
    <section class="stats">
      <div class="container stats-grid" id="stats-grid">
        ${statsGridHTML(state.stats)}
      </div>
    </section>`;
  }

  function tWhy() {
    return `
    <section class="why" id="why">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">Why Nexaura Tech</p>
          <h2>Built differently, on purpose.</h2>
          <p>Most software vendors look the same once you dig in. Here's what we actually do differently.</p>
        </div>
        <div class="why-grid">
          ${WHY_CARDS.map((c, i) => `
            <div class="why-card reveal tilt-card" style="--d:${i * 70}ms">
              <div class="why-icon">${icon(c.icon)}</div>
              <h3>${c.title}</h3>
              <p>${c.text}</p>
            </div>`).join("")}
        </div>
      </div>
    </section>`;
  }

  function tServices() {
    return `
    <section class="services" id="services">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">What We Build</p>
          <h2>Four services. One team.</h2>
          <p>Whatever stage your business is at, these are the four things we spend our time building.</p>
        </div>
        <div class="services-grid" id="services-grid">
          ${servicesGridHTML(state.services)}
        </div>
      </div>
    </section>`;
  }

  function tMarquee() {
    const row = TECH_MARQUEE.map((t) => `<span>${t}</span>`).join('<span class="dot">&bull;</span>');
    return `
    <section class="marquee-section" aria-hidden="true">
      <p class="marquee-label">Built with the tools you already trust</p>
      <div class="marquee-track">
        <div class="marquee-group">${row}</div>
        <div class="marquee-group">${row}</div>
      </div>
    </section>`;
  }

  function tTrust() {
    return `
    <section class="trust">
      <div class="container trust-grid">
        ${TRUST_ITEMS.map((t) => `
          <div class="trust-item reveal">${icon(t.icon)}<span>${t.label}</span></div>`).join("")}
      </div>
    </section>`;
  }

  function tHire() {
    return `
    <section class="hire" id="hire">
      <div class="container hire-grid">
        <div class="reveal">
          <p class="eyebrow">Hire From Us</p>
          <h2>Need an extra pair of hands, not another vendor?</h2>
          <p>Bring a Nexaura developer onto your team — full-time, part-time, or just for the length of one project. Same standards we hold ourselves to, working inside your workflow.</p>
          <ul class="hire-points">
            ${HIRE_POINTS.map((p) => `<li>${icon("check")}${p}</li>`).join("")}
          </ul>
        </div>
        <div class="form-card reveal">
          <h3>Request a Developer</h3>
          <p class="sub">Tell us what you need — we'll come back with the right fit within 2 business days.</p>
          <div class="form-success" id="hire-success">${icon("check")}Thanks! We'll be in touch within 2 business days with the right fit.</div>
          <div class="form-error" id="hire-error">${icon("warning")}<span></span></div>
          <form id="hire-form" novalidate>
            ${renderRows(HIRE_FORM_ROWS)}
            <button class="btn btn-primary btn-block btn-glow" type="submit">Request a Developer</button>
            <p class="form-note">By submitting, you agree to be contacted about your enquiry. We don't spam, ever.</p>
          </form>
        </div>
      </div>
    </section>`;
  }

  function tAbout() {
    const a = state.about;
    return `
    <section id="about">
      <div class="container about-grid">
        <div class="reveal">
          <p class="eyebrow">About Us</p>
          <h2 id="about-heading" style="margin-bottom:22px;">${esc(a.heading)}</h2>
          <div id="about-paragraphs">${a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
        </div>
        <div class="founder-card reveal glow-border">
          <p>&ldquo;<span id="about-quote">${esc(a.quote)}</span>&rdquo;</p>
          <div class="sig">
            <div class="founder-avatar" id="founder-initials">${esc(a.initials)}</div>
            <div><strong id="founder-name">${esc(a.name)}</strong><small id="founder-role">${esc(a.role)}</small></div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function tVerse() {
    return `
    <section class="verse" id="verse">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">Part of Nexaura Verse</p>
          <h2>Nexaura Tech is one part of a bigger group.</h2>
          <p>Same founder, same standards, across everything that carries the Nexaura name.</p>
        </div>
        <div class="verse-grid" id="verse-grid">
          ${verseGridHTML(state.verseCards)}
        </div>
      </div>
    </section>`;
  }

  function tCareers() {
    return `
    <section class="careers" id="careers">
      <div class="container">
        <div class="section-head reveal">
          <p class="eyebrow">Careers</p>
          <h2>Build with us, not just for a client.</h2>
          <p>We're a small team by choice. If you'd rather ship real work than sit in status meetings, this is where our open roles will show up.</p>
        </div>
        <div class="jobs-toolbar reveal">
          <div class="jobs-filter">
            <label for="job-dept" class="visually-hidden">Filter by department</label>
            <select id="job-dept"><option value="all">All Departments</option></select>
          </div>
          <button class="btn btn-outline" id="jobs-refresh" type="button">Refresh Openings</button>
        </div>
        <!-- Job listings are fetched from the backend at runtime — see CONFIG.ENDPOINTS.jobs above. -->
        <div class="jobs-list reveal" id="jobs-list" aria-live="polite">
          <div class="jobs-state"><span class="spinner" aria-hidden="true"></span>Loading open positions…</div>
        </div>
      </div>
    </section>`;
  }

  function tContact() {
    return `
    <section id="contact">
      <div class="container contact-grid">
        <div class="reveal">
          <p class="eyebrow">Get In Touch</p>
          <h2>Have a project in mind? Let's build it securely.</h2>
          <p style="color:var(--slate); margin-top:14px;">However you'd rather reach us — a form, WhatsApp, or our chatbot — we'll get back to you within 24 hours.</p>
          <div class="info-list" id="contact-info-list">
            ${contactInfoListHTML(state.contactInfo)}
          </div>
          <div class="map-placeholder" id="map-embed">${mapEmbedHTML(state.mapEmbedUrl)}</div>
        </div>
        <div class="form-card reveal">
          <h3>Request a Callback</h3>
          <p class="sub">Short and simple — our team will call you back within 24 hours.</p>
          <div class="form-success" id="form-success">${icon("check")}Thanks! Our team will call you back within 24 hours.</div>
          <div class="form-error" id="form-error">${icon("warning")}<span></span></div>
          <form id="callback-form" novalidate>
            ${renderRows(CALLBACK_FORM_ROWS)}
            <button class="btn btn-primary btn-block btn-glow" type="submit">Request a Callback</button>
            <p class="form-note">By submitting, you agree to be contacted about your enquiry. We don't spam, ever.</p>
          </form>
        </div>
      </div>
    </section>`;
  }

  function tFooter() {
    return `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <a class="brand" href="#top"><img src="icon.svg" alt="" width="36" height="36">Nexaura Tech</a>
          <p>Secure mobile apps, web apps, digital marketing and ERP solutions for growing businesses.</p>
          <div class="social-row" id="social-row">
            ${socialRowHTML(state.socialLinks)}
          </div>
        </div>
        ${FOOTER_COLUMNS.map((col) => `
          <div class="footer-col">
            <h4>${col.title}</h4>
            <ul>${col.links.map((l) => l.href ? `<li><a href="${l.href}">${l.label}</a></li>` : `<li><span${l.id ? ` id="${l.id}"` : ""}>${l.label}</span></li>`).join("")}</ul>
          </div>`).join("")}
      </div>
      <div class="container footer-bottom">
        <span>© <span id="year"></span> Nexaura Tech. All rights reserved.</span>
        <span>Secure Software &amp; Web Solutions — Part of Nexaura Verse</span>
      </div>
    </footer>`;
  }

  function tModal() {
    return `
    <div class="modal" id="apply-modal" aria-hidden="true">
      <div class="modal-backdrop" data-close-modal></div>
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="apply-title">
        <button class="modal-close" type="button" data-close-modal aria-label="Close">${icon("close")}</button>
        <h3 id="apply-title">Apply for <span id="apply-role">this role</span></h3>
        <p class="sub" id="apply-meta"></p>
        <div class="form-success" id="apply-success">${icon("check")}Thanks for applying! We'll review your application and get back to you soon.</div>
        <div class="form-error" id="apply-error">${icon("warning")}<span></span></div>
        <form id="apply-form" novalidate enctype="multipart/form-data">
          <input type="hidden" id="apply-job-id" name="jobId">
          <input type="hidden" id="apply-job-title" name="jobTitle">
          ${renderRows(APPLY_FORM_ROWS)}
          <button class="btn btn-primary btn-block btn-glow" type="submit">Submit Application</button>
          <p class="form-note">By applying, you agree to be contacted about this role.</p>
        </form>
      </div>
    </div>`;
  }

  function tFabStack() {
    return `
    <div class="fab-stack">
      <div class="chat-panel" id="chat-panel">
        <div class="chat-head">
          <span class="dot"></span>
          <div><strong>Nexa</strong><small>Usually replies in a few minutes</small></div>
          <button class="chat-close" type="button" aria-label="Close chat">${icon("close")}</button>
        </div>
        <div class="chat-body" id="chat-body">
          <div class="chat-bubble">👋 Hi, I'm Nexa — Nexaura Tech's virtual assistant. How can I help you today?</div>
          <div class="chat-options">
            ${CHAT_OPTIONS.map((o) => `<button type="button" data-action="${o.action}">${o.label}</button>`).join("")}
          </div>
        </div>
      </div>
      <a class="fab fab-whatsapp" id="whatsapp-fab" href="${whatsappLink()}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${icon("phone")}</a>
      <button class="fab fab-chat" type="button" aria-expanded="false" aria-controls="chat-panel" aria-label="Open chat">
        <span class="fab-ping"></span>${icon("chat")}
      </button>
    </div>`;
  }

  function tBackendBanner() {
    return `
    <div class="backend-status-banner" id="backend-status-banner" role="alert" aria-live="assertive">
      <span class="backend-status-icon">${icon("warning")}</span>
      <span>We can't reach our server right now, so forms are temporarily disabled. Please try again shortly.</span>
    </div>`;
  }

  // Injected once at boot since there's no guarantee the site's own
  // stylesheet has rules for a banner it didn't originally ship with.
  function injectBackendBannerStyles() {
    if (qs("#backend-status-banner-styles")) return;
    const style = document.createElement("style");
    style.id = "backend-status-banner-styles";
    style.textContent = `
      .backend-status-banner {
        position: fixed; top: 0; left: 0; right: 0; z-index: 10000;
        display: flex; align-items: center; justify-content: center; gap: 8px;
        background: #b91c1c; color: #fff; font-size: 14px; font-weight: 500;
        padding: 10px 16px; text-align: center;
        transform: translateY(-100%); transition: transform .25s ease;
      }
      .backend-status-banner.show { transform: translateY(0); }
      .backend-status-icon svg { width: 18px; height: 18px; display: block; }
      .backend-offline-disabled { opacity: .55; cursor: not-allowed !important; }
    `;
    document.head.appendChild(style);
  }

  /* Job card / careers templates (data comes from the backend, not CONTENT DATA above) */

  function jobCardHTML(job) {
    const dept = job.department || job.type || "General";
    const location = job.location || "Remote / On-site";
    const type = job.type || "Full-Time";
    return `
      <div class="job-card reveal" data-dept="${esc(dept)}">
        <div>
          <span class="job-tag">${esc(dept)}</span>
          <h3>${esc(job.title || "Open Role")}</h3>
          <div class="job-meta"><span>${esc(location)}</span><span>${esc(type)}</span></div>
        </div>
        <button class="btn btn-primary apply-btn" type="button"
          data-job-id="${esc(job.id || "")}" data-job-title="${esc(job.title || "")}" data-job-meta="${esc(dept)} · ${esc(location)}">
          Apply Now
        </button>
      </div>`;
  }

  function generalApplyCardHTML() {
    return `
      <div class="general-apply-card reveal">
        <div><h3>Don't see the right role?</h3><p>Send a general application — we'll reach out when something fits.</p></div>
        <button class="btn btn-outline apply-btn" type="button" style="border-color:rgba(255,255,255,0.35); color:#fff;"
          data-job-id="" data-job-title="General Application" data-job-meta="Open to future roles">
          Apply Anyway
        </button>
      </div>`;
  }

  /* ================= 5. RENDER (first paint) ================= */

  function renderPage() {
    const appRoot = qs("#app-root");
    const overlayRoot = qs("#overlay-root");
    appRoot.innerHTML = tHeader() + `<main id="main">${tHero() + tStats() + tWhy() + tServices() + tMarquee() + tTrust() + tHire() + tAbout() + tVerse() + tCareers() + tContact()}</main>` + tFooter();
    overlayRoot.innerHTML = tModal() + tFabStack() + tBackendBanner();
  }

  /* ================= 6. DYNAMIC CONTENT (backend) ================= */

  async function fetchJSON(endpoint) {
    const res = await fetch(CONFIG.API_BASE + endpoint);
    if (!res.ok) throw new Error(`${endpoint} responded with ${res.status}`);
    return res.json();
  }

  // Pings CONFIG.HEALTH_ENDPOINT with a short timeout so a dead server
  // (rather than a slow one) is reported back quickly. Returns a plain
  // boolean — never throws.
  async function pingBackend() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.HEALTH_CHECK_TIMEOUT_MS);
    try {
      const res = await fetch(CONFIG.API_BASE + CONFIG.HEALTH_ENDPOINT, {
        signal: controller.signal,
        cache: "no-store"
      });
      return res.ok;
    } catch (err) {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  // Single source of truth for "is the backend up" — toggles the banner,
  // enables/disables every form's submit button, and updates state so
  // the submit handlers themselves can refuse to fire while offline.
  function setBackendStatus(online) {
    const changedToOffline = state.backendOnline !== false && online === false;
    state.backendOnline = online;

    const banner = qs("#backend-status-banner");
    if (banner) banner.classList.toggle("show", !online);

    qsa('#callback-form button[type="submit"], #hire-form button[type="submit"], #apply-form button[type="submit"]')
      .forEach((btn) => {
        btn.disabled = !online;
        btn.classList.toggle("backend-offline-disabled", !online);
      });

    if (changedToOffline) {
      console.warn(`[Nexaura] Backend at ${CONFIG.API_BASE} is unreachable — forms are disabled until it comes back.`);
    }
  }

  // Checks once immediately, then keeps checking on an interval for as
  // long as the tab stays open, so the banner clears itself automatically
  // if the backend comes back without the visitor reloading the page.
  function startBackendHealthMonitor() {
    const check = async () => setBackendStatus(await pingBackend());
    check();
    setInterval(check, CONFIG.HEALTH_CHECK_INTERVAL_MS);
  }

  function refreshStats(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return;
    state.stats = rows.map((r) => ({ value: r.value, suffix: r.suffix || "", label: r.label }));
    const grid = qs("#stats-grid");
    if (!grid) return;
    grid.innerHTML = statsGridHTML(state.stats);
    staggerReveal(qsa(".reveal", grid));
    initCounters(qsa(".stat-number", grid));
  }

  function refreshServices(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return;
    state.services = rows.map((r) => ({ icon: r.icon, title: r.title, text: r.description }));
    const grid = qs("#services-grid");
    if (!grid) return;
    grid.innerHTML = servicesGridHTML(state.services);
    staggerReveal(qsa(".reveal", grid));
    initTilt(qsa(".tilt-card", grid));
  }

  function refreshAbout(row) {
    if (!row) return;
    state.about = {
      heading: row.heading || DEFAULT_ABOUT.heading,
      paragraphs: Array.isArray(row.paragraphs) ? row.paragraphs : DEFAULT_ABOUT.paragraphs,
      quote: row.quote || DEFAULT_ABOUT.quote,
      name: row.founderName || DEFAULT_ABOUT.name,
      role: row.founderRole || DEFAULT_ABOUT.role,
      initials: row.founderInitials || DEFAULT_ABOUT.initials
    };
    const a = state.about;
    const heading = qs("#about-heading");
    const paras = qs("#about-paragraphs");
    const quote = qs("#about-quote");
    const name = qs("#founder-name");
    const role = qs("#founder-role");
    const initials = qs("#founder-initials");
    if (heading) heading.textContent = a.heading;
    if (paras) paras.innerHTML = a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
    if (quote) quote.textContent = a.quote;
    if (name) name.textContent = a.name;
    if (role) role.textContent = a.role;
    if (initials) initials.textContent = a.initials;
  }

  function refreshVerse(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return;
    state.verseCards = rows.map((r) => ({ tag: r.tag, tagClass: r.tagType, title: r.title, text: r.description, link: r.linkText, href: r.linkUrl }));
    const grid = qs("#verse-grid");
    if (!grid) return;
    grid.innerHTML = verseGridHTML(state.verseCards);
    staggerReveal(qsa(".reveal", grid));
    initTilt(qsa(".tilt-card", grid));
  }

  function refreshSiteInfo(row) {
    if (!row) return;
    state.contactInfo = [
      { icon: "phone", label: "Call or WhatsApp", value: row.whatsapp || DEFAULT_CONTACT_INFO[0].value },
      { icon: "mail", label: "Email", value: row.email || DEFAULT_CONTACT_INFO[1].value },
      { icon: "pin", label: "Office", value: row.location || DEFAULT_CONTACT_INFO[2].value },
      { icon: "clock", label: "Hours", value: row.hours || DEFAULT_CONTACT_INFO[3].value }
    ];
    state.whatsappNumber = row.whatsapp || DEFAULT_WHATSAPP_NUMBER;
    state.mapEmbedUrl = row.mapEmbedUrl || "";

    const list = qs("#contact-info-list");
    if (list) list.innerHTML = contactInfoListHTML(state.contactInfo);

    const map = qs("#map-embed");
    if (map) map.innerHTML = mapEmbedHTML(state.mapEmbedUrl);

    const waFab = qs("#whatsapp-fab");
    if (waFab) waFab.href = whatsappLink();

    // Keep the footer's "Company" column phone/email in sync with the
    // same backend values used in the Contact section above — these
    // were previously hardcoded and never updated.
    const footerPhone = qs("#footer-phone");
    if (footerPhone) footerPhone.textContent = row.whatsapp || DEFAULT_CONTACT_INFO[0].value;
    const footerEmail = qs("#footer-email");
    if (footerEmail) footerEmail.textContent = row.email || DEFAULT_CONTACT_INFO[1].value;
  }

  function refreshSocialLinks(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return;
    state.socialLinks = rows
      .filter((r) => r.isActive === undefined || r.isActive === 1 || r.isActive === true)
      .map((r) => ({ key: r.platform, href: r.url, label: capitalize(r.platform) }));
    const row = qs("#social-row");
    if (row) row.innerHTML = socialRowHTML(state.socialLinks);
  }

  // Each section fails independently — one bad endpoint (or the backend
  // being offline entirely) never blocks the rest of the page from
  // updating, and the defaults stay in place for anything that fails.
  async function loadDynamicContent() {
    const jobs = [
      ["stats", CONFIG.ENDPOINTS.stats, refreshStats],
      ["services", CONFIG.ENDPOINTS.services, refreshServices],
      ["about", CONFIG.ENDPOINTS.about, refreshAbout],
      ["verse cards", CONFIG.ENDPOINTS.verse, refreshVerse],
      ["site info", CONFIG.ENDPOINTS.siteInfo, refreshSiteInfo],
      ["social links", CONFIG.ENDPOINTS.socialLinks, refreshSocialLinks]
    ];
    await Promise.all(jobs.map(async ([label, endpoint, apply]) => {
      try {
        apply(await fetchJSON(endpoint));
      } catch (err) {
        console.warn(`[Nexaura] Could not load "${label}" from ${CONFIG.API_BASE}${endpoint} — keeping default content. Is the backend running?`, err);
      }
    }));
  }

  /* ================= 7. BEHAVIOUR ================= */

  // Thrown by postJSON/postForm when fetch() itself fails (server not
  // running / CORS / DNS) as opposed to the server responding with an
  // error status — the two get handled differently by the forms below.
  function networkError(cause) {
    return Object.assign(new Error("network"), { isNetworkError: true, cause });
  }

  async function postJSON(endpoint, data) {
    let res;
    try {
      res = await fetch(CONFIG.API_BASE + endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    } catch (err) {
      console.warn(`[Nexaura] Could not reach ${CONFIG.API_BASE}${endpoint} — is the backend running?`, err);
      throw networkError(err);
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(body.error || "Something went wrong"), { status: res.status });
    return body;
  }

  async function postForm(endpoint, formData) {
    let res;
    try {
      res = await fetch(CONFIG.API_BASE + endpoint, { method: "POST", body: formData });
    } catch (err) {
      console.warn(`[Nexaura] Could not reach ${CONFIG.API_BASE}${endpoint} — is the backend running?`, err);
      throw networkError(err);
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(body.error || "Something went wrong"), { status: res.status });
    return body;
  }

  function initNav() {
    const toggle = qs(".nav-toggle");
    const links = qs("#nav-links");
    if (!toggle || !links) return;
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    qsa("a", links).forEach((a) => a.addEventListener("click", () => {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }));
  }

  function initYear() {
    const el = qs("#year");
    if (el) el.textContent = new Date().getFullYear();
  }

  function initChat() {
    const chatFab = qs(".fab-chat");
    const panel = qs("#chat-panel");
    const closeBtn = qs(".chat-close");
    if (!chatFab || !panel) return;
    const toggle = (open) => {
      panel.classList.toggle("is-open", open);
      chatFab.setAttribute("aria-expanded", String(open));
    };
    chatFab.addEventListener("click", () => toggle(!panel.classList.contains("is-open")));
    if (closeBtn) closeBtn.addEventListener("click", () => toggle(false));
    qsa(".chat-options button", panel).forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        if (action === "quote") document.getElementById("hire")?.scrollIntoView({ behavior: "smooth" });
        else if (action === "services") document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
        else if (action === "human") document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        else if (action === "whatsapp") qs("#whatsapp-fab")?.click();
        toggle(false);
      });
    });
  }

  function toggleFormSuccess(form, successEl, show) {
    if (successEl) successEl.classList.toggle("show", show);
    form.classList.toggle("is-hidden", show);
  }

  function showFormError(errorEl, message) {
    if (!errorEl) return;
    const span = errorEl.querySelector("span");
    if (span) span.textContent = message || "Something went wrong. Please try again.";
    errorEl.classList.add("show");
  }

  function clearFormError(errorEl) {
    if (errorEl) errorEl.classList.remove("show");
  }

  function bindSimpleForm({ formId, successId, errorId, endpoint, buildPayload }) {
    const form = document.getElementById(formId);
    const success = document.getElementById(successId);
    const error = document.getElementById(errorId);
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormError(error);

      // Belt-and-braces: the submit button is already disabled while
      // offline, but re-check right before sending in case status
      // changed since the last health-check tick.
      if (state.backendOnline === false) {
        showFormError(error, "We can't reach our server right now. Please try again in a moment.");
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalLabel = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }

      const data = new FormData(form);
      const payload = buildPayload ? buildPayload(data) : Object.fromEntries(data.entries());

      try {
        await postJSON(endpoint, payload);
        toggleFormSuccess(form, success, true);
        form.reset();
      } catch (err) {
        if (err.isNetworkError) {
          // The backend just dropped mid-session — tell the visitor
          // honestly instead of pretending it worked, and flip the
          // banner/buttons to the offline state right away.
          showFormError(error, "We can't reach our server right now. Your submission was not sent — please try again shortly.");
          setBackendStatus(false);
        } else {
          showFormError(error, err.message);
        }
      } finally {
        if (submitBtn) { submitBtn.disabled = state.backendOnline === false; submitBtn.textContent = originalLabel; }
      }
    });
  }

  function initCallbackForm() {
    bindSimpleForm({ formId: "callback-form", successId: "form-success", errorId: "form-error", endpoint: CONFIG.ENDPOINTS.enquiry });
  }

  function initHireForm() {
    bindSimpleForm({ formId: "hire-form", successId: "hire-success", errorId: "hire-error", endpoint: CONFIG.ENDPOINTS.hireDeveloper });
  }

  function populateDeptFilter(jobs) {
    const select = qs("#job-dept");
    if (!select) return;
    const depts = Array.from(new Set(jobs.map((j) => j.department || j.type).filter(Boolean)));
    select.innerHTML = '<option value="all">All Departments</option>' + depts.map((d) => `<option value="${esc(d)}">${esc(d)}</option>`).join("");
  }

  function renderJobs(jobs) {
    const list = qs("#jobs-list");
    if (!list) return;

    if (!jobs || jobs.length === 0) {
      list.innerHTML = `
        <div class="jobs-state is-empty">
          <strong>No open positions right now</strong>
          <span>We're not actively hiring at the moment — check back soon, or send a general application below.</span>
        </div>
        ${generalApplyCardHTML()}`;
    } else {
      populateDeptFilter(jobs);
      list.innerHTML = jobs.map(jobCardHTML).join("") + generalApplyCardHTML();
      const filter = qs("#job-dept");
      if (filter) {
        filter.onchange = () => {
          const val = filter.value;
          qsa(".job-card", list).forEach((card) => {
            card.style.display = val === "all" || card.dataset.dept === val ? "" : "none";
          });
        };
      }
    }
    bindApplyButtons();
    staggerReveal(qsa(".reveal", list));
  }

  async function loadJobs() {
    const list = qs("#jobs-list");
    if (!list) return;
    list.innerHTML = `<div class="jobs-state"><span class="spinner" aria-hidden="true"></span>Loading open positions…</div>`;
    try {
      const jobs = await fetchJSON(CONFIG.ENDPOINTS.jobs);
      renderJobs(Array.isArray(jobs) ? jobs : jobs.jobs || []);
    } catch (err) {
      console.warn(`[Nexaura] Could not load careers/jobs — is the backend running?`, err);
      renderJobs([]);
    }
  }

  function initCareers() {
    if (!qs("#jobs-list")) return;
    loadJobs();
    const refreshBtn = qs("#jobs-refresh");
    if (refreshBtn) refreshBtn.addEventListener("click", loadJobs);
  }

  function bindApplyButtons() {
    qsa(".apply-btn").forEach((btn) => {
      btn.addEventListener("click", () => openApplyModal({ id: btn.dataset.jobId, title: btn.dataset.jobTitle, meta: btn.dataset.jobMeta }));
    });
  }

  function openApplyModal(job) {
    const modal = qs("#apply-modal");
    if (!modal) return;
    qs("#apply-role").textContent = job.title || "this role";
    qs("#apply-meta").textContent = job.meta || "";
    qs("#apply-job-id").value = job.id || "";
    qs("#apply-job-title").value = job.title || "General Application";
    const form = qs("#apply-form");
    const success = qs("#apply-success");
    const error = qs("#apply-error");
    if (form) form.classList.remove("is-hidden");
    if (success) success.classList.remove("show");
    clearFormError(error);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeApplyModal() {
    const modal = qs("#apply-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initApplyModal() {
    const modal = qs("#apply-modal");
    if (!modal) return;
    qsa("[data-close-modal]", modal).forEach((el) => el.addEventListener("click", closeApplyModal));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("is-open")) closeApplyModal(); });
    const form = qs("#apply-form");
    const success = qs("#apply-success");
    const error = qs("#apply-error");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFormError(error);

      if (state.backendOnline === false) {
        showFormError(error, "We can't reach our server right now. Please try again in a moment.");
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalLabel = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Submitting…"; }
      const formData = new FormData(form);
      try {
        await postForm(CONFIG.ENDPOINTS.applyJob, formData);
        form.classList.add("is-hidden");
        if (success) success.classList.add("show");
        form.reset();
      } catch (err) {
        if (err.isNetworkError) {
          showFormError(error, "We can't reach our server right now. Your application was not sent — please try again shortly.");
          setBackendStatus(false);
        } else {
          showFormError(error, err.message);
        }
      } finally {
        if (submitBtn) { submitBtn.disabled = state.backendOnline === false; submitBtn.textContent = originalLabel; }
      }
    });
  }

  /* ================= 8. ANIMATIONS ================= */

  // Scroll-reveal with a small stagger so grids cascade in rather than
  // popping in all at once. Respects an explicit --d delay if a card sets one.
  function staggerReveal(items) {
    if (!("IntersectionObserver" in window) || items.length === 0) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach((el) => observer.observe(el));
  }

  function initReveal() {
    staggerReveal(qsa(".reveal"));
  }

  // Animated count-up for the stats strip. Accepts a specific node list
  // so it can be re-run after the stats grid is refreshed from the backend.
  function initCounters(items) {
    items = items || qsa(".stat-number");
    if (items.length === 0) return;
    const animate = (el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || "";
      const duration = 1400;
      const start = performance.now();
      function step(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    };
    if (!("IntersectionObserver" in window)) { items.forEach(animate); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { animate(entry.target); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    items.forEach((el) => observer.observe(el));
  }

  // Cursor-following glow inside the hero section.
  function initHeroSpotlight() {
    const hero = qs(".hero");
    const glow = qs(".hero-glow");
    if (!hero || !glow) return;
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      glow.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      glow.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  }

  // Subtle 3D tilt on card hover — skipped for touch/reduced-motion.
  // Accepts a specific node list so it can be re-run after a grid refresh.
  function initTilt(cards) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;
    (cards || qsa(".tilt-card")).forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  // Fixed progress bar that fills as the user scrolls the page.
  function initScrollProgress() {
    const bar = qs("#scroll-progress");
    if (!bar) return;
    const update = () => {
      const h = document.documentElement;
      const scrolled = h.scrollTop;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.width = max > 0 ? `${(scrolled / max) * 100}%` : "0%";
    };
    document.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  // Sticky header shrinks/gets a stronger shadow once the page is scrolled.
  function initHeaderScrollState() {
    const header = qs(".site-header");
    if (!header) return;
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    document.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ================= Boot ================= */

  document.addEventListener("DOMContentLoaded", () => {
    injectBackendBannerStyles();
    renderPage();

    // Disable every submit button immediately so there's no window
    // where a click could fire before the first health-check resolves.
    qsa('#callback-form button[type="submit"], #hire-form button[type="submit"], #apply-form button[type="submit"]')
      .forEach((btn) => { btn.disabled = true; });

    initNav();
    initYear();
    initChat();
    initCallbackForm();
    initHireForm();
    initCareers();
    initApplyModal();

    initReveal();
    initCounters();
    initHeroSpotlight();
    initTilt();
    initScrollProgress();
    initHeaderScrollState();

    // Swap in real content from the backend once it's available —
    // the page is already fully usable with defaults while this runs.
    loadDynamicContent();

    // BACKEND HEALTH MONITOR — determines whether forms are allowed to
    //

    startBackendHealthMonitor();

    // fade the whole page in once everything is mounted
    // clear r
    requestAnimationFrame(() => document.body.classList.remove("is-loading"));
  });
})();
