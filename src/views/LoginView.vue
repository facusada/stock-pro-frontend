<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/authStore';
import { useUiStore } from '../stores/uiStore';

const email = ref('');
const password = ref('');
const loading = ref(false);
const authStore = useAuthStore();
const uiStore = useUiStore();
const route = useRoute();
const router = useRouter();

const handleSubmit = async () => {
  loading.value = true;
  try {
    await authStore.login({ email: email.value.trim(), password: password.value });
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : { name: 'dashboard' };
    router.push(redirect);
  } catch (error) {
    uiStore.pushNotification({
      type: 'danger',
      message: error?.message || 'No se pudo iniciar sesión',
    });
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 via-white to-slate-100 px-4 py-10">
    <div class="w-full max-w-md space-y-6 rounded-3xl border border-slate-100 bg-white/90 p-8 shadow-xl backdrop-blur">
      <div class="flex items-center gap-3">
        <img
          src="/rhuma-logo.png"
          alt="RHUMA"
          class="h-12 w-auto rounded-xl bg-slate-50 object-contain p-2 shadow-inner"
        />
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-primary-600">Rhuma</p>
          <p class="text-lg font-bold text-slate-900">Accedé a tu panel</p>
        </div>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-700" for="email">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            class="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-800 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            placeholder="admin@example.com"
          />
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium text-slate-700" for="password">Contraseña</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            class="w-full rounded-xl border border-slate-200 px-4 py-3 text-slate-800 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          :disabled="loading"
          class="flex w-full items-center justify-center rounded-xl bg-primary-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-100 transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {{ loading ? 'Ingresando...' : 'Iniciar sesión' }}
        </button>
      </form>
    </div>
  </div>
</template>
