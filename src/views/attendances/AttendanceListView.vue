<script setup lang="ts">
  import { computed, onMounted, ref, watch } from "vue";
  import { RouterLink } from "vue-router";
  import { useFetch } from "@/composables/useFetch";
  import AppAlert from "@/components/AppAlert.vue";
  import ConfirmDialog from "@/components/ConfirmDialog.vue";
  import PageHeader from "@/components/PageHeader.vue";
  import StatusBadge from "@/components/StatusBadge.vue";
  import { formatDate, formatTime, nowTime, toApiTime, todayISO } from "@/utils/date";
  import type { Attendance } from "@/types/attendance";
  import type { Employee } from "@/types/employee";

  const { data, loading, error, httpClient } = useFetch<Attendance[]>("/v1/attendances");
  const employees = useFetch<Employee[]>("/v1/employees");
  const remove = useFetch<null>("/v1/attendances");
  const checkout = useFetch<Attendance>("/v1/attendances");

  // Filtros: por defecto, la asistencia de hoy
  const date = ref(todayISO());
  const employeeUuid = ref("");

  const selected = ref<Attendance | null>(null);
  const successMessage = ref("");
  const today = todayISO();

  function loadAttendances() {
    const params = new URLSearchParams();
    if (date.value) params.set("date", date.value);
    if (employeeUuid.value) params.set("employeeUuid", employeeUuid.value);
    const query = params.toString();
    return httpClient.get(query ? `?${query}` : "");
  }

  onMounted(() => {
    loadAttendances();
    employees.httpClient.get();
  });

  // Cada vez que cambia un filtro se vuelve a consultar
  watch([date, employeeUuid], loadAttendances);

  // Resumen calculado a partir de la lista (computed se actualiza solo)
  const summary = computed(() => {
    const list = data.value ?? [];
    return {
      total: list.length,
      onTime: list.filter((a) => a.status === "Presente").length,
      late: list.filter((a) => a.status === "Tarde").length,
      pending: list.filter((a) => !a.checkOut).length,
    };
  });

  // Marca la salida con la hora actual (actualiza el registro con PUT)
  async function markCheckOut(attendance: Attendance) {
    successMessage.value = "";
    const ok = await checkout.httpClient.put(
      {
        employeeUuid: attendance.employeeUuid,
        date: attendance.date,
        checkIn: attendance.checkIn,
        checkOut: toApiTime(nowTime()),
        notes: attendance.notes,
      },
      `/${attendance.uuid}`,
    );
    if (ok) {
      successMessage.value = `Salida registrada para ${attendance.employeeName}.`;
      await loadAttendances();
    }
  }

  async function confirmDelete() {
    if (!selected.value) return;
    const ok = await remove.httpClient.delete(`/${selected.value.uuid}`);
    selected.value = null;
    if (ok) {
      successMessage.value = "Registro de asistencia eliminado.";
      await loadAttendances();
    }
  }
</script>

<template>
  <section>
    <PageHeader title="Asistencias" subtitle="Entradas y salidas de los empleados">
      <RouterLink class="btn" :to="{ name: 'attendance-new' }">Registrar asistencia</RouterLink>
    </PageHeader>

    <AppAlert :message="successMessage" type="success" />
    <AppAlert :message="checkout.error.value" />
    <AppAlert :message="remove.error.value" />
    <AppAlert :message="error" />

    <div class="filters card">
      <input v-model="date" class="form__input" type="date" aria-label="Filtrar por fecha" />
      <select v-model="employeeUuid" class="form__input" aria-label="Filtrar por empleado">
        <option value="">Todos los empleados</option>
        <option v-for="e in employees.data.value" :key="e.uuid" :value="e.uuid">
          {{ e.code }} — {{ e.fullName }}
        </option>
      </select>
      <button class="btn btn--ghost" type="button" :disabled="!date" @click="date = ''">
        Ver todas las fechas
      </button>
    </div>

    <div class="stats">
      <div class="stat card">
        <span class="stat__value">{{ summary.total }}</span>
        <span class="stat__label">Registros</span>
      </div>
      <div class="stat card">
        <span class="stat__value stat__value--success">{{ summary.onTime }}</span>
        <span class="stat__label">A tiempo</span>
      </div>
      <div class="stat card">
        <span class="stat__value stat__value--warning">{{ summary.late }}</span>
        <span class="stat__label">Tarde</span>
      </div>
      <div class="stat card">
        <span class="stat__value">{{ summary.pending }}</span>
        <span class="stat__label">Sin salida</span>
      </div>
    </div>

    <div class="card">
      <p v-if="loading && !data" class="empty">Cargando asistencias...</p>
      <p v-else-if="!data?.length" class="empty">
        No hay registros de asistencia para este filtro.
      </p>

      <table v-else class="table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Empleado</th>
            <th>Departamento</th>
            <th>Entrada</th>
            <th>Salida</th>
            <th class="table__number">Horas</th>
            <th>Estado</th>
            <th class="table__actions">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="attendance in data" :key="attendance.uuid">
            <td>{{ formatDate(attendance.date) }}</td>
            <td>
              <span class="table__strong">{{ attendance.employeeName }}</span>
              <small class="table__sub">{{ attendance.employeeCode }}</small>
            </td>
            <td>{{ attendance.departmentName }}</td>
            <td>{{ formatTime(attendance.checkIn) }}</td>
            <td>{{ formatTime(attendance.checkOut) }}</td>
            <td class="table__number">{{ attendance.hoursWorked ?? "—" }}</td>
            <td><StatusBadge :label="attendance.status" /></td>
            <td class="table__actions">
              <button
                v-if="!attendance.checkOut && attendance.date === today"
                class="btn btn--small"
                type="button"
                :disabled="checkout.loading.value"
                @click="markCheckOut(attendance)"
              >
                Marcar salida
              </button>
              <RouterLink
                class="btn btn--small btn--ghost"
                :to="{ name: 'attendance-edit', params: { uuid: attendance.uuid } }"
              >
                Editar
              </RouterLink>
              <button
                class="btn btn--small btn--danger"
                type="button"
                @click="selected = attendance"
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
      title="Eliminar asistencia"
      :message="`¿Eliminar el registro de ${selected?.employeeName} del ${selected ? formatDate(selected.date) : ''}?`"
      :loading="remove.loading.value"
      @confirm="confirmDelete"
      @cancel="selected = null"
    />
  </section>
</template>
