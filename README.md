# Stock Management Frontend

Aplicación web construida con **Vue 3 + Vite** que simula un sistema de gestión de stock orientado a alquiler de vajilla y ambientación para eventos. Incluye Dashboard, catálogo de productos con ABM extendido (tipos de vajilla, materiales, estado físico, sets), detalle de producto con movimientos y alquileres simulados, administración de depósitos, agenda mock de eventos y registro de movimientos (ingreso/egreso/ajuste + alquiler/devolución). Todo el contenido está en español y se apoya en **Pinia**, **Vue Router** y **TailwindCSS**. Los datos provienen de servicios mockeados en memoria que utilizan `setTimeout` para simular latencia, facilitando un futuro reemplazo por una API real.

## Requisitos

- Node.js 18+ (se utilizó v20)
- npm

## Cómo ejecutar

```bash
npm install
npm run dev
```

Luego abrí el enlace que imprime Vite (por defecto http://localhost:5173).

## Estructura principal

- `src/services`: servicios mock (`productoService`, `movimientoService`, `depositoService`) y datos base.
- `src/stores`: stores de Pinia para productos, movimientos, depósitos y UI (toasts).
- `src/views`: vistas para Dashboard, Productos, Detalle, Formulario, Movimientos, Agenda y Depósitos.
- `src/components`: componentes base (botones, tarjetas, tablas, modales), layout (sidebar/topbar) y formularios reutilizables como el modal de movimientos.

La app usa un layout con sidebar + topbar, diseño responsivo con Tailwind y componentes reutilizables para mantener un estilo consistente.
