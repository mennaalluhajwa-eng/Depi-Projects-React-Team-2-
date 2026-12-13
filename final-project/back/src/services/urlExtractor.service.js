const http = require("node:http");
const https = require("node:https");
const axios = require("axios");
const cheerio = require("cheerio");
const { validateTargetUrl, createPinnedLookup } = require("../utils/urlSecurity");

const REQUEST_TIMEOUT_MS = 10000;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_REDIRECTS = 5;

const NOISE_SELECTOR = [
  "script",
  "style",
  "noscript",
  "template",
  "iframe",
  "svg",
  "canvas",
  "video",
  "audio",
  "picture",
  "source",
  "form",
  "input",
  "button",
  "select",
  "textarea",
  "nav",
  "header",
  "footer",
  "aside",
  "[role='navigation']",
  "[role='banner']",
  "[role='contentinfo']",
  "[role='complementary']",
  "[aria-hidden='true']",
  ".sidebar",
  ".menu",
  ".nav",
  ".navbar",
  ".footer",
  ".header",
  ".ad",
  ".ads",
  ".advertisement",
  ".cookie-banner",
  ".comments",
  "#comments",
].join(", ");

const CONTENT_CONTAINERS = [
  "article",
  "main",
  "[role='main']",
  ".post-content",
  ".article-content",
  ".entry-content",
];

function createHttpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function cleanText(value) {
  return String(value || "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractReadableContent(html, fallbackTitle) {
  const $ = cheerio.load(html);

  const rawTitle =
    $("meta[property='og:title']").attr("content") ||
    $("meta[name='twitter:title']").attr("content") ||
    $("title").first().text() ||
    $("h1").first().text() ||
    fallbackTitle;

  const title = cleanText(rawTitle) || fallbackTitle;

  $(NOISE_SELECTOR).remove();

  let container = null;
  for (const selector of CONTENT_CONTAINERS) {
    const candidate = $(selector).first();
    if (candidate.length && cleanText(candidate.text()).length >= 100) {
      container = candidate;
      break;
    }
  }
  if (!container) {
    container = $("body").length ? $("body").first() : $.root();
  }

  const blocks = [];
  let prev = "";

  container.find("h1, h2, h3, h4, p, li, blockquote, pre").each((_i, el) => {
    // Skip nested blocks whose parent paragraph/blockquote is already captured unless distinct
    if ($(el).parents("p, blockquote, pre").length > 0) return;

    const text = cleanText($(el).text());
    if (!text || text === prev) return;
    prev = text;
    blocks.push(text);
  });

  let text = blocks.join("\n\n");

  if (!text) {
    const fallbackBlocks = container
      .text()
      .split(/\n+/)
      .map(cleanText)
      .filter(Boolean);
    text = fallbackBlocks.join("\n\n");
  }

  if (!text) {
    throw createHttpError(
      "No readable article text could be extracted from this page",
      422
    );
  }

  return { text, title };
}

function isRedirectStatus(status) {
  return status === 301 || status === 302 || status === 303 || status === 307 || status === 308;
}

function isSupportedContentType(contentTypeHeader) {
  if (!contentTypeHeader) return true;
  const mime = String(contentTypeHeader).split(";")[0].trim().toLowerCase();
  return (
    mime === "text/html" ||
    mime === "application/xhtml+xml" ||
    mime === "text/plain"
  );
}

/**
 * Fetches a public webpage with strict SSRF checks and extracts readable article text.
 */
async function extractFromUrl(rawUrl, deps = {}) {
  const dnsLookup = deps.dnsLookup;
  const httpClient = deps.httpClient || axios.get;

  let currentUrl = rawUrl;
  let redirects = 0;

  while (true) {
    const { url, resolvedAddresses } = await validateTargetUrl(currentUrl, dnsLookup);
    const pinnedLookup = createPinnedLookup(resolvedAddresses);

    const requestOptions = {
      maxRedirects: 0,
      timeout: REQUEST_TIMEOUT_MS,
      maxContentLength: MAX_RESPONSE_BYTES,
      maxBodyLength: MAX_RESPONSE_BYTES,
      responseType: "arraybuffer",
      validateStatus: () => true,
      headers: {
        "User-Agent": "ClarityStudioBot/1.0 (+https://clarity.local)",
        Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5",
      },
      httpAgent: new http.Agent({ keepAlive: false, lookup: pinnedLookup }),
      httpsAgent: new https.Agent({ keepAlive: false, lookup: pinnedLookup }),
    };

    let response;
    try {
      response = await httpClient(url.toString(), requestOptions);
    } catch (err) {
      if (
        err?.code === "ERR_FR_MAX_BODY_LENGTH_EXCEEDED" ||
        /maxContentLength|maxBodyLength/i.test(err?.message || "")
      ) {
        throw createHttpError("The webpage exceeds the maximum allowed size", 413);
      }
      if (
        err?.code === "ECONNABORTED" ||
        err?.code === "ETIMEDOUT" ||
        err?.name === "TimeoutError"
      ) {
        throw createHttpError("The request to the website timed out", 504);
      }
      throw createHttpError("Could not reach the requested website", 502);
    }

    if (isRedirectStatus(response.status)) {
      const location = response.headers?.location;
      if (!location) {
        throw createHttpError("Could not follow website redirect", 502);
      }
      redirects += 1;
      if (redirects > MAX_REDIRECTS) {
        throw createHttpError("Website redirected too many times", 502);
      }
      try {
        currentUrl = new URL(location, url).toString();
      } catch {
        throw createHttpError("Invalid redirect target", 502);
      }
      continue;
    }

    if (response.status >= 400) {
      throw createHttpError("The requested website could not be retrieved", 502);
    }

    const contentType = response.headers?.["content-type"];
    if (!isSupportedContentType(contentType)) {
      throw createHttpError("Unsupported content type; only web pages are supported", 422);
    }

    const rawBuffer = Buffer.isBuffer(response.data)
      ? response.data
      : Buffer.from(response.data || "");

    if (rawBuffer.byteLength > MAX_RESPONSE_BYTES) {
      throw createHttpError("The webpage exceeds the maximum allowed size", 413);
    }

    const bodyText = rawBuffer.toString("utf8");
    const mime = String(contentType || "").split(";")[0].trim().toLowerCase();

    if (mime === "text/plain") {
      const normalized = bodyText
        .split(/\r?\n+/)
        .map(cleanText)
        .filter(Boolean)
        .join("\n\n");
      if (!normalized) {
        throw createHttpError("No readable text was found at this URL", 422);
      }
      return { text: normalized, title: url.hostname };
    }

    return extractReadableContent(bodyText, url.hostname);
  }
}

module.exports = {
  extractFromUrl,
  extractReadableContent,
  REQUEST_TIMEOUT_MS,
  MAX_RESPONSE_BYTES,
  MAX_REDIRECTS,
};
