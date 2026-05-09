import { parse, HTMLElement } from "node-html-parser";
import type {
  FormInputInfo,
  HreflangInfo,
  ImageFormat,
  ImageInfo,
  LinkInfo,
  ParsedDoc,
  ScriptInfo,
  SemanticLandmarks,
  StylesheetInfo,
} from "./types";

const VALID_ARIA_ROLES = new Set([
  "alert",
  "alertdialog",
  "application",
  "article",
  "banner",
  "button",
  "checkbox",
  "complementary",
  "contentinfo",
  "dialog",
  "directory",
  "document",
  "feed",
  "form",
  "grid",
  "gridcell",
  "group",
  "heading",
  "img",
  "link",
  "list",
  "listbox",
  "listitem",
  "log",
  "main",
  "marquee",
  "math",
  "menu",
  "menubar",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "navigation",
  "none",
  "note",
  "option",
  "presentation",
  "progressbar",
  "radio",
  "radiogroup",
  "region",
  "row",
  "rowgroup",
  "rowheader",
  "scrollbar",
  "search",
  "searchbox",
  "separator",
  "slider",
  "spinbutton",
  "status",
  "switch",
  "tab",
  "table",
  "tablist",
  "tabpanel",
  "term",
  "textbox",
  "timer",
  "toolbar",
  "tooltip",
  "tree",
  "treegrid",
  "treeitem",
  "columnheader",
  "definition",
  "combobox",
  "cell",
  "figure",
  "code",
  "blockquote",
  "paragraph",
  "caption",
  "deletion",
  "insertion",
  "meter",
  "subscript",
  "superscript",
  "time",
  "generic",
]);

function safeAbsolute(href: string, base: URL): string {
  try {
    return new URL(href, base).toString();
  } catch {
    return href;
  }
}

