<script setup>
import { computed, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useProductoStore } from '../stores/productoStore';
import { useDepositoStore } from '../stores/depositoStore';
import BaseCard from '../components/base/BaseCard.vue';
import BaseButton from '../components/base/BaseButton.vue';
import BaseTag from '../components/base/BaseTag.vue';
import BaseTable from '../components/base/BaseTable.vue';

const router = useRouter();
const productoStore = useProductoStore();
const depositoStore = useDepositoStore();

const { listaProductos } = storeToRefs(productoStore);
const { listaDepositos } = storeToRefs(depositoStore);

const search = ref('');
const categoriaFilter = ref('');
const depositoFilter = ref('');
const tipoFilter = ref('');
const estadoFisicoFilter = ref('');

onMounted(async () => {
  if (!listaProductos.value.length) {
    await productoStore.fetchProductos();
  }
  if (!listaDepositos.value.length) {
    await depositoStore.fetchDepositos();
  }
});

const categorias = computed(() => {
  const values = new Set(listaProductos.value.map((producto) => producto.categoria));
  return Array.from(values);
});

const tiposVajilla = ['Plato', 'Vaso', 'Copa', 'Taza', 'Bowl', 'Fuente', 'Cuchillería', 'Mantelería', 'Otro'];
const estadosFisicos = ['Excelente', 'Muy bueno', 'Bueno', 'Dañado'];

const depositosPorId = computed(() =>
  listaDepositos.value.reduce((acc, deposito) => {
    acc[deposito.id] = deposito;
    return acc;
  }, {}),
);

const filteredProductos = computed(() =>
  listaProductos.value.filter((producto) => {
    const coincideSearch =
      producto.nombre.toLowerCase().includes(search.value.toLowerCase()) ||
      producto.codigo.toLowerCase().includes(search.value.toLowerCase());
    const coincideCategoria = categoriaFilter.value ? producto.categoria === categoriaFilter.value : true;
    const coincideDeposito = depositoFilter.value ? producto.deposito_id === Number(depositoFilter.value) : true;
    const coincideTipo = tipoFilter.value ? producto.tipo_vajilla === tipoFilter.value : true;
    const coincideEstado = estadoFisicoFilter.value ? producto.estado_fisico === estadoFisicoFilter.value : true;
    return coincideSearch && coincideCategoria && coincideDeposito && coincideTipo && coincideEstado;
  }),
);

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

const navigateTo = (path) => router.push(path);
const isLowStock = (producto) => producto.stock_disponible <= producto.stock_minimo;

const disponibilidadTag = (producto) => {
  if (producto.stock_disponible <= 0) {
    return { variant: 'danger', label: 'Sin disponible' };
  }
  if (producto.stock_disponible <= producto.stock_minimo) {
    return { variant: 'warning', label: 'Bajo stock' };
  }
  return { variant: 'success', label: 'Disponible' };
};

