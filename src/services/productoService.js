import { productos, withDelay, nextProductoId } from './mockData';

const recalcularDisponibilidad = (producto) => {
  const stockActual = Number(producto.stock_actual ?? 0);
  const stockRentado = Number(producto.stock_rentado ?? 0);
  producto.stock_actual = stockActual;
  producto.stock_rentado = stockRentado;
  producto.stock_disponible = Math.max(stockActual - stockRentado, 0);
  return producto;
};

const serializarProducto = (producto) => ({ ...recalcularDisponibilidad({ ...producto }) });

export const getProductos = () =>
  withDelay(() => productos.map((producto) => serializarProducto(producto)));

export const getProductoById = (id) =>
  withDelay(() => {
    const producto = productos.find((item) => item.id === Number(id));
    if (!producto) {
      throw new Error('El producto no existe');
    }
    return serializarProducto(producto);
  });

export const createProducto = (payload) =>
  withDelay(() => {
    const now = new Date().toISOString();
    const nuevoProducto = recalcularDisponibilidad({
      id: nextProductoId(),
      nombre: payload.nombre,
      codigo: payload.codigo,
      categoria: payload.categoria,
      descripcion: payload.descripcion || '',
      tipo_vajilla: payload.tipo_vajilla,
      material: payload.material,
      color: payload.color,
      estado_fisico: payload.estado_fisico,
      piezas_por_set: Number(payload.piezas_por_set) || 1,
      es_set: Boolean(payload.es_set),
      unidad_medida: payload.unidad_medida,
      stock_actual: Number(payload.stock_actual ?? 0),
      stock_minimo: Number(payload.stock_minimo) ?? 0,
      stock_rentado: Number(payload.stock_rentado ?? 0),
      activo: payload.activo ?? true,
      deposito_id: Number(payload.deposito_id),
      fecha_creacion: now,
      fecha_actualizacion: now,
    });
    productos.push(nuevoProducto);
    return serializarProducto(nuevoProducto);
  });

export const updateProducto = (id, payload) =>
  withDelay(() => {
    const index = productos.findIndex((item) => item.id === Number(id));
    if (index === -1) {
      throw new Error('El producto no existe');
    }
    const now = new Date().toISOString();
    const original = productos[index];
    const actualizado = {
      ...original,
      ...payload,
      piezas_por_set: Number(payload.piezas_por_set ?? original.piezas_por_set),
      es_set: payload.es_set ?? original.es_set,
      stock_actual: Number(payload.stock_actual ?? original.stock_actual),
      stock_minimo: Number(payload.stock_minimo ?? original.stock_minimo),
      stock_rentado: Number(payload.stock_rentado ?? original.stock_rentado),
      deposito_id: Number(payload.deposito_id ?? original.deposito_id),
      fecha_actualizacion: now,
    };
    recalcularDisponibilidad(actualizado);
    productos[index] = actualizado;
    return serializarProducto(actualizado);
  });

export const getProductosConStockBajo = () =>
  withDelay(() =>
    productos
      .map((item) => serializarProducto(item))
      .filter((producto) => producto.stock_disponible <= producto.stock_minimo),
  );

export const recalcularProductoLocal = recalcularDisponibilidad;
