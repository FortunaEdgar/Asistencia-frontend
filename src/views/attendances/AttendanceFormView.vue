<script setup lang="ts">
  import { computed, onMounted } from "vue";
  import { RouterLink, useRoute, useRouter } from "vue-router";
  import { toTypedSchema } from "@vee-validate/zod";
  import { useForm } from "vee-validate";
  import { z } from "zod";
  import { useFetch } from "@/composables/useFetch";
  import { toFormErrors } from "@/services/http";
  import AppAlert from "@/components/AppAlert.vue";
  import FormField from "@/components/FormField.vue";
  import PageHeader from "@/components/PageHeader.vue";
  import { formatTime, nowTime, toApiTime, todayISO } from "@/utils/date";
  import type { Attendance } from "@/types/attendance";
  import type { Employee } from "@/types/employee";

  const route = useRoute();
  const router = useRouter();

  const uuid = computed(() => route.params.uuid as string | undefined);
  const isEdit = computed(() => Boolean(uuid.value));

  const { error, fieldErrors, loading, data, httpClient } = useFetch<Attendance>("/v1/attendances");
  const employees = useFetch<Employee[]>("/v1/employees");

  // Al registrar solo se muestran empleados activos; al editar, todos
  const employeeOptions = computed(() =>
    (employees.data.value ?? []).filter((e) => isEdit.value || e.isActive),
  );

  // Mismas reglas que el backend: fecha no futura y salida después de la entrada
  const schema = toTypedSchema(
    z
      .object({
        employeeUuid: z
          .string({ message: "Selecciona un empleado" })
          .min(1, { message: "Selecciona un empleado" }),
        date: z
          .string({ message: "La fecha es obligatoria" })
          .min(1, { message: "La fecha es obligatoria" })
          .refine((value) => value <= todayISO(), { message: "La fecha no puede ser futura" }),
        checkIn: z
          .string({ message: "La hora de entrada es obligatoria" })
          .min(1, { message: "La hora de entrada es obligatoria" }),
        checkOut: z.string().optional(),
        notes: z
          .string()
          .max(250, { message: "Las notas no deben superar los 250 caracteres" })
          .optional(),
      })
      .refine((values) => !values.checkOut || values.checkOut > values.checkIn, {
        message: "La salida debe ser posterior a la entrada",
        path: ["checkOut"],
      }),
  );

  const { errors, handleSubmit, defineField, isSubmitting, resetForm, setErrors } = useForm({
    validationSchema: schema,
    initialValues: {
      employeeUuid: "",
      date: todayISO(),
      checkIn: nowTime(),
      checkOut: "",
      notes: "",
    },
  });

  const [employeeUuid, employeeUuidAttrs] = defineField("employeeUuid");
  const [date, dateAttrs] = defineField("date");
  const [checkIn, checkInAttrs] = defineField("checkIn");
  const [checkOut, checkOutAttrs] = defineField("checkOut");
  const [notes, notesAttrs] = defineField("notes");

  onMounted(async () => {
    await employees.httpClient.get();
    if (!isEdit.value) return;

    const ok = await httpClient.get(`/${uuid.value}`);
    if (ok && data.value) {
      const a = data.value;
      resetForm({
        values: {
          employeeUuid: a.employeeUuid,
          date: a.date,
          checkIn: formatTime(a.checkIn),
          checkOut: a.checkOut ? formatTime(a.checkOut) : "",
          notes: a.notes ?? "",
        },
      });
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    // El backend espera las horas con segundos ("08:05:00") y null si no hay salida
    const payload = {
      ...values,
      checkIn: toApiTime(values.checkIn),
      checkOut: values.checkOut ? toApiTime(values.checkOut) : null,
    };

    const ok = isEdit.value
      ? await httpClient.put(payload, `/${uuid.value}`)
      : await httpClient.post(payload);

    if (ok) {
      router.push({ name: "attendances" });
    } else {
      setErrors(toFormErrors(fieldErrors.value));
    }
  });
</script>

<template>
  <section class="form-page">
    <PageHeader
      :title="isEdit ? 'Editar asistencia' : 'Registrar asistencia'"
      subtitle="El estado (Presente o Tarde) lo calcula el sistema según la hora de entrada"
    />

    <div class="card">
      <AppAlert :message="error" />
      <p v-if="isEdit && loading && !data" class="empty">Cargando...</p>

      <form class="form form--grid" @submit.prevent="onSubmit">
        <FormField label="Empleado" id="employeeUuid" :error="errors.employeeUuid">
          <select
            id="employeeUuid"
            class="form__input"
            v-model="employeeUuid"
            v-bind="employeeUuidAttrs"
            :class="{ 'form__input--error': errors.employeeUuid }"
          >
            <option value="" disabled>Selecciona un empleado</option>
            <option v-for="e in employeeOptions" :key="e.uuid" :value="e.uuid">
              {{ e.code }} — {{ e.fullName }}
            </option>
          </select>
        </FormField>

        <FormField label="Fecha" id="date" :error="errors.date">
          <input
            id="date"
            class="form__input"
            type="date"
            :max="todayISO()"
            v-model="date"
            v-bind="dateAttrs"
            :class="{ 'form__input--error': errors.date }"
          />
        </FormField>

        <FormField label="Hora de entrada" id="checkIn" :error="errors.checkIn">
          <input
            id="checkIn"
            class="form__input"
            type="time"
            v-model="checkIn"
            v-bind="checkInAttrs"
            :class="{ 'form__input--error': errors.checkIn }"
          />
        </FormField>

        <FormField label="Hora de salida (opcional)" id="checkOut" :error="errors.checkOut">
          <input
            id="checkOut"
            class="form__input"
            type="time"
            v-model="checkOut"
            v-bind="checkOutAttrs"
            :class="{ 'form__input--error': errors.checkOut }"
          />
        </FormField>

        <FormField class="form__full" label="Notas (opcional)" id="notes" :error="errors.notes">
          <textarea
            id="notes"
            class="form__input"
            rows="2"
            placeholder="Ej. Cita médica en la mañana"
            v-model="notes"
            v-bind="notesAttrs"
            :class="{ 'form__input--error': errors.notes }"
          ></textarea>
        </FormField>

        <div class="form__actions form__full">
          <RouterLink class="btn btn--ghost" :to="{ name: 'attendances' }">Cancelar</RouterLink>
          <button class="btn" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? "Guardando..." : "Guardar" }}
          </button>
        </div>
      </form>
    </div>
  </section>
</template>
