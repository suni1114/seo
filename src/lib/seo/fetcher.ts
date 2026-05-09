import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { Agent, fetch as undiciFetch } from "undici";

const TIMEOUT_MS = 15000;
const SECONDARY_TIMEOUT_MS = 5000;
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const ipv4Agent = new Agent({ connect: { family: 4 } });

const RETRYABLE_CODES = new Set([
  "ETIMEDOUT",
  "ENETUNREACH",
  "ECONNREFUSED",
  "EHOSTUNREACH",
  "ENOTFOUND",
]);

function shouldRetryIpv4(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const cause = (err as { cause?: { code?: string } }).cause;
  const code = cause?.code;
  if (!code) return false;
  return RETRYABLE_CODES.has(code);
}

function getCauseCode(err: unknown): string | null {
  if (!err || typeof err !== "object") return null;
  const cause = (err as { cause?: { code?: string; errors?: { code?: string }[] } })
    .cause;
  if (!cause) return null;
  if (typeof cause.code === "string") return cause.code;
  if (Array.isArray(cause.errors)) {
    for (const e of cause.errors) {
      if (e && typeof e.code === "string") return e.code;
    }
  }
  return null;
}

function classifyFetchError(err: unknown): {
  message: string;
  code:
    | "INVALID_URL"
    | "PRIVATE_TARGET"
    | "DNS_FAIL"
    | "HTTP_ERROR"
    | "TIMEOUT"
    | "NETWORK_ERROR";
} {
  if (err instanceof DOMException && err.name === "AbortError") {
    return {
      message: "연결 타임아웃: 15초 안에 응답하지 않았습니다.",
      code: "TIMEOUT",
    };
  }
  const code = getCauseCode(err);
  if (code === "ENOTFOUND") {
    return {
      message: "DNS 조회 실패: 도메인을 찾을 수 없습니다.",
      code: "DNS_FAIL",
    };
  }
  if (code === "ETIMEDOUT" || code === "UND_ERR_CONNECT_TIMEOUT") {
    return {
      message: "연결 타임아웃: 15초 안에 응답하지 않았습니다.",
      code: "TIMEOUT",
    };
  }
  if (code === "ECONNREFUSED") {
    return {
      message: "연결 거부: 서버가 연결을 받지 않았습니다.",
      code: "NETWORK_ERROR",
    };
  }
  if (code === "ECONNRESET") {
    return {
      message: "연결 끊김: 응답 도중 연결이 끊겼습니다.",
      code: "NETWORK_ERROR",
    };
  }
  if (
    code === "CERT_HAS_EXPIRED" ||
    code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE" ||
    code === "DEPTH_ZERO_SELF_SIGNED_CERT" ||
    code === "SELF_SIGNED_CERT_IN_CHAIN" ||
    code === "ERR_TLS_CERT_ALTNAME_INVALID"
  ) {
    return {
      message: "SSL 인증서 오류: 인증서를 검증할 수 없습니다.",
      code: "NETWORK_ERROR",
    };
  }
  const fallback =
    err instanceof Error && err.message
      ? `네트워크 오류: ${err.message}`
      : "네트워크 오류로 페이지를 가져올 수 없습니다.";
  return { message: fallback, code: "NETWORK_ERROR" };
}

const PRIVATE_IPV4 = [
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^127\./,
  /^169\.254\./,
  /^0\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

const PRIVATE_IPV6 = [
  /^::1$/,
  /^fe80:/i,
  /^fc[0-9a-f]{2}:/i,
  /^fd[0-9a-f]{2}:/i,
  /^::$/,
];

function isPrivateAddress(addr: string): boolean {
  const lower = addr.toLowerCase();
  if (isIP(addr) === 6) {
    return PRIVATE_IPV6.some((re) => re.test(lower));
  }
  return PRIVATE_IPV4.some((re) => re.test(addr));
}

export class FetchError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "INVALID_URL"
      | "PRIVATE_TARGET"
      | "DNS_FAIL"
      | "HTTP_ERROR"
      | "TIMEOUT"
      | "NETWORK_ERROR",
  ) {
    super(message);
    this.name = "FetchError";
  }
}

