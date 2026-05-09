import type { CheckContext } from "../types";

const ARTICLE_TYPE_RE =
  /^(?:Article|NewsArticle|BlogPosting|TechArticle|ScholarlyArticle|Report)$/;

const INFORMATIONAL_PATH_RE =
  /\/(?:blog|article|articles|post|posts|news|docs|wiki|story|stories|guide|guides)\//i;

const MARKETING_PATH_PRIMARY_RE =
  /^\/(?:main|home|index|landing)(?:\/|$|\.html?$)/i;

const MARKETING_PATH_NESTED_RE = /^\/main\/[^/]+\/(?:recommend|home|main)\/?$/i;

function jsonLdHasArticleType(blocks: unknown[]): boolean {
  for (const block of blocks) {
    if (!block || typeof block !== "object") continue;
    const t = (block as Record<string, unknown>)["@type"];
    if (typeof t === "string" && ARTICLE_TYPE_RE.test(t)) return true;
    if (
      Array.isArray(t) &&
      t.some((v) => typeof v === "string" && ARTICLE_TYPE_RE.test(v))
    ) {
      return true;
    }
    const graph = (block as Record<string, unknown>)["@graph"];
    if (Array.isArray(graph) && jsonLdHasArticleType(graph)) return true;
  }
  return false;
}

export function isInformationalPage(ctx: CheckContext): boolean {
  if (jsonLdHasArticleType(ctx.doc.jsonLd)) return true;

  const externalHosts = new Set(
    ctx.doc.links
      .filter((l) => l.isExternal)
      .map((l) => {
        try {
          return new URL(l.absoluteHref).hostname;
        } catch {
          return "";
        }
      })
      .filter(Boolean),
  );
  if (externalHosts.size >= 5 && ctx.doc.wordCount >= 1500) return true;

  if (INFORMATIONAL_PATH_RE.test(ctx.parsedUrl.pathname)) return true;

  return false;
}

export function isMarketingPage(ctx: CheckContext): boolean {
  const path = ctx.parsedUrl.pathname;
  const isHomePath =
    path === "/" ||
    path === "" ||
    MARKETING_PATH_PRIMARY_RE.test(path) ||
    MARKETING_PATH_NESTED_RE.test(path);

  if (isHomePath) {
    if (isInformationalPage(ctx)) return false;
    return true;
  }
  if (isInformationalPage(ctx)) return false;
  if (ctx.doc.wordCount < 800 && ctx.doc.images.length >= 3) return true;
  if (
    ctx.doc.h1Texts.length === 0 &&
    ctx.doc.wordCount < 800 &&
    !jsonLdHasArticleType(ctx.doc.jsonLd) &&
    ctx.html.length < 200_000
  ) {
    return true;
  }
  return false;
}

export const SKIP_INFORMATIONAL_MESSAGE =
  "마케팅/홈 페이지로 판단되어 정보성 항목 검사를 건너뜁니다.";