const estadoFisicoVariant = (estado) => {
  switch (estado) {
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
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold text-slate-900">Productos</h1>
        <p class="text-sm text-slate-500">
          Gestioná el catálogo y supervisá el inventario.
        </p>
      </div>
      <BaseButton @click="navigateTo('/productos/nuevo')">
        Nuevo producto
      </BaseButton>
    </div>

    <BaseCard>
      <div class="grid gap-4 md:grid-cols-3">
        <div>
          <label class="text-sm font-medium text-slate-600">Buscar</label>
          <input
            v-model="search"
            type="text"
            placeholder="Nombre o código"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Categoría</label>
          <select
            v-model="categoriaFilter"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          >
            <option value="">Todas</option>
            <option
              v-for="categoria in categorias"
              :key="categoria"
              :value="categoria"
            >
              {{ categoria }}
            </option>
          </select>
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Depósito</label>
          <select
            v-model="depositoFilter"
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
          <label class="text-sm font-medium text-slate-600">Tipo de vajilla</label>
          <select
            v-model="tipoFilter"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          >
            <option value="">Todos</option>
            <option
              v-for="tipo in tiposVajilla"
              :key="tipo"
              :value="tipo"
            >
              {{ tipo }}
            </option>
          </select>
        </div>
        <div>
          <label class="text-sm font-medium text-slate-600">Estado físico</label>
          <select
            v-model="estadoFisicoFilter"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          >
            <option value="">Todos</option>
            <option
              v-for="estado in estadosFisicos"
              :key="estado"
              :value="estado"
            >
              {{ estado }}
            </option>
          </select>
        </div>
      </div>
    </BaseCard>

    <BaseCard>
      <BaseTable>
        <template #head>
          <tr>
            <th class="px-4 py-3">Código</th>
            <th class="px-4 py-3">Nombre</th>
            <th class="px-4 py-3">Tipo</th>
            <th class="px-4 py-3">Material</th>
            <th class="px-4 py-3">Color</th>
            <th class="px-4 py-3">Stock disponible</th>
            <th class="px-4 py-3">Stock rentado</th>
            <th class="px-4 py-3">Stock total</th>
            <th class="px-4 py-3">Depósito</th>
            <th class="px-4 py-3">Estado físico</th>
            <th class="px-4 py-3 text-right">Acciones</th>
          </tr>
        </template>
        <tr
          v-for="producto in filteredProductos"
          :key="producto.id"
          :class="[
            isLowStock(producto) ? 'bg-amber-50/60' : '',
            producto.stock_disponible <= 0 ? 'bg-rose-50/80' : '',
          ]"
        >
          <td class="px-4 py-3 font-semibold text-slate-900">
            {{ producto.codigo }}
          </td>
          <td class="px-4 py-3">
            <div class="font-medium text-slate-900">{{ producto.nombre }}</div>
            <p class="text-xs text-slate-500 flex items-center gap-2">
              <BaseTag :variant="disponibilidadTag(producto).variant">
                {{ disponibilidadTag(producto).label }}
              </BaseTag>
              <span>{{ producto.descripcion }}</span>
            </p>
          </td>
          <td class="px-4 py-3 text-slate-600">
            <span class="flex items-center gap-2 font-medium">
              <span class="text-xl leading-none">{{ tipoIconos[producto.tipo_vajilla] || tipoIconos.Otro }}</span>
              {{ producto.tipo_vajilla }}
            </span>
          </td>
          <td class="px-4 py-3 text-slate-600">
            {{ producto.material }}
          </td>
          <td class="px-4 py-3 text-slate-500">
            {{ producto.color }}
          </td>
          <td class="px-4 py-3 font-semibold text-slate-900">
            {{ producto.stock_disponible }}
          </td>
          <td class="px-4 py-3 text-slate-600">
            {{ producto.stock_rentado }}
          </td>
          <td class="px-4 py-3 text-slate-600">
            {{ producto.stock_actual }}
          </td>
          <td class="px-4 py-3 text-slate-600">
            {{ depositosPorId[producto.deposito_id]?.nombre || '—' }}
          </td>
          <td class="px-4 py-3">
            <BaseTag :variant="estadoFisicoVariant(producto.estado_fisico)">
              {{ producto.estado_fisico }}
            </BaseTag>
          </td>
          <td class="px-4 py-3 text-right">
            <div class="flex justify-end gap-2">
              <BaseButton
                variant="ghost"
                size="sm"
                @click="navigateTo(`/productos/${producto.id}`)"
              >
                Ver detalle
              </BaseButton>
              <BaseButton
                variant="secondary"
                size="sm"
                @click="navigateTo(`/productos/${producto.id}/editar`)"
              >
                Editar
              </BaseButton>
            </div>
          </td>
        </tr>
        <tr v-if="!filteredProductos.length">
          <td
            colspan="8"
            class="px-4 py-6 text-center text-sm text-slate-500"
          >
            No encontramos productos con los filtros seleccionados.
          </td>
        </tr>
      </BaseTable>
    </BaseCard>
  </div>
</template>