export async function validateUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new FetchError("URL 형식이 올바르지 않습니다.", "INVALID_URL");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new FetchError("http 또는 https URL만 지원합니다.", "INVALID_URL");
  }

  const hostname = parsed.hostname;
  if (!hostname) {
    throw new FetchError("호스트 이름을 확인할 수 없습니다.", "INVALID_URL");
  }

  if (isIP(hostname)) {
    if (isPrivateAddress(hostname)) {
      throw new FetchError(
        "사설/내부 IP 주소는 진단할 수 없습니다.",
        "PRIVATE_TARGET",
      );
    }
    return parsed;
  }

  const lowerHost = hostname.toLowerCase();
  if (
    lowerHost === "localhost" ||
    lowerHost.endsWith(".localhost") ||
    lowerHost.endsWith(".internal") ||
    lowerHost.endsWith(".local")
  ) {
    throw new FetchError(
      "내부/로컬 호스트는 진단할 수 없습니다.",
      "PRIVATE_TARGET",
    );
  }

  try {
    const records = await lookup(hostname, { all: true });
    for (const r of records) {
      if (isPrivateAddress(r.address)) {
        throw new FetchError(
          "사설 네트워크로 해석되는 호스트는 진단할 수 없습니다.",
          "PRIVATE_TARGET",
        );
      }
    }
  } catch (err) {
    if (err instanceof FetchError) throw err;
    const code = (err as { code?: string })?.code;
    if (code === "ENOTFOUND") {
      throw new FetchError(
        "DNS 조회 실패: 도메인을 찾을 수 없습니다.",
        "DNS_FAIL",
      );
    }
    throw new FetchError(
      `DNS 조회 실패: ${err instanceof Error ? err.message : String(err)}`,
      "DNS_FAIL",
    );
  }

  return parsed;
}

function headersToObject(headers: Headers): Record<string, string> {
  const out: Record<string, string> = {};
  headers.forEach((value, key) => {
    out[key.toLowerCase()] = value;
  });
  return out;
}

export interface FetchResult {
  status: number;
  finalUrl: string;
  html: string;
  headers: Record<string, string>;
  fetchTimeMs: number;
}

async function fetchOnceForPage(
  rawUrl: string,
  signal: AbortSignal,
  useIpv4: boolean,
): Promise<Response> {
  const headers = {
    "user-agent": USER_AGENT,
    accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5",
    "accept-language": "ko-KR,ko;q=0.9,en;q=0.7",
  };
  if (useIpv4) {
    const r = await undiciFetch(rawUrl, {
      method: "GET",
      redirect: "follow",
      headers,
      signal,
      dispatcher: ipv4Agent,
    });
    return r as unknown as Response;
  }
  return fetch(rawUrl, {
    method: "GET",
    redirect: "follow",
    headers,
    signal,
  });
}

export async function fetchPage(rawUrl: string): Promise<FetchResult> {
  await validateUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const start = Date.now();
  try {
    let response: Response;
    try {
      response = await fetchOnceForPage(rawUrl, controller.signal, false);
    } catch (err) {
      if (controller.signal.aborted) throw err;
      if (!shouldRetryIpv4(err)) throw err;
      response = await fetchOnceForPage(rawUrl, controller.signal, true);
    }
    const fetchTimeMs = Date.now() - start;
    const html = await response.text();
    const headers = headersToObject(response.headers);
    return {
      status: response.status,
      finalUrl: response.url || rawUrl,
      html,
      headers,
      fetchTimeMs,
    };
  } catch (err) {
    if (err instanceof FetchError) throw err;
    const classified = classifyFetchError(err);
    throw new FetchError(classified.message, classified.code);
  } finally {
    clearTimeout(timer);
  }
}

function looksLikeHtml(text: string, contentType: string | null): boolean {
  if (contentType && /text\/html|application\/xhtml/i.test(contentType)) {
    return true;
  }
  const head = text.slice(0, 256).trim().toLowerCase();
  if (!head) return false;
  return /^<!doctype\s+html|^<html\b|<head\b|<body\b/.test(head);
}

async function fetchOnceForOptional(
  rawUrl: string,
  signal: AbortSignal,
  useIpv4: boolean,
): Promise<Response> {
  const headers = { "user-agent": USER_AGENT };
  if (useIpv4) {
    const r = await undiciFetch(rawUrl, {
      method: "GET",
      redirect: "follow",
      headers,
      signal,
      dispatcher: ipv4Agent,
    });
    return r as unknown as Response;
  }
  return fetch(rawUrl, {
    method: "GET",
    redirect: "follow",
    headers,
    signal,
  });
}

export async function fetchTextOptional(
  rawUrl: string,
  timeoutMs: number = SECONDARY_TIMEOUT_MS,
): Promise<{ status: number; text: string } | null> {
  try {
    await validateUrl(rawUrl);
  } catch {
    return null;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let response: Response;
    try {
      response = await fetchOnceForOptional(rawUrl, controller.signal, false);
    } catch (err) {
      if (controller.signal.aborted) return null;
      if (!shouldRetryIpv4(err)) return null;
      response = await fetchOnceForOptional(rawUrl, controller.signal, true);
    }
    const text = await response.text();
    const contentType = response.headers.get("content-type");
    if (looksLikeHtml(text, contentType)) {
      return null;
    }
    return { status: response.status, text };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
