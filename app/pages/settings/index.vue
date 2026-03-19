<script setup lang="ts">
useHead({ title: 'Cài đặt — MyHub' })

const { data } = await useFetch('/api/news/sources')
const sources = computed(() => data.value?.data || [])

const newUrl = ref('')
const newName = ref('')
const aiTopic = ref('')
const suggestions = ref<{ name: string; url: string; description: string }[]>([])
const loadingSuggest = ref(false)
const addingUrl = ref('')
const message = ref('')

async function addSource() {
  if (!newUrl.value) return
  const res = await $fetch('/api/news/sources', {
    method: 'POST',
    body: { url: newUrl.value, name: newName.value || undefined }
  }).catch(e => { message.value = e.data?.message || 'Lỗi'; return null })
  if (res) { message.value = 'Đã thêm nguồn tin!'; newUrl.value = ''; newName.value = ''; refreshNuxtData() }
}

async function suggestSources() {
  if (!aiTopic.value) return
  loadingSuggest.value = true
  const res = await $fetch<{ data: typeof suggestions.value }>('/api/news/suggest', {
    method: 'POST', body: { topic: aiTopic.value }
  }).catch(() => null)
  suggestions.value = res?.data || []
  loadingSuggest.value = false
}

async function addSuggestion(s: { name: string; url: string }) {
  addingUrl.value = s.url
  await $fetch('/api/news/sources', {
    method: 'POST', body: { url: s.url, name: s.name }
  }).catch(() => {})
  addingUrl.value = ''
  refreshNuxtData()
}
</script>

<template>
  <div class="max-w-2xl mx-auto py-4">
    <h1 class="text-xl font-bold text-slate-900 dark:text-white mb-6">Cài đặt</h1>

    <!-- Add source manually -->
    <section class="card p-5 mb-6">
      <h2 class="font-semibold text-slate-900 dark:text-white mb-3">Thêm nguồn tin RSS</h2>
      <div class="flex flex-col gap-2">
        <input v-model="newName" placeholder="Tên nguồn (tùy chọn)" class="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
        <input v-model="newUrl" placeholder="URL RSS feed (bắt buộc)" class="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
        <button class="btn-primary self-start" @click="addSource">Thêm</button>
        <p v-if="message" class="text-sm text-green-600 dark:text-green-400">{{ message }}</p>
      </div>
    </section>

    <!-- AI suggest -->
    <section class="card p-5 mb-6">
      <h2 class="font-semibold text-slate-900 dark:text-white mb-1">AI gợi ý nguồn tin</h2>
      <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">Nhập chủ đề để AI tìm các RSS feed phù hợp</p>
      <div class="flex gap-2">
        <input v-model="aiTopic" placeholder="vd: AI, javascript, tài chính..." class="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
        <button class="btn-primary flex items-center gap-2" :disabled="loadingSuggest" @click="suggestSources">
          <span v-if="loadingSuggest" class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          Gợi ý
        </button>
      </div>
      <div v-if="suggestions.length" class="mt-3 flex flex-col gap-2">
        <div v-for="s in suggestions" :key="s.url" class="flex items-start justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 p-3">
          <div>
            <p class="text-sm font-medium text-slate-900 dark:text-white">{{ s.name }}</p>
            <p class="text-xs text-slate-500 mt-0.5">{{ s.description }}</p>
            <p class="text-xs text-primary-600 dark:text-primary-400 mt-0.5 break-all">{{ s.url }}</p>
          </div>
          <button class="btn-ghost text-xs shrink-0" :disabled="addingUrl === s.url" @click="addSuggestion(s)">
            {{ addingUrl === s.url ? '...' : 'Thêm' }}
          </button>
        </div>
      </div>
    </section>

    <!-- Current sources -->
    <section class="card p-5">
      <h2 class="font-semibold text-slate-900 dark:text-white mb-3">Nguồn tin hiện tại ({{ sources.length }})</h2>
      <div v-if="!sources.length" class="text-sm text-slate-400">Chưa có nguồn tin nào</div>
      <div class="flex flex-col gap-2">
        <div v-for="src in sources" :key="src.id" class="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
          <div>
            <p class="font-medium text-slate-900 dark:text-white">{{ src.name }}</p>
            <p class="text-xs text-slate-400 break-all">{{ src.url }}</p>
          </div>
          <span
            class="text-xs px-2 py-0.5 rounded-full"
            :class="src.isActive
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
              : 'bg-slate-100 text-slate-500 dark:bg-slate-800'"
          >
            {{ src.isActive ? 'Active' : 'Paused' }}
          </span>
        </div>
      </div>
    </section>
  </div>
</template>
