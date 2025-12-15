<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { Bars3Icon, BellIcon, ArrowRightOnRectangleIcon } from '@heroicons/vue/24/outline';
import { storeToRefs } from 'pinia';
import { useAuthStore } from '../../stores/authStore';

defineProps({
  title: {
    type: String,
    default: '',
  },
});

const authStore = useAuthStore();
const router = useRouter();
const { user } = storeToRefs(authStore);

const displayName = computed(() => user.value?.nombre || user.value?.email || 'Usuario');
const displayRole = computed(() => user.value?.rol || 'Operador');
const initials = computed(() => {
  const source = user.value?.nombre || user.value?.email || '';
  const parts = source.trim().split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase() || 'US';
});

const handleLogout = () => {
  authStore.logout();
  router.push({ name: 'login' });
};
</script>

<template>
  <header class="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-100 bg-white px-4 shadow-sm lg:px-8">
    <div class="flex items-center gap-3">
      <button class="rounded-xl border border-slate-100 bg-white p-2 text-slate-500 lg:hidden">
        <Bars3Icon class="h-5 w-5" />
      </button>
      <div>
        <p class="text-xs uppercase tracking-wide text-slate-400">Panel</p>
        <h1 class="text-lg font-semibold text-slate-900">{{ title }}</h1>
      </div>
    </div>
    <div class="flex items-center gap-3">
      <button class="relative rounded-full border border-slate-100 bg-white p-2 text-slate-500 hover:text-primary-600">
        <BellIcon class="h-5 w-5" />
        <span class="absolute -right-0.5 -top-0.5 inline-flex h-2.5 w-2.5 rounded-full bg-rose-500"></span>
      </button>
      <div class="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 px-3 py-1.5">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">{{ displayRole }}</p>
          <p class="text-sm font-semibold text-slate-900">{{ displayName }}</p>
        </div>
        <span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-600">
          {{ initials }}
        </span>
        <button
          class="flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-semibold text-slate-600 transition hover:text-primary-700"
          @click="handleLogout"
        >
          <ArrowRightOnRectangleIcon class="h-4 w-4" />
          Salir
        </button>
      </div>
    </div>
  </header>
</template>
