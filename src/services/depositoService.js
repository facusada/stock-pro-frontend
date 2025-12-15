import { depositos, withDelay, nextDepositoId, productos } from './mockData';

export const getDepositos = () =>
  withDelay(() => depositos.map((deposito) => ({ ...deposito })));

export const createDeposito = (payload) =>
  withDelay(() => {
    const nuevoDeposito = {
      id: nextDepositoId(),
      nombre: payload.nombre,
      ubicacion: payload.ubicacion,
      descripcion: payload.descripcion || '',
    };
    depositos.push(nuevoDeposito);
    return { ...nuevoDeposito };
  });

export const contarProductosPorDeposito = () =>
  withDelay(() => {
    const conteo = productos.reduce((acc, producto) => {
      acc[producto.deposito_id] = (acc[producto.deposito_id] || 0) + 1;
      return acc;
    }, {});
    return conteo;
  });

export const deleteDeposito = (id) =>
  withDelay(() => {
    const depositoId = Number(id);
    const index = depositos.findIndex((item) => item.id === depositoId);
    if (index === -1) {
      throw new Error('El depósito no existe');
    }

    const asociados = productos.filter((producto) => producto.deposito_id === depositoId).length;
    if (asociados > 0) {
      throw new Error(`No se puede eliminar un depósito con productos asociados (${asociados})`);
    }

    const [eliminado] = depositos.splice(index, 1);
    return { ...eliminado };
  });
