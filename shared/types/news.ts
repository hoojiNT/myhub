export interface Article {
  id: string
  sourceId: string
  sourceName?: string
  title: string
  description: string | null
  content: string | null
  url: string
  imageUrl: string | null
  author: string | null
  publishedAt: Date | number
  categoryId: string | null
  tags: string[]
  isRead: boolean
  isSaved: boolean
}

export interface RssSource {
  id: string
  name: string
  url: string
  siteUrl: string | null
  categoryId: string | null
  description: string | null
  iconUrl: string | null
  isActive: boolean
  isAiSuggested: boolean
  lastFetchedAt: Date | number | null
  fetchIntervalMinutes: number
}

export interface Category {
  id: string
  name: string
  slug: string
  color: string | null
  icon: string | null
  sortOrder: number
}

export interface AiSourceSuggestion {
  name: string
  url: string
  description: string
  category?: string
}

export interface ArticleFilters {
  page?: number
  limit?: number
  categoryId?: string
  sourceId?: string
  q?: string
  saved?: boolean
}
