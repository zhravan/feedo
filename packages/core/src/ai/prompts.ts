import type { SummaryMode } from "./types";

export function buildSummaryPrompt(content: string, mode: SummaryMode, language = "en"): string {
  const languageInstruction = language === "en" ? "" : ` in ${language}`;

  if (mode === "short") {
    return `Summarize the following article in exactly 2 concise sentences${languageInstruction}. Focus on the main points and key takeaways.

Article:
${content}

Summary:`;
  }

  return `Summarize the following article as exactly 5 bullet points${languageInstruction}. Each bullet should be concise and capture a key point.

Article:
${content}

Summary:`;
}

export function extractLanguage(content: string): string {
  const commonWords = {
    en: ["the", "and", "is", "in", "to", "of", "for", "with"],
    es: ["el", "la", "de", "en", "y", "que", "los", "las"],
    fr: ["le", "la", "de", "et", "un", "une", "dans", "les"],
    de: ["der", "die", "das", "und", "in", "von", "den", "zu"],
  };

  const words = content
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .slice(0, 100);

  const scores: Record<string, number> = {};

  for (const [lang, commonLangWords] of Object.entries(commonWords)) {
    scores[lang] = words.filter((word) => commonLangWords.includes(word)).length;
  }

  const detectedLang = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0];

  return detectedLang || "en";
}

export function chunkContent(content: string, maxChunkSize = 4000): string[] {
  if (content.length <= maxChunkSize) {
    return [content];
  }

  const chunks: string[] = [];
  let currentChunk = "";

  const paragraphs = content.split(/\n\n+/);

  for (const paragraph of paragraphs) {
    if (currentChunk.length + paragraph.length + 2 <= maxChunkSize) {
      currentChunk += `${paragraph}\n\n`;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
      }
      currentChunk = `${paragraph}\n\n`;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

