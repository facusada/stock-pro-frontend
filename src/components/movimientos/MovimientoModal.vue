<script setup>
import { computed, onMounted, reactive, watch } from 'vue';
import { storeToRefs } from 'pinia';
import BaseModal from '../base/BaseModal.vue';
import BaseButton from '../base/BaseButton.vue';
import { useMovimientoStore } from '../../stores/movimientoStore';
import { useProductoStore } from '../../stores/productoStore';
import { useDepositoStore } from '../../stores/depositoStore';
import { useUiStore } from '../../stores/uiStore';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  productoId: {
    type: Number,
    default: null,
  },
});

const emit = defineEmits(['update:modelValue', 'success']);

const movimientoStore = useMovimientoStore();
const productoStore = useProductoStore();
const depositoStore = useDepositoStore();
const uiStore = useUiStore();

const { listaProductos } = storeToRefs(productoStore);
const { listaDepositos } = storeToRefs(depositoStore);

const form = reactive({
  producto_id: props.productoId ?? null,
  tipo: 'INGRESO',
  cantidad: 0,
  deposito_origen_id: null,
  deposito_destino_id: null,
  observaciones: '',
});

const errors = reactive({
  producto_id: '',
  cantidad: '',
  deposito_origen_id: '',
  deposito_destino_id: '',
});

onMounted(async () => {
  if (!listaProductos.value.length) {
    await productoStore.fetchProductos();
  }
  if (!listaDepositos.value.length) {
    await depositoStore.fetchDepositos();
  }
});

watch(
  () => props.productoId,
  (nuevo) => {
    if (nuevo) {
      form.producto_id = nuevo;
    }
  },
);

const depositoOrigenVisible = computed(() => ['EGRESO', 'AJUSTE', 'ALQUILER'].includes(form.tipo));
const depositoDestinoVisible = computed(() => ['INGRESO', 'AJUSTE', 'DEVOLUCIÓN'].includes(form.tipo));

const close = () => {
  emit('update:modelValue', false);
};

const resetForm = () => {
  form.producto_id = props.productoId ?? null;
  form.tipo = 'INGRESO';
  form.cantidad = 0;
  form.deposito_origen_id = null;
  form.deposito_destino_id = null;
  form.observaciones = '';
  Object.keys(errors).forEach((key) => {
    errors[key] = '';
  });
};

const validate = () => {
  errors.producto_id = !form.producto_id ? 'Seleccioná un producto' : '';
  errors.cantidad = form.cantidad <= 0 ? 'Ingresá una cantidad mayor a cero' : '';
  errors.deposito_origen_id =
    depositoOrigenVisible.value && !form.deposito_origen_id ? 'Seleccioná un depósito origen' : '';
  errors.deposito_destino_id =
    depositoDestinoVisible.value && !form.deposito_destino_id ? 'Seleccioná un depósito destino' : '';
  return !Object.values(errors).some((mensaje) => mensaje);
};

const submit = async () => {
  if (!validate()) return;
  try {
    await movimientoStore.crearMovimiento({
      ...form,
    });
    uiStore.pushNotification({
      type: 'success',
      message: 'Movimiento registrado correctamente',
    });
    emit('success');
    close();
    resetForm();
  } catch (error) {
    uiStore.pushNotification({
      type: 'danger',
      message: error.message || 'No se pudo registrar el movimiento',
    });
  }
};
</script>

<template>
  <BaseModal
    :model-value="modelValue"
    title="Registrar movimiento"
    @update:modelValue="emit('update:modelValue', $event)"
  >
    <form class="space-y-4" @submit.prevent="submit">
      <div>
        <label class="text-sm font-medium text-slate-600">Producto</label>
        <select
          v-model="form.producto_id"
          class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
        >
          <option value="">Seleccionar...</option>
          <option
            v-for="producto in listaProductos"
            :key="producto.id"
            :value="producto.id"
          >
            {{ producto.nombre }}
          </option>
        </select>
        <p v-if="errors.producto_id" class="mt-1 text-xs text-rose-500">
          {{ errors.producto_id }}
        </p>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <div>
          <label class="text-sm font-medium text-slate-600">Tipo</label>
          <select
            v-model="form.tipo"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          >
            <option value="INGRESO">Ingreso</option>
            <option value="EGRESO">Egreso</option>
            <option value="AJUSTE">Ajuste</option>
            <option value="ALQUILER">Alquiler</option>
            <option value="DEVOLUCIÓN">Devolución</option>
          </select>
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Cantidad</label>
          <input
            v-model.number="form.cantidad"
            type="number"
            min="0"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
          <p v-if="errors.cantidad" class="mt-1 text-xs text-rose-500">
            {{ errors.cantidad }}
          </p>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <div v-if="depositoOrigenVisible">
          <label class="text-sm font-medium text-slate-600">Depósito origen</label>
          <select
            v-model="form.deposito_origen_id"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          >
            <option value="">Seleccionar...</option>
            <option
              v-for="deposito in listaDepositos"
              :key="deposito.id"
              :value="deposito.id"
            >
              {{ deposito.nombre }}
            </option>
          </select>
          <p v-if="errors.deposito_origen_id" class="mt-1 text-xs text-rose-500">
            {{ errors.deposito_origen_id }}
          </p>
        </div>
        <div v-if="depositoDestinoVisible">
          <label class="text-sm font-medium text-slate-600">Depósito destino</label>
          <select
            v-model="form.deposito_destino_id"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          >
            <option value="">Seleccionar...</option>
            <option
              v-for="deposito in listaDepositos"
              :key="deposito.id"
              :value="deposito.id"
            >
              {{ deposito.nombre }}
            </option>
          </select>
          <p v-if="errors.deposito_destino_id" class="mt-1 text-xs text-rose-500">
            {{ errors.deposito_destino_id }}
          </p>
        </div>
      </div>

      <div>
        <label class="text-sm font-medium text-slate-600">Observaciones</label>
        <textarea
          v-model="form.observaciones"
          rows="3"
          class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
        />
      </div>

      <div class="flex justify-end gap-2 pt-2">
        <BaseButton variant="ghost" @click="close">
          Cancelar
        </BaseButton>
        <BaseButton type="submit">
          Guardar
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>
