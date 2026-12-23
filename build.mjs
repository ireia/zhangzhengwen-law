#!/usr/bin/env node
/** Static bilingual site generator — zero external dependencies.
 *  Reads data/*.json and content/**\/*.md, outputs SEO-ready HTML into dist/.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
function copyStatic(src, dest) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) { fs.mkdirSync(to, { recursive: true }); copyStatic(from, to); }
    else fs.copyFileSync(from, to);
  }
}
copyStatic(path.join(ROOT, "static"), DIST);
const site = JSON.parse(fs.readFileSync(path.join(ROOT, "data/site.json"), "utf8"));
const contact = JSON.parse(fs.readFileSync(path.join(ROOT, "data/contact.json"), "utf8"));

const BASE = "https://chinafamilylaw.com"; // 主域名；如需临时回退：https://${site.netlify_subdomain}.netlify.app
const TITLE_BRAND = { zh: site.short_name_zh, en: "China Family Law" };
const DESC = {
  zhList: "张正雯律师团队实务文章合集：移民财产转移、继承财产转移、上海房产售房款汇出、涉外离婚与外国判决承认、涉外继承税费及股权继承等法律实务解析。",
  zhTeam: "上海大邦律师事务所权益合伙人张正雯律师，累计独立经办 600 余起诉讼案件，专注婚姻家事、财富传承与海外华人境内资产合规转移，中英双语服务。",
  enHome: "Zhang Zhengwen Legal Team at Shanghai Debund Law Offices advises overseas Chinese on Chinese asset transfers abroad, inheritance, and cross-border family law.",
  enList: "Practical legal guides for overseas Chinese on immigration and inheritance property transfers, Shanghai property sales, cross-border divorce and taxation.",
  enTeam: "Zhang Zhengwen, Equity Partner at Shanghai Debund Law Offices, has handled 600+ cases in family law, wealth succession and cross-border asset matters."
};
function clipDesc(s, max = 158) {
  const txt = String(s || "").trim();
  if (txt.length <= max) return txt;
  let cut = txt.slice(0, max).replace(/[\s,;:、，；：]+$/, "");
  if (/^[A-Za-z0-9\s"'().-]+$/.test(txt.slice(0, 60))) {
    const sp = cut.lastIndexOf(" ");
    if (sp > 100) cut = cut.slice(0, sp);
  }
  return cut + "…";
}

/* ============================ i18n ============================ */
const T = {
  zh: {
    navHome: "首页", navArticles: "实务文章", navTeam: "律师团队", navContact: "联系方式",
    readArticles: "阅读实务文章", contactTeam: "联系团队", heroEyebrow: "上海大邦律师事务所 · 张正雯律师团队",
    heroTitle: "海外华人境内资产合规转移与涉外家事法律服务",
    heroLead: "面向旅居海外、已取得境外身份的华人，提供移民财产转移、继承财产转移、境内房产处置与售房款汇出、涉外离婚与继承等法律咨询与代理服务。以清晰路径与严谨实务，协助您依法处理境内资产与家事事务。",
    stat1: "累计独立经办诉讼案件", stat2: "上海大邦律师事务所权益合伙人", stat3: "中英双语法律服务", stat4: "专注涉外家事与资产转移",
    servicesKicker: "PRACTICE AREAS", servicesTitle: "我们协助处理的核心事务", servicesLead: "围绕海外华人最常见的境内资产与家事难题，提供从路径评估、材料准备到审批与争议解决的全流程支持。",
    articlesKicker: "LEGAL INSIGHTS", articlesTitle: "实务文章与政策解读", articlesLead: "结合现行法规与团队办案经验，把外汇转移、涉外继承、离婚与送达等复杂问题讲清楚。",
    viewAll: "查看全部文章", aboutKicker: "OUR LAWYER", aboutTitle: "张正雯 律师", aboutLead: "深耕婚姻家事与涉外争议解决，累计独立经办 600 余起诉讼案件，兼顾法理与情理，为海外华人量身定制稳妥、可执行的解决方案。",
    learnTeam: "了解律师团队", ctaTitle: "需要评估您的境内资产或家事事项？", ctaLead: "通过电话或邮件说明基本情况，团队将尽快与您联系。",
    disclaimer: "免责声明", homeTitle: "张正雯律师团队｜海外华人国内资产汇出与涉外家事法律服务",
    relatedRead: "相关阅读：",
    articlesPageTitle: "实务文章", articlesPageLead: "团队围绕个人财产对外转移、涉外婚姻家事、继承与税费等主题撰写的实务解析，按主题筛选或搜索关键词快速查找。",
    allCategories: "全部", searchPlaceholder: "搜索标题、关键词…", emptyResult: "未找到匹配的文章，请更换关键词或分类。",
    readTime: "分钟阅读", minRead: "约", authorLabel: "作者", readChinese: "本文提供中文全文，英文摘要见上方。",
    fullChinese: "中文全文 / Full Chinese Text", englishSummary: "English Summary",
    tocTitle: "本文目录", relatedArticles: "相关文章", backHome: "首页",
    teamPageTitle: "律师团队", teamPageLead: "上海大邦律师事务所张正雯律师团队，专注婚姻家事、财富传承与涉外资产合规转移。",
    languages: "工作语言", contactPageTitle: "联系方式", contactPageLead: "如您身居海外，可通过电话或邮件与团队联系，简要说明所处国家/地区及涉及事项。",
    contactInfo: "联系信息", phone: "电话", email: "电子邮箱", wechat: "微信", whatsapp: "WhatsApp",
    address: "办公地址", hours: "咨询时间", timezone: "时区", firm: "所属律所", profile: "律师主页",
    consultNote: "咨询提示", serviceArea: "服务范围", serviceAreaText: "面向海外华人提供中国境内资产转移、涉外婚姻家事与继承相关法律服务。",
    copyright: "版权所有", noFormNote: "本站不设在线表单，请通过电话或邮件直接联系团队。",
    serviceNames: [
      "移民财产转移与购付汇核准",
      "继承财产转移与境外遗产汇出",
      "上海房产出售与售房款汇出",
      "涉外离婚与外国判决承认",
      "涉外继承、税费与股权继承",
      "涉外送达与跨境家事诉讼"
    ],
    serviceDescs: [
      "针对已取得境外永久居留权或加入外籍的原中国公民，梳理移民财产转移的资格条件、身份证明、户籍注销、变现与外汇核准全流程。",
      "面向境外继承人，解析继承财产转移的申请人范围、审批机关、材料清单与合法性审查重点，协助依法将境内遗产变现后汇出。",
      "结合真实办案案例，说明从路径评估、境外委托公证、国内账户开立、房产挂牌出售到申请购付汇核准的关键实务节点。",
      "厘清涉外离婚的管辖与法律适用、协议离婚条件，以及外国法院离婚判决在中国境内申请承认的程序与效力。",
      "覆盖涉外继承权公证与诉讼路径、继承房产及后续出售的税费口径，以及有限责任公司股权继承中的股东权利边界。",
      "区分境内普通送达、涉外域内送达与域外送达，说明跨境送达的法定方式与程序瑕疵对判决效力及境外承认的影响。"
    ]
  },
  en: {
    navHome: "Home", navArticles: "Insights", navTeam: "Team", navContact: "Contact",
    readArticles: "Read Our Guides", contactTeam: "Contact the Team", heroEyebrow: "SHANGHAI DEBUND LAW FIRM · ZHANG ZHENGWEN LEGAL TEAM",
    heroTitle: "Compliant Outbound Asset Transfer & Cross-Border Family Law for Overseas Chinese",
    heroLead: "We advise overseas Chinese residents and foreign nationals on lawful outbound transfer of Chinese assets, inheritance and real estate disposal, cross-border divorce and recognition of foreign judgments. Clear pathways, rigorous execution.",
    stat1: "Litigation Cases Handled", stat2: "Equity Partner, Shanghai Debund", stat3: "Chinese & English Services", stat4: "Focus on Cross-Border Family & Assets",
    servicesKicker: "PRACTICE AREAS", servicesTitle: "How We Can Help", servicesLead: "From pathway assessment and document preparation to regulatory approval and dispute resolution, we support overseas clients at every stage.",
    articlesKicker: "LEGAL INSIGHTS", articlesTitle: "Practical Legal Guides", articlesLead: "Plain-language analysis of Chinese foreign exchange rules, cross-border inheritance, divorce and service of process, drawn from real practice.",
    viewAll: "View all articles", aboutKicker: "OUR LAWYER", aboutTitle: "Zhang Zhengwen", aboutLead: "With over 600 litigation cases in family law and cross-border disputes, Zhang Zhengwen provides pragmatic, tailored solutions for overseas Chinese clients.",
    learnTeam: "Meet the Team", ctaTitle: "Need an assessment of your Chinese assets or family matter?", ctaLead: "Reach us by phone or email with a brief outline of your situation.",
    disclaimer: "Disclaimer", homeTitle: "Zhang Zhengwen Legal Team | Chinese Asset Transfer Abroad & Cross-Border Family Law",
    relatedRead: "Related reading: ",
    articlesPageTitle: "Legal Insights", articlesPageLead: "Practical guides on outbound personal asset transfers, cross-border marriage and inheritance, and tax matters. Filter by topic or search by keyword.",
    allCategories: "All", searchPlaceholder: "Search titles and keywords…", emptyResult: "No matching articles. Try another keyword or category.",
    readTime: "min read", minRead: "Approx.", authorLabel: "Author", readChinese: "Full article is available in Chinese; see the English summary above.",
    fullChinese: "中文全文 / Full Chinese Text", englishSummary: "English Summary",
    tocTitle: "On This Page", relatedArticles: "Related Articles", backHome: "Home",
    teamPageTitle: "Our Team", teamPageLead: "The Zhang Zhengwen Legal Team at Shanghai Debund Law Firm focuses on family law, wealth succession and compliant cross-border asset transfers.",
    languages: "Working Languages", contactPageTitle: "Contact", contactPageLead: "If you live abroad, please contact us by phone or email with your country/region and a brief description of the matter.",
    contactInfo: "Contact Information", phone: "Telephone", email: "Email", wechat: "WeChat", whatsapp: "WhatsApp",
    address: "Office Address", hours: "Consultation", timezone: "Time Zone", firm: "Law Firm", profile: "Lawyer Profile",
    consultNote: "Before You Get in Touch", serviceArea: "Scope", serviceAreaText: "Chinese outbound asset transfer, cross-border family law and inheritance matters for overseas Chinese clients.",
    copyright: "All rights reserved", noFormNote: "We do not use an online form; please contact the team directly by phone or email.",
    serviceNames: [
      "Immigration Property Transfer & FX Approval",
      "Inheritance Property Transfer & Remittance",
      "Selling Shanghai Property & Remitting Proceeds",
      "Cross-Border Divorce & Foreign Judgment Recognition",
      "Cross-Border Inheritance, Tax & Equity Succession",
      "Cross-Border Service of Process & Family Litigation"
    ],
    serviceDescs: [
      "For former Chinese citizens who have obtained foreign permanent residence or nationality, we map eligibility, identity documents, household deregistration, asset liquidation and foreign exchange approval.",
      "For heirs living abroad, we explain the official inheritance property transfer channel: eligible applicants, approving authorities, document checklists and legality review.",
      "Drawing on a real case, we walk through pathway assessment, notarized power of attorney, opening a domestic account, property sale and FX approval for overseas sellers.",
      "We clarify jurisdiction and applicable law in cross-border divorce, civil registration requirements and the procedure for recognizing a foreign divorce judgment in China.",
      "We cover notarized inheritance and litigation routes, tax treatment on inherited property and subsequent sale, and shareholder rights in equity succession.",
      "We distinguish domestic, foreign-related domestic and cross-border service of process, and explain how defective service affects judgments and recognition abroad."
    ]
  }
};

