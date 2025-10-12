export interface ImageMetadata {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

export function extractLeadImage(html: string, meta?: Record<string, string>): string | null {
  if (meta) {
    if (meta["og:image"]) return meta["og:image"];
    if (meta["twitter:image"]) return meta["twitter:image"];
    if (meta["article:image"]) return meta["article:image"];
  }

  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  const matches = Array.from(html.matchAll(imgRegex));

  if (matches.length === 0) return null;

  for (const match of matches) {
    const imgTag = match[0];
    const src = match[1];

    if (!src || src.length < 10) continue;
    if (src.includes("tracking") || src.includes("pixel")) continue;

    const widthMatch = imgTag.match(/width=["']?(\d+)/i);
    const heightMatch = imgTag.match(/height=["']?(\d+)/i);

    const width = widthMatch ? Number.parseInt(widthMatch[1], 10) : 0;
    const height = heightMatch ? Number.parseInt(heightMatch[1], 10) : 0;

    if (width < 200 || height < 200) continue;

    return src;
  }

  return matches[0]?.[1] || null;
}

export function isValidImageUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    const path = urlObj.pathname.toLowerCase();
    return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(path);
  } catch {
    return false;
  }
}

