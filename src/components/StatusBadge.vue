<script setup lang="ts">
  import { computed } from "vue";

  // Etiqueta de color reutilizable para estados (Activo, Inactivo, Presente, Tarde)
  const props = defineProps<{ label: string }>();

  const variant = computed(() => {
    switch (props.label) {
      case "Activo":
      case "Presente":
        return "success";
      case "Tarde":
        return "warning";
      default:
        return "muted";
    }
  });
</script>

<template>
  <span class="badge" :class="`badge--${variant}`">{{ label }}</span>
</template>
