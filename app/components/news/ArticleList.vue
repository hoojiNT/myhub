<script setup lang="ts">
import type { Article } from '../../../shared/types/news'

defineProps<{
  articles: Article[]
  loading?: boolean
  hasMore?: boolean
}>()

const emit = defineEmits<{ loadMore: [] }>()

const sentinel = ref<HTMLElement | null>(null)

useIntersectionObserver(sentinel, ([entry]) => {
  if (entry?.isIntersecting) emit('loadMore')
})
</script>

<template>
  <div>
    <div v-if="loading && !articles.length" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <div v-for="i in 6" :key="i" class="card p-4 animate-pulse">
        <div class="aspect-video rounded-lg bg-slate-200 dark:bg-slate-700 mb-3" />
        <div class="h-3 bg-slate-200 dark:bg-slate-700 rounded mb-2 w-1/3" />
        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded mb-1" />
        <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
      </div>
    </div>

    <div v-else-if="!articles.length" class="py-16 text-center text-slate-500 dark:text-slate-400">
      <p class="text-4xl mb-3">📭</p>
      <p>Chưa có bài viết nào. Thêm nguồn tin để bắt đầu.</p>
      <NuxtLink to="/settings" class="btn-primary mt-4 inline-flex">Thêm nguồn tin</NuxtLink>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
    </div>

    <!-- Infinite scroll sentinel -->
    <div ref="sentinel" class="h-8 mt-4">
      <div v-if="loading && articles.length" class="flex justify-center py-4">
        <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
      <p v-else-if="!hasMore && articles.length" class="text-center text-xs text-slate-400 py-4">
        Đã tải tất cả bài viết
      </p>
    </div>
  </div>
</template>
