import { z } from 'zod'
import * as jsondiffpatch from 'jsondiffpatch'

const schema = z.object({
  original: z.string().max(500000),
  modified: z.string().max(500000)
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = schema.safeParse(body)
  if (!parsed.success) throw createError({ statusCode: 400, message: parsed.error.message })

  let left: unknown
  let right: unknown

  try { left = JSON.parse(parsed.data.original) }
  catch { throw createError({ statusCode: 422, message: 'Invalid JSON in "original"' }) }
  try { right = JSON.parse(parsed.data.modified) }
  catch { throw createError({ statusCode: 422, message: 'Invalid JSON in "modified"' }) }

  const delta = jsondiffpatch.diff(left, right)
  return { data: { delta, hasChanges: delta !== undefined } }
})
