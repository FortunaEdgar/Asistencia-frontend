<script setup lang="ts">
  // Ventana de confirmación reutilizable (por ejemplo, antes de eliminar)
  withDefaults(
    defineProps<{
      open: boolean;
      title: string;
      message: string;
      confirmText?: string;
      loading?: boolean;
    }>(),
    { confirmText: "Eliminar", loading: false },
  );

  // Eventos que el componente le avisa al padre
  const emit = defineEmits<{ confirm: []; cancel: [] }>();
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="modal" @click.self="emit('cancel')">
      <div class="modal__box card" role="dialog" aria-modal="true">
        <h2 class="modal__title">{{ title }}</h2>
        <p class="modal__message">{{ message }}</p>
        <div class="modal__actions">
          <button class="btn btn--ghost" type="button" :disabled="loading" @click="emit('cancel')">
            Cancelar
          </button>
          <button
            class="btn btn--danger"
            type="button"
            :disabled="loading"
            @click="emit('confirm')"
          >
            {{ loading ? "Procesando..." : confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
