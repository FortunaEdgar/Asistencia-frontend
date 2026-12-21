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
  import type { Department } from "@/types/department";
  import type { Employee } from "@/types/employee";

  const route = useRoute();
  const router = useRouter();

  const uuid = computed(() => route.params.uuid as string | undefined);
  const isEdit = computed(() => Boolean(uuid.value));

  const { error, fieldErrors, loading, data, httpClient } = useFetch<Employee>("/v1/employees");
  const departments = useFetch<Department[]>("/v1/departments");

  // Mismas reglas que EmployeeRequestDto en el backend
  const schema = toTypedSchema(
    z.object({
      code: z
        .string({ message: "El código es obligatorio" })
        .trim()
        .min(1, { message: "El código es obligatorio" })
        .max(20, { message: "El código no debe superar los 20 caracteres" }),
      firstName: z
        .string({ message: "El nombre es obligatorio" })
        .trim()
        .min(2, { message: "El nombre debe tener al menos 2 caracteres" })
        .max(80, { message: "El nombre no debe superar los 80 caracteres" }),
      lastName: z
        .string({ message: "El apellido es obligatorio" })
        .trim()
        .min(2, { message: "El apellido debe tener al menos 2 caracteres" })
        .max(80, { message: "El apellido no debe superar los 80 caracteres" }),
      email: z
        .string({ message: "El correo es obligatorio" })
        .email({ message: "El correo es inválido" })
        .max(150, { message: "El correo no debe superar los 150 caracteres" }),
      phone: z
        .string()
        .max(20, { message: "El teléfono no debe superar los 20 caracteres" })
        .optional(),
      position: z
        .string({ message: "El cargo es obligatorio" })
        .trim()
        .min(2, { message: "El cargo debe tener al menos 2 caracteres" })
        .max(80, { message: "El cargo no debe superar los 80 caracteres" }),
      hireDate: z
        .string({ message: "La fecha de ingreso es obligatoria" })
        .min(1, { message: "La fecha de ingreso es obligatoria" }),
      departmentUuid: z
        .string({ message: "Selecciona un departamento" })
        .min(1, { message: "Selecciona un departamento" }),
      isActive: z.boolean(),
    }),
  );

  const { errors, handleSubmit, defineField, isSubmitting, resetForm, setErrors } = useForm({
    validationSchema: schema,
    initialValues: { isActive: true, departmentUuid: "" },
  });

  const [code, codeAttrs] = defineField("code");
  const [firstName, firstNameAttrs] = defineField("firstName");
  const [lastName, lastNameAttrs] = defineField("lastName");
  const [email, emailAttrs] = defineField("email");
  const [phone, phoneAttrs] = defineField("phone");
  const [position, positionAttrs] = defineField("position");
  const [hireDate, hireDateAttrs] = defineField("hireDate");
  const [departmentUuid, departmentUuidAttrs] = defineField("departmentUuid");
  const [isActive, isActiveAttrs] = defineField("isActive");

  onMounted(async () => {
    await departments.httpClient.get();
    if (!isEdit.value) return;

    const ok = await httpClient.get(`/${uuid.value}`);
    if (ok && data.value) {
      const e = data.value;
      resetForm({
        values: {
          code: e.code,
          firstName: e.firstName,
          lastName: e.lastName,
          email: e.email,
          phone: e.phone ?? "",
          position: e.position,
          hireDate: e.hireDate,
          departmentUuid: e.departmentUuid,
          isActive: e.isActive,
        },
      });
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    const ok = isEdit.value
      ? await httpClient.put(values, `/${uuid.value}`)
      : await httpClient.post(values);

    if (ok) {
      router.push({ name: "employees" });
    } else {
      setErrors(toFormErrors(fieldErrors.value));
    }
  });
</script>

<template>
  <section class="form-page">
    <PageHeader :title="isEdit ? 'Editar empleado' : 'Nuevo empleado'" />

    <div class="card">
      <AppAlert :message="error" />
      <AppAlert
        v-if="departments.data.value && !departments.data.value.length"
        type="info"
        message="Primero debes crear al menos un departamento."
      />
      <p v-if="isEdit && loading && !data" class="empty">Cargando...</p>

      <form class="form form--grid" @submit.prevent="onSubmit">
        <FormField label="Código" id="code" :error="errors.code">
          <input
            id="code"
            class="form__input"
            type="text"
            placeholder="Ej. EMP-0001"
            v-model="code"
            v-bind="codeAttrs"
            :class="{ 'form__input--error': errors.code }"
          />
        </FormField>

        <FormField label="Departamento" id="departmentUuid" :error="errors.departmentUuid">
          <select
            id="departmentUuid"
            class="form__input"
            v-model="departmentUuid"
            v-bind="departmentUuidAttrs"
            :class="{ 'form__input--error': errors.departmentUuid }"
          >
            <option value="" disabled>Selecciona un departamento</option>
            <option v-for="d in departments.data.value" :key="d.uuid" :value="d.uuid">
              {{ d.name }}
            </option>
          </select>
        </FormField>

        <FormField label="Nombre" id="firstName" :error="errors.firstName">
          <input
            id="firstName"
            class="form__input"
            type="text"
            autocomplete="off"
            v-model="firstName"
            v-bind="firstNameAttrs"
            :class="{ 'form__input--error': errors.firstName }"
          />
        </FormField>

        <FormField label="Apellido" id="lastName" :error="errors.lastName">
          <input
            id="lastName"
            class="form__input"
            type="text"
            autocomplete="off"
            v-model="lastName"
            v-bind="lastNameAttrs"
            :class="{ 'form__input--error': errors.lastName }"
          />
        </FormField>

        <FormField label="Correo" id="email" :error="errors.email">
          <input
            id="email"
            class="form__input"
            type="email"
            autocomplete="off"
            placeholder="empleado@empresa.com"
            v-model="email"
            v-bind="emailAttrs"
            :class="{ 'form__input--error': errors.email }"
          />
        </FormField>

        <FormField label="Teléfono (opcional)" id="phone" :error="errors.phone">
          <input
            id="phone"
            class="form__input"
            type="tel"
            placeholder="809-000-0000"
            v-model="phone"
            v-bind="phoneAttrs"
            :class="{ 'form__input--error': errors.phone }"
          />
        </FormField>

        <FormField label="Cargo" id="position" :error="errors.position">
          <input
            id="position"
            class="form__input"
            type="text"
            placeholder="Ej. Analista"
            v-model="position"
            v-bind="positionAttrs"
            :class="{ 'form__input--error': errors.position }"
          />
        </FormField>

        <FormField label="Fecha de ingreso" id="hireDate" :error="errors.hireDate">
          <input
            id="hireDate"
            class="form__input"
            type="date"
            v-model="hireDate"
            v-bind="hireDateAttrs"
            :class="{ 'form__input--error': errors.hireDate }"
          />
        </FormField>

        <label class="form__check">
          <input type="checkbox" v-model="isActive" v-bind="isActiveAttrs" />
          Empleado activo
        </label>

        <div class="form__actions form__full">
          <RouterLink class="btn btn--ghost" :to="{ name: 'employees' }">Cancelar</RouterLink>
          <button class="btn" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? "Guardando..." : "Guardar" }}
          </button>
        </div>
      </form>
    </div>
  </section>
</template>
