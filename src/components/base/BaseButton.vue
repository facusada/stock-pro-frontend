<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
  },
  size: {
    type: String,
    default: 'md',
  },
  block: Boolean,
  loading: Boolean,
  disabled: Boolean,
  type: {
    type: String,
    default: 'button',
  },
});

defineEmits(['click']);

const variantClasses = {
  primary: 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm',
  secondary: 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50',
  ghost: 'bg-transparent text-primary-600 hover:bg-primary-50',
  success: 'bg-accent hover:bg-emerald-500 text-white',
};

const sizeClasses = {
  sm: 'text-sm px-3 py-1.5',
  md: 'text-sm px-4 py-2',
  lg: 'text-base px-5 py-2.5',
};

const classes = computed(() => [
  'inline-flex items-center justify-center font-medium rounded-lg transition focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed gap-2',
  variantClasses[props.variant] ?? variantClasses.primary,
  sizeClasses[props.size] ?? sizeClasses.md,
  props.block ? 'w-full' : '',
]);
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="classes"
    @click="$emit('click', $event)"
  >
    <span
      v-if="loading"
      class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
