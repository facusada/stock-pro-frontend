import { historialAlquileres, agendaAlquileres, withDelay, productos } from './mockData';

const ordenarPorFechaDesc = (a, b) => new Date(b.fecha || b.fecha_evento) - new Date(a.fecha || a.fecha_evento);

export const getHistorialAlquileresByProducto = (productoId, limit = 5) =>
  withDelay(() =>
    historialAlquileres
      .filter((item) => item.producto_id === Number(productoId))
      .sort(ordenarPorFechaDesc)
      .slice(0, limit)
      .map((item) => ({ ...item })),
  );

export const getAgendaAlquileres = () =>
  withDelay(() => agendaAlquileres.slice().sort(ordenarPorFechaDesc).map((evento) => ({ ...evento })));

export const getProductosMasAlquilados = (limit = 5) =>
  withDelay(() => {
    const acumulado = historialAlquileres.reduce((acc, item) => {
      acc[item.producto_id] = (acc[item.producto_id] || 0) + item.cantidad;
      return acc;
    }, {});
    return Object.entries(acumulado)
      .map(([productoId, total]) => {
        const producto = productos.find((p) => p.id === Number(productoId));
        return {
          producto_id: Number(productoId),
          nombre: producto?.nombre || 'Producto',
          total,
          tipo_vajilla: producto?.tipo_vajilla || 'Otro',
        };
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, limit);
  });
