import { eq, asc } from 'drizzle-orm'
import { rssSources } from '../../../db/schema'
import { useDb } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const db = useDb()

  const rows = await db.select()
    .from(rssSources)
    .where(query.active !== undefined ? eq(rssSources.isActive, query.active === 'true') : undefined)
    .orderBy(asc(rssSources.name))

  return { data: rows }
})
