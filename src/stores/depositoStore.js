import { defineStore } from 'pinia';
import { getDepositos, createDeposito, contarProductosPorDeposito, deleteDeposito } from '../services/depositoService';

export const useDepositoStore = defineStore('depositos', {
  state: () => ({
    listaDepositos: [],
    loading: false,
    productosPorDeposito: {},
  }),
  actions: {
    async fetchDepositos() {
      this.loading = true;
      try {
        const data = await getDepositos();
        this.listaDepositos = data;
        await this.fetchConteoProductos();
        return data;
      } finally {
        this.loading = false;
      }
    },
    async crearDeposito(payload) {
      const deposito = await createDeposito(payload);
      this.listaDepositos.push(deposito);
      await this.fetchConteoProductos();
      return deposito;
    },
    async fetchConteoProductos() {
      const conteo = await contarProductosPorDeposito();
      this.productosPorDeposito = conteo;
      return conteo;
    },
    async eliminarDeposito(id) {
      const eliminado = await deleteDeposito(id);
      this.listaDepositos = this.listaDepositos.filter((item) => item.id !== eliminado.id);
      const { [eliminado.id]: _, ...resto } = this.productosPorDeposito;
      this.productosPorDeposito = resto;
      return eliminado;
    },
  },
});
