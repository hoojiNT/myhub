import { drizzle } from 'drizzle-orm/d1'
import * as schema from '../../db/schema'

export function useDb() {
  const db = useDatabase()
  return drizzle(db as unknown as D1Database, { schema })
}
