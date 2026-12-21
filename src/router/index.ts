import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import HomeView from "../views/HomeView.vue";

// Datos extra que puede tener cada ruta
declare module "vue-router" {
  interface RouteMeta {
    requiresAuth?: boolean; // solo usuarios con sesión
    guestOnly?: boolean; // solo usuarios SIN sesión (login, registro)
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/LoginView.vue"),
      meta: { guestOnly: true },
    },
    {
      path: "/register",
      name: "register",
      component: () => import("../views/RegisterView.vue"),
      meta: { guestOnly: true },
    },

    // Departamentos
    {
      path: "/departments",
      name: "departments",
      component: () => import("../views/departments/DepartmentListView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/departments/new",
      name: "department-new",
      component: () => import("../views/departments/DepartmentFormView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/departments/:uuid/edit",
      name: "department-edit",
      component: () => import("../views/departments/DepartmentFormView.vue"),
      meta: { requiresAuth: true },
    },

    // Empleados
    {
      path: "/employees",
      name: "employees",
      component: () => import("../views/employees/EmployeeListView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/employees/new",
      name: "employee-new",
      component: () => import("../views/employees/EmployeeFormView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/employees/:uuid/edit",
      name: "employee-edit",
      component: () => import("../views/employees/EmployeeFormView.vue"),
      meta: { requiresAuth: true },
    },

    // Asistencias
    {
      path: "/attendances",
      name: "attendances",
      component: () => import("../views/attendances/AttendanceListView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/attendances/new",
      name: "attendance-new",
      component: () => import("../views/attendances/AttendanceFormView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/attendances/:uuid/edit",
      name: "attendance-edit",
      component: () => import("../views/attendances/AttendanceFormView.vue"),
      meta: { requiresAuth: true },
    },

    {
      path: "/:pathMatch(.*)*",
      redirect: "/",
    },
  ],
});

// Guard: se ejecuta antes de cada cambio de ruta
router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (!auth.checked) {
    await auth.fetchMe();
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: "login", query: { redirect: to.fullPath } };
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: "home" };
  }
});

export default router;
