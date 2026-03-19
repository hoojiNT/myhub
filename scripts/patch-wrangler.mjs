/**
 * Patch dist/_worker.js/wrangler.json với real Cloudflare resource IDs.
 * Chạy tự động sau mỗi `pnpm build` (via postbuild script).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const WRANGLER_OUT = resolve(root, 'dist/_worker.js/wrangler.json')

// ── Resource IDs ─────────────────────────────────────────────────────────────
const D1_DATABASE_ID  = '53224639-f620-44c5-a08d-524c346573ce'
const KV_NAMESPACE_ID = 'ed089b32c7014d9d931fe836f3351a91'
// R2: set true khi đã enable R2 trong Cloudflare Dashboard + tạo bucket
const R2_ENABLED = false
// ─────────────────────────────────────────────────────────────────────────────

let config
try {
  config = JSON.parse(readFileSync(WRANGLER_OUT, 'utf8'))
} catch {
  console.warn('[patch-wrangler] dist/_worker.js/wrangler.json not found, skipping.')
  process.exit(0)
}

// Patch D1
if (config.d1_databases) {
  config.d1_databases = config.d1_databases.map(db => ({
    ...db,
    database_id: D1_DATABASE_ID
  }))
}

// Patch KV
if (config.kv_namespaces) {
  config.kv_namespaces = config.kv_namespaces.map(kv => ({
    ...kv,
    id: KV_NAMESPACE_ID
  }))
}

// R2: xóa khỏi config nếu chưa enable
if (!R2_ENABLED) {
  delete config.r2_buckets
  console.log('[patch-wrangler] ⚠️  R2 disabled — enable R2 in Cloudflare Dashboard rồi set R2_ENABLED=true')
}

writeFileSync(WRANGLER_OUT, JSON.stringify(config, null, 2))
console.log('[patch-wrangler] ✅ Patched dist/_worker.js/wrangler.json with real IDs')
