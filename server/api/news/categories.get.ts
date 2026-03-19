import { asc } from 'drizzle-orm'
import { categories } from '../../../db/schema'
import { useDb } from '../../utils/db'

export default defineEventHandler(async () => {
  const db = useDb()
  const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder))
  return { data: rows }
})