/* ============================ Utils ============================ */
function esc(s = "") {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function jsonLD(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;
}
function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error("Invalid frontmatter");
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1).replace(/\\"/g, '"');
    else if (val.startsWith("[")) { try { val = JSON.parse(val); } catch { /* keep string */ } }
    else if (val === "true") val = true;
    else if (val === "false") val = false;
    data[key] = val;
  }
  return { data, body: m[2].trim() };
}
function readCollection(dir) {
  const files = fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith(".md")).sort();
  return files.map(f => {
    const { data, body } = parseFrontmatter(fs.readFileSync(path.join(ROOT, dir, f), "utf8"));
    return { ...data, body, file: f };
  });
}
// Team markdown stores Chinese bio before "---" and English Profile after it.
function extractProfile(m, lang) {
  const parts = (m?.body || "").split(/\n---\n/);
  const txt = (lang === "zh" ? parts[0] : (parts[1] || "")).trim();
  return txt.replace(/^\*\*English Profile\*\*\s*/i, "").trim();
}
const AUTHOR_EN = { "张正雯": "Zhang Zhengwen", "周豫菡": "Zhou Yuhan" };
function authorDisplay(zh, lang) {
  if (lang === "zh") return zh || "";
  return (zh || "").split(/\s+/).map(s => s.replace(/律师$/, ""))
    .filter(Boolean).map(s => AUTHOR_EN[s] || s).join(" & ");
}
function inline(s) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  t = t.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return t;
}
function slugifyHeading(text, index) {
  const ascii = text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
  return ascii ? `sec-${index}-${ascii.slice(0, 40)}` : `sec-${index}`;
}
function renderMarkdown(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  const headings = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const raw = line.trim();
    if (!raw) { i++; continue; }
    if (raw === "---") { out.push("<hr>"); i++; continue; }

    const h = raw.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const id = slugifyHeading(h[2], headings.length + 1);
      if (level <= 3) headings.push({ id, text: h[2].replace(/\*\*/g, "") });
      out.push(`<h${level} id="${id}">${inline(h[2])}</h${level}>`);
      i++; continue;
    }
    if (raw.startsWith(">")) {
      const buf = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        buf.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      out.push(`<blockquote>${buf.filter(Boolean).map(x => `<p>${inline(x)}</p>`).join("")}</blockquote>`);
      continue;
    }
    if (/^\d+\.\s+/.test(raw)) {
      const items = [];
      while (i < lines.length && (/^\d+\.\s+/.test(lines[i].trim()) || /^\s{2,}\S/.test(lines[i]))) {
        const cur = lines[i];
        if (/^\d+\.\s+/.test(cur.trim())) {
          items.push({ main: cur.trim().replace(/^\d+\.\s+/, ""), subs: [] });
        } else if (items.length) {
          items[items.length - 1].subs.push(cur.trim());
        }
        i++;
      }
      const html = items.map(it => {
        const sub = it.subs.length ? `<ul>${it.subs.map(s => `<li>${inline(s)}</li>`).join("")}</ul>` : "";
        return `<li>${inline(it.main)}${sub}</li>`;
      }).join("");
      out.push(`<ol>${html}</ol>`);
      continue;
    }
    if (/^[-*]\s+/.test(raw)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      out.push(`<ul>${items.map(x => `<li>${inline(x)}</li>`).join("")}</ul>`);
      continue;
    }
    const buf = [raw];
    i++;
    while (i < lines.length) {
      const nxt = lines[i].trim();
      if (!nxt || /^(#{1,4}\s|>|[-*]\s|\d+\.\s|---$)/.test(nxt)) break;
      buf.push(nxt);
      i++;
    }
    out.push(`<p>${inline(buf.join(" "))}</p>`);
  }
  return { html: out.join("\n"), headings };
}

