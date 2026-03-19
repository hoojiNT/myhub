import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const rssSources = sqliteTable('rss_sources', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  url: text('url').notNull().unique(),
  siteUrl: text('site_url'),
  categoryId: text('category_id'),
  description: text('description'),
  iconUrl: text('icon_url'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  isAiSuggested: integer('is_ai_suggested', { mode: 'boolean' }).notNull().default(false),
  lastFetchedAt: integer('last_fetched_at', { mode: 'timestamp' }),
  fetchIntervalMinutes: integer('fetch_interval_minutes').notNull().default(10),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`)
}, table => [
  index('sources_active_idx').on(table.isActive),
  index('sources_category_idx').on(table.categoryId)
])