function parseDimension(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function deriveBrandToken(hostname: string): string {
  const parts = hostname
    .toLowerCase()
    .replace(/^www\./, "")
    .split(".");
  if (parts.length <= 2) return parts[0] ?? "";
  const ccTld = parts[parts.length - 1];
  const generic = new Set([
    "co",
    "com",
    "net",
    "or",
    "org",
    "go",
    "ac",
    "edu",
    "gov",
    "ne",
  ]);
  const last = parts[parts.length - 2];
  if ((ccTld?.length ?? 0) === 2 && generic.has(last)) {
    return parts[parts.length - 3] ?? "";
  }
  return parts[parts.length - 2] ?? "";
}

function stripTags(root: HTMLElement, selectors: string[]): void {
  for (const sel of selectors) {
    root.querySelectorAll(sel).forEach((el) => el.remove());
  }
}

function getHeadingLevel(tag: string): number | null {
  const m = tag.match(/^h([1-6])$/i);
  return m ? Number(m[1]) : null;
}

function cssEscape(value: string): string {
  return value.replace(/([^a-zA-Z0-9_-])/g, "\\$1");
}

function findFormInputs(root: HTMLElement): FormInputInfo[] {
  const forms = root.querySelectorAll("form");
  if (forms.length === 0) return [];
  const labelTargets = new Set<string>();
  root.querySelectorAll("label[for]").forEach((label) => {
    const target = label.getAttribute("for");
    if (target) labelTargets.add(target);
  });
  const idIndex = new Set<string>();
  root.querySelectorAll("[id]").forEach((el) => {
    const id = el.getAttribute("id");
    if (id) idIndex.add(id);
  });

  const inputs: FormInputInfo[] = [];
  const seenSignatures = new Set<string>();

  forms.forEach((form) => {
    const formAction = (form.getAttribute("action") ?? "").trim();
    form.querySelectorAll("input, textarea, select").forEach((el) => {
      const tag = el.tagName?.toLowerCase() ?? "";
      const type = (el.getAttribute("type") || tag).toLowerCase();
      if (
        type === "hidden" ||
        type === "submit" ||
        type === "button" ||
        type === "reset" ||
        type === "image"
      ) {
        return;
      }
      const id = el.getAttribute("id");
      const name = (el.getAttribute("name") ?? "").trim();
      const ariaLabel = (el.getAttribute("aria-label") ?? "").trim();
      const ariaLabelledByRaw = (
        el.getAttribute("aria-labelledby") ?? ""
      ).trim();
      const titleAttr = (el.getAttribute("title") ?? "").trim();
      let hasLabel = false;
      if (id && labelTargets.has(id)) hasLabel = true;
      if (!hasLabel && ariaLabel.length > 0) hasLabel = true;
      if (!hasLabel && ariaLabelledByRaw.length > 0) {
        const refs = ariaLabelledByRaw.split(/\s+/).filter(Boolean);
        for (const ref of refs) {
          if (!idIndex.has(ref)) continue;
          const target = root.querySelector(`#${cssEscape(ref)}`);
          const text = target?.text?.trim() ?? "";
          if (text.length > 0) {
            hasLabel = true;
            break;
          }
        }
      }
      if (!hasLabel && titleAttr.length > 0) hasLabel = true;
      if (!hasLabel) {
        let parent: HTMLElement | null = el.parentNode as HTMLElement | null;
        while (parent) {
          if (parent.tagName?.toLowerCase() === "label") {
            hasLabel = true;
            break;
          }
          parent = parent.parentNode as HTMLElement | null;
        }
      }
      if (!hasLabel && name && labelTargets.has(name)) {
        hasLabel = true;
      }

      const signature = `${formAction}|${type}|${name}`;
      if (name && seenSignatures.has(signature)) {
        return;
      }
      if (name) seenSignatures.add(signature);
      inputs.push({ hasLabel, type });
    });
  });
  return inputs;
}

function gatherLinks(root: HTMLElement, finalUrl: URL): LinkInfo[] {
  const out: LinkInfo[] = [];
  root.querySelectorAll("a[href]").forEach((el) => {
    const href = el.getAttribute("href") ?? "";
    if (!href || href.startsWith("javascript:") || href.startsWith("#")) {
      const trimmed = href.trim();
      if (!trimmed) return;
    }
    const absoluteHref = safeAbsolute(href, finalUrl);
    let isInternal = false;
    let isExternal = false;
    try {
      const u = new URL(absoluteHref);
      if (u.protocol === "http:" || u.protocol === "https:") {
        isInternal = u.hostname === finalUrl.hostname;
        isExternal = !isInternal;
      }
    } catch {
      // ignore
    }
    out.push({
      href,
      absoluteHref,
      text: el.text.trim(),
      rel: el.getAttribute("rel") ?? null,
      isInternal,
      isExternal,
    });
  });
  return out;
}

function isAncestor(ancestor: HTMLElement | null, el: HTMLElement): boolean {
  if (!ancestor) return false;
  let cur: HTMLElement | null = el;
  while (cur) {
    if (cur === ancestor) return true;
    cur = cur.parentNode as HTMLElement | null;
  }
  return false;
}

function detectImageFormat(src: string): ImageFormat {
  if (!src) return "unknown";
  const lower = src.toLowerCase();
  if (lower.startsWith("data:")) {
    if (lower.startsWith("data:image/svg+xml")) return "svg";
    if (lower.startsWith("data:image/webp")) return "webp";
    if (lower.startsWith("data:image/avif")) return "avif";
    return "data";
  }
  const stripped = lower.split("?")[0].split("#")[0];
  if (/\.svg$/.test(stripped)) return "svg";
  if (/\.webp$/.test(stripped)) return "webp";
  if (/\.avif$/.test(stripped)) return "avif";
  if (/\.(png|jpe?g|gif|bmp|tiff?)$/.test(stripped)) return "raster";
  return "unknown";
}

function gatherImages(root: HTMLElement, finalUrl: URL): ImageInfo[] {
  const head = root.querySelector("head");
  const out: ImageInfo[] = [];
  root.querySelectorAll("img").forEach((el, idx) => {
    const src = el.getAttribute("src") ?? "";
    const width = parseDimension(el.getAttribute("width") ?? undefined);
    const height = parseDimension(el.getAttribute("height") ?? undefined);
    const style = el.getAttribute("style") ?? "";
    const styleHasAspect = /aspect-ratio\s*:/i.test(style);
    const styleHasBoth =
      /(^|;)\s*width\s*:/i.test(style) && /(^|;)\s*height\s*:/i.test(style);
    const isInHead = isAncestor(head, el);
    const srcsetAttr = el.getAttribute("srcset");
    const hasSrcset = !!(srcsetAttr && srcsetAttr.trim().length > 0);
    out.push({
      src,
      absoluteSrc: safeAbsolute(src, finalUrl),
      alt: el.getAttribute("alt") ?? null,
      width,
      height,
      loading: el.getAttribute("loading") ?? null,
      fetchpriority: el.getAttribute("fetchpriority") ?? null,
      hasExplicitDimensions:
        (width !== null && height !== null) || styleHasAspect || styleHasBoth,
      isInHead,
      position: idx,
      format: detectImageFormat(src),
      hasSrcset,
    });
  });
  return out;
}

function gatherScripts(root: HTMLElement, finalUrl: URL): ScriptInfo[] {
  const head = root.querySelector("head");
  const out: ScriptInfo[] = [];
  root.querySelectorAll("script").forEach((el) => {
    const src = el.getAttribute("src");
    const isInline = !src;
    const isInHead = isAncestor(head, el);
    let isExternal = false;
    let absoluteSrc: string | null = null;
    if (src) {
      absoluteSrc = safeAbsolute(src, finalUrl);
      try {
        const u = new URL(absoluteSrc);
        if (u.protocol === "http:" || u.protocol === "https:") {
          isExternal = u.hostname !== finalUrl.hostname;
        }
      } catch {
        // ignore
      }
    }
    out.push({
      src: src ?? null,
      absoluteSrc,
      async: el.hasAttribute("async"),
      defer: el.hasAttribute("defer"),
      isInline,
      isExternal,
      isInHead,
      inlineSize: isInline ? el.text.length : 0,
    });
  });
  return out;
}

function gatherStylesheets(
  root: HTMLElement,
  finalUrl: URL,
): StylesheetInfo[] {
  const head = root.querySelector("head");
  const out: StylesheetInfo[] = [];
  root.querySelectorAll("link[rel='stylesheet']").forEach((el) => {
    const href = el.getAttribute("href") ?? "";
    const media = el.getAttribute("media");
    const isBlocking = !media || media === "all" || media === "screen";
    out.push({
      href,
      absoluteHref: safeAbsolute(href, finalUrl),
      isBlocking,
      isInHead: isAncestor(head, el),
      media: media ?? null,
    });
  });
  return out;
}

function gatherMetaTags(root: HTMLElement): {
  description: string;
  robots: string | null;
  viewport: string | null;
  author: string | null;
  ogTags: Record<string, string>;
  twitterTags: Record<string, string>;
  articleModifiedTime: string | null;
  articlePublishedTime: string | null;
} {
  let description = "";
  let robots: string | null = null;
  let viewport: string | null = null;
  let author: string | null = null;
  const ogTags: Record<string, string> = {};
  const twitterTags: Record<string, string> = {};
  let articleModifiedTime: string | null = null;
  let articlePublishedTime: string | null = null;

  root.querySelectorAll("meta").forEach((el) => {
    const name = (el.getAttribute("name") ?? "").toLowerCase();
    const property = (el.getAttribute("property") ?? "").toLowerCase();
    const content = el.getAttribute("content") ?? "";
    if (!content && !name && !property) return;
    if (name === "description") description = content;
    else if (name === "robots") robots = content;
    else if (name === "viewport") viewport = content;
    else if (name === "author") author = content;
    if (property.startsWith("og:")) {
      ogTags[property.slice(3)] = content;
    }
    if (name.startsWith("twitter:")) {
      twitterTags[name.slice(8)] = content;
    }
    if (property === "article:modified_time") articleModifiedTime = content;
    if (property === "article:published_time") articlePublishedTime = content;
  });

  return {
    description,
    robots,
    viewport,
    author,
    ogTags,
    twitterTags,
    articleModifiedTime,
    articlePublishedTime,
  };
}

function gatherJsonLd(root: HTMLElement): {
  jsonLd: unknown[];
  parseErrors: number;
} {
  const out: unknown[] = [];
  let errors = 0;
  root.querySelectorAll("script[type='application/ld+json']").forEach((el) => {
    const raw = el.text?.trim() ?? "";
    if (!raw) return;
    try {
      const data: unknown = JSON.parse(raw);
      if (Array.isArray(data)) {
        for (const item of data) out.push(item);
      } else {
        out.push(data);
      }
    } catch {
      errors += 1;
    }
  });
  return { jsonLd: out, parseErrors: errors };
}

function buildBodyText(root: HTMLElement): {
  bodyText: string;
  paragraphLengths: number[];
  firstParagraphWords: number;
  firstMeaningfulParagraphWords: number;
  mainText: string;
} {
  const body = root.querySelector("body") ?? root;
  const cloneSource = body.outerHTML ?? root.outerHTML ?? "";
  const clone = parse(cloneSource, { lowerCaseTagName: false });
  stripTags(clone, ["script", "style", "noscript", "template"]);

  const text = clone.text.replace(/\s+/g, " ").trim();
  const paragraphs: number[] = [];
  let firstParagraphWords = 0;
  let firstMeaningfulParagraphWords = 0;
  let firstParagraphSet = false;
  body.querySelectorAll("p").forEach((p) => {
    const words = p.text.trim().split(/\s+/).filter(Boolean).length;
    if (words === 0) return;
    paragraphs.push(words);
    if (!firstParagraphSet) {
      firstParagraphWords = words;
      firstParagraphSet = true;
    }
    if (firstMeaningfulParagraphWords === 0 && words >= 3) {
      firstMeaningfulParagraphWords = words;
    }
  });

  let mainText = text;
  const main = body.querySelector("main");
  if (main) {
    const mainClone = parse(main.outerHTML ?? "", { lowerCaseTagName: false });
    stripTags(mainClone, ["script", "style", "noscript", "template"]);
    mainText = mainClone.text.replace(/\s+/g, " ").trim();
  }

  return {
    bodyText: text,
    paragraphLengths: paragraphs,
    firstParagraphWords,
    firstMeaningfulParagraphWords,
    mainText,
  };
}

function countSentences(text: string): { count: number; avgLen: number } {
  if (!text) return { count: 0, avgLen: 0 };
  const segments = text
    .split(/[.!?。！？]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (segments.length === 0) return { count: 0, avgLen: 0 };
  const lens = segments.map((s) => s.split(/\s+/).filter(Boolean).length);
  const total = lens.reduce((a, b) => a + b, 0);
  return { count: segments.length, avgLen: total / segments.length };
}

function gatherHreflang(root: HTMLElement): HreflangInfo[] {
  const out: HreflangInfo[] = [];
  root.querySelectorAll("link[rel='alternate'][hreflang]").forEach((el) => {
    const lang = el.getAttribute("hreflang") ?? "";
    const href = el.getAttribute("href") ?? "";
    if (lang && href) out.push({ lang, href });
  });
  return out;
}

function gatherSemanticLandmarks(root: HTMLElement): SemanticLandmarks {
  return {
    header: root.querySelectorAll("header").length,
    nav: root.querySelectorAll("nav").length,
    main: root.querySelectorAll("main").length,
    footer: root.querySelectorAll("footer").length,
    section: root.querySelectorAll("section").length,
    article: root.querySelectorAll("article").length,
    aside: root.querySelectorAll("aside").length,
  };
}

function gatherMicrodataItemTypes(root: HTMLElement): string[] {
  const out: string[] = [];
  root.querySelectorAll("[itemtype]").forEach((el) => {
    const t = el.getAttribute("itemtype");
    if (t) out.push(t);
  });
  return out;
}

const SKIP_HREF_PATTERN = /^#(main|content|body|bodycontent|primary|skip|skiplink|skip-link|skip_link|top|maincontent|main-content|page-content)$/i;

function detectSkipLink(root: HTMLElement): boolean {
  const body = root.querySelector("body") ?? root;
  const anchors = body.querySelectorAll("a[href^='#']").slice(0, 10);
  for (const a of anchors) {
    const text = a.text.trim();
    const lowerText = text.toLowerCase();
    const className = (a.getAttribute("class") ?? "").toLowerCase();
    const href = (a.getAttribute("href") ?? "").trim();
    if (!text && !className) continue;
    if (/(skip|jump)/i.test(lowerText)) return true;
    if (/(본문|메인|건너|스킵)/.test(text)) return true;
    if (/(skip|jump|sr-only|visually-hidden)/.test(className)) return true;
    if (SKIP_HREF_PATTERN.test(href)) return true;
  }
  return false;
}

function detectFontPreloads(root: HTMLElement): number {
  return root.querySelectorAll("link[rel='preload'][as='font']").length;
}

function detectFontDisplaySwap(root: HTMLElement): boolean {
  let found = false;
  root.querySelectorAll("style").forEach((el) => {
    if (/font-display\s*:\s*swap/i.test(el.text)) found = true;
  });
  return found;
}

function detectPrefersReducedMotion(root: HTMLElement): boolean {
  let found = false;
  root.querySelectorAll("style").forEach((el) => {
    if (/@media[^{]*prefers-reduced-motion/i.test(el.text)) found = true;
  });
  if (found) return true;
  let inlineFound = false;
  root.querySelectorAll("[style]").forEach((el) => {
    const s = el.getAttribute("style") ?? "";
    if (/prefers-reduced-motion/i.test(s)) inlineFound = true;
  });
  return inlineFound;
}

function detectInlineColorPairs(root: HTMLElement): number {
  let count = 0;
  root.querySelectorAll("[style]").forEach((el) => {
    const s = el.getAttribute("style") ?? "";
    if (/color\s*:/i.test(s) && /background(-color)?\s*:/i.test(s)) count += 1;
  });
  return count;
}

function detectOutlineNone(root: HTMLElement): number {
  let count = 0;
  const re = /outline\s*:\s*(none|0)/i;
  root.querySelectorAll("[style]").forEach((el) => {
    const s = el.getAttribute("style") ?? "";
    if (re.test(s)) count += 1;
  });
  root.querySelectorAll("style").forEach((el) => {
    const matches = el.text.match(/outline\s*:\s*(none|0)/gi);
    if (matches) count += matches.length;
  });
  return count;
}

function detectInvalidRoles(root: HTMLElement): {
  invalid: number;
  presentation: number;
  total: number;
} {
  let invalid = 0;
  let presentation = 0;
  root.querySelectorAll("[role]").forEach((el) => {
    const role = (el.getAttribute("role") ?? "").trim().toLowerCase();
    if (!role) return;
    const tokens = role.split(/\s+/);
    let allValid = true;
    for (const t of tokens) {
      if (!VALID_ARIA_ROLES.has(t)) {
        allValid = false;
        break;
      }
    }
    if (!allValid) invalid += 1;
    if (role === "presentation" || role === "none") presentation += 1;
  });
  let ariaCount = 0;
  root.querySelectorAll("*").forEach((el) => {
    const attrs = el.attributes;
    for (const key of Object.keys(attrs)) {
      if (key.toLowerCase().startsWith("aria-")) ariaCount += 1;
    }
  });
  return { invalid, presentation, total: ariaCount };
}

function detectInlineStyleCount(root: HTMLElement): number {
  return root.querySelectorAll("[style]").length;
}

function lastFractionHtml(html: string, fraction: number): string {
  if (!html) return "";
  const cut = Math.max(0, Math.floor(html.length * (1 - fraction)));
  return html.slice(cut);
}

function countBrandMentions(text: string, token: string): number {
  if (!token) return 0;
  const lower = text.toLowerCase();
  let count = 0;
  let idx = 0;
  while (idx < lower.length) {
    const next = lower.indexOf(token, idx);
    if (next === -1) break;
    count += 1;
    idx = next + token.length;
  }
  return count;
}

function uniqueExternalHosts(links: LinkInfo[]): number {
  const set = new Set<string>();
  for (const l of links) {
    if (!l.isExternal) continue;
    try {
      const u = new URL(l.absoluteHref);
      set.add(u.hostname);
    } catch {
      // ignore
    }
  }
  return set.size;
}

export function parseDocument(html: string, finalUrl: URL): ParsedDoc {
  const root = parse(html, {
    lowerCaseTagName: false,
    comment: false,
    blockTextElements: { script: true, noscript: true, style: true },
  });

  let title = "";
  for (const el of root.querySelectorAll("title")) {
    const t = el.text?.trim() ?? "";
    if (t.length > 0) {
      title = t;
      break;
    }
  }

  const meta = gatherMetaTags(root);

  const canonicalRaw = root
    .querySelector("link[rel='canonical']")
    ?.getAttribute("href");
  const canonical = canonicalRaw ? safeAbsolute(canonicalRaw, finalUrl) : null;

  const htmlEl = root.querySelector("html");
  const lang = htmlEl?.getAttribute("lang")?.trim() ?? "";

  const headings: { level: number; text: string }[] = [];
  ["h1", "h2", "h3", "h4", "h5", "h6"].forEach((tag) => {
    root.querySelectorAll(tag).forEach((el) => {
      const level = getHeadingLevel(tag);
      if (level !== null) {
        headings.push({ level, text: el.text.trim() });
      }
    });
  });
  const allHeadings = headings;

  const h1Texts = allHeadings.filter((h) => h.level === 1).map((h) => h.text);
  const h2Texts = allHeadings.filter((h) => h.level === 2).map((h) => h.text);
  const h3Texts = allHeadings.filter((h) => h.level === 3).map((h) => h.text);

  const links = gatherLinks(root, finalUrl);
  const images = gatherImages(root, finalUrl);
  const scripts = gatherScripts(root, finalUrl);
  const stylesheets = gatherStylesheets(root, finalUrl);
  const { jsonLd, parseErrors } = gatherJsonLd(root);
  const microdataItemTypes = gatherMicrodataItemTypes(root);
  const hreflangs = gatherHreflang(root);
  const formInputs = findFormInputs(root);
  const semanticLandmarks = gatherSemanticLandmarks(root);
  const {
    bodyText,
    paragraphLengths,
    firstParagraphWords,
    firstMeaningfulParagraphWords,
    mainText,
  } = buildBodyText(root);
  const wordCount = bodyText.match(/\S+/g)?.length ?? 0;
  const { count: sentenceCount, avgLen: avgSentenceLength } =
    countSentences(bodyText);

  const langLower = lang.toLowerCase();
  const koreanCharCount = (bodyText.match(/[가-힯]/g) ?? []).length;
  const isKoreanPage =
    langLower.startsWith("ko") ||
    (bodyText.length > 0 && koreanCharCount / bodyText.length >= 0.5);

  const domain = finalUrl.hostname;
  const brandToken = deriveBrandToken(domain);
  const brandMentionCount = countBrandMentions(bodyText, brandToken);

  const ulCount = root.querySelectorAll("ul").length;
  const olCount = root.querySelectorAll("ol").length;
  const tableCount = root.querySelectorAll("table").length;

  const iframes = root.querySelectorAll("iframe").length;
  const videos = root.querySelectorAll("video").length;

  const preloadFonts = detectFontPreloads(root);
  const fontFaceWithSwap = detectFontDisplaySwap(root);
  const prefersReducedMotion = detectPrefersReducedMotion(root);

  const skipLinkPresent = detectSkipLink(root);
  const inlineStyleCount = detectInlineStyleCount(root);
  const outlineNoneCount = detectOutlineNone(root);
  const roleStats = detectInvalidRoles(root);
  const inlineColorPairCount = detectInlineColorPairs(root);

  const externalLinksCount = links.filter((l) => l.isExternal).length;
  const internalLinksCount = links.filter((l) => l.isInternal).length;
  const externalHostsCount = uniqueExternalHosts(links);

  const viewportContent = (meta.viewport ?? "").toLowerCase();
  const hasViewportWidthDevice = /width\s*=\s*device-width/.test(
    viewportContent,
  );

  const body = root.querySelector("body");
  const bodyHtml = body?.innerHTML ?? "";
  const bodyLastThirdHtml = lastFractionHtml(bodyHtml, 1 / 3);
  const bodyLastTwentyHtml = lastFractionHtml(bodyHtml, 0.2);

  return {
    title,
    metaDescription: meta.description,
    canonical,
    metaRobots: meta.robots,
    lang,
    viewport: meta.viewport,
    metaAuthor: meta.author,
    articleModifiedTime: meta.articleModifiedTime,
    articlePublishedTime: meta.articlePublishedTime,

    h1Texts,
    h2Texts,
    h3Texts,
    allHeadings,

    links,
    images,
    scripts,
    stylesheets,

    jsonLd,
    jsonLdParseErrors: parseErrors,
    microdataItemTypes,

    ogTags: meta.ogTags,
    twitterTags: meta.twitterTags,
    hreflangs,

    bodyText,
    mainText,
    wordCount,
    paragraphLengths,
    firstParagraphWords,
    firstMeaningfulParagraphWords,
    sentenceCount,
    avgSentenceLength,
    isKoreanPage,

    formInputs,
    hasForm: formInputs.length > 0 || root.querySelectorAll("form").length > 0,

    ulCount,
    olCount,
    tableCount,

    semanticLandmarks,
    iframes,
    videos,

    preloadFonts,
    fontFaceWithSwap,
    prefersReducedMotion,

    domain,
    brandToken,
    brandMentionCount,

    skipLinkPresent,
    inlineStyleCount,
    outlineNoneCount,
    ariaAttributeCount: roleStats.total,
    presentationRoleCount: roleStats.presentation,
    invalidRoleCount: roleStats.invalid,

    externalHostsCount,
    externalLinksCount,
    internalLinksCount,

    hasViewportWidthDevice,
    inlineColorPairCount,

    bodyLastThirdHtml,
    bodyLastTwentyHtml,
  };
}
