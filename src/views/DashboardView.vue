<script setup>
import { computed, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useProductoStore } from '../stores/productoStore';
import { useMovimientoStore } from '../stores/movimientoStore';
import { useDepositoStore } from '../stores/depositoStore';
import BaseCard from '../components/base/BaseCard.vue';
import BaseTag from '../components/base/BaseTag.vue';
import BaseTable from '../components/base/BaseTable.vue';
import { getAgendaAlquileres, getProductosMasAlquilados } from '../services/alquilerService';

const productoStore = useProductoStore();
const movimientoStore = useMovimientoStore();
const depositoStore = useDepositoStore();

const { listaProductos } = storeToRefs(productoStore);
const { listaMovimientos } = storeToRefs(movimientoStore);
const { listaDepositos } = storeToRefs(depositoStore);
const agendaEventos = ref([]);
const productosTop = ref([]);
const loadingAgenda = ref(false);

onMounted(async () => {
  if (!listaProductos.value.length) {
    await productoStore.fetchProductos();
  }
  if (!listaDepositos.value.length) {
    await depositoStore.fetchDepositos();
  }
  if (!listaMovimientos.value.length) {
    await movimientoStore.fetchMovimientos();
  }
  if (!productoStore.lowStockProductos.length) {
    await productoStore.obtenerProductosConStockBajo();
  }
  fetchAgendaYTop();
});

const fetchAgendaYTop = async () => {
  loadingAgenda.value = true;
  try {
    const [agenda, top] = await Promise.all([getAgendaAlquileres(), getProductosMasAlquilados()]);
    agendaEventos.value = agenda;
    productosTop.value = top;
  } finally {
    loadingAgenda.value = false;
  }
};

const totalProductos = computed(() => listaProductos.value.length);
const totalStock = computed(() =>
  listaProductos.value.reduce((total, producto) => total + Number(producto.stock_actual || 0), 0),
);
const productosStockBajo = computed(() =>
  listaProductos.value.filter((producto) => producto.stock_disponible <= producto.stock_minimo),
);

const movimientosRecientes = computed(() => listaMovimientos.value.slice(0, 5));

const productoPorId = computed(() =>
  listaProductos.value.reduce((acc, producto) => {
    acc[producto.id] = producto;
    return acc;
  }, {}),
);

const depositoPorId = computed(() =>
  listaDepositos.value.reduce((acc, deposito) => {
    acc[deposito.id] = deposito;
    return acc;
  }, {}),
);

const tarjetas = computed(() => [
  {
    titulo: 'Total de productos',
    valor: totalProductos.value,
    descripcion: 'Catálogo activo',
  },
  {
    titulo: 'Stock total',
    valor: totalStock.value,
    descripcion: 'Unidades en inventario',
  },
  {
    titulo: 'Alertas de stock',
    valor: productosStockBajo.value.length,
    descripcion: 'Productos en mínimo',
    destacado: productosStockBajo.value.length > 0,
  },
  {
    titulo: 'Depósitos',
    valor: listaDepositos.value.length,
    descripcion: 'Ubicaciones activas',
  },
]);

const ordenesActivas = computed(() =>
  agendaEventos.value.filter((evento) => evento.estado !== 'Finalizado').length,
);

const proximosEventos = computed(() => {
  const ahora = new Date();
  const limite = new Date();
  limite.setDate(ahora.getDate() + 10);
  return agendaEventos.value.filter((evento) => {
    const fecha = new Date(evento.fecha_evento);
    return fecha >= ahora && fecha <= limite;
  }).length;
});

const degradacionRanking = computed(() => {
  const severidad = {
    Dañado: 3,
    Bueno: 2,
    'Muy bueno': 1,
    Excelente: 0,
  };
  return listaProductos.value
    .filter((producto) => severidad[producto.estado_fisico] >= 2)
    .sort((a, b) => severidad[b.estado_fisico] - severidad[a.estado_fisico])
    .slice(0, 4);
});

const maxTop = computed(() => Math.max(...productosTop.value.map((item) => item.total), 1));
const barraAncho = (total) => `${((total / maxTop.value) * 100).toFixed(0)}%`;
</script>

