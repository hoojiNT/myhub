<script setup lang="ts">
import * as jsondiffpatch from 'jsondiffpatch'
import * as htmlFormatter from 'jsondiffpatch/formatters/html'

definePageMeta({ layout: 'minimal' })
useHead({ title: 'JSON Diff — MyHub Tools' })

const leftText = ref('')
const rightText = ref('')
const delta = ref<unknown>(null)
const hasChanges = ref(false)
const leftError = ref('')
const rightError = ref('')
const htmlOutput = ref('')

function compute() {
  leftError.value = ''
  rightError.value = ''
  delta.value = null
  htmlOutput.value = ''

  if (!leftText.value && !rightText.value) return

  let left: unknown
  let right: unknown

  try { left = JSON.parse(leftText.value || 'null') }
  catch { leftError.value = 'JSON không hợp lệ'; return }
  try { right = JSON.parse(rightText.value || 'null') }
  catch { rightError.value = 'JSON không hợp lệ'; return }

  delta.value = jsondiffpatch.diff(left, right)
  hasChanges.value = delta.value !== undefined

  // Generate visual HTML
  if (delta.value !== undefined) {
    htmlOutput.value = htmlFormatter.format(delta.value, left)
  }
}

const debouncedCompute = useDebounceFn(compute, 400)
watch([leftText, rightText], debouncedCompute)

function clear() { leftText.value = ''; rightText.value = ''; delta.value = null; htmlOutput.value = '' }

function format(side: 'left' | 'right') {
  try {
    if (side === 'left') leftText.value = JSON.stringify(JSON.parse(leftText.value), null, 2)
    else rightText.value = JSON.stringify(JSON.parse(rightText.value), null, 2)
  }
  catch {}
}
</script>

<template>
  <div class="max-w-screen-xl mx-auto">
    <div class="mb-4 flex items-center justify-between flex-wrap gap-2">
      <div>
        <h1 class="text-xl font-bold text-slate-900 dark:text-white">JSON Diff</h1>
        <p v-if="delta !== null" class="text-xs text-slate-500 mt-0.5">
          {{ hasChanges ? 'Có sự thay đổi' : 'Không có thay đổi' }}
        </p>
      </div>
      <button class="btn-ghost text-sm px-3 py-1.5 text-red-500" @click="clear">Xóa</button>
    </div>

    <div class="grid lg:grid-cols-2 gap-4">
      <div>
        <div class="flex items-center justify-between mb-1">
          <label class="text-xs font-medium text-slate-500">JSON gốc</label>
          <button class="text-xs text-slate-400 hover:text-slate-600" @click="format('left')">Format</button>
        </div>
        <textarea
          v-model="leftText"
          class="w-full h-56 rounded-lg border p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-primary-500"
          :class="leftError
            ? 'border-red-400 bg-red-50 dark:bg-red-950/20'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'"
          placeholder='{"key": "value"}'
          spellcheck="false"
        />
        <p v-if="leftError" class="text-xs text-red-500 mt-1">{{ leftError }}</p>
      </div>
      <div>
        <div class="flex items-center justify-between mb-1">
          <label class="text-xs font-medium text-slate-500">JSON mới</label>
          <button class="text-xs text-slate-400 hover:text-slate-600" @click="format('right')">Format</button>
        </div>
        <textarea
          v-model="rightText"
          class="w-full h-56 rounded-lg border p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-primary-500"
          :class="rightError
            ? 'border-red-400 bg-red-50 dark:bg-red-950/20'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'"
          placeholder='{"key": "new value"}'
          spellcheck="false"
        />
        <p v-if="rightError" class="text-xs text-red-500 mt-1">{{ rightError }}</p>
      </div>
    </div>

    <!-- Delta output -->
    <div v-if="htmlOutput" class="mt-4">
      <p class="text-xs font-medium text-slate-500 mb-2">Kết quả</p>
      <div
        class="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 overflow-auto"
        v-html="htmlOutput"
      />
    </div>
    <div v-else-if="delta === null && !leftText && !rightText" class="mt-8 text-center text-slate-400 text-sm">
      <p class="text-3xl mb-2">{ }</p>
      <p>Nhập hai JSON objects để so sánh</p>
    </div>
    <div v-else-if="!hasChanges && delta !== undefined" class="mt-4 text-center py-6 text-green-600 dark:text-green-400">
      ✓ Hai JSON objects giống nhau
    </div>
  </div>
</template>
