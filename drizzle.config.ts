import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'sqlite',
  schema: './db/schema/index.ts',
  out: './db/migrations',
  // For local dev with wrangler D1
  dbCredentials: {
    url: '.wrangler/state/v3/d1/miniflare-D1DatabaseObject/db.sqlite'
  }
})
