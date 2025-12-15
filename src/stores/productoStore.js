import { defineStore } from 'pinia';
import {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  getProductosConStockBajo,
} from '../services/productoService';

export const useProductoStore = defineStore('productos', {
  state: () => ({
    listaProductos: [],
    productoSeleccionado: null,
    loadingLista: false,
    loadingDetalle: false,
    loadingLowStock: false,
    lowStockProductos: [],
  }),
  actions: {
    async fetchProductos() {
      this.loadingLista = true;
      try {
        const productos = await getProductos();
        this.listaProductos = productos;
        return productos;
      } finally {
        this.loadingLista = false;
      }
    },
    async fetchProductoById(id) {
      this.loadingDetalle = true;
      try {
        const producto = await getProductoById(id);
        this.productoSeleccionado = producto;
        const index = this.listaProductos.findIndex((item) => item.id === producto.id);
        if (index > -1) {
          this.listaProductos[index] = producto;
        }
        return producto;
      } finally {
        this.loadingDetalle = false;
      }
    },
    async crearProducto(payload) {
      const producto = await createProducto(payload);
      this.listaProductos.push(producto);
      return producto;
    },
    async actualizarProducto(id, payload) {
      const producto = await updateProducto(id, payload);
      const index = this.listaProductos.findIndex((item) => item.id === producto.id);
      if (index > -1) {
        this.listaProductos[index] = producto;
      }
      if (this.productoSeleccionado?.id === producto.id) {
        this.productoSeleccionado = producto;
      }
      return producto;
    },
    async obtenerProductosConStockBajo() {
      this.loadingLowStock = true;
      try {
        const productos = await getProductosConStockBajo();
        this.lowStockProductos = productos;
        return productos;
      } finally {
        this.loadingLowStock = false;
      }
    },
    actualizarStockLocal(productoActualizado) {
      const index = this.listaProductos.findIndex((item) => item.id === productoActualizado.id);
      if (index > -1) {
        this.listaProductos[index] = productoActualizado;
      }
      if (this.productoSeleccionado?.id === productoActualizado.id) {
        this.productoSeleccionado = productoActualizado;
      }
    },
  },
});
