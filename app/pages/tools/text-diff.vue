<script setup lang="ts">
import { diff_match_patch } from 'diff-match-patch'

definePageMeta({ layout: 'minimal' })
useHead({ title: 'Text Diff — MyHub Tools' })

const original = ref('')
const modified = ref('')
const mode = ref<'split' | 'unified'>('split')

interface DiffChunk { type: 'equal' | 'insert' | 'delete'; value: string }

const chunks = ref<DiffChunk[]>([])
const stats = ref({ added: 0, removed: 0, unchanged: 0 })

const dmp = new diff_match_patch()

function compute() {
  if (!original.value && !modified.value) { chunks.value = []; return }
  const diffs = dmp.diff_main(original.value, modified.value)
  dmp.diff_cleanupSemantic(diffs)

  let added = 0, removed = 0, unchanged = 0
  chunks.value = diffs.map(([t, v]) => {
    if (t === 1) added += v.length
    else if (t === -1) removed += v.length
    else unchanged += v.length
    return { type: t === 1 ? 'insert' as const : t === -1 ? 'delete' as const : 'equal' as const, value: v }
  })
  stats.value = { added, removed, unchanged }
}

const debouncedCompute = useDebounceFn(compute, 300)
watch([original, modified], debouncedCompute)

function clear() { original.value = ''; modified.value = ''; chunks.value = [] }

// Build HTML for a side
function buildHtml(side: 'left' | 'right') {
  return chunks.value.map(c => {
    if (c.type === 'equal') return escHtml(c.value)
    if (side === 'left' && c.type === 'delete') return `<mark class="bg-red-200 dark:bg-red-900/60 text-red-800 dark:text-red-200">${escHtml(c.value)}</mark>`
    if (side === 'right' && c.type === 'insert') return `<mark class="bg-green-200 dark:bg-green-900/60 text-green-800 dark:text-green-200">${escHtml(c.value)}</mark>`
    return ''
  }).join('')
}

function escHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>')
}

const leftHtml = computed(() => buildHtml('left'))
const rightHtml = computed(() => buildHtml('right'))
</script>

<template>
  <div class="max-w-screen-xl mx-auto">
    <div class="mb-4 flex items-center justify-between flex-wrap gap-2">
      <div>
        <h1 class="text-xl font-bold text-slate-900 dark:text-white">Text Diff</h1>
        <p v-if="chunks.length" class="text-xs text-slate-500 mt-0.5">
          <span class="text-green-600">+{{ stats.added }}</span>
          <span class="mx-1 text-slate-300">|</span>
          <span class="text-red-600">-{{ stats.removed }}</span>
          <span class="mx-1 text-slate-300">|</span>
          <span>{{ stats.unchanged }} không đổi</span>
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button
          class="btn-ghost text-sm px-3 py-1.5"
          :class="{ 'bg-slate-100 dark:bg-slate-800': mode === 'split' }"
          @click="mode = 'split'"
        >Split</button>
        <button
          class="btn-ghost text-sm px-3 py-1.5"
          :class="{ 'bg-slate-100 dark:bg-slate-800': mode === 'unified' }"
          @click="mode = 'unified'"
        >Unified</button>
        <button class="btn-ghost text-sm px-3 py-1.5 text-red-500" @click="clear">Xóa</button>
      </div>
    </div>

    <!-- Editors -->
    <div class="grid gap-4" :class="mode === 'split' ? 'lg:grid-cols-2' : 'grid-cols-1'">
      <div>
        <label class="block text-xs font-medium text-slate-500 mb-1">Gốc (Original)</label>
        <textarea
          v-model="original"
          class="w-full h-48 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="Nhập văn bản gốc..."
          spellcheck="false"
        />
      </div>
      <div>
        <label class="block text-xs font-medium text-slate-500 mb-1">Mới (Modified)</label>
        <textarea
          v-model="modified"
          class="w-full h-48 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="Nhập văn bản mới..."
          spellcheck="false"
        />
      </div>
    </div>

    <!-- Result -->
    <div v-if="chunks.length" class="mt-4 grid gap-4" :class="mode === 'split' ? 'lg:grid-cols-2' : 'grid-cols-1'">
      <div>
        <p class="text-xs font-medium text-slate-500 mb-1">Kết quả gốc</p>
        <div
          class="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 font-mono text-sm whitespace-pre-wrap min-h-24"
          v-html="leftHtml"
        />
      </div>
      <div>
        <p class="text-xs font-medium text-slate-500 mb-1">Kết quả mới</p>
        <div
          class="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 font-mono text-sm whitespace-pre-wrap min-h-24"
          v-html="rightHtml"
        />
      </div>
    </div>

    <p v-else-if="original || modified" class="mt-4 text-center text-slate-400 text-sm">
      Không có sự khác biệt
    </p>
  </div>
</template>
