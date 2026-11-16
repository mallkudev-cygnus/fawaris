<script setup lang="ts">
export interface Breadcrumb {
  label: string
  to?: string
}

defineProps<{
  title: string
  subtitle?: string
  breadcrumbs?: Breadcrumb[]
  badge?: string
}>()
</script>

<template>
  <div class="mb-6 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
    <div class="min-w-0">
      <div v-if="breadcrumbs?.length" class="mb-2 flex flex-wrap items-center gap-1 font-label-sm text-label-sm text-on-surface-variant">
        <template v-for="(crumb, index) in breadcrumbs" :key="`${crumb.label}-${index}`">
          <router-link
            v-if="crumb.to"
            :to="crumb.to"
            class="transition-colors hover:text-primary"
          >
            {{ crumb.label }}
          </router-link>
          <span v-else>{{ crumb.label }}</span>
          <span v-if="index < breadcrumbs.length - 1" class="material-symbols-outlined text-[14px]">chevron_right</span>
        </template>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <h1 class="font-headline-lg text-headline-lg tracking-tight text-on-surface">{{ title }}</h1>
        <span
          v-if="badge"
          class="rounded-full bg-secondary-container px-2.5 py-1 font-label-sm text-label-sm font-bold uppercase tracking-wide text-on-secondary-container"
        >
          {{ badge }}
        </span>
      </div>
      <p v-if="subtitle" class="mt-1 max-w-3xl font-body-sm text-body-sm leading-relaxed text-on-surface-variant">
        {{ subtitle }}
      </p>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
