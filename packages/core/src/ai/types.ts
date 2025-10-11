export type SummaryMode = "short" | "bullets";

export type SummarySource = "local" | "api" | "none";

export interface SummaryRequest {
  content: string;
  mode: SummaryMode;
  language?: string;
}

export interface SummaryResponse {
  summary: string;
  source: SummarySource;
  tokensUsed?: number;
  model?: string;
}

export interface AIConfig {
  enabled: boolean;
  preferLocal: boolean;
  apiKey?: string;
  apiProvider?: "openai" | "anthropic";
  model?: string;
}

