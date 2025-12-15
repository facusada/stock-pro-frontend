<script setup>
import { onMounted, ref } from 'vue';
import BaseCard from '../components/base/BaseCard.vue';
import BaseButton from '../components/base/BaseButton.vue';
import BaseTag from '../components/base/BaseTag.vue';
import BaseTable from '../components/base/BaseTable.vue';
import { getAgendaAlquileres } from '../services/alquilerService';

const agenda = ref([]);
const loading = ref(false);

const estadoVariant = (estado) => {
  switch (estado) {
    case 'Confirmado':
      return 'info';
    case 'En curso':
      return 'warning';
    case 'Finalizado':
      return 'success';
    case 'Planificado':
      return 'default';
    default:
      return 'default';
  }
};

const fetchAgenda = async () => {
  loading.value = true;
  try {
    agenda.value = await getAgendaAlquileres();
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchAgenda();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-sm text-slate-500">Agenda de alquileres</p>
        <h1 class="text-2xl font-semibold text-slate-900">Próximos eventos</h1>
      </div>
      <BaseButton variant="secondary" @click="fetchAgenda" :loading="loading">
        Actualizar
      </BaseButton>
    </div>

    <BaseCard>
      <BaseTable>
        <template #head>
          <tr>
            <th class="px-4 py-3">Fecha del evento</th>
            <th class="px-4 py-3">Cliente</th>
            <th class="px-4 py-3">Productos</th>
            <th class="px-4 py-3">Cantidades</th>
            <th class="px-4 py-3">Estado</th>
            <th class="px-4 py-3 text-right">Acciones</th>
          </tr>
        </template>
        <tr
          v-for="evento in agenda"
          :key="evento.id"
        >
          <td class="px-4 py-3 text-sm text-slate-500">
            {{ new Date(evento.fecha_evento).toLocaleDateString('es-AR', { weekday: 'short', day: '2-digit', month: 'short' }) }}
          </td>
          <td class="px-4 py-3 font-semibold text-slate-900">
            {{ evento.cliente }}
          </td>
          <td class="px-4 py-3 text-sm text-slate-600">
            <ul class="space-y-1">
              <li
                v-for="producto in evento.productos"
                :key="producto.producto_id"
              >
                {{ producto.nombre }}
              </li>
            </ul>
          </td>
          <td class="px-4 py-3 text-sm text-slate-600">
            <ul class="space-y-1 text-right">
              <li
                v-for="producto in evento.productos"
                :key="producto.producto_id"
              >
                {{ producto.cantidad }}
              </li>
            </ul>
          </td>
          <td class="px-4 py-3">
            <BaseTag :variant="estadoVariant(evento.estado)">
              {{ evento.estado }}
            </BaseTag>
          </td>
          <td class="px-4 py-3 text-right">
            <BaseButton size="sm" variant="ghost">
              Ver detalle
            </BaseButton>
          </td>
        </tr>
        <tr v-if="!agenda.length && !loading">
          <td
            colspan="6"
            class="px-4 py-6 text-center text-sm text-slate-500"
          >
            No hay eventos próximos cargados.
          </td>
        </tr>
        <tr v-if="loading">
          <td
            colspan="6"
            class="px-4 py-6 text-center text-sm text-slate-500"
          >
            Cargando agenda...
          </td>
        </tr>
      </BaseTable>
    </BaseCard>
  </div>
</template>
