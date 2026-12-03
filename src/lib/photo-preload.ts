/** Tracks photo URLs that have finished downloading into the browser cache. */
export const preloadedPhotoCache = new Set<string>();

/** Preloads a list of image URLs in the background without blocking render. */
export const preloadPhotoUrls = (urls: readonly (string | undefined | null)[]) => {
  if (typeof window === "undefined") return;
  const seen = new Set<string>();
  for (const raw of urls) {
    const url = raw?.trim();
    if (!url || seen.has(url) || preloadedPhotoCache.has(url)) continue;
    seen.add(url);
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      preloadedPhotoCache.add(url);
    };
    img.onerror = () => {
      // Stop blocking shimmer if a URL fails to load
      preloadedPhotoCache.add(url);
    };
    img.src = url;
    if (img.complete && img.naturalWidth > 0) {
      preloadedPhotoCache.add(url);
    }
  }
};
