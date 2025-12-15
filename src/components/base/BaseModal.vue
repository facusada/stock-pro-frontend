<script setup>
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  maxWidth: {
    type: String,
    default: 'max-w-2xl',
  },
});

const emit = defineEmits(['update:modelValue', 'close']);

const close = () => {
  emit('update:modelValue', false);
  emit('close');
};
</script>

<template>
  <teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      @click.self="close"
    >
      <div
        :class="['w-full rounded-2xl bg-white shadow-2xl', maxWidth]"
      >
        <header class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 class="text-lg font-semibold text-slate-900">
            {{ title }}
          </h3>
          <button
            class="text-slate-400 transition hover:text-slate-600"
            @click="close"
          >
            <span class="sr-only">Cerrar</span>
            ✕
          </button>
        </header>
        <div class="px-6 py-5">
          <slot />
        </div>
      </div>
    </div>
  </teleport>
</template>