<template>
  <div class="space-y-6">
    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <BaseCard
        v-for="card in tarjetas"
        :key="card.titulo"
        class="relative overflow-hidden"
      >
        <p class="text-sm font-medium text-slate-500">{{ card.titulo }}</p>
        <p class="mt-2 text-3xl font-semibold text-slate-900">
          {{ card.valor }}
        </p>
        <p class="mt-1 text-sm text-slate-400">
          {{ card.descripcion }}
        </p>
        <div
          v-if="card.destacado"
          class="absolute right-4 top-4 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-600"
        >
          Revisión
        </div>
      </BaseCard>
    </div>

    <div class="grid gap-6 lg:grid-cols-3">
      <BaseCard class="lg:col-span-2">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">Últimos movimientos</h2>
            <p class="text-sm text-slate-500">Actividad reciente de inventario</p>
          </div>
        </div>
        <div class="mt-4">
          <BaseTable dense>
            <template #head>
              <tr>
                <th class="px-4 py-2">Fecha</th>
                <th class="px-4 py-2">Producto</th>
                <th class="px-4 py-2">Tipo</th>
                <th class="px-4 py-2">Cantidad</th>
                <th class="px-4 py-2">Depósito</th>
              </tr>
            </template>
            <tr
              v-for="movimiento in movimientosRecientes"
              :key="movimiento.id"
            >
              <td class="px-4 py-3 text-slate-500">
                {{ new Date(movimiento.fecha).toLocaleString('es-AR') }}
              </td>
              <td class="px-4 py-3 font-medium text-slate-900">
                {{ productoPorId[movimiento.producto_id]?.nombre || 'Producto' }}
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
              <td class="px-4 py-3 text-slate-500">
                {{
                  depositoPorId[movimiento.deposito_destino_id || movimiento.deposito_origen_id]?.nombre ||
                    'N/A'
                }}
              </td>
            </tr>
            <tr v-if="!movimientosRecientes.length">
              <td
                colspan="5"
                class="px-4 py-6 text-center text-sm text-slate-500"
              >
                No hay movimientos recientes.
              </td>
            </tr>
          </BaseTable>
        </div>
      </BaseCard>

      <BaseCard>
        <div class="mb-4 flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">Stock bajo</h2>
            <p class="text-sm text-slate-500">Productos en alerta</p>
          </div>
        </div>
        <ul class="space-y-4">
          <li
            v-for="producto in productosStockBajo"
            :key="producto.id"
            class="flex items-start justify-between rounded-xl border border-amber-100 bg-amber-50/50 px-4 py-3"
          >
            <div>
              <p class="font-semibold text-slate-900">{{ producto.nombre }}</p>
              <p class="text-xs text-slate-500">Disponibles: {{ producto.stock_disponible }}</p>
            </div>
            <BaseTag variant="warning">
              Min {{ producto.stock_minimo }}
            </BaseTag>
          </li>
          <li
            v-if="!productosStockBajo.length"
            class="rounded-xl border border-slate-100 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500"
          >
            ¡Todo en orden! Ningún producto está por debajo del mínimo.
          </li>
        </ul>
      </BaseCard>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <BaseCard class="flex flex-col gap-2">
        <p class="text-sm text-slate-500">Órdenes de alquiler activas</p>
        <p class="text-4xl font-semibold text-slate-900">{{ ordenesActivas }}</p>
        <p class="text-xs text-slate-500">
          Incluye confirmadas y en curso
          <span v-if="loadingAgenda" class="text-primary-500">· Actualizando…</span>
        </p>
      </BaseCard>
      <BaseCard class="flex flex-col gap-2">
        <p class="text-sm text-slate-500">Próximos eventos (10 días)</p>
        <p class="text-4xl font-semibold text-slate-900">{{ proximosEventos }}</p>
        <p class="text-xs text-slate-500">
          Filtrado automáticamente por fecha
          <span v-if="loadingAgenda" class="text-primary-500">· Actualizando…</span>
        </p>
      </BaseCard>
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <BaseCard>
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">Productos más alquilados</h2>
            <p class="text-sm text-slate-500">Datos simulados del último mes.</p>
          </div>
          <BaseTag variant="info">Mock</BaseTag>
        </div>
        <div class="mt-6 space-y-4">
          <div
            v-for="producto in productosTop"
            :key="producto.producto_id"
          >
            <div class="flex items-center justify-between text-sm font-medium text-slate-600">
              <span>{{ producto.nombre }}</span>
              <span class="text-slate-900">{{ producto.total }} uds.</span>
            </div>
            <div class="mt-2 h-2 rounded-full bg-slate-100">
              <div
                class="h-2 rounded-full bg-primary-400"
                :style="{ width: barraAncho(producto.total) }"
              />
            </div>
          </div>
          <p v-if="!productosTop.length" class="text-sm text-slate-500">
            {{ loadingAgenda ? 'Cargando información de alquileres...' : 'Sin registros simulados.' }}
          </p>
        </div>
      </BaseCard>

      <BaseCard>
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">Mayor rotura o desgaste</h2>
            <p class="text-sm text-slate-500">Basado en el estado físico declarado.</p>
          </div>
          <BaseTag variant="warning">Atención</BaseTag>
        </div>
        <ul class="mt-4 space-y-4">
          <li
            v-for="producto in degradacionRanking"
            :key="producto.id"
            class="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"
          >
            <div>
              <p class="font-semibold text-slate-900">{{ producto.nombre }}</p>
              <p class="text-xs text-slate-500">Color {{ producto.color }} · {{ producto.material }}</p>
            </div>
            <BaseTag :variant="producto.estado_fisico === 'Dañado' ? 'danger' : 'warning'">
              {{ producto.estado_fisico }}
            </BaseTag>
          </li>
          <li v-if="!degradacionRanking.length" class="rounded-2xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
            Todos los productos están en excelente estado.
          </li>
        </ul>
      </BaseCard>
    </div>
  </div>
</template>
