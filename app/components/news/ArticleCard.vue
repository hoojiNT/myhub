<script setup lang="ts">
import type { Article } from '../../../shared/types/news'

const props = defineProps<{ article: Article }>()

const timeAgo = computed(() => formatRelativeTime(props.article.publishedAt))
</script>

<template>
  <NuxtLink
    :to="`/news/${article.id}`"
    class="card flex flex-col gap-3 p-4 hover:shadow-md transition-shadow cursor-pointer group"
    :class="{ 'opacity-70': article.isRead }"
  >
    <!-- Image -->
    <div v-if="article.imageUrl" class="aspect-video overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
      <img
        :src="article.imageUrl"
        :alt="article.title"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        loading="lazy"
      >
    </div>

    <!-- Meta -->
    <div class="flex items-center gap-2 flex-wrap">
      <span class="text-xs font-medium text-primary-600 dark:text-primary-400">
        {{ article.sourceName || 'Unknown' }}
      </span>
      <span class="text-xs text-slate-400">·</span>
      <span class="text-xs text-slate-500 dark:text-slate-400">{{ timeAgo }}</span>
      <span v-if="article.isSaved" class="ml-auto text-xs text-amber-500">⭐ Đã lưu</span>
    </div>

    <!-- Title -->
    <h2 class="text-sm font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
      {{ article.title }}
    </h2>

    <!-- Description -->
    <p v-if="article.description" class="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
      {{ article.description }}
    </p>

    <!-- Tags -->
    <div v-if="article.tags?.length" class="flex flex-wrap gap-1">
      <span
        v-for="tag in article.tags.slice(0, 3)"
        :key="tag"
        class="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
      >
        {{ tag }}
      </span>
    </div>
  </NuxtLink>
</template>
