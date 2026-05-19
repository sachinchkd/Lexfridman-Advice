const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type Quote = {
  id: number;
  guest_experience_expert_field: string;
  advice_quote: string;
  theme: string;
  tone: string;
  keywords: string[];
  quote_length: number;
};

export type CountItem = {
  name: string;
  value: number;
};

export type Overview = {
  total_quotes: number;
  total_themes: number;
  total_expert_fields: number;
  total_keywords: number;
  average_quote_length: number;
};

export type SankeyEdge = {
  source: string;
  target: string;
  value: number;
};

export type QuoteMapPoint = {
  id: number;
  x: number;
  y: number;
  theme: string;
  tone: string;
  expert: string;
  quote: string;
};

export type NetworkData = {
  nodes: Array<{ id: string; name: string; value: number; category: string }>;
  links: Array<{ source: string; target: string; value: number }>;
};

export type TreemapData = {
  name: string;
  children: CountItem[];
};

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`);

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API error ${response.status}: ${text}`);
  }

  return response.json() as Promise<T>;
}

export function getOverview() {
  return apiFetch<Overview>("/api/analytics/overview");
}

export function getThemes() {
  return apiFetch<CountItem[]>("/api/analytics/themes");
}

export function getTones() {
  return apiFetch<CountItem[]>("/api/analytics/tones");
}

export function getExperts() {
  return apiFetch<CountItem[]>("/api/analytics/experts");
}

export function getKeywords() {
  return apiFetch<CountItem[]>("/api/analytics/keywords");
}

export function getSankeyEdges() {
  return apiFetch<SankeyEdge[]>("/api/analytics/theme-expert");
}

export function getTreemap() {
  return apiFetch<TreemapData>("/api/analytics/treemap");
}

export function getQuoteMap() {
  return apiFetch<QuoteMapPoint[]>("/api/analytics/quote-map");
}

export function getNetwork() {
  return apiFetch<NetworkData>("/api/analytics/network");
}

export function getQuotes(params?: {
  theme?: string;
  expert?: string;
  tone?: string;
  keyword?: string;
  q?: string;
  limit?: number;
  offset?: number;
}) {
  const searchParams = new URLSearchParams();

  if (params?.theme) searchParams.set("theme", params.theme);
  if (params?.expert) searchParams.set("expert", params.expert);
  if (params?.tone) searchParams.set("tone", params.tone);
  if (params?.keyword) searchParams.set("keyword", params.keyword);
  if (params?.q) searchParams.set("q", params.q);
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.offset) searchParams.set("offset", String(params.offset));

  return apiFetch<{ total: number; items: Quote[] }>(`/api/quotes?${searchParams.toString()}`);
}