/* ============================ Data ============================ */
const articles = readCollection("content/articles")
  .map(a => ({ ...a, rendered: renderMarkdown(a.body) }))
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));
const team = readCollection("content/team").sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99));

const categories = [...new Set(articles.map(a => a.category))];
const baseOrg = {
  "@type": "LegalService",
  name: site.firm_name_zh,
  url: BASE + "/",
  telephone: contact.phone_intl || contact.phone,
  email: contact.email,
  areaServed: "Worldwide",
  address: { "@type": "PostalAddress", addressLocality: "Shanghai", addressCountry: "CN" }
};

function urlOf(lang, rel = "") {
  const clean = rel.replace(/^\/+/, "");
  if (lang === "en") return `${BASE}/en/${clean}`;
  return `${BASE}/${clean}`;
}
function pathOf(lang, rel = "") {
  const clean = rel.replace(/^\/+/, "");
  return lang === "en" ? `/en/${clean}` : `/${clean}`;
}
function switchPath(targetLang, rel) {
  const clean = rel.replace(/^en\/?/, "");
  return pathOf(targetLang, clean);
}
function writePage(rel, lang, title, description, body, extraHead = "", schema = []) {
  const t = T[lang];
  const htmlLang = lang === "zh" ? "zh-CN" : "en";
  const canonical = urlOf(lang, rel.replace(/^en\/?/, ""));
  const canonicalZh = urlOf("zh", rel.replace(/^en\/?/, ""));
  const canonicalEn = urlOf("en", rel.replace(/^en\/?/, ""));
  const active = (rel.startsWith("en") ? rel.replace(/^en\/?/, "") : rel).split("/")[0] || "home";
  const navItems = [
    ["", t.navHome], ["articles/", t.navArticles],
    ["team/", t.navTeam], ["contact/", t.navContact]
  ];
  const navHtml = navItems.map(([p, label]) => {
    const isActive = active === (p.split("/")[0] || "home");
    return `<a href="${pathOf(lang, p)}"${isActive ? ' class="active"' : ""}>${esc(label)}</a>`;
  }).join("");
  const head = `<!DOCTYPE html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="keywords" content="${esc(lang === "zh" ? site.keywords_zh : site.keywords_en)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="zh-CN" href="${canonicalZh}">
<link rel="alternate" hreflang="en" href="${canonicalEn}">
<link rel="alternate" hreflang="x-default" href="${canonicalZh}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(lang === "zh" ? site.short_name_zh : site.short_name_en)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${BASE}${site.og_image}">
<meta property="og:locale" content="${lang === "zh" ? "zh_CN" : "en_US"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${BASE}${site.og_image}">
<link rel="icon" href="/images/logo-debund.png">
<link rel="stylesheet" href="/css/style.css">
<script>(function(){var t=new URLSearchParams(location.search).get('theme');if(t==='slate'||t==='classic'){document.write('<link rel="stylesheet" href="/css/theme-'+t+'.css">');}})();</script>
${extraHead}
${jsonLD({ "@context": "https://schema.org", "@graph": schema })}
</head>
<body>
<a class="skip-link" href="#main">${lang === "zh" ? "跳至正文" : "Skip to content"}</a>
${schema.some(s => s["@type"] === "Article") ? '<div class="read-progress" aria-hidden="true"></div>' : ""}
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${pathOf(lang)}" aria-label="${esc(lang === "zh" ? site.short_name_zh : site.short_name_en)}">
      <img class="brand-mark" src="/images/logo-debund.png" alt="Debund Law Firm">
      <span class="brand-text">
        <span class="brand-name">${esc(lang === "zh" ? site.short_name_zh : site.short_name_en)}</span>
        <span class="brand-sub">${esc(site.firm_name_en)}</span>
      </span>
    </a>
    <nav class="nav" aria-label="${lang === "zh" ? "主导航" : "Main navigation"}">${navHtml}</nav>
    <div class="header-actions">
      <div class="lang-switch" aria-label="Language">
        <a href="${switchPath("zh", rel)}" class="${lang === "zh" ? "active" : ""}" hreflang="zh-CN">中文</a>
        <a href="${switchPath("en", rel)}" class="${lang === "en" ? "active" : ""}" hreflang="en">EN</a>
      </div>
      <button class="nav-toggle" type="button" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <h3>${esc(lang === "zh" ? site.site_name_zh : site.site_name_en)}</h3>
        <p>${esc(lang === "zh" ? site.tagline_zh : site.tagline_en)}</p>
        <p>${esc(lang === "zh" ? site.firm_name_zh : site.firm_name_en)} · <a href="${site.firm_url}" target="_blank" rel="noopener">debund.com</a></p>
      </div>
      <div>
        <h3>${esc(t.navHome)}</h3>
        <ul>
          ${navItems.map(([p, label]) => `<li><a href="${pathOf(lang, p)}">${esc(label)}</a></li>`).join("")}
        </ul>
      </div>
      <div>
        <h3>${esc(t.contactInfo)}</h3>
        <ul>
          <li>${esc(t.phone)}: <a href="tel:${contact.phone.replace(/\s/g, "")}">${esc(contact.phone)}</a></li>
          <li>${esc(t.email)}: <a href="mailto:${contact.email}">${esc(contact.email)}</a></li>
          <li>${esc(t.timezone)}: ${esc(lang === "zh" ? contact.timezone_zh : contact.timezone_en)}</li>
        </ul>
      </div>
    </div>
    <div class="footer-disclaimer"><strong>${esc(t.disclaimer)}：</strong>${esc(lang === "zh" ? site.disclaimer_zh : site.disclaimer_en)}</div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} ${esc(lang === "zh" ? site.short_name_zh : site.short_name_en)} · ${esc(t.copyright)}</span>
      <span>${esc(t.noFormNote)}</span>
    </div>
  </div>
</footer>
<script src="/js/main.js" defer></script>
</body>
</html>`;
  const outFile = path.join(DIST, rel, "index.html");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, head, "utf8");
  return pathOf(lang, rel);
}

