const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "msclkid",
  "ref",
  "source",
];

export function normalizeUrl(url: string): string {
  try {
    const urlObj = new URL(url);

    for (const param of TRACKING_PARAMS) {
      urlObj.searchParams.delete(param);
    }

    urlObj.hash = "";

    if (urlObj.pathname === "/") {
      urlObj.pathname = "";
    }

    return urlObj.toString().replace(/\/$/, "");
  } catch {
    return url;
  }
}

export function extractDomain(url: string): string | null {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return null;
  }
}

export function isSameDomain(url1: string, url2: string): boolean {
  const domain1 = extractDomain(url1);
  const domain2 = extractDomain(url2);
  return domain1 !== null && domain1 === domain2;
}

