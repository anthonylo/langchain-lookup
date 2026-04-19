import type { Article, ArticleRequest, SearchResult, StatsResponse } from '../types';

const BASE = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      message = body.message ?? body.error ?? message;
    } catch {
      try {
        message = await res.text();
      } catch {
        // use default
      }
    }
    throw new Error(message);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  getArticles: (params?: { category?: string; tag?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.tag) qs.set('tag', params.tag);
    const q = qs.toString();
    return request<Article[]>(`/articles${q ? `?${q}` : ''}`);
  },

  getArticle: (slug: string) => request<Article>(`/articles/${encodeURIComponent(slug)}`),

  createArticle: (data: ArticleRequest) =>
    request<Article>('/articles', { method: 'POST', body: JSON.stringify(data) }),

  updateArticle: (slug: string, data: ArticleRequest) =>
    request<Article>(`/articles/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteArticle: (slug: string) =>
    request<void>(`/articles/${encodeURIComponent(slug)}`, { method: 'DELETE' }),

  searchArticles: (q: string, limit = 10) =>
    request<SearchResult[]>(
      `/articles/search?q=${encodeURIComponent(q)}&limit=${limit}`,
    ),

  getCategories: () => request<string[]>('/articles/categories'),

  getTags: () => request<string[]>('/articles/tags'),

  getStats: () => request<StatsResponse>('/articles/stats'),
};
