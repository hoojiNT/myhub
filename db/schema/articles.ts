import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const articles = sqliteTable('articles', {
  id: text('id').primaryKey(),
  sourceId: text('source_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  content: text('content'),
  url: text('url').notNull().unique(),
  imageUrl: text('image_url'),
  author: text('author'),
  publishedAt: integer('published_at', { mode: 'timestamp' }).notNull(),
  fetchedAt: integer('fetched_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
  categoryId: text('category_id'),
  // JSON array stored as text: ["tag1", "tag2"]
  tags: text('tags').default('[]'),
  isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
  isSaved: integer('is_saved', { mode: 'boolean' }).notNull().default(false)
}, table => [
  index('articles_source_idx').on(table.sourceId),
  index('articles_published_idx').on(table.publishedAt),
  index('articles_category_idx').on(table.categoryId),
  index('articles_fetched_idx').on(table.fetchedAt)
])
