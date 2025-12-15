<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { storeToRefs } from 'pinia';
import BaseCard from '../components/base/BaseCard.vue';
import BaseButton from '../components/base/BaseButton.vue';
import BaseTag from '../components/base/BaseTag.vue';
import BaseTable from '../components/base/BaseTable.vue';
import MovimientoModal from '../components/movimientos/MovimientoModal.vue';
import { useMovimientoStore } from '../stores/movimientoStore';
import { useProductoStore } from '../stores/productoStore';
import { useDepositoStore } from '../stores/depositoStore';

const movimientoStore = useMovimientoStore();
const productoStore = useProductoStore();
const depositoStore = useDepositoStore();

const { listaMovimientos } = storeToRefs(movimientoStore);
const { listaProductos } = storeToRefs(productoStore);
const { listaDepositos } = storeToRefs(depositoStore);

const filtros = reactive({
  tipo: '',
  deposito: '',
  fechaInicio: '',
  fechaFin: '',
  producto: '',
});

const modalAbierto = ref(false);

onMounted(async () => {
  await Promise.all([
    movimientoStore.fetchMovimientos(),
    listaProductos.value.length ? null : productoStore.fetchProductos(),
    listaDepositos.value.length ? null : depositoStore.fetchDepositos(),
  ]);
});

const productosPorId = computed(() =>
  listaProductos.value.reduce((acc, producto) => {
    acc[producto.id] = producto;
    return acc;
  }, {}),
);

const depositosPorId = computed(() =>
  listaDepositos.value.reduce((acc, deposito) => {
    acc[deposito.id] = deposito;
    return acc;
  }, {}),
);

const tipoVariant = (tipo) => {
  switch (tipo) {
    case 'INGRESO':
      return { variant: 'success', label: 'Ingreso' };
    case 'EGRESO':
      return { variant: 'warning', label: 'Egreso' };
    case 'AJUSTE':
      return { variant: 'info', label: 'Ajuste' };
    case 'ALQUILER':
      return { variant: 'warning', label: 'Alquiler' };
    case 'DEVOLUCIÓN':
      return { variant: 'success', label: 'Devolución' };
    default:
      return { variant: 'default', label: tipo };
  }
};

const filteredMovimientos = computed(() =>
  listaMovimientos.value.filter((movimiento) => {
    const coincideTipo = filtros.tipo ? movimiento.tipo === filtros.tipo : true;
    const coincideDeposito = filtros.deposito
      ? movimiento.deposito_origen_id === Number(filtros.deposito) ||
        movimiento.deposito_destino_id === Number(filtros.deposito)
      : true;
    const fecha = new Date(movimiento.fecha);
    const coincideFechaInicio = filtros.fechaInicio ? fecha >= new Date(filtros.fechaInicio) : true;
    const coincideFechaFin = filtros.fechaFin ? fecha <= new Date(filtros.fechaFin) : true;
    const producto = productosPorId.value[movimiento.producto_id];
    const coincideProducto = filtros.producto
      ? producto?.nombre.toLowerCase().includes(filtros.producto.toLowerCase())
      : true;
    return coincideTipo && coincideDeposito && coincideFechaInicio && coincideFechaFin && coincideProducto;
  }),
);

const limpiarFiltros = () => {
  filtros.tipo = '';
  filtros.deposito = '';
  filtros.fechaInicio = '';
  filtros.fechaFin = '';
  filtros.producto = '';
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-slate-900">Movimientos de stock</h1>
        <p class="text-sm text-slate-500">Visualizá y registrá ingresos, egresos y ajustes.</p>
      </div>
      <BaseButton @click="modalAbierto = true">
        Registrar movimiento
      </BaseButton>
    </div>

    <BaseCard>
      <div class="grid gap-4 md:grid-cols-5">
        <div>
          <label class="text-sm font-medium text-slate-600">Tipo</label>
          <select
            v-model="filtros.tipo"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          >
            <option value="">Todos</option>
            <option value="INGRESO">Ingreso</option>
            <option value="EGRESO">Egreso</option>
            <option value="AJUSTE">Ajuste</option>
            <option value="ALQUILER">Alquiler</option>
            <option value="DEVOLUCIÓN">Devolución</option>
          </select>
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Depósito</label>
          <select
            v-model="filtros.deposito"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          >
            <option value="">Todos</option>
            <option
              v-for="deposito in listaDepositos"
              :key="deposito.id"
              :value="deposito.id"
            >
              {{ deposito.nombre }}
            </option>
          </select>
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Desde</label>
          <input
            v-model="filtros.fechaInicio"
            type="date"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Hasta</label>
          <input
            v-model="filtros.fechaFin"
            type="date"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Producto</label>
          <input
            v-model="filtros.producto"
            type="text"
            placeholder="Buscar por nombre"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
        </div>
      </div>
      <div class="mt-4 flex justify-end">
        <BaseButton variant="ghost" size="sm" @click="limpiarFiltros">
          Limpiar filtros
        </BaseButton>
      </div>
    </BaseCard>

    <BaseCard>
      <BaseTable>
        <template #head>
          <tr>
            <th class="px-4 py-3">Fecha</th>
            <th class="px-4 py-3">Producto</th>
            <th class="px-4 py-3">Tipo</th>
            <th class="px-4 py-3">Cantidad</th>
            <th class="px-4 py-3">Depósito origen</th>
            <th class="px-4 py-3">Depósito destino</th>
            <th class="px-4 py-3">Observaciones</th>
          </tr>
        </template>
        <tr
          v-for="movimiento in filteredMovimientos"
          :key="movimiento.id"
        >
          <td class="px-4 py-3 text-sm text-slate-500">
            {{ new Date(movimiento.fecha).toLocaleString('es-AR') }}
          </td>
          <td class="px-4 py-3 font-medium text-slate-900">
            {{ productosPorId[movimiento.producto_id]?.nombre || 'Producto' }}
          </td>
          <td class="px-4 py-3">
            <BaseTag :variant="tipoVariant(movimiento.tipo).variant">
              {{ tipoVariant(movimiento.tipo).label }}
            </BaseTag>
          </td>
          <td class="px-4 py-3 font-semibold text-slate-900">
            {{ movimiento.cantidad }}
          </td>
          <td class="px-4 py-3 text-sm text-slate-500">
            {{ depositosPorId[movimiento.deposito_origen_id]?.nombre || '—' }}
          </td>
          <td class="px-4 py-3 text-sm text-slate-500">
            {{ depositosPorId[movimiento.deposito_destino_id]?.nombre || '—' }}
          </td>
          <td class="px-4 py-3 text-sm text-slate-500">
            {{ movimiento.observaciones || '—' }}
          </td>
        </tr>
        <tr v-if="!filteredMovimientos.length">
          <td
            colspan="7"
            class="px-4 py-6 text-center text-sm text-slate-500"
          >
            No hay movimientos que coincidan con los filtros seleccionados.
          </td>
        </tr>
      </BaseTable>
    </BaseCard>

    <MovimientoModal
      v-model="modalAbierto"
      @success="movimientoStore.fetchMovimientos()"
    />
  </div>
</template>
