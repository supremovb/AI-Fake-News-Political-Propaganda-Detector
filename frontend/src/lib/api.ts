const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export interface AnalysisResult {
  verdict: "FAKE" | "MISLEADING" | "SATIRE" | "UNVERIFIED" | "LIKELY_REAL";
  confidence: number;
  fake_news_score: number;
  sentiment: "POSITIVE" | "NEGATIVE" | "NEUTRAL" | "INCITING";
  sentiment_score: number;
  political_bias: string;
  bias_score: number;
  propaganda_techniques: string[];
  red_flags: string[];
  ai_generated_likelihood: number;
  troll_farm_indicators: string[];
  summary: string;
  recommendation: string;
}

export interface CredibilityInfo {
  domain: string;
  credibility_score: number;
  label: string;
  political_bias: string;
  known_source: boolean;
}

export interface URLAnalysisResponse {
  url: string;
  platform: string;
  title: string;
  credibility: CredibilityInfo;
  analysis: AnalysisResult;
  scrape_error?: string;
}

export interface TextAnalysisResponse {
  analysis: AnalysisResult;
  credibility?: CredibilityInfo;
}

export interface OCRResult {
  success: boolean;
  text: string;
  error?: string;
  word_count: number;
}

export interface DeepfakeResult {
  deepfake_likelihood: number;
  manipulation_indicators: string[];
  authenticity_score: number;
  recommended_actions: string[];
}

export interface ImageAnalysisResponse {
  ocr: OCRResult;
  metadata: Record<string, unknown>;
  analysis?: AnalysisResult;
  deepfake?: DeepfakeResult;
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...(init.headers || {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }

  return res.json() as Promise<T>;
}

export async function analyzeURL(url: string): Promise<URLAnalysisResponse> {
  return request<URLAnalysisResponse>("/analyze/url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
}

export async function analyzeText(
  text: string,
  source_url?: string
): Promise<TextAnalysisResponse> {
  return request<TextAnalysisResponse>("/analyze/text", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, source_url }),
  });
}

export async function analyzeImage(
  file: File
): Promise<ImageAnalysisResponse> {
  const form = new FormData();
  form.append("file", file);
  return request<ImageAnalysisResponse>("/analyze/image", {
    method: "POST",
    body: form,
  });
}
