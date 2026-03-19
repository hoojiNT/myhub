# myhub — Claude Rules

## Package Manager

**Luôn dùng `pnpm`** cho mọi thao tác cài đặt và chạy script. Không dùng `npm` hay `yarn`.

```bash
# Cài dependencies
pnpm install
pnpm add <package>
pnpm add -D <package>

# Chạy scripts
pnpm dev
pnpm build
pnpm preview
```

## Stack

- **Framework:** Nuxt 4.x (`app/` directory)
- **Backend:** Nitro → Cloudflare Workers
- **Database:** Cloudflare D1 + Drizzle ORM
- **Storage:** Cloudflare KV + R2
- **Styling:** Tailwind CSS v4 (CSS-first, không có tailwind.config.ts)
- **UI:** radix-vue + shadcn-vue pattern
- **PWA:** @vite-pwa/nuxt

## Project Structure

- `app/` — Frontend (pages, components, composables, layouts)
- `server/` — Backend (API routes, tasks, utils, middleware)
- `shared/` — Types và utils dùng chung client + server
- `db/` — Drizzle schema và migrations

## Conventions

- Dùng TypeScript strict mode
- Composables prefix: `use*`
- Server utils dùng NuxtHub auto-imports (`useDatabase()`, `hubKV()`, `hubBlob()`)
- API response format: `{ data, error, meta }` từ `shared/types/api.ts`
- Validate input với Zod trên mọi API endpoint
