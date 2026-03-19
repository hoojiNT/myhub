export type DiffMode = 'split' | 'unified'

export interface DiffChunk {
  type: 'equal' | 'insert' | 'delete'
  value: string
  lineNumbers?: { left?: number; right?: number }
}

export interface TextDiffResult {
  chunks: DiffChunk[]
  stats: { added: number; removed: number; unchanged: number }
}

export interface JsonDiffResult {
  delta: unknown
  hasChanges: boolean
}
