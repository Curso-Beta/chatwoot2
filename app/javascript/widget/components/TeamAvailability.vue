<script setup>
import { IFrameHelper } from 'widget/helpers/utils';
import { CHATWOOT_ON_START_CONVERSATION } from '../constants/sdkEvents';
import AvailabilityContainer from 'widget/components/Availability/AvailabilityContainer.vue';
import { computed } from 'vue';
import { useMapGetter } from 'dashboard/composables/store.js';
import { getContrastingTextColor } from '@chatwoot/utils';

const props = defineProps({
  availableAgents: { type: Array, default: () => [] },
  hasConversation: { type: Boolean, default: false },
});

const emit = defineEmits(['startConversation']);

const widgetColor = useMapGetter('appConfig/getWidgetColor');
const buttonTextColor = computed(() =>
  getContrastingTextColor(widgetColor.value)
);

const startConversation = () => {
  emit('startConversation');
  if (!props.hasConversation) {
    IFrameHelper.sendMessage({
      event: 'onEvent',
      eventIdentifier: CHATWOOT_ON_START_CONVERSATION,
      data: { hasConversation: false },
    });
  }
};
</script>

<template>
  <div
    class="flex flex-col gap-3 w-full shadow outline-1 outline outline-n-container rounded-xl bg-n-background dark:bg-n-solid-2 px-5 py-4"
  >
    <AvailabilityContainer :agents="availableAgents" show-header show-avatars />

    <!-- Botão cheio na cor do widget, largura total (Breno, 26/11) -->
    <button
      class="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg text-base font-medium transition-opacity hover:opacity-90 active:opacity-80"
      :style="{ backgroundColor: widgetColor, color: buttonTextColor }"
      @click="startConversation"
    >
      <i class="i-lucide-message-circle size-5" />
      <span>
        {{
          hasConversation
            ? $t('CONTINUE_CONVERSATION')
            : $t('START_CONVERSATION')
        }}
      </span>
    </button>
  </div>
</template>
