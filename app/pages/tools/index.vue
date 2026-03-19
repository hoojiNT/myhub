<script setup lang="ts">
definePageMeta({ layout: 'minimal' })
useHead({ title: 'Tools — MyHub' })

const tools = [
  {
    to: '/tools/text-diff',
    icon: '📝',
    title: 'Text Diff',
    description: 'So sánh hai đoạn văn bản, highlight sự khác biệt theo từng ký tự hoặc từng dòng.'
  },
  {
    to: '/tools/json-diff',
    icon: '{ }',
    title: 'JSON Diff',
    description: 'So sánh hai JSON objects, visualize delta theo dạng cây với màu sắc rõ ràng.'
  }
]
</script>

<template>
  <div class="max-w-2xl mx-auto py-8">
    <h1 class="text-2xl font-bold text-slate-900 dark:text-white mb-2">Developer Tools</h1>
    <p class="text-slate-500 dark:text-slate-400 mb-8">Các công cụ tiện ích dành cho developer</p>

    <div class="grid gap-4 sm:grid-cols-2">
      <NuxtLink
        v-for="tool in tools"
        :key="tool.to"
        :to="tool.to"
        class="card p-6 hover:shadow-md transition-shadow group cursor-pointer"
      >
        <div class="text-3xl mb-3">{{ tool.icon }}</div>
        <h2 class="font-semibold text-slate-900 dark:text-white mb-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
          {{ tool.title }}
        </h2>
        <p class="text-sm text-slate-500 dark:text-slate-400">{{ tool.description }}</p>
      </NuxtLink>
    </div>
  </div>
</template>
