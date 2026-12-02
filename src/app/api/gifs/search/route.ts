import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";

export interface TenorGifResult {
  id: string;
  title: string;
  previewUrl: string;
  gifUrl: string;
  width?: number;
  height?: number;
}

interface TenorMediaFormat {
  url: string;
  dims?: [number, number];
}

interface TenorApiResult {
  id: string;
  content_description?: string;
  title?: string;
  media_formats?: {
    gif?: TenorMediaFormat;
    tinygif?: TenorMediaFormat;
    mediumgif?: TenorMediaFormat;
  };
}

interface TenorApiResponse {
  results?: TenorApiResult[];
  next?: string;
}

const SEARCH_LIMIT = { max: 60, windowMs: 60 * 1000 };

/**
 * GET /api/gifs/search?q=...&pos=...
 *
 * Server-side proxy for Tenor API v2 so TENOR_API_KEY never reaches the browser.
 * When TENOR_API_KEY is not configured, responds cleanly with `{ configured: false }`
 * so the UI can guide the user to paste a Tenor link or pick from bundled GIFs.
 */
export async function GET(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = rateLimit(
    `gif-search:${ip}`,
    SEARCH_LIMIT.max,
    SEARCH_LIMIT.windowMs,
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many searches — slow down a moment." },
      { status: 429 },
    );
  }

  const apiKey = process.env.TENOR_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({
      configured: false,
      results: [] as TenorGifResult[],
      next: null,
    });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const pos = searchParams.get("pos")?.trim() ?? "";

  const endpoint = q ? "search" : "featured";
  const params = new URLSearchParams({
    key: apiKey,
    client_key: "wishire",
    limit: "18",
    contentfilter: "medium",
    media_filter: "gif,tinygif,mediumgif",
  });
  if (q) params.set("q", q);
  if (pos) params.set("pos", pos);

  try {
    const res = await fetch(
      `https://tenor.googleapis.com/v2/${endpoint}?${params.toString()}`,
      { signal: AbortSignal.timeout(6000) },
    );

    if (!res.ok) {
      return NextResponse.json(
        {
          configured: true,
          error: `Tenor API error (${res.status})`,
          results: [] as TenorGifResult[],
          next: null,
        },
        { status: 502 },
      );
    }

    const data = (await res.json()) as TenorApiResponse;
    const results: TenorGifResult[] = (data.results ?? [])
      .map((item) => {
        const gif =
          item.media_formats?.mediumgif ?? item.media_formats?.gif;
        const preview = item.media_formats?.tinygif ?? gif;
        if (!gif?.url || !preview?.url) return null;
        return {
          id: item.id,
          title: item.content_description || item.title || "Tenor GIF",
          previewUrl: preview.url,
          gifUrl: gif.url,
          width: gif.dims?.[0],
          height: gif.dims?.[1],
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    return NextResponse.json({
      configured: true,
      results,
      next: data.next ?? null,
    });
  } catch (err) {
    console.error("Tenor search failed:", err);
    return NextResponse.json(
      {
        configured: true,
        error: "Could not reach Tenor right now. Try pasting a GIF link instead.",
        results: [] as TenorGifResult[],
        next: null,
      },
      { status: 502 },
    );
  }
}
