<script setup>
import {
  Squares2X2Icon,
  CubeIcon,
  ArrowsRightLeftIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
} from '@heroicons/vue/24/outline';
import { useRoute } from 'vue-router';
import { computed } from 'vue';

const route = useRoute();
const currentPath = computed(() => route.path);

const navItems = [
  { label: 'Dashboard', to: '/', icon: Squares2X2Icon },
  { label: 'Productos', to: '/productos', icon: CubeIcon },
  { label: 'Movimientos', to: '/movimientos', icon: ArrowsRightLeftIcon },
  { label: 'Depósitos', to: '/depositos', icon: BuildingOfficeIcon },
  { label: 'Agenda', to: '/agenda', icon: CalendarDaysIcon },
];

const isActive = (path) => currentPath.value === path || currentPath.value.startsWith(`${path}/`);
</script>

<template>
  <aside class="hidden min-h-screen w-64 flex-shrink-0 border-r border-slate-100 bg-white px-4 py-6 lg:flex">
    <div class="flex w-full flex-col">
      <router-link to="/" class="flex items-center gap-3 px-3 text-xl font-bold text-primary-600">
        <img
          src="/rhuma-logo.png"
          alt="RHUMA"
          class="h-10 w-auto rounded-md bg-slate-50 object-contain p-1"
        />
        <span class="leading-tight">
          <span class="block text-base font-bold text-slate-900">RHUMA</span>
          <span class="block text-xs font-semibold text-slate-500">Accesorios para eventos</span>
        </span>
      </router-link>

      <nav class="mt-8 flex flex-1 flex-col gap-1 text-sm font-medium text-slate-500">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-xl px-3 py-2 transition"
          :class="{
            'bg-primary-50 text-primary-700': isActive(item.to),
            'hover:bg-slate-50 text-slate-600': !isActive(item.to),
          }"
        >
          <component :is="item.icon" class="h-5 w-5" />
          {{ item.label }}
        </router-link>
      </nav>

      <div class="rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-5 text-xs text-slate-500">
        <p class="font-semibold text-slate-700">Capacidad total</p>
        <p class="mt-1 text-2xl font-bold text-primary-600">78%</p>
        <p class="mt-2 leading-tight">
          Aumentá tus alertas configurando mínimos por depósito.
        </p>
      </div>
    </div>
  </aside>
</template>
