<script setup lang="ts">
  import { computed, onMounted } from "vue";
  import { RouterLink } from "vue-router";
  import { useAuthStore } from "@/stores/auth";
  import { useFetch } from "@/composables/useFetch";
  import { todayISO } from "@/utils/date";
  import type { Attendance } from "@/types/attendance";
  import type { Department } from "@/types/department";
  import type { Employee } from "@/types/employee";

  const auth = useAuthStore();
  const today = new Date().toLocaleDateString("es-DO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // El mismo composable reutilizado para tres recursos distintos
  const departments = useFetch<Department[]>("/v1/departments");
  const employees = useFetch<Employee[]>("/v1/employees");
  const attendances = useFetch<Attendance[]>("/v1/attendances");

  onMounted(() => {
    departments.httpClient.get();
    employees.httpClient.get();
    attendances.httpClient.get(`?date=${todayISO()}`);
  });

  const activeEmployees = computed(
    () => (employees.data.value ?? []).filter((e) => e.isActive).length,
  );
  const lateToday = computed(
    () => (attendances.data.value ?? []).filter((a) => a.status === "Tarde").length,
  );
</script>

<template>
  <section>
    <div class="card home__welcome">
      <h1>Hola, {{ auth.user?.name }}</h1>
      <p class="home__date">{{ today }}</p>
      <p>Bienvenido al sistema de gestión de asistencia de empleados.</p>
    </div>

    <div class="stats">
      <RouterLink class="stat card" :to="{ name: 'departments' }">
        <span class="stat__value">{{ departments.data.value?.length ?? "…" }}</span>
        <span class="stat__label">Departamentos</span>
      </RouterLink>
      <RouterLink class="stat card" :to="{ name: 'employees' }">
        <span class="stat__value">{{ employees.data.value ? activeEmployees : "…" }}</span>
        <span class="stat__label">Empleados activos</span>
      </RouterLink>
      <RouterLink class="stat card" :to="{ name: 'attendances' }">
        <span class="stat__value stat__value--success">
          {{ attendances.data.value?.length ?? "…" }}
        </span>
        <span class="stat__label">Asistencias hoy</span>
      </RouterLink>
      <RouterLink class="stat card" :to="{ name: 'attendances' }">
        <span class="stat__value stat__value--warning">
          {{ attendances.data.value ? lateToday : "…" }}
        </span>
        <span class="stat__label">Llegadas tarde hoy</span>
      </RouterLink>
    </div>

    <div class="home__actions">
      <RouterLink class="btn" :to="{ name: 'attendance-new' }">Registrar asistencia</RouterLink>
      <RouterLink class="btn btn--ghost" :to="{ name: 'employee-new' }">Nuevo empleado</RouterLink>
    </div>
  </section>
</template>

<style lang="css" scoped>
  .home__welcome h1 {
    font-weight: 500;
  }
  .home__date {
    color: #64748b;
    margin-bottom: 0.75rem;
  }
  .home__date::first-letter {
    text-transform: uppercase;
  }
  .home__actions {
    display: flex;
    gap: 0.75rem;
  }
</style>