/* ============================ Components ============================ */
function articleCard(a, lang) {
  const title = lang === "zh" ? a.title : (a.title_en || a.title);
  const summary = lang === "zh" ? a.summary_zh : (a.summary_en || a.summary_zh);
  const cat = lang === "zh" ? a.category : (a.category_en || a.category);
  const url = pathOf(lang, `articles/${a.slug}/`);
  return `<article class="card article-card" data-article-card data-category="${esc(a.category)}" data-search-text="${esc([a.title, a.title_en, a.summary_zh, a.summary_en, a.category, a.category_en, (a.tags || []).join(" ")].join(" "))}">
    <div>
      <div class="card-meta"><span class="tag">${esc(cat)}</span><time datetime="${esc(a.date)}">${esc(a.date)}</time></div>
      <h3><a href="${url}">${esc(title)}</a></h3>
      <p class="summary">${esc(summary)}</p>
      ${lang === "en" ? `<div class="article-en-note">${esc(T.en.readChinese)}</div>` : ""}
    </div>
    <div>
      <div class="card-meta">${esc(authorDisplay(a.author, lang))} · ${Math.max(2, Math.round(a.body.length / 350))} ${esc(T[lang].readTime)}</div>
      <a class="card-link" href="${url}">${esc(lang === "zh" ? "阅读全文" : "Read article")}</a>
    </div>
  </article>`;
}

