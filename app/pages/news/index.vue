<script setup lang="ts">
import type { Article } from '../../../shared/types/news'

const route = useRoute()

const articles = ref<Article[]>([])
const page = ref(1)
const hasMore = ref(true)
const loading = ref(false)

const filters = computed(() => ({
  categoryId: route.query.categoryId as string | undefined,
  sourceId: route.query.sourceId as string | undefined,
  q: route.query.q as string | undefined
}))

async function loadArticles(reset = false) {
  if (loading.value) return
  loading.value = true
  if (reset) { articles.value = []; page.value = 1; hasMore.value = true }

  const params = new URLSearchParams({ page: String(page.value), limit: '20' })
  if (filters.value.categoryId) params.set('categoryId', filters.value.categoryId)
  if (filters.value.sourceId) params.set('sourceId', filters.value.sourceId)
  if (filters.value.q) params.set('q', filters.value.q)

  const res = await $fetch<{ data: Article[], meta: { hasMore: boolean } }>(`/api/news/articles?${params}`)
  articles.value.push(...res.data)
  hasMore.value = res.meta.hasMore
  page.value++
  loading.value = false
}

watch(filters, () => loadArticles(true), { deep: true })

onMounted(() => loadArticles(true))

// Manual refresh
const refreshing = ref(false)
async function refresh() {
  refreshing.value = true
  await $fetch('/api/news/refresh', { method: 'POST' }).catch(() => {})
  await loadArticles(true)
  refreshing.value = false
}

useHead({ title: 'Tin tức — MyHub' })
</script>

<template>
  <div>
    <div class="mb-4 flex items-center justify-between">
      <h1 class="text-xl font-bold text-slate-900 dark:text-white">Tin tức</h1>
      <button class="btn-ghost flex items-center gap-2 text-sm" :disabled="refreshing" @click="refresh">
        <svg class="w-4 h-4" :class="{ 'animate-spin': refreshing }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        {{ refreshing ? 'Đang tải...' : 'Làm mới' }}
      </button>
    </div>

    <ArticleList
      :articles="articles"
      :loading="loading"
      :has-more="hasMore"
      @load-more="loadArticles()"
    />
  </div>
</template>
