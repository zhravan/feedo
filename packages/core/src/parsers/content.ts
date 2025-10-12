const TRUNCATION_INDICATORS = [
  "continue reading",
  "read more",
  "read the full article",
  "view full article",
  "full story",
  "[...]",
  "...",
];

const MIN_ARTICLE_LENGTH = 300;
const TRUNCATION_THRESHOLD = 0.3;

export function isTruncated(content: string, summary?: string): boolean {
  if (!content || content.length < MIN_ARTICLE_LENGTH) {
    return true;
  }

  const contentLower = content.toLowerCase();

  for (const indicator of TRUNCATION_INDICATORS) {
    if (contentLower.includes(indicator)) {
      return true;
    }
  }

  if (summary && summary.length > content.length * TRUNCATION_THRESHOLD) {
    return true;
  }

  const sentences = content.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length < 3) {
    return true;
  }

  return false;
}

export function extractExcerpt(content: string, maxLength = 200): string {
  const text = content
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= maxLength) {
    return text;
  }

  const truncated = text.slice(0, maxLength);
  const lastSpace = truncated.lastIndexOf(" ");

  if (lastSpace > maxLength * 0.8) {
    return `${truncated.slice(0, lastSpace)}...`;
  }

  return `${truncated}...`;
}

export function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).length;
  const wordsPerMinute = 200;
  return Math.ceil(words / wordsPerMinute);
}
