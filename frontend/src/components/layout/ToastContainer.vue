<script setup>
import { computed } from 'vue';
import { useNotificationsStore } from '@/stores/notifications';

const notifications = useNotificationsStore();
const successes = computed(() => notifications.toasts.filter((t) => t.type !== 'error'));
const errors = computed(() => notifications.toasts.filter((t) => t.type === 'error'));
</script>

<template>
  <div class="toasts">
    <!-- Separate live regions so screen readers announce errors assertively -->
    <div role="status" aria-live="polite" class="toast-region">
      <div v-for="toast in successes" :key="toast.id" class="toast toast--success">
        <span>{{ toast.message }}</span>
        <button type="button" class="toast__close" aria-label="Dismiss message" @click="notifications.dismiss(toast.id)">×</button>
      </div>
    </div>
    <div role="alert" aria-live="assertive" class="toast-region">
      <div v-for="toast in errors" :key="toast.id" class="toast toast--error">
        <span>{{ toast.message }}</span>
        <button type="button" class="toast__close" aria-label="Dismiss message" @click="notifications.dismiss(toast.id)">×</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  left: 1rem;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
  pointer-events: none;
  z-index: 50;
}
.toast-region {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
}
.toast {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  max-width: 420px;
  padding: 0.75rem 0.9rem;
  border-radius: 8px;
  border: 1px solid;
  box-shadow: 0 8px 24px rgb(16 24 40 / 15%);
  font-weight: 500;
}
.toast--success {
  background: var(--color-success-soft);
  border-color: #a6dcbf;
  color: var(--color-success);
}
.toast--error {
  background: var(--color-danger-soft);
  border-color: #f3b4ad;
  color: var(--color-danger);
}
.toast__close {
  margin-left: auto;
  background: none;
  border: none;
  font-size: 1.25rem;
  line-height: 1;
  color: inherit;
  cursor: pointer;
  border-radius: 4px;
}
</style>
