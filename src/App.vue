<script setup>
import { computed } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import AppSidebar from './components/layout/AppSidebar.vue';
import AppTopbar from './components/layout/AppTopbar.vue';
import ToastStack from './components/ui/ToastStack.vue';

const route = useRoute();
const pageTitle = computed(() => route.meta.title || 'Dashboard');
const isAuthLayout = computed(() => route.meta.layout === 'auth');
</script>

<template>
  <div v-if="isAuthLayout" class="min-h-screen">
    <RouterView />
    <ToastStack />
  </div>
  <div v-else class="flex min-h-screen bg-slate-50">
    <AppSidebar />
    <div class="flex min-h-screen flex-1 flex-col">
      <AppTopbar :title="pageTitle" />
      <main class="flex-1 px-4 py-6 lg:px-8">
        <RouterView v-slot="{ Component }">
          <transition
            name="fade"
            mode="out-in"
            appear
          >
            <component :is="Component" />
          </transition>
        </RouterView>
      </main>
    </div>
    <ToastStack />
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 200ms ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
