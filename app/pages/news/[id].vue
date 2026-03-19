<script setup lang="ts">
const route = useRoute()
const id = computed(() => route.params.id as string)

const { data, error } = await useFetch(`/api/news/articles/${id.value}`)
const article = computed(() => data.value?.data)

useHead(() => ({ title: article.value ? `${article.value.title} — MyHub` : 'Bài viết — MyHub' }))
</script>

<template>
  <div class="max-w-3xl mx-auto">
    <div v-if="error" class="py-16 text-center text-slate-500">
      <p class="text-4xl mb-3">😕</p>
      <p>Không tìm thấy bài viết</p>
      <NuxtLink to="/news" class="btn-primary mt-4 inline-flex">Quay lại</NuxtLink>
    </div>

    <article v-else-if="article">
      <NuxtLink to="/news" class="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white mb-6">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Quay lại
      </NuxtLink>

      <img v-if="article.imageUrl" :src="article.imageUrl" :alt="article.title" class="w-full aspect-video object-cover rounded-xl mb-6">

      <div class="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-3">
        <span class="font-medium text-primary-600 dark:text-primary-400">{{ article.sourceName }}</span>
        <span>·</span>
        <span>{{ formatDate(article.publishedAt) }}</span>
        <span v-if="article.author">· {{ article.author }}</span>
      </div>

      <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-4 leading-tight">
        {{ article.title }}
      </h1>

      <p v-if="article.description" class="text-slate-600 dark:text-slate-300 mb-6 text-base leading-relaxed border-l-4 border-primary-500 pl-4">
        {{ article.description }}
      </p>

      <div
        v-if="article.content"
        class="prose prose-slate dark:prose-invert max-w-none text-sm leading-relaxed"
        v-html="article.content"
      />

      <div class="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
        <a
          :href="article.url"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-primary inline-flex"
        >
          Đọc bài gốc →
        </a>
      </div>
    </article>

    <div v-else class="animate-pulse max-w-3xl mx-auto">
      <div class="aspect-video bg-slate-200 dark:bg-slate-700 rounded-xl mb-6" />
      <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-3" />
      <div class="h-8 bg-slate-200 dark:bg-slate-700 rounded mb-4" />
      <div class="space-y-2">
        <div v-for="i in 5" :key="i" class="h-4 bg-slate-200 dark:bg-slate-700 rounded" :class="i === 5 ? 'w-2/3' : ''" />
      </div>
    </div>
  </div>
</template>
