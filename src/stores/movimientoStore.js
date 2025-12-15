import { defineStore } from 'pinia';
import { getMovimientos, createMovimiento } from '../services/movimientoService';
import { useProductoStore } from './productoStore';

export const useMovimientoStore = defineStore('movimientos', {
  state: () => ({
    listaMovimientos: [],
    loading: false,
  }),
  actions: {
    async fetchMovimientos(filtros = {}) {
      this.loading = true;
      try {
        const data = await getMovimientos(filtros);
        if (!filtros || Object.keys(filtros).length === 0) {
          this.listaMovimientos = data;
        } else {
          this.listaMovimientos = data;
        }
        return data;
      } finally {
        this.loading = false;
      }
    },
    async fetchMovimientosPorProducto(productoId) {
      return getMovimientos({ productoId });
    },
    async crearMovimiento(payload) {
      const { movimiento, producto } = await createMovimiento(payload);
      this.listaMovimientos.unshift(movimiento);
      const productoStore = useProductoStore();
      productoStore.actualizarStockLocal(producto);
      return movimiento;
    },
  },
});
