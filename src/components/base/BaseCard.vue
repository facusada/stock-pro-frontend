<script setup>
defineOptions({ inheritAttrs: false });

const props = defineProps({
  padding: {
    type: String,
    default: 'p-5',
  },
  hover: Boolean,
});

const classes = [
  'bg-white rounded-2xl shadow-card border border-slate-100',
];
</script>

<template>
  <section
    v-bind="$attrs"
    :class="[classes, padding, hover ? 'hover:-translate-y-0.5 transition-transform' : '']"
  >
    <slot />
  </section>
</template>
