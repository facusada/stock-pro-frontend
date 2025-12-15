<script setup>
import { storeToRefs } from 'pinia';
import { useUiStore } from '../../stores/uiStore';

const uiStore = useUiStore();
const { notifications } = storeToRefs(uiStore);

const remove = (id) => uiStore.removeNotification(id);
</script>

<template>
  <div class="fixed right-4 top-4 z-50 flex flex-col gap-3">
    <div
      v-for="toast in notifications"
      :key="toast.id"
      class="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg"
    >
      <div
        class="mt-0.5 h-2 w-2 rounded-full"
        :class="{
          'bg-primary-500': toast.type === 'info',
          'bg-emerald-500': toast.type === 'success',
          'bg-amber-500': toast.type === 'warning',
          'bg-rose-500': toast.type === 'danger',
        }"
      />
      <div class="flex-1 text-sm text-slate-700">
        {{ toast.message }}
      </div>
      <button
        class="text-slate-400 hover:text-slate-600"
        @click="remove(toast.id)"
      >
        ✕
      </button>
    </div>
  </div>
</template>
