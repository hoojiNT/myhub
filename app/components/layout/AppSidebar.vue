<script setup lang="ts">
const route = useRoute()

const { data: categoriesData } = await useFetch('/api/news/categories')
const categories = computed(() => categoriesData.value?.data || [])

const isNewsRoute = computed(() => route.path.startsWith('/news'))
</script>

<template>
  <aside
    v-if="isNewsRoute"
    class="hidden lg:flex w-56 flex-col border-r border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/50"
  >
    <p class="px-2 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
      Danh mục
    </p>
    <nav class="mt-1 flex flex-col gap-0.5">
      <NuxtLink
        to="/news"
        class="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors"
        :class="route.path === '/news' && !route.query.categoryId
          ? 'bg-white shadow-sm text-slate-900 dark:bg-slate-800 dark:text-white'
          : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'"
      >
        <span>📰</span> Tất cả
      </NuxtLink>
      <NuxtLink
        v-for="cat in categories"
        :key="cat.id"
        :to="`/news?categoryId=${cat.id}`"
        class="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors"
        :class="route.query.categoryId === cat.id
          ? 'bg-white shadow-sm text-slate-900 dark:bg-slate-800 dark:text-white'
          : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'"
      >
        <span>{{ cat.icon || '📁' }}</span> {{ cat.name }}
      </NuxtLink>
    </nav>
  </aside>
</template>
