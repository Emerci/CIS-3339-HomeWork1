<script setup>
/**
 * One component for the loading / error / empty states used on every page,
 * so they look and behave the same everywhere.
 */
defineProps({
  variant: { type: String, default: 'empty', validator: (v) => ['loading', 'error', 'empty'].includes(v) },
  message: { type: String, required: true },
});
defineEmits(['retry']);
</script>

<template>
  <div v-if="variant === 'loading'" class="status status--loading" role="status">
    <span class="spinner" aria-hidden="true"></span>
    <span>{{ message }}</span>
  </div>
  <div v-else-if="variant === 'error'" class="status status--error" role="alert">
    <span>{{ message }}</span>
    <button type="button" class="btn btn--secondary btn--small" @click="$emit('retry')">Try again</button>
  </div>
  <div v-else class="status status--empty">
    <span>{{ message }}</span>
    <slot />
  </div>
</template>

<style scoped>
.status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1.5rem 1rem;
  border-radius: 8px;
  text-align: center;
  color: var(--color-muted);
}
.status--empty {
  border: 1px dashed var(--color-border);
  flex-direction: column;
}
.status--error {
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-weight: 500;
}
.spinner {
  width: 1.1rem;
  height: 1.1rem;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation-duration: 2.5s;
  }
}
</style>
