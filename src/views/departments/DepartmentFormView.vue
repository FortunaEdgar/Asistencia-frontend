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

  const route = useRoute();
  const router = useRouter();

  // Si la ruta trae :uuid estamos editando; si no, creando
  const uuid = computed(() => route.params.uuid as string | undefined);
  const isEdit = computed(() => Boolean(uuid.value));

  const { error, fieldErrors, loading, data, httpClient } = useFetch<Department>("/v1/departments");

  // Mismas reglas que DepartmentRequestDto en el backend
  const schema = toTypedSchema(
    z.object({
      name: z
        .string({ message: "El nombre es obligatorio" })
        .trim()
        .min(2, { message: "El nombre debe tener al menos 2 caracteres" })
        .max(100, { message: "El nombre no debe superar los 100 caracteres" }),
      description: z
        .string()
        .max(250, { message: "La descripción no debe superar los 250 caracteres" })
        .optional(),
    }),
  );

  const { errors, handleSubmit, defineField, isSubmitting, resetForm, setErrors } = useForm({
    validationSchema: schema,
  });

  const [name, nameAttrs] = defineField("name");
  const [description, descriptionAttrs] = defineField("description");

  // Al editar, se cargan los datos actuales en el formulario
  onMounted(async () => {
    if (!isEdit.value) return;
    const ok = await httpClient.get(`/${uuid.value}`);
    if (ok && data.value) {
      resetForm({ values: { name: data.value.name, description: data.value.description ?? "" } });
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    const ok = isEdit.value
      ? await httpClient.put(values, `/${uuid.value}`)
      : await httpClient.post(values);

    if (ok) {
      router.push({ name: "departments" });
    } else {
      setErrors(toFormErrors(fieldErrors.value));
    }
  });
</script>

<template>
  <section class="form-page">
    <PageHeader :title="isEdit ? 'Editar departamento' : 'Nuevo departamento'" />

    <div class="card">
      <AppAlert :message="error" />
      <p v-if="isEdit && loading && !data" class="empty">Cargando...</p>

      <form class="form" @submit.prevent="onSubmit">
        <FormField label="Nombre" id="name" :error="errors.name">
          <input
            id="name"
            class="form__input"
            type="text"
            placeholder="Ej. Recursos Humanos"
            v-model="name"
            v-bind="nameAttrs"
            :class="{ 'form__input--error': errors.name }"
          />
        </FormField>

        <FormField label="Descripción (opcional)" id="description" :error="errors.description">
          <textarea
            id="description"
            class="form__input"
            rows="3"
            placeholder="¿Qué hace este departamento?"
            v-model="description"
            v-bind="descriptionAttrs"
            :class="{ 'form__input--error': errors.description }"
          ></textarea>
        </FormField>

        <div class="form__actions">
          <RouterLink class="btn btn--ghost" :to="{ name: 'departments' }">Cancelar</RouterLink>
          <button class="btn" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? "Guardando..." : "Guardar" }}
          </button>
        </div>
      </form>
    </div>
  </section>
</template>
