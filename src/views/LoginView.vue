<script lang="ts" setup>
  import { ref } from "vue";
  import { RouterLink, useRoute, useRouter } from "vue-router";
  import { toTypedSchema } from "@vee-validate/zod";
  import { z } from "zod";
  import { useForm } from "vee-validate";
  import { useAuthStore } from "@/stores/auth";
  import { ApiError } from "@/services/http";
  import AppAlert from "@/components/AppAlert.vue";
  import FormField from "@/components/FormField.vue";

  const auth = useAuthStore();
  const router = useRouter();
  const route = useRoute();

  const serverError = ref("");

  // Mismas reglas que LoginRequestDto en el backend
  const schema = toTypedSchema(
    z.object({
      email: z
        .string({ message: "El correo es obligatorio" })
        .email({ message: "El correo es inválido." }),
      password: z
        .string({ message: "La contraseña es obligatoria" })
        .min(8, { message: "La contraseña debe tener mínimo 8 caracteres" }),
    }),
  );

  const { errors, handleSubmit, defineField, isSubmitting } = useForm({
    validationSchema: schema,
  });

  const [email, emailAttrs] = defineField("email");
  const [password, passwordAttrs] = defineField("password");

  const onSubmit = handleSubmit(async (values) => {
    serverError.value = "";
    try {
      await auth.login(values);
      // Si venía de una ruta protegida, vuelve a ella; si no, al inicio
      const redirect = typeof route.query.redirect === "string" ? route.query.redirect : "/";
      router.push(redirect);
    } catch (error) {
      serverError.value =
        error instanceof ApiError ? error.message : "No se pudo conectar con el servidor";
    }
  });
</script>

<template>
  <section class="auth card">
    <h1 class="auth__title">Iniciar sesión</h1>

    <AppAlert
      v-if="route.query.registered"
      type="success"
      message="Cuenta creada. Ya puedes iniciar sesión."
    />
    <AppAlert :message="serverError" />

    <form class="form" @submit.prevent="onSubmit">
      <FormField label="Correo" id="email" :error="errors.email">
        <input
          id="email"
          class="form__input"
          type="email"
          autocomplete="username"
          placeholder="correo@empresa.com"
          v-model="email"
          v-bind="emailAttrs"
          :class="{ 'form__input--error': errors.email }"
        />
      </FormField>

      <FormField label="Contraseña" id="password" :error="errors.password">
        <input
          id="password"
          class="form__input"
          type="password"
          autocomplete="current-password"
          placeholder="Contraseña"
          v-model="password"
          v-bind="passwordAttrs"
          :class="{ 'form__input--error': errors.password }"
        />
      </FormField>

      <button class="btn" type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? "Ingresando..." : "Ingresar" }}
      </button>
    </form>

    <p class="auth__footer">
      ¿No tienes cuenta? <RouterLink to="/register">Regístrate</RouterLink>
    </p>
  </section>
</template>
