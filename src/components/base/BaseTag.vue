<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'default',
  },
});

const variants = {
  default: 'bg-slate-100 text-slate-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-rose-100 text-rose-700',
  info: 'bg-sky-100 text-sky-700',
};

const classes = computed(() => [
  'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize',
  variants[props.variant] ?? variants.default,
]);
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>
