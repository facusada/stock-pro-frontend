<script setup>
import { reactive, ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import BaseCard from '../components/base/BaseCard.vue';
import BaseButton from '../components/base/BaseButton.vue';
import BaseModal from '../components/base/BaseModal.vue';
import { useDepositoStore } from '../stores/depositoStore';
import { useUiStore } from '../stores/uiStore';

const depositoStore = useDepositoStore();
const uiStore = useUiStore();

const { listaDepositos, productosPorDeposito } = storeToRefs(depositoStore);

const modalAbierto = ref(false);
const modalEliminarAbierto = ref(false);
const depositoSeleccionado = ref(null);
const form = reactive({
  nombre: '',
  ubicacion: '',
  descripcion: '',
});
const errors = reactive({
  nombre: '',
  ubicacion: '',
});

const validar = () => {
  errors.nombre = form.nombre ? '' : 'Campo obligatorio';
  errors.ubicacion = form.ubicacion ? '' : 'Campo obligatorio';
  return !errors.nombre && !errors.ubicacion;
};

const crearDeposito = async () => {
  if (!validar()) return;
  try {
    await depositoStore.crearDeposito(form);
    uiStore.pushNotification({ type: 'success', message: 'Depósito creado correctamente' });
    modalAbierto.value = false;
    form.nombre = '';
    form.ubicacion = '';
    form.descripcion = '';
  } catch (error) {
    uiStore.pushNotification({
      type: 'danger',
      message: error.message || 'No se pudo crear el depósito',
    });
  }
};

const confirmarEliminacion = (deposito) => {
  depositoSeleccionado.value = deposito;
  modalEliminarAbierto.value = true;
};

const eliminarDeposito = async () => {
  if (!depositoSeleccionado.value) return;
  try {
    await depositoStore.eliminarDeposito(depositoSeleccionado.value.id);
    uiStore.pushNotification({ type: 'success', message: 'Depósito eliminado' });
  } catch (error) {
    uiStore.pushNotification({
      type: 'danger',
      message: error.message || 'No se pudo eliminar el depósito',
    });
  } finally {
    modalEliminarAbierto.value = false;
    depositoSeleccionado.value = null;
  }
};

onMounted(async () => {
  if (!listaDepositos.value.length) {
    await depositoStore.fetchDepositos();
  } else {
    await depositoStore.fetchConteoProductos();
  }
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-slate-900">Depósitos</h1>
        <p class="text-sm text-slate-500">Ubicaciones disponibles para el inventario.</p>
      </div>
      <BaseButton @click="modalAbierto = true">
        Nuevo depósito
      </BaseButton>
    </div>

    <BaseCard>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200 text-sm">
          <thead class="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th class="px-4 py-3">Nombre</th>
              <th class="px-4 py-3">Ubicación</th>
              <th class="px-4 py-3">Descripción</th>
              <th class="px-4 py-3">Productos asociados</th>
              <th class="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="deposito in listaDepositos" :key="deposito.id">
              <td class="px-4 py-4 font-medium text-slate-900">
                {{ deposito.nombre }}
              </td>
              <td class="px-4 py-4 text-slate-600">
                {{ deposito.ubicacion }}
              </td>
              <td class="px-4 py-4 text-slate-500">
                {{ deposito.descripcion || '—' }}
              </td>
              <td class="px-4 py-4 font-semibold text-slate-900">
                {{ productosPorDeposito[deposito.id] || 0 }}
              </td>
              <td class="px-4 py-4 text-right">
                <BaseButton variant="ghost" size="sm" @click="confirmarEliminacion(deposito)">
                  Eliminar
                </BaseButton>
              </td>
            </tr>
            <tr v-if="!listaDepositos.length">
              <td
                colspan="5"
                class="px-4 py-6 text-center text-sm text-slate-500"
              >
                No hay depósitos registrados todavía.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <BaseModal v-model="modalAbierto" title="Nuevo depósito">
      <form class="space-y-4" @submit.prevent="crearDeposito">
        <div>
          <label class="text-sm font-medium text-slate-600">Nombre</label>
          <input
            v-model="form.nombre"
            type="text"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
          <p v-if="errors.nombre" class="mt-1 text-xs text-rose-500">
            {{ errors.nombre }}
          </p>
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Ubicación</label>
          <input
            v-model="form.ubicacion"
            type="text"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
          <p v-if="errors.ubicacion" class="mt-1 text-xs text-rose-500">
            {{ errors.ubicacion }}
          </p>
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Descripción</label>
          <textarea
            v-model="form.descripcion"
            rows="3"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
        </div>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" @click="modalAbierto = false" type="button">
            Cancelar
          </BaseButton>
          <BaseButton type="submit">
            Guardar
          </BaseButton>
        </div>
      </form>
    </BaseModal>

    <BaseModal v-model="modalEliminarAbierto" title="Eliminar depósito" maxWidth="max-w-lg">
      <div class="space-y-4">
        <p class="text-sm text-slate-600">
          ¿Seguro que querés eliminar el depósito
          <span class="font-semibold text-slate-900">{{ depositoSeleccionado?.nombre }}</span>?
          Solo se puede eliminar si no tiene productos asociados.
        </p>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" @click="modalEliminarAbierto = false">
            Cancelar
          </BaseButton>
          <BaseButton variant="secondary" @click="eliminarDeposito">
            Eliminar
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>
