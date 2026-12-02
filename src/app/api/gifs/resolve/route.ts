import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

const RESOLVE_LIMIT = { max: 40, windowMs: 60 * 1000 };

const DIRECT_IMAGE_EXT_RE = /\.(gif|webp|png|jpe?g)(\?.*)?$/i;
const DIRECT_MEDIA_HOST_RE =
  /^(media\d*\.tenor\.com|c\.tenor\.com|media\d*\.giphy\.com|i\.giphy\.com)$/i;

const isTenorPageHost = (host: string): boolean => {
  const lower = host.toLowerCase();
  return lower === "tenor.com" || lower === "www.tenor.com";
};

const extractMetaTag = (html: string, attr: string, value: string): string | null => {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `<meta[^>]+${attr}=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+${attr}=["']${escaped}["']`,
      "i",
    ),
  ];
  for (const re of patterns) {
    const match = re.exec(html);
    if (match?.[1]) return match[1];
  }
  return null;
};

/**
 * POST /api/gifs/resolve
 *
 * Accepts either:
 * - A direct image/GIF URL (e.g. https://media.tenor.com/.../*.gif or .webp)
 * - A Tenor page link (e.g. https://tenor.com/view/... or https://tenor.com/bXyz.gif)
 * - A bundled path (/gifs/... or /GIFss/...)
 *
 * For Tenor page links, resolves the direct playable GIF URL via Tenor oEmbed
 * with HTML OpenGraph fallback so pasting from tenor.com works without an API key.
 */
export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(
    `gif-resolve:${ip}`,
    RESOLVE_LIMIT.max,
    RESOLVE_LIMIT.windowMs,
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests — please wait a moment." },
      { status: 429 },
    );
  }

  let rawUrl = "";
  try {
    const body = (await req.json()) as { url?: unknown };
    rawUrl = typeof body.url === "string" ? body.url.trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!rawUrl) {
    return NextResponse.json({ error: "Please paste a GIF link." }, { status: 400 });
  }

  // Allow bundled public paths directly
  if (rawUrl.startsWith("/gifs/") || rawUrl.startsWith("/GIFss/")) {
    return NextResponse.json({ url: rawUrl });
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json(
      { error: "That doesn't look like a valid URL." },
      { status: 400 },
    );
  }

  if (parsed.protocol !== "https:") {
    return NextResponse.json(
      { error: "Please use an https:// link." },
      { status: 400 },
    );
  }

  // Already a direct media host URL or direct .gif/.webp image URL
  if (
    DIRECT_MEDIA_HOST_RE.test(parsed.hostname) ||
    (DIRECT_IMAGE_EXT_RE.test(parsed.pathname) && !isTenorPageHost(parsed.hostname))
  ) {
    return NextResponse.json({ url: parsed.toString() });
  }

  // Short Tenor image links like https://tenor.com/bXyz.gif redirect or embed direct GIF
  if (isTenorPageHost(parsed.hostname)) {
    // 1) Try Tenor public oEmbed first
    try {
      const oembedRes = await fetch(
        `https://tenor.com/oembed?url=${encodeURIComponent(parsed.toString())}`,
        { signal: AbortSignal.timeout(5000) },
      );
      if (oembedRes.ok) {
        const oembed = (await oembedRes.json()) as {
          url?: string;
          thumbnail_url?: string;
          title?: string;
        };
        const candidate = oembed.url || oembed.thumbnail_url;
        if (candidate && candidate.startsWith("https://")) {
          return NextResponse.json({
            url: candidate,
            title: oembed.title,
          });
        }
      }
    } catch {
      // Fall through to page metadata extraction
    }

    // 2) Fallback: extract og:image / direct media.tenor.com GIF from Tenor page HTML
    try {
      const pageRes = await fetch(parsed.toString(), {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; Wishire/1.0)",
          Accept: "text/html",
        },
        signal: AbortSignal.timeout(6000),
      });
      if (pageRes.ok) {
        const html = await pageRes.text();
        const ogImage =
          extractMetaTag(html, "property", "og:image") ||
          extractMetaTag(html, "name", "twitter:image");
        const ogTitle = extractMetaTag(html, "property", "og:title");

        if (ogImage && ogImage.startsWith("https://")) {
          return NextResponse.json({
            url: ogImage,
            title: ogTitle ?? undefined,
          });
        }

        const tenorMediaMatch =
          /https:\/\/media\d*\.tenor\.com\/[A-Za-z0-9_\-/]+\.gif/i.exec(html);
        if (tenorMediaMatch?.[0]) {
          return NextResponse.json({
            url: tenorMediaMatch[0],
            title: ogTitle ?? undefined,
          });
        }
      }
    } catch {
      // Fall through to clear error message
    }

    return NextResponse.json(
      {
        error:
          "Could not extract a GIF from that Tenor page link. Right-click the GIF on Tenor → 'Copy image address' and paste that URL.",
      },
      { status: 400 },
    );
  }

  return NextResponse.json(
    {
      error:
        "Please paste a Tenor link (tenor.com/view/...) or a direct .gif / .webp image URL.",
    },
    { status: 400 },
  );
}