const serviceArticles = [
  "removing-chinese-assets-abroad-after-naturalization",
  "transferring-inherited-chinese-estate-abroad",
  "remitting-sale-proceeds-of-shanghai-property-abroad",
  "recognition-of-foreign-divorce-judgments-in-china",
  "cross-border-inheritance-practice-guide",
  "cross-border-service-of-process-family-cases"
];

/* ============================ Pages ============================ */
for (const lang of ["zh", "en"]) {
  const t = T[lang];
  const isZh = lang === "zh";
  const zhName = isZh ? site.short_name_zh : site.short_name_en;
  const featured = articles.filter(a => a.featured).slice(0, 4);
  const lead = team.find(m => m.featured) || team[0];
  const leadBio = extractProfile(lead, lang).split("\n\n")[0] || "";

  /* ---- Home ---- */
  const homeBody = `
<section class="hero">
  <div class="container hero-grid">
    <div>
      <div class="eyebrow">${esc(t.heroEyebrow)}</div>
      <h1>${esc(t.heroTitle)}</h1>
      <p class="hero-lead">${esc(t.heroLead)}</p>
      <div class="hero-ctas">
        <a class="btn btn-primary" href="${pathOf(lang, "articles/")}">${esc(t.readArticles)}</a>
        <a class="btn btn-outline" href="${pathOf(lang, "contact/")}">${esc(t.contactTeam)}</a>
      </div>
    </div>
  </div>
</section>
<section class="stats" aria-label="${isZh ? "团队概况" : "At a glance"}">
  <div class="container stats-grid">
    <div class="stat"><div class="stat-num">600+</div><div class="stat-label">${esc(t.stat1)}</div></div>
    <div class="stat"><div class="stat-num">${esc(isZh ? "权益合伙人" : "Partner")}</div><div class="stat-label">${esc(t.stat2)}</div></div>
    <div class="stat"><div class="stat-num">CN / EN</div><div class="stat-label">${esc(t.stat3)}</div></div>
    <div class="stat"><div class="stat-num">${esc(isZh ? "涉外家事" : "Cross-Border")}</div><div class="stat-label">${esc(t.stat4)}</div></div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><span class="kicker">${esc(t.servicesKicker)}</span><h2>${esc(t.servicesTitle)}</h2><p>${esc(t.servicesLead)}</p></div>
    <div class="grid-3">
      ${t.serviceNames.map((name, idx) => {
        const slug = serviceArticles[idx];
        const a = articles.find(x => x.slug === slug);
        return `<article class="card">
          <div class="card-icon">0${idx + 1}</div>
          <h3>${esc(name)}</h3>
          <p>${esc(t.serviceDescs[idx])}</p>
          ${a ? `<a class="card-link" href="${pathOf(lang, `articles/${slug}/`)}">${esc(t.relatedRead)}${esc(isZh ? a.title : a.title_en)}</a>` : ""}
        </article>`;
      }).join("")}
    </div>
  </div>
</section>
<section class="section section-alt">
  <div class="container">
    <div class="section-head"><span class="kicker">${esc(t.articlesKicker)}</span><h2>${esc(t.articlesTitle)}</h2><p>${esc(t.articlesLead)}</p></div>
    <div class="grid-2">${featured.map(a => articleCard(a, lang)).join("")}</div>
    <p style="margin-top:28px"><a class="btn btn-dark-outline btn-sm" href="${pathOf(lang, "articles/")}">${esc(t.viewAll)}</a></p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head"><span class="kicker">${esc(t.aboutKicker)}</span><h2>${esc(t.aboutTitle)}</h2></div>
    <div class="team-hero">
      <img src="/images/avatar-zhang.jpg" alt="${esc(isZh ? "张正雯律师" : "Zhang Zhengwen")}" loading="lazy">
      <div class="team-bio">
        <div class="team-role">${esc(isZh ? lead.role : lead.role_en)} · ${esc(isZh ? site.firm_name_zh : site.firm_name_en)}</div>
        <p>${esc(leadBio)}</p>
        <p>${esc(t.aboutLead)}</p>
        <p><a class="btn btn-dark-outline btn-sm" href="${pathOf(lang, "team/")}">${esc(t.learnTeam)}</a></p>
      </div>
    </div>
  </div>
</section>
<section class="section section-alt"><div class="container">
  <div class="cta-band">
    <div><h3>${esc(t.ctaTitle)}</h3><p>${esc(t.ctaLead)}</p></div>
    <a class="btn btn-primary" href="${pathOf(lang, "contact/")}">${esc(t.contactTeam)} →</a>
  </div>
</div></section>`;
  writePage(lang === "zh" ? "" : "en", lang, isZh ? site.meta_title_zh : site.meta_title_en,
    isZh ? site.meta_description_zh : DESC.enHome, homeBody, "", [
      baseOrg,
      { "@type": "Person", name: isZh ? lead.name : lead.name_en, jobTitle: isZh ? lead.role : lead.role_en, worksFor: { "@type": "Organization", name: site.firm_name_zh }, url: urlOf(lang, "team/") },
      { "@type": "WebSite", name: zhName, url: BASE + "/", inLanguage: isZh ? "zh-CN" : "en" }
    ]);

  /* ---- Articles list ---- */
  const listBody = `
<section class="page-header"><div class="container">
  <nav class="breadcrumb"><a href="${pathOf(lang)}">${esc(t.backHome)}</a><span>/</span><span>${esc(t.articlesPageTitle)}</span></nav>
  <h1>${esc(t.articlesPageTitle)}</h1><p>${esc(t.articlesPageLead)}</p>
</div></section>
<section class="section"><div class="container">
  <div class="filter-bar">
    <div class="chips" role="group" aria-label="${esc(t.articlesPageTitle)}">
      <button type="button" class="chip active" data-category="all">${esc(t.allCategories)} (${articles.length})</button>
      ${categories.map(c => `<button type="button" class="chip" data-category="${esc(c)}">${esc(isZh ? c : (articles.find(a => a.category === c)?.category_en || c))}</button>`).join("")}
    </div>
    <div class="search-box">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
      <input type="search" data-search placeholder="${esc(t.searchPlaceholder)}" aria-label="${esc(t.searchPlaceholder)}">
    </div>
  </div>
  <div class="grid-3">${articles.map(a => articleCard(a, lang)).join("")}<div class="empty-state" data-empty hidden>${esc(t.emptyResult)}</div></div>
</div></section>`;
  writePage(lang === "zh" ? "articles/" : "en/articles/", lang,
    `${t.articlesPageTitle} | ${TITLE_BRAND[lang]}`,
    isZh ? DESC.zhList : DESC.enList, listBody, "", [
      { "@type": "Blog", name: t.articlesPageTitle, url: urlOf(lang, "articles/"), inLanguage: isZh ? "zh-CN" : "en",
        blogPost: articles.slice(0, 10).map(a => ({ "@type": "BlogPosting", headline: isZh ? a.title : a.title_en, url: urlOf(lang, `articles/${a.slug}/`), datePublished: a.date })) }
    ]);

  /* ---- Article detail ---- */
  for (const a of articles) {
    const title = isZh ? a.title : (a.title_en || a.title);
    const summary = isZh ? a.summary_zh : (a.summary_en || a.summary_zh);
    const desc = summary || title;
    const related = articles.filter(x => x.slug !== a.slug && (x.category === a.category)).slice(0, 3);
    const fallbackRelated = related.length >= 3 ? related : [...related, ...articles.filter(x => x.slug !== a.slug && !related.includes(x))].slice(0, 3);
    const tocHtml = a.rendered.headings.filter(h => h.id).length
      ? `<aside class="toc" aria-label="${esc(t.tocTitle)}"><div class="toc-title">${esc(t.tocTitle)}</div>${a.rendered.headings.filter(h => h.id).map(h => `<a href="#${h.id}">${esc(h.text.slice(0, 60))}</a>`).join("")}</aside>`
      : "<aside></aside>";

    const langBox = isZh
      ? (a.summary_en ? `<div class="lang-box" lang="en"><strong>${esc(t.englishSummary)}</strong><br>${esc(a.summary_en)}</div>` : "")
      : `<div class="lang-box"><strong>${esc(t.fullChinese)}</strong> — ${esc(t.readChinese)} <a href="${pathOf("zh", `articles/${a.slug}/`)}">${esc(a.title)} →</a></div>`;

    const detailBody = `
<section class="section" style="padding-top:44px"><div class="container">
  <nav class="breadcrumb"><a href="${pathOf(lang)}">${esc(t.backHome)}</a><span>/</span><a href="${pathOf(lang, "articles/")}">${esc(t.articlesPageTitle)}</a><span>/</span><span>${esc(isZh ? a.category : (a.category_en || a.category))}</span></nav>
  <div class="article-layout">
    <article class="article-main">
      <header class="article-header">
        <div class="card-meta"><span class="tag">${esc(isZh ? a.category : (a.category_en || a.category))}</span><time datetime="${esc(a.date)}">${esc(a.date)}</time></div>
        <h1>${esc(title)}</h1>
        <div class="article-meta"><span>${esc(t.minRead)} ${Math.max(2, Math.round(a.body.length / 350))} ${esc(t.readTime)}</span><span>${esc(t.authorLabel)}${isZh ? "：" : ": "}<strong>${esc(authorDisplay(a.author, lang))}</strong></span><span>${esc(lang === "zh" ? site.firm_name_zh : site.firm_name_en)}</span></div>
      </header>
      ${langBox}
      ${!isZh ? `<p style="font-size:15px;color:var(--muted)">${esc(summary)}</p>` : ""}
      <div class="article-body" ${isZh ? "" : 'lang="zh-CN"'}>${a.rendered.html}</div>
      ${(a.tags || []).length ? `<div class="article-tags">${a.tags.map(tag => `<span class="tag tag-outline">#${esc(tag)}</span>`).join("")}</div>` : ""}
      <div class="cta-band">
        <div><h3>${esc(t.ctaTitle)}</h3><p>${esc(t.ctaLead)} · ${esc(contact.phone)} / ${esc(contact.email)}</p></div>
        <a class="btn btn-primary" href="${pathOf(lang, "contact/")}">${esc(t.contactTeam)} →</a>
      </div>
    </article>
    ${tocHtml}
  </div>
</div></section>
<section class="section section-alt"><div class="container">
  <div class="section-head"><span class="kicker">${esc(t.articlesKicker)}</span><h2>${esc(t.relatedArticles)}</h2></div>
  <div class="grid-3">${fallbackRelated.map(x => articleCard(x, lang)).join("")}</div>
</div></section>`;

    const authorName = authorDisplay(a.author, lang) || (isZh ? "张正雯" : "Zhang Zhengwen");
    writePage(lang === "zh" ? `articles/${a.slug}/` : `en/articles/${a.slug}/`, lang, `${title} | ${TITLE_BRAND[lang]}`, clipDesc(desc),
      detailBody, "", [
        { "@type": "Article", headline: title, description: desc, datePublished: a.date, dateModified: a.date,
          inLanguage: isZh ? "zh-CN" : "en", keywords: (a.tags || []).join(", "),
          image: BASE + site.og_image, mainEntityOfPage: urlOf(lang, `articles/${a.slug}/`),
          author: { "@type": "Person", name: authorName },
          publisher: { "@type": "Organization", name: site.firm_name_zh, url: BASE + "/" } },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: t.backHome, item: urlOf(lang) },
          { "@type": "ListItem", position: 2, name: t.articlesPageTitle, item: urlOf(lang, "articles/") },
          { "@type": "ListItem", position: 3, name: title, item: urlOf(lang, `articles/${a.slug}/`) }
        ] }
      ]);
  }

  /* ---- Team ---- */
  const teamBody = `
<section class="page-header"><div class="container">
  <nav class="breadcrumb"><a href="${pathOf(lang)}">${esc(t.backHome)}</a><span>/</span><span>${esc(t.teamPageTitle)}</span></nav>
  <h1>${esc(t.teamPageTitle)}</h1><p>${esc(t.teamPageLead)}</p>
</div></section>
<section class="section"><div class="container">
  ${team.map(m => {
    const isLead = Boolean(m.featured);
    const name = isZh ? m.name : (m.name_en || m.name);
    const role = isZh ? m.role : (m.role_en || m.role);
    const rendered = renderMarkdown(extractProfile(m, lang)).html;
    if (isLead) {
      return `<div class="team-hero" style="margin-bottom:44px">
        <img src="${esc(m.avatar || "/images/avatar-zhang.jpg")}" alt="${esc(name)}" loading="lazy">
        <div class="team-bio">
          <div class="team-role">${esc(role)}</div><h2>${esc(name)}</h2>
          <p><strong>${esc(t.languages)}${isZh ? "：" : ": "}</strong>${esc(isZh ? m.languages : m.languages_en)}</p>
          <p><strong>${esc(t.email)}${isZh ? "：" : ": "}</strong><a href="mailto:${esc(m.email)}">${esc(m.email)}</a> · <strong>${esc(t.firm)}${isZh ? "：" : ": "}</strong><a href="${esc(m.profile_url)}" target="_blank" rel="noopener">${esc(isZh ? site.firm_name_zh : site.firm_name_en)}</a></p>
          ${rendered}
        </div>
      </div>`;
    }
    return `<div class="grid-2" style="align-items:start">
      <div class="card"><h2 style="font-family:var(--serif);color:var(--navy);margin-top:0">${esc(name)}</h2><div class="team-role">${esc(role)}</div><div class="team-bio">${rendered}</div></div>
      <div class="cta-band" style="margin-top:0"><div><h3>${esc(t.ctaTitle)}</h3><p>${esc(t.ctaLead)}</p></div><a class="btn btn-primary" href="${pathOf(lang, "contact/")}">${esc(t.contactTeam)} →</a></div>
    </div>`;
  }).join("")}
</div></section>`;
  writePage(lang === "zh" ? "team/" : "en/team/", lang,
    `${t.teamPageTitle} | ${TITLE_BRAND[lang]}`,
    isZh ? DESC.zhTeam : DESC.enTeam,
    teamBody, "", [
      ...team.map(m => ({ "@type": "Person", name: isZh ? m.name : (m.name_en || m.name),
        jobTitle: isZh ? m.role : (m.role_en || m.role),
        worksFor: { "@type": "Organization", name: site.firm_name_zh },
        url: urlOf(lang, "team/"), knowsLanguage: isZh ? m.languages : m.languages_en }))
    ]);

  /* ---- Contact ---- */
  const rows = [
    [t.phone, `<a href="tel:${contact.phone.replace(/\s/g, "")}">${esc(contact.phone)}</a>${contact.phone_intl ? `<br><small style="color:var(--muted);font-weight:400">${esc(contact.phone_intl)}</small>` : ""}`],
    [t.email, `<a href="mailto:${contact.email}">${esc(contact.email)}</a>`],
    [t.firm, `<a href="${site.firm_url}" target="_blank" rel="noopener">${esc(isZh ? site.firm_name_zh : site.firm_name_en)} ↗</a>`],
    [t.profile, `<a href="${site.lawyer_profile_url}" target="_blank" rel="noopener">debund.com/member?id=582 ↗</a>`],
    [t.hours, esc(isZh ? contact.office_hours_zh : contact.office_hours_en)],
    [t.timezone, esc(isZh ? contact.timezone_zh : contact.timezone_en)]
  ];
  if (contact.wechat_id) rows.splice(2, 0, [t.wechat, esc(contact.wechat_id) + (contact.wechat_qr ? `<img class="qr-img" src="${esc(contact.wechat_qr)}" alt="WeChat QR">` : "")]);
  if (contact.whatsapp) rows.splice(2, 0, [t.whatsapp, esc(contact.whatsapp)]);
  if (isZh ? contact.address_zh : contact.address_en) rows.splice(2, 0, [t.address, esc(isZh ? contact.address_zh : contact.address_en)]);

  const contactBody = `
<section class="page-header"><div class="container">
  <nav class="breadcrumb"><a href="${pathOf(lang)}">${esc(t.backHome)}</a><span>/</span><span>${esc(t.contactPageTitle)}</span></nav>
  <h1>${esc(t.contactPageTitle)}</h1><p>${esc(t.contactPageLead)}</p>
</div></section>
<section class="section"><div class="container contact-grid">
  <div>
    <div class="contact-card">
      <h2>${esc(t.contactInfo)}</h2>
      ${rows.map(([label, value]) => `<div class="contact-row"><div class="contact-label">${esc(label)}</div><div class="contact-value">${value}</div></div>`).join("")}
    </div>
    <div class="contact-note"><h3>${esc(t.serviceArea)}</h3><p>${esc(t.serviceAreaText)}</p></div>
  </div>
  <div>
    <div class="contact-card">
      <h2>${esc(t.consultNote)}</h2>
      <p style="font-size:14px;color:var(--muted);margin:0">${esc(isZh ? contact.consultation_note_zh : contact.consultation_note_en)}</p>
    </div>
    <div class="cta-band" style="margin-top:0">
      <div><h3>${esc(isZh ? lead.name : lead.name_en)} · ${esc(isZh ? lead.role : lead.role_en)}</h3><p>${esc(contact.email)}</p></div>
      <a class="btn btn-primary" href="mailto:${contact.email}">${esc(t.email)} →</a>
    </div>
  </div>
</div></section>`;
  writePage(lang === "zh" ? "contact/" : "en/contact/", lang,
    `${t.contactPageTitle} | ${TITLE_BRAND[lang]}`,
    isZh ? `联系张正雯律师团队：电话 ${contact.phone}，邮箱 ${contact.email}，上海大邦律师事务所。` : `Contact Zhang Zhengwen Legal Team at Shanghai Debund Law Firm: ${contact.phone_intl}, ${contact.email}.`,
    contactBody, "", [
      { ...baseOrg, "@type": "LegalService", contactPoint: [
        { "@type": "ContactPoint", telephone: contact.phone_intl || contact.phone, contactType: "legal consultation", availableLanguage: ["Chinese", "English"] },
        { "@type": "ContactPoint", email: contact.email, contactType: "legal consultation", availableLanguage: ["Chinese", "English"] }
      ] }
    ]);
}

