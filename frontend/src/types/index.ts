export interface Article {
  slug: string;
  category: string;
  title: string;
  tags: string[];
  source?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleRequest {
  slug: string;
  category: string;
  title: string;
  tags?: string[];
  source?: string;
  content: string;
}

export interface SearchResult {
  slug: string;
  title: string;
  category: string;
  score: number;
  excerpt: string;
}

export interface StatsResponse {
  totalArticles: number;
  totalCategories: number;
  totalTags: number;
  articlesByCategory: Record<string, number>;
}
