<script setup>
import { computed } from 'vue';

// Cards de links da tela inicial (config/widget_home_links.yml), sempre visíveis,
// logo acima do bloco de disponibilidade, alinhados embaixo.
// Ícones usados no YAML (para o Tailwind gerar as classes): i-lucide-youtube i-lucide-book-open i-lucide-link
const links = computed(() => window.chatwootWebChannel?.homeLinks || []);
const widgetColor = computed(() => window.chatwootWebChannel?.widgetColor);
</script>

<template>
  <div v-if="links.length" class="w-full">
    <div class="flex flex-col gap-3 w-full">
      <a
        v-for="link in links"
        :key="link.url"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        class="group flex items-center gap-4 w-full shadow outline-1 outline outline-n-container rounded-xl bg-n-background dark:bg-n-solid-2 p-4 hover:outline-n-strong transition-colors"
      >
        <span
          class="flex items-center justify-center size-12 rounded-xl shrink-0"
          :style="{ color: widgetColor, backgroundColor: `${widgetColor}1A` }"
        >
          <i :class="link.icon || 'i-lucide-link'" class="size-6" />
        </span>
        <span class="flex flex-col gap-1 min-w-0 flex-1">
          <span class="text-base font-medium text-n-slate-12 leading-tight">
            {{ link.title }}
          </span>
          <span
            v-if="link.description"
            class="text-sm text-n-slate-11 leading-snug"
          >
            {{ link.description }}
          </span>
        </span>
        <i
          class="i-lucide-arrow-up-right shrink-0 size-5 text-n-slate-10 group-hover:text-n-slate-12"
        />
      </a>
    </div>
  </div>
</template>
