import { z } from 'zod'
import { suggestSources } from '../../utils/ai'

const schema = z.object({
  topic: z.string().min(2).max(200)
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = schema.safeParse(body)
  if (!parsed.success) throw createError({ statusCode: 400, message: parsed.error.message })

  const suggestions = await suggestSources(parsed.data.topic)
  return { data: suggestions }
})
