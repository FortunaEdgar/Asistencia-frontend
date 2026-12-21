<script setup lang="ts">
  // Envoltorio reutilizable de un campo: etiqueta + input (slot) + mensaje de error
  defineProps<{ label: string; id: string; error?: string }>();
</script>

<template>
  <fieldset class="form__fieldset">
    <label class="form__label" :for="id">{{ label }}</label>
    <slot />
    <span class="form__error">{{ error }}</span>
  </fieldset>
</template>
