<script setup lang="ts">
  // Mensaje de aviso reutilizable: solo se muestra si recibe un mensaje
  withDefaults(defineProps<{ message?: string | null; type?: "error" | "success" | "info" }>(), {
    message: null,
    type: "error",
  });
</script>

<template>
  <p v-if="message" class="alert" :class="`alert--${type}`" role="alert">{{ message }}</p>
</template>
