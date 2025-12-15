<script setup>
import { computed, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import BaseCard from '../components/base/BaseCard.vue';
import BaseButton from '../components/base/BaseButton.vue';
import BaseTag from '../components/base/BaseTag.vue';
import BaseTable from '../components/base/BaseTable.vue';
import MovimientoModal from '../components/movimientos/MovimientoModal.vue';
import { useProductoStore } from '../stores/productoStore';
import { useDepositoStore } from '../stores/depositoStore';
import { useMovimientoStore } from '../stores/movimientoStore';
import { useUiStore } from '../stores/uiStore';
import { getHistorialAlquileresByProducto } from '../services/alquilerService';

const route = useRoute();
const router = useRouter();
const productoId = computed(() => Number(route.params.id));

const productoStore = useProductoStore();
const depositoStore = useDepositoStore();
const movimientoStore = useMovimientoStore();
const uiStore = useUiStore();

const { listaProductos, productoSeleccionado } = storeToRefs(productoStore);
const { listaDepositos } = storeToRefs(depositoStore);

const movimientosProducto = ref([]);
const loadingMovimientos = ref(false);
const movimientoModalVisible = ref(false);
const historialAlquileres = ref([]);
const loadingHistorial = ref(false);

const producto = computed(() => {
  return (
    listaProductos.value.find((item) => item.id === productoId.value) ||
    productoSeleccionado.value ||
    null
  );
});

const depositoPrincipal = computed(() =>
  listaDepositos.value.find((item) => item.id === producto.value?.deposito_id),
);

const esStockBajo = computed(() =>
  producto.value ? producto.value.stock_disponible <= producto.value.stock_minimo : false,
);

const cargarMovimientos = async () => {
  if (!producto.value) return;
  loadingMovimientos.value = true;
  try {
    movimientosProducto.value = await movimientoStore.fetchMovimientosPorProducto(producto.value.id);
  } finally {
    loadingMovimientos.value = false;
  }
};

const cargarHistorialAlquileres = async () => {
  if (!producto.value) return;
  loadingHistorial.value = true;
  try {
    historialAlquileres.value = await getHistorialAlquileresByProducto(producto.value.id);
  } finally {
    loadingHistorial.value = false;
  }
};

const initData = async () => {
  try {
    await productoStore.fetchProductoById(productoId.value);
    if (!listaDepositos.value.length) {
      await depositoStore.fetchDepositos();
    }
    await Promise.all([cargarMovimientos(), cargarHistorialAlquileres()]);
  } catch (error) {
    uiStore.pushNotification({
      type: 'danger',
      message: error.message || 'No pudimos cargar el producto',
    });
    router.push('/productos');
  }
};

onMounted(() => {
  if (!productoId.value) {
    router.push('/productos');
    return;
  }
  initData();
});

const volver = () => router.push('/productos');

const tipoIconos = {
  Plato: '🍽️',
  Vaso: '🥛',
  Copa: '🍷',
  Taza: '☕',
  Bowl: '🥣',
  Fuente: '🍱',
  Cuchillería: '🍴',
  Mantelería: '🧵',
  Otro: '✨',
};

const disponibilidadWidget = computed(() =>
  producto.value
    ? [
        { label: 'Disponible', value: producto.value.stock_disponible, variant: 'success' },
        { label: 'Rentado', value: producto.value.stock_rentado, variant: 'warning' },
        { label: 'Total', value: producto.value.stock_actual, variant: 'info' },
      ]
    : [],
);

const estadoFisicoVariant = computed(() => {
  switch (producto.value?.estado_fisico) {
    case 'Excelente':
      return 'success';
    case 'Muy bueno':
      return 'info';
    case 'Bueno':
      return 'warning';
    case 'Dañado':
      return 'danger';
    default:
      return 'default';
  }
});
</script>

<template>
  <div v-if="producto" class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-sm text-slate-500">Producto</p>
        <h1 class="text-2xl font-semibold text-slate-900">{{ producto.nombre }}</h1>
        <p class="text-sm text-slate-500">
          Código: {{ producto.codigo }}
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <BaseButton variant="secondary" @click="volver">Volver</BaseButton>
        <BaseButton variant="ghost" @click="router.push(`/productos/${producto.id}/editar`)">
          Editar
        </BaseButton>
        <BaseButton @click="movimientoModalVisible = true">
          Registrar movimiento
        </BaseButton>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-3">
      <BaseCard class="lg:col-span-2 space-y-6">
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <p class="text-sm text-slate-500">Categoría</p>
            <p class="text-lg font-semibold text-slate-900">{{ producto.categoria }}</p>
            <p class="text-sm text-slate-500 flex items-center gap-2">
              <span class="text-2xl">{{ tipoIconos[producto.tipo_vajilla] || tipoIconos.Otro }}</span>
              {{ producto.tipo_vajilla }}
            </p>
          </div>
          <div>
            <p class="text-sm text-slate-500">Material</p>
            <p class="text-lg font-semibold text-slate-900">{{ producto.material }}</p>
            <p class="text-sm text-slate-500">Color: {{ producto.color }}</p>
          </div>
          <div>
            <p class="text-sm text-slate-500">Depósito</p>
            <p class="text-lg font-semibold text-slate-900">{{ depositoPrincipal?.nombre || '—' }}</p>
          </div>
          <div>
            <p class="text-sm text-slate-500">Estado físico</p>
            <BaseTag :variant="estadoFisicoVariant">
              {{ producto.estado_fisico }}
            </BaseTag>
          </div>
          <div>
            <p class="text-sm text-slate-500">Unidad de medida</p>
            <p class="text-lg font-semibold text-slate-900">{{ producto.unidad_medida }}</p>
          </div>
          <div>
            <p class="text-sm text-slate-500">Activo</p>
            <BaseTag :variant="producto.activo ? 'success' : 'danger'">
              {{ producto.activo ? 'Disponible' : 'Suspendido' }}
            </BaseTag>
          </div>
        </div>
        <div class="rounded-2xl bg-slate-50 px-4 py-3">
          <p class="text-sm font-medium text-slate-600">Descripción</p>
          <p class="text-sm text-slate-500 mt-1">{{ producto.descripcion }}</p>
        </div>
        <div v-if="producto.es_set" class="inline-flex rounded-full bg-primary-50 px-4 py-2 text-sm font-semibold text-primary-600">
          Set de {{ producto.piezas_por_set }} piezas
        </div>
      </BaseCard>

      <BaseCard class="bg-gradient-to-br from-primary-600 to-primary-700 text-white">
        <p class="text-sm uppercase tracking-wide text-white/80">Disponibilidad actual</p>
        <div class="mt-4 grid gap-4">
          <div
            v-for="item in disponibilidadWidget"
            :key="item.label"
            class="rounded-2xl bg-white/10 px-4 py-3"
          >
            <p class="text-sm text-white/70">{{ item.label }}</p>
            <p class="text-3xl font-bold">{{ item.value }}</p>
          </div>
        </div>
        <div class="mt-4 flex items-center justify-between text-sm">
          <div>
            <p class="text-white/70">Stock mínimo</p>
            <p class="text-lg font-semibold">{{ producto.stock_minimo }}</p>
          </div>
          <div class="text-right">
            <p class="text-white/70">Última actualización</p>
            <p class="text-sm font-medium">
              {{ new Date(producto.fecha_actualizacion).toLocaleString('es-AR') }}
            </p>
          </div>
        </div>
        <div
          v-if="esStockBajo"
          class="mt-4 rounded-2xl bg-white/15 px-4 py-3 text-sm font-medium"
        >
          ⚠️ Stock inferior al mínimo definido.
        </div>
      </BaseCard>
    </div>

    <BaseCard class="space-y-4">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-semibold text-slate-900">Movimientos recientes</h2>
          <p class="text-sm text-slate-500">
            Historial de los últimos movimientos del producto.
          </p>
        </div>
        <BaseButton variant="ghost" @click="cargarMovimientos">
          Actualizar
        </BaseButton>
      </div>
      <div class="mt-4">
        <BaseTable>
          <template #head>
            <tr>
              <th class="px-4 py-3">Fecha</th>
              <th class="px-4 py-3">Tipo</th>
              <th class="px-4 py-3">Cantidad</th>
              <th class="px-4 py-3">Depósito origen</th>
              <th class="px-4 py-3">Depósito destino</th>
            </tr>
          </template>
          <tr
            v-for="movimiento in movimientosProducto"
            :key="movimiento.id"
          >
            <td class="px-4 py-3 text-sm text-slate-500">
              {{ new Date(movimiento.fecha).toLocaleString('es-AR') }}
            </td>
            <td class="px-4 py-3">
              <BaseTag
                :variant="
                  movimiento.tipo === 'INGRESO'
                    ? 'success'
                    : movimiento.tipo === 'EGRESO'
                      ? 'warning'
                      : 'info'
                "
              >
                {{ movimiento.tipo.toLowerCase() }}
              </BaseTag>
            </td>
            <td class="px-4 py-3 font-semibold text-slate-900">
              {{ movimiento.cantidad }}
            </td>
            <td class="px-4 py-3 text-sm text-slate-500">
              {{
                listaDepositos.find((item) => item.id === movimiento.deposito_origen_id)?.nombre ||
                  '—'
              }}
            </td>
            <td class="px-4 py-3 text-sm text-slate-500">
              {{
                listaDepositos.find((item) => item.id === movimiento.deposito_destino_id)?.nombre ||
                  '—'
              }}
            </td>
          </tr>
          <tr v-if="!movimientosProducto.length && !loadingMovimientos">
            <td
              colspan="5"
              class="px-4 py-6 text-center text-sm text-slate-500"
            >
              Aún no hay movimientos registrados para este producto.
            </td>
          </tr>
          <tr v-if="loadingMovimientos">
            <td
              colspan="5"
              class="px-4 py-6 text-center text-sm text-slate-500"
            >
              Cargando movimientos...
            </td>
          </tr>
        </BaseTable>
      </div>
    </BaseCard>

    <BaseCard class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-lg font-semibold text-slate-900">Historial de alquileres simulados</h2>
          <p class="text-sm text-slate-500">Últimos clientes y estados de alquiler.</p>
        </div>
        <BaseTag variant="info">
          Vista mock
        </BaseTag>
      </div>
      <BaseTable>
        <template #head>
          <tr>
            <th class="px-4 py-3">Fecha</th>
            <th class="px-4 py-3">Cliente</th>
            <th class="px-4 py-3">Cantidad</th>
            <th class="px-4 py-3">Estado</th>
          </tr>
        </template>
        <tr
          v-for="entrada in historialAlquileres"
          :key="entrada.id"
        >
          <td class="px-4 py-3 text-sm text-slate-500">
            {{ new Date(entrada.fecha).toLocaleString('es-AR') }}
          </td>
          <td class="px-4 py-3 font-medium text-slate-900">
            {{ entrada.cliente }}
          </td>
          <td class="px-4 py-3 text-slate-600">
            {{ entrada.cantidad }}
          </td>
          <td class="px-4 py-3">
            <BaseTag
              :variant="
                entrada.estado === 'Devuelto'
                  ? 'success'
                  : entrada.estado === 'En uso'
                    ? 'warning'
                    : 'danger'
              "
            >
              {{ entrada.estado }}
            </BaseTag>
          </td>
        </tr>
        <tr v-if="!historialAlquileres.length && !loadingHistorial">
          <td
            colspan="4"
            class="px-4 py-6 text-center text-sm text-slate-500"
          >
            No hay registros simulados.
          </td>
        </tr>
        <tr v-if="loadingHistorial">
          <td
            colspan="4"
            class="px-4 py-6 text-center text-sm text-slate-500"
          >
            Cargando historial...
          </td>
        </tr>
      </BaseTable>
    </BaseCard>

    <MovimientoModal
      v-model="movimientoModalVisible"
      :producto-id="producto.id"
      @success="cargarMovimientos"
    />
  </div>
  <div
    v-else
    class="rounded-2xl border border-slate-100 bg-white px-6 py-12 text-center text-slate-500"
  >
    Cargando información del producto...
  </div>
</template>
