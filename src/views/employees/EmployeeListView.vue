<script setup lang="ts">
  import { onMounted, ref, watch } from "vue";
  import { RouterLink } from "vue-router";
  import { useFetch } from "@/composables/useFetch";
  import AppAlert from "@/components/AppAlert.vue";
  import ConfirmDialog from "@/components/ConfirmDialog.vue";
  import PageHeader from "@/components/PageHeader.vue";
  import StatusBadge from "@/components/StatusBadge.vue";
  import type { Department } from "@/types/department";
  import type { Employee } from "@/types/employee";

  const { data, loading, error, httpClient } = useFetch<Employee[]>("/v1/employees");
  const departments = useFetch<Department[]>("/v1/departments");
  const remove = useFetch<null>("/v1/employees");

  // Filtros
  const search = ref("");
  const departmentUuid = ref("");

  const selected = ref<Employee | null>(null);
  const successMessage = ref("");

  // Arma la query string con los filtros que tengan valor
  function loadEmployees() {
    const params = new URLSearchParams();
    if (search.value.trim()) params.set("search", search.value.trim());
    if (departmentUuid.value) params.set("departmentUuid", departmentUuid.value);
    const query = params.toString();
    return httpClient.get(query ? `?${query}` : "");
  }

  onMounted(() => {
    loadEmployees();
    departments.httpClient.get();
  });

  // Al cambiar el departamento se vuelve a consultar
  watch(departmentUuid, loadEmployees);

  // La búsqueda espera 400 ms después de la última tecla (para no consultar en cada letra)
  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(search, () => {
    clearTimeout(timer);
    timer = setTimeout(loadEmployees, 400);
  });

  async function confirmDelete() {
    if (!selected.value) return;
    const name = selected.value.fullName;
    const ok = await remove.httpClient.delete(`/${selected.value.uuid}`);
    selected.value = null;
    if (ok) {
      successMessage.value = `Empleado "${name}" eliminado.`;
      await loadEmployees();
    }
  }
</script>

<template>
  <section>
    <PageHeader title="Empleados" subtitle="Personal registrado y su departamento">
      <RouterLink class="btn" :to="{ name: 'employee-new' }">Nuevo empleado</RouterLink>
    </PageHeader>

    <AppAlert :message="successMessage" type="success" />
    <AppAlert :message="remove.error.value" />
    <AppAlert :message="error" />

    <div class="filters card">
      <input
        v-model="search"
        class="form__input"
        type="search"
        placeholder="Buscar por nombre, código o email"
        aria-label="Buscar empleado"
      />
      <select v-model="departmentUuid" class="form__input" aria-label="Filtrar por departamento">
        <option value="">Todos los departamentos</option>
        <option v-for="d in departments.data.value" :key="d.uuid" :value="d.uuid">
          {{ d.name }}
        </option>
      </select>
    </div>

    <div class="card">
      <p v-if="loading && !data" class="empty">Cargando empleados...</p>
      <p v-else-if="!data?.length" class="empty">No se encontraron empleados.</p>

      <table v-else class="table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Departamento</th>
            <th>Cargo</th>
            <th>Estado</th>
            <th class="table__actions">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="employee in data" :key="employee.uuid">
            <td>{{ employee.code }}</td>
            <td>
              <span class="table__strong">{{ employee.fullName }}</span>
              <small class="table__sub">{{ employee.email }}</small>
            </td>
            <td>{{ employee.departmentName }}</td>
            <td>{{ employee.position }}</td>
            <td><StatusBadge :label="employee.isActive ? 'Activo' : 'Inactivo'" /></td>
            <td class="table__actions">
              <RouterLink
                class="btn btn--small btn--ghost"
                :to="{ name: 'employee-edit', params: { uuid: employee.uuid } }"
              >
                Editar
              </RouterLink>
              <button class="btn btn--small btn--danger" type="button" @click="selected = employee">
                Eliminar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ConfirmDialog
      :open="selected !== null"
      title="Eliminar empleado"
      :message="`¿Seguro que quieres eliminar a ${selected?.fullName}? También se borrarán sus registros de asistencia.`"
      :loading="remove.loading.value"
      @confirm="confirmDelete"
      @cancel="selected = null"
    />
  </section>
</template>
