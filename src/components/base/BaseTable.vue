<script setup>
defineProps({
  dense: Boolean,
});
</script>

<template>
  <div class="overflow-x-auto">
    <table
      class="min-w-full divide-y divide-slate-200 text-sm text-slate-700"
      :class="dense ? 'text-xs' : ''"
    >
      <thead class="bg-slate-50 text-slate-500 uppercase tracking-wide">
        <slot name="head" />
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white">
        <slot />
      </tbody>
    </table>
  </div>
</template>
