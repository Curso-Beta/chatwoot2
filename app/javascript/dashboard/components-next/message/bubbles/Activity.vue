<script setup>
import { computed } from 'vue';
import { messageTimestamp } from 'shared/helpers/timeHelper';
import BaseBubble from './Base.vue';
import { useMessageContext } from '../provider.js';
import { parseGroupParticipation } from '../helpers/groupParticipation';

const { content, createdAt } = useMessageContext();

const readableTime = computed(() =>
  messageTimestamp(createdAt.value, 'LLL d, h:mm a')
);

// Entrou/saiu do grupo de WhatsApp: linha pequena, sem balão
const participation = computed(() => parseGroupParticipation(content.value));
</script>

<template>
  <div
    v-if="participation"
    v-tooltip.top="readableTime"
    class="flex flex-col items-center text-[11px] leading-4 text-n-slate-10"
    data-bubble-name="group-participation"
  >
    <span
      v-for="(line, index) in participation"
      :key="index"
      class="tabular-nums"
    >
      <span
        class="inline-block w-3 text-center"
        :class="{
          'text-n-teal-10': line.action === 'entrou',
          'text-n-ruby-9': line.action === 'saiu',
        }"
      >
        {{ line.sign }}
      </span>
      {{ line.who }}
      <span class="text-n-slate-9">{{ line.action }}</span>
    </span>
  </div>
  <BaseBubble
    v-else
    v-tooltip.top="readableTime"
    class="px-3 py-1 !rounded-xl flex min-w-0 items-center gap-2"
    data-bubble-name="activity"
  >
    <span :title="content">{{ content }}</span>
  </BaseBubble>
</template>
