import { movimientos, productos, withDelay, nextMovimientoId } from './mockData';

const recalcularStockDisponible = (producto) => {
  producto.stock_disponible = Math.max(producto.stock_actual - producto.stock_rentado, 0);
  return producto;
};

const validarDepositos = (payload) => {
  if (payload.tipo === 'INGRESO' && !payload.deposito_destino_id) {
    throw new Error('Seleccioná un depósito destino para el ingreso');
  }
  if (payload.tipo === 'EGRESO' && !payload.deposito_origen_id) {
    throw new Error('Seleccioná un depósito origen para el egreso');
  }
  if (payload.tipo === 'ALQUILER' && !payload.deposito_origen_id) {
    throw new Error('Definí desde qué depósito sale el alquiler');
  }
  if (payload.tipo === 'DEVOLUCIÓN' && !payload.deposito_destino_id) {
    throw new Error('Seleccioná el depósito que recibe la devolución');
  }
};

export const getMovimientos = (filtros = {}) =>
  withDelay(() => {
    const { tipo, depositoId, productoId, fechaInicio, fechaFin, search } = filtros;
    return movimientos
      .slice()
      .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
      .filter((movimiento) => {
        const coincideTipo = tipo ? movimiento.tipo === tipo : true;
        const coincideProducto = productoId ? movimiento.producto_id === Number(productoId) : true;
        const coincideDeposito = depositoId
          ? movimiento.deposito_destino_id === Number(depositoId) ||
            movimiento.deposito_origen_id === Number(depositoId)
          : true;
        const coincideRango =
          (!fechaInicio || new Date(movimiento.fecha) >= new Date(fechaInicio)) &&
          (!fechaFin || new Date(movimiento.fecha) <= new Date(fechaFin));
        const coincidenciaTexto = search
          ? productos
              .find((producto) => producto.id === movimiento.producto_id)
              ?.nombre.toLowerCase()
              .includes(search.toLowerCase())
          : true;

        return coincideTipo && coincideProducto && coincideDeposito && coincideRango && coincidenciaTexto;
      })
      .map((movimiento) => ({ ...movimiento }));
  });

export const createMovimiento = (payload) =>
  withDelay(() => {
    validarDepositos(payload);
    const producto = productos.find((item) => item.id === Number(payload.producto_id));
    if (!producto) {
      throw new Error('El producto seleccionado no existe');
    }
    recalcularStockDisponible(producto);
    const cantidad = Number(payload.cantidad);
    if (!cantidad || cantidad <= 0) {
      throw new Error('La cantidad debe ser mayor a cero');
    }

    const ahora = new Date().toISOString();
    const tipo = payload.tipo;

    if (tipo === 'INGRESO') {
      producto.stock_actual += cantidad;
    } else if (tipo === 'EGRESO') {
      if (producto.stock_disponible - cantidad < 0) {
        throw new Error('El egreso dejaría el stock disponible en negativo');
      }
      producto.stock_actual = Math.max(producto.stock_actual - cantidad, 0);
    } else if (tipo === 'AJUSTE') {
      producto.stock_actual = Math.max(cantidad, 0);
      if (producto.stock_rentado > producto.stock_actual) {
        producto.stock_rentado = producto.stock_actual;
      }
    } else if (tipo === 'ALQUILER') {
      if (producto.stock_disponible - cantidad < 0) {
        throw new Error('No hay stock disponible suficiente para el alquiler');
      }
      producto.stock_rentado += cantidad;
    } else if (tipo === 'DEVOLUCIÓN') {
      if (producto.stock_rentado - cantidad < 0) {
        throw new Error('La devolución supera lo que está alquilado');
      }
      producto.stock_rentado -= cantidad;
    }

    recalcularStockDisponible(producto);
    producto.fecha_actualizacion = ahora;

    const nuevoMovimiento = {
      id: nextMovimientoId(),
      producto_id: producto.id,
      fecha: ahora,
      tipo,
      cantidad,
      deposito_origen_id: payload.deposito_origen_id ? Number(payload.deposito_origen_id) : null,
      deposito_destino_id: payload.deposito_destino_id ? Number(payload.deposito_destino_id) : null,
      observaciones: payload.observaciones || '',
    };

    movimientos.unshift(nuevoMovimiento);

    return {
      movimiento: { ...nuevoMovimiento },
      producto: { ...producto },
    };
  });