/* ============================ SEO files ============================ */
const pages = [];
function collect(rel = "") {
  const full = path.join(DIST, rel);
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    const next = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!next.startsWith("admin")) collect(next);
    } else if (entry.name === "index.html") {
      pages.push(next === "index.html" ? "/" : `/${next.replace(/\/index\.html$/, "")}/`);
    }
  }
}
collect();
pages.sort();

const articleDates = new Map(articles.map(a => [a.slug, a.date]));
const latestContentDate = articles.reduce((max, a) => (a.date && a.date > max ? a.date : max), "2026-12-22");

function seoMeta(p) {
  const clean = p.replace(/^\/en\/?/, "").replace(/^\/+|\/+$/g, "");
  if (clean === "") return { lastmod: latestContentDate, priority: "1.0", changefreq: "weekly" };
  if (clean === "articles") return { lastmod: latestContentDate, priority: "0.9", changefreq: "weekly" };
  if (clean.startsWith("articles/")) {
    const slug = clean.slice("articles/".length);
    return { lastmod: articleDates.get(slug) || latestContentDate, priority: "0.7", changefreq: "monthly" };
  }
  if (clean === "team" || clean === "contact") {
    return { lastmod: latestContentDate, priority: "0.6", changefreq: "monthly" };
  }
  return { lastmod: latestContentDate, priority: "0.5", changefreq: "monthly" };
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map(p => {
  const clean = p.replace(/^\/en\/?/, "");
  const { lastmod, priority, changefreq } = seoMeta(p);
  return `  <url>
    <loc>${esc(BASE + p)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
    <xhtml:link rel="alternate" hreflang="zh-CN" href="${esc(urlOf("zh", clean))}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${esc(urlOf("en", clean))}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(urlOf("zh", clean))}"/>
  </url>`;
}).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(DIST, "sitemap.xml"), sitemap, "utf8");
fs.writeFileSync(path.join(DIST, "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /*?theme=\n\nSitemap: ${BASE}/sitemap.xml\n`, "utf8");

console.log(`Built ${pages.length} pages into dist/ (${articles.length} articles, ${team.length} team members)`);
