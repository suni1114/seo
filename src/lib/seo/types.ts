import type { CategoryKey, CheckSeverity } from "@/lib/types";

export type CheckStatus = "pass" | "warn" | "fail" | "na";

export interface CheckOutput {
  status: CheckStatus;
  message: string;
  recommendation?: string;
}

export interface LinkInfo {
  href: string;
  absoluteHref: string;
  text: string;
  rel: string | null;
  isInternal: boolean;
  isExternal: boolean;
}

export type ImageFormat =
  | "svg"
  | "webp"
  | "avif"
  | "raster"
  | "data"
  | "unknown";

export interface ImageInfo {
  src: string;
  absoluteSrc: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  loading: string | null;
  fetchpriority: string | null;
  hasExplicitDimensions: boolean;
  isInHead: boolean;
  position: number;
  format: ImageFormat;
  hasSrcset: boolean;
}

export interface ScriptInfo {
  src: string | null;
  absoluteSrc: string | null;
  async: boolean;
  defer: boolean;
  isInline: boolean;
  isExternal: boolean;
  isInHead: boolean;
  inlineSize: number;
}

export interface StylesheetInfo {
  href: string;
  absoluteHref: string;
  isBlocking: boolean;
  isInHead: boolean;
  media: string | null;
}

export interface HreflangInfo {
  lang: string;
  href: string;
}

export interface FormInputInfo {
  hasLabel: boolean;
  type: string;
}

export interface SemanticLandmarks {
  header: number;
  nav: number;
  main: number;
  footer: number;
  section: number;
  article: number;
  aside: number;
}

export interface ParsedDoc {
  title: string;
  metaDescription: string;
  canonical: string | null;
  metaRobots: string | null;
  lang: string;
  viewport: string | null;
  metaAuthor: string | null;
  articleModifiedTime: string | null;
  articlePublishedTime: string | null;

  h1Texts: string[];
  h2Texts: string[];
  h3Texts: string[];
  allHeadings: { level: number; text: string }[];

  links: LinkInfo[];
  images: ImageInfo[];
  scripts: ScriptInfo[];
  stylesheets: StylesheetInfo[];

  jsonLd: unknown[];
  jsonLdParseErrors: number;
  microdataItemTypes: string[];

  ogTags: Record<string, string>;
  twitterTags: Record<string, string>;
  hreflangs: HreflangInfo[];

  bodyText: string;
  mainText: string;
  wordCount: number;
  paragraphLengths: number[];
  firstParagraphWords: number;
  firstMeaningfulParagraphWords: number;
  sentenceCount: number;
  avgSentenceLength: number;
  isKoreanPage: boolean;

  formInputs: FormInputInfo[];
  hasForm: boolean;

  ulCount: number;
  olCount: number;
  tableCount: number;

  semanticLandmarks: SemanticLandmarks;
  iframes: number;
  videos: number;

  preloadFonts: number;
  fontFaceWithSwap: boolean;
  prefersReducedMotion: boolean;

  domain: string;
  brandToken: string;
  brandMentionCount: number;

  skipLinkPresent: boolean;
  inlineStyleCount: number;
  outlineNoneCount: number;
  ariaAttributeCount: number;
  presentationRoleCount: number;
  invalidRoleCount: number;

  externalHostsCount: number;
  externalLinksCount: number;
  internalLinksCount: number;

  hasViewportWidthDevice: boolean;
  inlineColorPairCount: number;

  bodyLastThirdHtml: string;
  bodyLastTwentyHtml: string;
}

export type PSIStrategy = "mobile" | "desktop";

export type PSICategory = "FAST" | "AVERAGE" | "SLOW" | "UNKNOWN";

export interface PSIMetric {
  numericValue: number | null;
  category: PSICategory;
}

export interface PSIResultField {
  lcp: PSIMetric | null;
  inp: PSIMetric | null;
  cls: PSIMetric | null;
  fcp: PSIMetric | null;
  ttfb: PSIMetric | null;
  overall: PSICategory | null;
}

export interface PSIResultLab {
  performanceScore: number | null;
  accessibilityScore: number | null;
  seoScore: number | null;
  bestPracticesScore: number | null;
  lcpMs: number | null;
  clsScore: number | null;
  tbtMs: number | null;
  fcpMs: number | null;
  speedIndex: number | null;
}

export interface PSIResult {
  strategy: PSIStrategy;
  fetchedAt: string;
  field: PSIResultField;
  lab: PSIResultLab;
  warnings?: string[];
}

export interface PSIError {
  strategy: PSIStrategy;
  reason: string;
  code?: string;
}

export type PSIOutcome =
  | { ok: true; result: PSIResult }
  | { ok: false; error: PSIError };

export interface PSIData {
  mobile: PSIOutcome;
  desktop: PSIOutcome;
}

export interface CheckContext {
  url: string;
  parsedUrl: URL;
  html: string;
  doc: ParsedDoc;
  headers: Record<string, string>;
  status: number;
  finalUrl: string;
  fetchTimeMs: number;
  robotsTxt: string | null;
  llmsTxt: { status: number; text: string } | null;
  psi: PSIData;
}

export interface CheckDefinition {
  id: string;
  category: CategoryKey;
  label: string;
  severity?: CheckSeverity;
  defaultRecommendation: string;
  run: (ctx: CheckContext) => CheckOutput;
}

export interface CategoryDefinition {
  key: CategoryKey;
  label: string;
  shortLabel: string;
  description: string;
  weight: number;
}
