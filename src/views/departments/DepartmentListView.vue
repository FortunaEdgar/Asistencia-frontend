<script setup lang="ts">
  import { onMounted, ref } from "vue";
  import { RouterLink } from "vue-router";
  import { useFetch } from "@/composables/useFetch";
  import AppAlert from "@/components/AppAlert.vue";
  import ConfirmDialog from "@/components/ConfirmDialog.vue";
  import PageHeader from "@/components/PageHeader.vue";
  import type { Department } from "@/types/department";

  // Un useFetch para la lista y otro para eliminar
  const { data, loading, error, httpClient } = useFetch<Department[]>("/v1/departments");
  const remove = useFetch<null>("/v1/departments");

  const selected = ref<Department | null>(null);
  const successMessage = ref("");

  // onMounted: se ejecuta cuando el componente aparece en pantalla
  onMounted(() => httpClient.get());

  async function confirmDelete() {
    if (!selected.value) return;
    const name = selected.value.name;
    const ok = await remove.httpClient.delete(`/${selected.value.uuid}`);
    selected.value = null;
    if (ok) {
      successMessage.value = `Departamento "${name}" eliminado.`;
      await httpClient.get();
    }
  }
</script>

<template>
  <section>
    <PageHeader
      title="Departamentos"
      subtitle="Áreas de la empresa a las que pertenecen los empleados"
    >
      <RouterLink class="btn" :to="{ name: 'department-new' }">Nuevo departamento</RouterLink>
    </PageHeader>

    <AppAlert :message="successMessage" type="success" />
    <AppAlert :message="remove.error.value" />
    <AppAlert :message="error" />

    <div class="card">
      <p v-if="loading && !data" class="empty">Cargando departamentos...</p>
      <p v-else-if="!data?.length" class="empty">Todavía no hay departamentos registrados.</p>

      <table v-else class="table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th class="table__number">Empleados</th>
            <th class="table__actions">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <!-- v-for: repite la fila por cada departamento; :key identifica cada una -->
          <tr v-for="department in data" :key="department.uuid">
            <td class="table__strong">{{ department.name }}</td>
            <td>{{ department.description ?? "—" }}</td>
            <td class="table__number">{{ department.employeesCount }}</td>
            <td class="table__actions">
              <RouterLink
                class="btn btn--small btn--ghost"
                :to="{ name: 'department-edit', params: { uuid: department.uuid } }"
              >
                Editar
              </RouterLink>
              <button
                class="btn btn--small btn--danger"
                type="button"
                @click="selected = department"
              >
                Eliminar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ConfirmDialog
      :open="selected !== null"
      title="Eliminar departamento"
      :message="`¿Seguro que quieres eliminar el departamento ${selected?.name}?`"
      :loading="remove.loading.value"
      @confirm="confirmDelete"
      @cancel="selected = null"
    />
  </section>
</template>
