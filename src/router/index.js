import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/authStore';

const DashboardView = () => import('../views/DashboardView.vue');
const ProductosView = () => import('../views/ProductosView.vue');
const ProductoDetalleView = () => import('../views/ProductoDetalleView.vue');
const ProductoFormView = () => import('../views/ProductoFormView.vue');
const MovimientosView = () => import('../views/MovimientosView.vue');
const DepositosView = () => import('../views/DepositosView.vue');
const AgendaView = () => import('../views/AgendaView.vue');
const LoginView = () => import('../views/LoginView.vue');

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { public: true, title: 'Iniciar sesión', layout: 'auth' },
  },
  { path: '/', name: 'dashboard', component: DashboardView, meta: { title: 'Dashboard' } },
  { path: '/productos', name: 'productos', component: ProductosView, meta: { title: 'Productos' } },
  {
    path: '/productos/nuevo',
    name: 'productoNuevo',
    component: ProductoFormView,
    meta: { title: 'Nuevo producto' },
  },
  {
    path: '/productos/:id',
    name: 'productoDetalle',
    component: ProductoDetalleView,
    meta: { title: 'Detalle de producto' },
  },
  {
    path: '/productos/:id/editar',
    name: 'productoEditar',
    component: ProductoFormView,
    meta: { title: 'Editar producto' },
  },
  {
    path: '/movimientos',
    name: 'movimientos',
    component: MovimientosView,
    meta: { title: 'Movimientos' },
  },
  {
    path: '/depositos',
    name: 'depositos',
    component: DepositosView,
    meta: { title: 'Depósitos' },
  },
  {
    path: '/agenda',
    name: 'agenda',
    component: AgendaView,
    meta: { title: 'Agenda de alquileres' },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  const isPublic = to.matched.some((record) => record.meta?.public);

  if (!authStore.initialized) {
    await authStore.restoreSession();
  }

  if (!isPublic && !authStore.isAuthenticated) {
    return next({ name: 'login', query: { redirect: to.fullPath } });
  }

  if (authStore.isAuthenticated && !authStore.user) {
    try {
      await authStore.fetchMe();
    } catch {
      return next({ name: 'login', query: { redirect: to.fullPath } });
    }
  }

  if (to.name === 'login' && authStore.isAuthenticated) {
    const redirect = to.query.redirect;
    return next(redirect || { name: 'dashboard' });
  }

  return next();
});

router.afterEach((to) => {
  const title = to.meta.title ? `StockPro | ${to.meta.title}` : 'StockPro';
  document.title = title;
});

export default router;
