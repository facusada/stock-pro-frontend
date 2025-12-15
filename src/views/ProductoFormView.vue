<script setup>
import { reactive, computed, onMounted, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import BaseCard from '../components/base/BaseCard.vue';
import BaseButton from '../components/base/BaseButton.vue';
import { useProductoStore } from '../stores/productoStore';
import { useDepositoStore } from '../stores/depositoStore';
import { useUiStore } from '../stores/uiStore';

const route = useRoute();
const router = useRouter();

const productoStore = useProductoStore();
const depositoStore = useDepositoStore();
const uiStore = useUiStore();

const { listaDepositos } = storeToRefs(depositoStore);

const isEdit = computed(() => route.name === 'productoEditar');
const productoId = computed(() => Number(route.params.id));

const form = reactive({
  nombre: '',
  codigo: '',
  categoria: '',
  descripcion: '',
  tipo_vajilla: 'Plato',
  material: '',
  color: '',
  estado_fisico: 'Excelente',
  piezas_por_set: 1,
  es_set: false,
  unidad_medida: 'unid',
  stock_actual: 0,
  stock_minimo: 0,
  stock_rentado: 0,
  deposito_id: '',
  activo: true,
});

const errors = reactive({
  nombre: '',
  codigo: '',
  categoria: '',
  tipo_vajilla: '',
  material: '',
  color: '',
  estado_fisico: '',
  piezas_por_set: '',
  unidad_medida: '',
  stock_actual: '',
  stock_minimo: '',
  deposito_id: '',
});

const categorias = ['Platos', 'Copas', 'Cuchillería', 'Bowls', 'Fuentes', 'Textiles', 'Accesorios', 'General'];
const unidades = ['unid', 'set'];
const tiposVajilla = ['Plato', 'Vaso', 'Copa', 'Taza', 'Bowl', 'Fuente', 'Cuchillería', 'Mantelería', 'Otro'];
const materiales = ['Porcelana', 'Vidrio', 'Cristal', 'Acero inoxidable', 'Melamina', 'Cerámica', 'Plástico', 'Tela', 'Otro'];
const estadosFisicos = ['Excelente', 'Muy bueno', 'Bueno', 'Dañado'];

const cargarProducto = async () => {
  if (!isEdit.value || !productoId.value) return;
  const producto = await productoStore.fetchProductoById(productoId.value);
  Object.assign(form, {
    nombre: producto.nombre,
    codigo: producto.codigo,
    categoria: producto.categoria,
    descripcion: producto.descripcion,
    tipo_vajilla: producto.tipo_vajilla,
    material: producto.material,
    color: producto.color,
    estado_fisico: producto.estado_fisico,
    piezas_por_set: producto.piezas_por_set,
    es_set: producto.es_set,
    unidad_medida: producto.unidad_medida,
    stock_actual: producto.stock_actual,
    stock_minimo: producto.stock_minimo,
    stock_rentado: producto.stock_rentado,
    deposito_id: producto.deposito_id,
    activo: producto.activo,
  });
};

const validar = () => {
  errors.nombre = form.nombre ? '' : 'Campo obligatorio';
  errors.codigo = form.codigo ? '' : 'Campo obligatorio';
  errors.categoria = form.categoria ? '' : 'Seleccioná una categoría';
  errors.tipo_vajilla = form.tipo_vajilla ? '' : 'Seleccioná un tipo de vajilla';
  errors.material = form.material ? '' : 'Indicá el material principal';
  errors.color = form.color ? '' : 'Indicá un color';
  errors.estado_fisico = form.estado_fisico ? '' : 'Seleccioná el estado físico';
  errors.piezas_por_set =
    form.es_set && (!form.piezas_por_set || form.piezas_por_set <= 0) ? 'Ingresá la cantidad de piezas' : '';
  errors.unidad_medida = form.unidad_medida ? '' : 'Seleccioná una unidad de medida';
  errors.stock_actual = form.stock_actual >= 0 ? '' : 'Ingresá un número válido';
  errors.stock_minimo = form.stock_minimo >= 0 ? '' : 'Ingresá un número válido';
  errors.deposito_id = form.deposito_id ? '' : 'Seleccioná un depósito';
  return !Object.values(errors).some((mensaje) => mensaje);
};

watch(
  () => form.es_set,
  (esSet) => {
    if (!esSet) {
      form.piezas_por_set = 1;
    }
  },
);

const submit = async () => {
  if (!validar()) return;
  try {
    if (isEdit.value) {
      await productoStore.actualizarProducto(productoId.value, form);
      uiStore.pushNotification({ type: 'success', message: 'Producto actualizado correctamente' });
    } else {
      await productoStore.crearProducto(form);
      uiStore.pushNotification({ type: 'success', message: 'Producto creado correctamente' });
    }
    router.push('/productos');
  } catch (error) {
    uiStore.pushNotification({
      type: 'danger',
      message: error.message || 'No se pudo guardar el producto',
    });
  }
};

onMounted(async () => {
  if (!listaDepositos.value.length) {
    await depositoStore.fetchDepositos();
  }
  if (isEdit.value) {
    await cargarProducto();
  }
});
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6">
    <div>
      <p class="text-sm text-slate-500">{{ isEdit ? 'Editar' : 'Nuevo' }} producto</p>
      <h1 class="text-2xl font-semibold text-slate-900">
        {{ isEdit ? 'Actualizar datos' : 'Crear producto' }}
      </h1>
    </div>

    <BaseCard>
      <form class="space-y-6" @submit.prevent="submit">
        <div class="grid gap-4 md:grid-cols-2">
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
            <label class="text-sm font-medium text-slate-600">Código (SKU)</label>
            <input
              v-model="form.codigo"
              type="text"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            />
            <p v-if="errors.codigo" class="mt-1 text-xs text-rose-500">
              {{ errors.codigo }}
            </p>
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-3">
          <div>
            <label class="text-sm font-medium text-slate-600">Categoría</label>
            <select
              v-model="form.categoria"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            >
              <option value="">Seleccionar...</option>
              <option
                v-for="categoria in categorias"
                :key="categoria"
                :value="categoria"
              >
                {{ categoria }}
              </option>
            </select>
            <p v-if="errors.categoria" class="mt-1 text-xs text-rose-500">
              {{ errors.categoria }}
            </p>
          </div>
          <div>
            <label class="text-sm font-medium text-slate-600">Tipo de vajilla</label>
            <select
              v-model="form.tipo_vajilla"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            >
              <option value="">Seleccionar...</option>
              <option
                v-for="tipo in tiposVajilla"
                :key="tipo"
                :value="tipo"
              >
                {{ tipo }}
              </option>
            </select>
            <p v-if="errors.tipo_vajilla" class="mt-1 text-xs text-rose-500">
              {{ errors.tipo_vajilla }}
            </p>
          </div>
          <div>
            <label class="text-sm font-medium text-slate-600">Unidad de medida</label>
            <select
              v-model="form.unidad_medida"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            >
              <option value="">Seleccionar...</option>
              <option
                v-for="unidad in unidades"
                :key="unidad"
                :value="unidad"
              >
                {{ unidad }}
              </option>
            </select>
            <p v-if="errors.unidad_medida" class="mt-1 text-xs text-rose-500">
              {{ errors.unidad_medida }}
            </p>
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-3">
          <div>
            <label class="text-sm font-medium text-slate-600">Material</label>
            <select
              v-model="form.material"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            >
              <option value="">Seleccionar...</option>
              <option
                v-for="material in materiales"
                :key="material"
                :value="material"
              >
                {{ material }}
              </option>
            </select>
            <p v-if="errors.material" class="mt-1 text-xs text-rose-500">
              {{ errors.material }}
            </p>
          </div>
          <div>
            <label class="text-sm font-medium text-slate-600">Color</label>
            <input
              v-model="form.color"
              type="text"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            />
            <p v-if="errors.color" class="mt-1 text-xs text-rose-500">
              {{ errors.color }}
            </p>
          </div>
          <div>
            <label class="text-sm font-medium text-slate-600">Estado físico</label>
            <select
              v-model="form.estado_fisico"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            >
              <option value="">Seleccionar...</option>
              <option
                v-for="estado in estadosFisicos"
                :key="estado"
                :value="estado"
              >
                {{ estado }}
              </option>
            </select>
            <p v-if="errors.estado_fisico" class="mt-1 text-xs text-rose-500">
              {{ errors.estado_fisico }}
            </p>
          </div>
        </div>

        <div>
          <label class="text-sm font-medium text-slate-600">Descripción</label>
          <textarea
            v-model="form.descripcion"
            rows="3"
            class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
          />
        </div>

        <div class="grid gap-4 md:grid-cols-3">
          <div>
            <label class="text-sm font-medium text-slate-600">Stock total</label>
            <input
              v-model.number="form.stock_actual"
              type="number"
              min="0"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            />
            <p v-if="errors.stock_actual" class="mt-1 text-xs text-rose-500">
              {{ errors.stock_actual }}
            </p>
          </div>
          <div>
            <label class="text-sm font-medium text-slate-600">Stock mínimo</label>
            <input
              v-model.number="form.stock_minimo"
              type="number"
              min="0"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            />
            <p v-if="errors.stock_minimo" class="mt-1 text-xs text-rose-500">
              {{ errors.stock_minimo }}
            </p>
          </div>
          <label class="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
            <input
              v-model="form.es_set"
              type="checkbox"
              class="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
            />
            Es un set
          </label>
        </div>

        <div v-if="form.es_set" class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="text-sm font-medium text-slate-600">Piezas por set</label>
            <input
              v-model.number="form.piezas_por_set"
              type="number"
              min="1"
              class="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-300"
            />
            <p v-if="errors.piezas_por_set" class="mt-1 text-xs text-rose-500">
              {{ errors.piezas_por_set }}
            </p>
          </div>
        </div>

        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="text-sm font-medium text-slate-600">Depósito principal</label>
            <select
              v-model="form.deposito_id"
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
            <p v-if="errors.deposito_id" class="mt-1 text-xs text-rose-500">
              {{ errors.deposito_id }}
            </p>
          </div>
          <label class="flex items-center gap-3 text-sm font-medium text-slate-600">
            <input
              v-model="form.activo"
              type="checkbox"
              class="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
            />
            Producto activo
          </label>
        </div>

        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" @click="router.push('/productos')">
            Cancelar
          </BaseButton>
          <BaseButton type="submit">
            Guardar
          </BaseButton>
        </div>
      </form>
    </BaseCard>
  </div>
</template>
