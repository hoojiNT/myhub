import { z } from 'zod'
import { diff_match_patch } from 'diff-match-patch'

const schema = z.object({
  original: z.string().max(500000),
  modified: z.string().max(500000)
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = schema.safeParse(body)
  if (!parsed.success) throw createError({ statusCode: 400, message: parsed.error.message })

  const { original, modified } = parsed.data
  const dmp = new diff_match_patch()
  const diffs = dmp.diff_main(original, modified)
  dmp.diff_cleanupSemantic(diffs)

  let added = 0
  let removed = 0
  let unchanged = 0

  const chunks = diffs.map(([type, value]) => {
    if (type === 1) added += value.length
    else if (type === -1) removed += value.length
    else unchanged += value.length
    return { type: type === 1 ? 'insert' : type === -1 ? 'delete' : 'equal', value }
  })

  return { data: { chunks, stats: { added, removed, unchanged } } }
})
